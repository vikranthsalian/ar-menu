import { sql, ensureSchema, toApi } from "@/lib/db";
export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSchema();
  const rows = await sql()`SELECT * FROM dishes WHERE available ORDER BY category, id`;
  return Response.json(rows.map(toApi));
}
