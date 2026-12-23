const { redis, hash, sid, cookie, sameOrigin, go, safe } = require("../lib/auth");

module.exports = safe(async (req, res) => {
  if (!sameOrigin(req)) return res.status(403).send("Forbidden");
  const token = sid(req);
  if (token) await redis("DEL", `s:${hash(token)}`);
  go(res, "/", cookie("", 0));
});
