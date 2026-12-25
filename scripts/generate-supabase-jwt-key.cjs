/**
 * Generates an ES256 (P-256) key pair for StoreForge's Supabase user JWTs.
 *
 * 1. Run: node scripts/generate-supabase-jwt-key.cjs
 * 2. In Supabase: Project Settings -> JWT Keys -> Add key -> paste the PUBLIC
 *    JWK (printed below) and set it as the active/standby signing key.
 *    Alternatively use the "Import private key" flow, which creates the pair
 *    from the PRIVATE JWK printed here.
 * 3. Put the PRIVATE JWK JSON on one line as SUPABASE_JWT_PRIVATE_JWK in
 *    .env.local (local) and Vercel -> Environment Variables (production).
 *
 * Never commit the private key or paste it in chat.
 */
const { generateKeyPairSync } = require("node:crypto");

const { publicKey, privateKey } = generateKeyPairSync("ec", {
  namedCurve: "P-256",
});

const kid = require("node:crypto").randomUUID();
const publicJwk = { ...publicKey.export({ format: "jwk" }), kid, use: "sig", alg: "ES256" };
const privateJwk = { ...privateKey.export({ format: "jwk" }), kid, use: "sig", alg: "ES256" };

console.log("PUBLIC JWK (add to Supabase JWT Keys):");
console.log(JSON.stringify(publicJwk));
console.log("\nPRIVATE JWK (set as SUPABASE_JWT_PRIVATE_JWK, keep secret):");
console.log(JSON.stringify(privateJwk));
