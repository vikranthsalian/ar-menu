import { del } from "@vercel/blob";
import { sql, toApi } from "@/lib/db";
import { isAdmin, deny } from "@/lib/auth";
import { readFields } from "@/lib/fields";

const dropOrphans = async (oldRow, f) => {
  const gone = [
    oldRow.model_url !== f.model && oldRow.model_url,
    oldRow.ios_model_url !== f.iosModel && oldRow.ios_model_url,
    oldRow.image_url !== f.image && oldRow.image_url,
  ].filter(Boolean);
  if (gone.length) await del(gone).catch(() => {});
};

export async function PUT(request, { params }) {
  if (!isAdmin(request)) return deny();
  try {
    const { id } = await params;
    const [cur] = await sql()`SELECT * FROM dishes WHERE id = ${id}`;
    if (!cur) throw new Error("Dish not found");
    const f = readFields(await request.json());
    const [row] = await sql()`UPDATE dishes SET name=${f.name}, description=${f.description}, category=${f.category},
      price=${f.price}, emoji=${f.emoji}, available=${f.available},
      model_url=${f.model}, ios_model_url=${f.iosModel}, image_url=${f.image}
      WHERE id=${cur.id} RETURNING *`;
    await dropOrphans(cur, f);
    return Response.json(toApi(row));
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  if (!isAdmin(request)) return deny();
  const { id } = await params;
  const [cur] = await sql()`DELETE FROM dishes WHERE id = ${id} RETURNING *`;
  if (!cur) return Response.json({ error: "Dish not found" }, { status: 404 });
  await dropOrphans(cur, { model: null, iosModel: null, image: null });
  return Response.json({ ok: true });
}
