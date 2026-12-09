// GitHub OAuth start for the admin panel (Decap CMS).
// Needs Vercel environment variables GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.
// Supports two modes:
//   popup (Decap default) and redirect (?return=<admin url>), which avoids popups.
const crypto = require("crypto");

const ALLOWED_ORIGINS = [
  "https://www.ohgoodindia.com",
  "https://ohgoodindia.com",
  "https://oh-good.vercel.app",
  "https://ohgood-gamma.vercel.app",
  "https://rahulguwalani14.github.io",
];

function safeReturn(u) {
  try {
    const url = new URL(u);
    if (!ALLOWED_ORIGINS.includes(url.origin)) return "";
    if (!/\/admin\/$/.test(url.pathname)) return "";
    return url.origin + url.pathname;
  } catch (e) {
    return "";
  }
}

module.exports = (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    res.status(500).send("Admin login is not configured: GITHUB_CLIENT_ID is missing.");
    return;
  }
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const redirectUri = `https://${host}/api/callback`;
  const state = crypto.randomBytes(16).toString("hex");
  const scope = (req.query && req.query.scope) || "public_repo";
  const ret = safeReturn((req.query && req.query.return) || "");
  const cookies = [
    `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    `oauth_return=${encodeURIComponent(ret)}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  ];
  res.setHeader("Set-Cookie", cookies);
  const url =
    "https://github.com/login/oauth/authorize?" +
    new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, scope, state }).toString();
  res.writeHead(302, { Location: url });
  res.end();
};
module.exports.safeReturn = safeReturn;
