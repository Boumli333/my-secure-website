const { crypto, redis, hash, sid, cookie, sameOrigin, go, safe } = require("../lib/auth");

const slow = (v) =>
  crypto.scryptSync(v, "reward-site", 32, { N: 16384, r: 8, p: 5 });

async function tooMany(key, limit) {
  await redis("SET", key, 0, "EX", 900, "NX");
  return (await redis("INCR", key)) > limit;
}

module.exports = safe(async (req, res) => {
  if (!sameOrigin(req)) return res.status(403).send("Forbidden");
  const { username, password } = req.body || {};
  const { LOGIN_USER, LOGIN_PASSWORD } = process.env;
  if (!LOGIN_USER || !LOGIN_PASSWORD || LOGIN_PASSWORD.length < 12) throw new Error("setup");
  if (typeof username !== "string" || typeof password !== "string" ||
      username.length > 32 || password.length > 128) return go(res, "/#bad");

  const ip = req.headers["x-real-ip"] || "unknown";
  const key = `f:${ip}:${hash(username.toLowerCase())}`;
  if ((await tooMany(`f:${ip}`, 20)) || (await tooMany(key, 5))) return go(res, "/#wait");

  const okPass = crypto.timingSafeEqual(slow(password), slow(LOGIN_PASSWORD));
  if (!okPass || username !== LOGIN_USER) return go(res, "/#bad");

  const old = sid(req);
  if (old) await redis("DEL", `s:${hash(old)}`);
  const token = crypto.randomBytes(32).toString("base64url");
  await redis("SET", `s:${hash(token)}`, username, "EX", 900);
  await redis("DEL", key);
  go(res, "/reward", cookie(token, 900));
});
