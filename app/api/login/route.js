import { passwordOk, makeToken, cookieOpts } from "@/lib/auth";

// NOTE: serverless instances don't share memory, so this limiter is best-effort only.
const attempts = new Map();

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter(t => now - t < 15 * 60e3);
  attempts.set(ip, recent);
  if (recent.length >= 10) return Response.json({ error: "Too many attempts. Try again later." }, { status: 429 });

  const { password } = await request.json().catch(() => ({}));
  if (!passwordOk(password)) {
    recent.push(now);
    return Response.json({ error: "Wrong password" }, { status: 401 });
  }
  const res = Response.json({ ok: true });
  res.headers.append("Set-Cookie",
    `admin=${makeToken()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${12 * 3600}${cookieOpts.secure ? "; Secure" : ""}`);
  return res;
}
