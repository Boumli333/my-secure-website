const crypto = require("crypto");
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(...cmd) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(cmd),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error("store");
  return (await res.json()).result;
}
const hash = (v) => crypto.createHash("sha256").update(v).digest("hex");
const sid = (req) => /(?:^|;\s*)__Host-sid=([\w-]{43})/.exec(req.headers.cookie || "")?.[1];
const cookie = (value, age) =>
  `__Host-sid=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
// CSRF guard: only forms from this site
const sameOrigin = (req) =>
  req.method === "POST" && req.headers.origin === `https://${req.headers.host}`;

function go(res, to, setCookie) {
  if (setCookie) res.setHeader("Set-Cookie", setCookie);
  res.setHeader("Location", to);
  res.status(303).end();
}
// Fail closed: any error gives a plain message
const safe = (fn) => async (req, res) => {
  try { await fn(req, res); }
  catch { res.status(500).send("Something went wrong"); }
};
module.exports = { crypto, redis, hash, sid, cookie, sameOrigin, go, safe };
