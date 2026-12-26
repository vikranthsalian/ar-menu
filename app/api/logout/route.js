export async function POST() {
  const res = Response.json({ ok: true });
  res.headers.append("Set-Cookie", "admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0");
  return res;
}
