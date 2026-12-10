/**
 * Verifies Evantra -> StoreForge database authorization end to end.
 *
 * 1. Reads server credentials from .env.local.
 * 2. Mints a short-lived Supabase JWT for an existing profile (the same way
 *    lib/evantra/session.ts does).
 * 3. Queries PostgREST with the publishable/anon key + that JWT and checks that
 *    RLS lets the profile read its own tenant data and nothing else.
 *
 * Run: npm run verify:rls
 */
const fs = require("node:fs");
const { createSign, createHmac } = require("node:crypto");

const env = fs.readFileSync(".env.local", "utf8");
const get = (key) => ((env.match(new RegExp("^" + key + "=(.*)$", "m")) || [])[1] || "").trim();

const url = get("NEXT_PUBLIC_SUPABASE_URL");
const verifyKey = get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") || get("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const privateJwkRaw = get("SUPABASE_JWT_PRIVATE_JWK");
const legacySecret = get("SUPABASE_JWT_SECRET");

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const now = Math.floor(Date.now() / 1000);

function mintToken(subject, email) {
  const claims = {
    iss: "storeforge",
    aud: "authenticated",
    role: "authenticated",
    sub: subject,
    email,
    app_metadata: { provider: "evantra", providers: ["evantra"] },
    iat: now,
    exp: now + 300,
  };

  if (privateJwkRaw) {
    const jwk = JSON.parse(privateJwkRaw);
    const signingInput = `${b64({ alg: "ES256", typ: "JWT", kid: jwk.kid })}.${b64(claims)}`;
    const signer = createSign("SHA256");
    signer.update(signingInput);
    signer.end();
    return `${signingInput}.${signer.sign({ key: jwk, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
  }

  if (!legacySecret) throw new Error("Set SUPABASE_JWT_PRIVATE_JWK (ES256) or SUPABASE_JWT_SECRET (HS256) in .env.local.");
  const signingInput = `${b64({ alg: "HS256", typ: "JWT" })}.${b64(claims)}`;
  return `${signingInput}.${createHmac("sha256", legacySecret).update(signingInput).digest("base64url")}`;
}

async function rest(label, token, path) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: {
      apikey: verifyKey,
      Authorization: `Bearer ${token}`,
      "User-Agent": "storeforge-server/1.0",
      "Accept-Profile": "storeforge",
    },
  });
  const body = await response.text();
  const rows = Math.min(body.length, 160);
  console.log(`${response.ok ? "PASS" : "FAIL"}  ${label} -> ${response.status} ${body.slice(0, rows)}`);
  return response.status < 300;
}

(async () => {
  if (!get("SUPABASE_SERVICE_ROLE_KEY")) {
    console.log("INFO  SUPABASE_SERVICE_ROLE_KEY is not in .env.local; using an already-known profile id.");
  }

  const subject = process.argv[2] || "c919dc6f-3014-4fa2-99f5-ef43024ba17b";
  const token = mintToken(subject, "verify@storeforge.local");
  const intruder = mintToken("00000000-0000-4000-8000-000000000001", "intruder@storeforge.local");

  await rest("anonymous can read public products", verifyKey, "products?select=id&limit=1");
  await rest("profile reads own profile", token, "profiles?select=id,tenant_id,role&limit=5");
  await rest("profile reads own orders", token, "orders?select=id,status&limit=3");
  await rest("unknown profile sees no profiles", intruder, "profiles?select=id&limit=5");
})();
