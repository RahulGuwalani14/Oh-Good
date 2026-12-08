// GitHub OAuth start for the admin panel (Decap CMS).
// Needs Vercel environment variables GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.
const crypto = require("crypto");

module.exports = (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    res.status(500).send("Admin login is not configured: GITHUB_CLIENT_ID is missing.");
    return;
  }
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const redirectUri = `https://${host}/api/callback`;
  const state = crypto.randomBytes(16).toString("hex");
  const scope = (req.query && req.query.scope) || "repo";
  res.setHeader(
    "Set-Cookie",
    `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  const url =
    "https://github.com/login/oauth/authorize?" +
    new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, scope, state }).toString();
  res.writeHead(302, { Location: url });
  res.end();
};
