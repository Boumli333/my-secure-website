const { redis, hash, sid, go, safe } = require("../lib/auth");
module.exports = safe(async (req, res) => {
  const token = sid(req);
  const name = token && (await redis("GET", `s:${hash(token)}`));
  if (!name) return go(res, "/");
  // The gift link lives in Vercel settings, never in the public code
  const link = new URL(process.env.REWARD_LINK);
  if (link.protocol !== "https:" || !["we.tl", "wetransfer.com"].includes(link.hostname))
    throw new Error("setup");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(`<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Joyeux anniversaire</title><link rel="stylesheet" href="/style.css">
<main><div class="ticket"><h1>Joyeux anniversaire, Papa !</h1>
<p>Ton cadeau est prêt.</p></div>
<a class="btn" href="${link.href.replace(/"/g, "%22")}" rel="noreferrer">Ouvrir mon cadeau</a></main></html>`);
});
