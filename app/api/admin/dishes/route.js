import { sql, ensureSchema, toApi } from "@/lib/db";
import { isAdmin, deny } from "@/lib/auth";
import { readFields } from "@/lib/fields";
export const dynamic = "force-dynamic";

export async function GET(request) {
  if (!isAdmin(request)) return deny();
  await ensureSchema();
  const rows = await sql()`SELECT * FROM dishes ORDER BY category, id`;
  return Response.json(rows.map(toApi));
}

export async function POST(request) {
  if (!isAdmin(request)) return deny();
  try {
    await ensureSchema();
    const f = readFields(await request.json());
    const [row] = await sql()`INSERT INTO dishes (name, description, category, price, emoji, available, model_url, ios_model_url, image_url)
      VALUES (${f.name}, ${f.description}, ${f.category}, ${f.price}, ${f.emoji}, ${f.available}, ${f.model}, ${f.iosModel}, ${f.image})
      RETURNING *`;
    return Response.json(toApi(row), { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
