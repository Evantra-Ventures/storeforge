/**
 * Generates a fresh 32-byte secret suitable for `EVANTRA_SESSION_SECRET`.
 * Run: npm run secret
 */
console.log(require("node:crypto").randomBytes(32).toString("base64url"));
