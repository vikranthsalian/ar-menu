import { isAdmin, deny } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function GET(request) { return isAdmin(request) ? Response.json({ ok: true }) : deny(); }
