const base = "http://localhost:3000";
const state = "test-state-123";
const verifier = "test-verifier-456";

async function get(url, cookie) {
  const res = await fetch(url, {
    redirect: "manual",
    headers: cookie ? { cookie } : {},
  });
  return {
    status: res.status,
    location: res.headers.get("location"),
    setCookie: res.headers.getSetCookie?.() || [],
  };
}

(async () => {
  const flow = [
    `storeforge_evantra_state=${state}; storeforge_evantra_verifier=${verifier}; storeforge_evantra_return_to=/`,
  ].join("");

  // 1. Callback with a bad code -> must go to /login, never /
  const callback = await get(
    `${base}/api/auth/evantra/callback?code=invalid&state=${state}`,
    flow,
  );
  console.log("callback:", callback.status, "->", callback.location);

  // 2. Signed-out client-area -> must go to /onboarding (not /)
  const clientArea = await get(`${base}/client-area`, "");
  console.log(
    "client-area (signed out):",
    clientArea.status,
    "->",
    clientArea.location,
  );

  // 3. Signed-out dashboard -> must go to /login (not /)
  const dashboard = await get(`${base}/dashboard`, "");
  console.log(
    "dashboard (signed out):",
    dashboard.status,
    "->",
    dashboard.location,
  );
})();
