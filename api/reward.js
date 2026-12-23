const { redis, hash, sid, go, safe } = require("../lib/auth");
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

module.exports = safe(async (req, res) => {
  const token = sid(req);
  const name = token && (await redis("GET", `s:${hash(token)}`));
  if (!name) return go(res, "/");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Your reward</title><link rel="stylesheet" href="/style.css">
<main><div class="ticket"><h1>You made it</h1>
<p>Well done, ${esc(name)}. This golden ticket is yours.</p></div>
<form method="post" action="/logout"><button>Sign out</button></form></main></html>`);
});
