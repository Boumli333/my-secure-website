const { redis, hash, sid, go, safe } = require("../lib/auth");

module.exports = safe(async (req, res) => {
  const token = sid(req);
  const name = token && (await redis("GET", `s:${hash(token)}`));
  if (!name) return go(res, "/");
  const link = new URL(process.env.REWARD_LINK);
  if (link.protocol !== "https:" || !["we.tl", "wetransfer.com"].includes(link.hostname))
    throw new Error("setup");
  const url = link.href.replace(/"/g, "%22");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(`<!doctype html><html lang="fr"><meta charset="utf-8">
<meta http-equiv="refresh" content="0;url=${url}">
<title>Joyeux anniversaire</title>
<p><a href="${url}">Ouvrir mon cadeau</a></p></html>`);
});