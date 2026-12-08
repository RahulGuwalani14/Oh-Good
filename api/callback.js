// GitHub OAuth callback for the admin panel (Decap CMS).
// Exchanges the code for a token and hands it to the admin window.
const { safeReturn } = require("./auth.js");

function page(status, payload) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;padding:24px">
<p>${status === "success" ? "Signed in. You can close this window." : "Sign-in failed. Please close this window and try again."}</p>
<script>
(function () {
  var msg = ${JSON.stringify(message)};
  function receive(e) {
    window.opener.postMessage(msg, e.origin);
    window.removeEventListener("message", receive, false);
    setTimeout(function () { window.close(); }, 300);
  }
  window.addEventListener("message", receive, false);
  if (window.opener) window.opener.postMessage("authorizing:github", "*");
})();
</script></body></html>`;
}

function readCookie(req, name) {
  const m = (req.headers.cookie || "").match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Set-Cookie", [
    "oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    "oauth_return=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
  ]);
  const { code, state } = req.query || {};
  const expected = readCookie(req, "oauth_state");
  const ret = safeReturn(readCookie(req, "oauth_return"));
  if (!code || !state || !expected || state !== expected) {
    res.status(400).send(page("error", { message: "Invalid sign-in request." }));
    return;
  }
  try {
    const r = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    const data = await r.json();
    if (!data.access_token) throw new Error(data.error_description || "No token returned");
    if (ret) {
      // Redirect mode: hand the token to the admin page in the URL fragment
      // (never sent to any server); the admin page stores it and clears the URL.
      res.writeHead(302, { Location: ret + "#decap_token=" + encodeURIComponent(data.access_token) });
      res.end();
      return;
    }
    res.status(200).send(page("success", { token: data.access_token, provider: "github" }));
  } catch (err) {
    res.status(500).send(page("error", { message: String(err.message || err) }));
  }
};
