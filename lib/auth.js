import crypto from "node:crypto";

// Set ADMIN_PASSWORD and SESSION_SECRET in your Vercel project's environment variables.
const secret = () => {
  if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is not set");
  return process.env.SESSION_SECRET;
};
const sign = v => crypto.createHmac("sha256", secret()).update(v).digest("hex");
export const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export function passwordOk(pw) {
  if (!process.env.ADMIN_PASSWORD) throw new Error("ADMIN_PASSWORD is not set");
  return typeof pw === "string" && safeEq(pw, process.env.ADMIN_PASSWORD);
}
export function makeToken() {
  const exp = Date.now() + 12 * 3600e3;
  return `${exp}.${sign(String(exp))}`;
}
export function isAdmin(request) {
  const t = request.cookies.get("admin")?.value;
  if (!t) return false;
  const [exp, sig] = t.split(".");
  return !!sig && Number(exp) > Date.now() && safeEq(sig, sign(exp));
}
export const deny = () => Response.json({ error: "Not logged in" }, { status: 401 });
export const cookieOpts = { httpOnly: true, sameSite: "strict", path: "/", secure: process.env.NODE_ENV === "production" };
