// Validates dish JSON from the admin form. File URLs must point at Vercel Blob storage.
const blobUrl = u => {
  if (u == null || u === "") return null;
  try {
    const h = new URL(u);
    if (h.protocol === "https:" && h.hostname.endsWith(".blob.vercel-storage.com")) return h.href;
  } catch {}
  throw new Error("Invalid file URL");
};

export function readFields(b) {
  const name = String(b.name || "").trim();
  const price = Number(b.price);
  if (!name) throw new Error("Name is required");
  if (!Number.isFinite(price) || price < 0) throw new Error("Price must be a number ≥ 0");
  return {
    name: name.slice(0, 120), price,
    description: String(b.description || "").slice(0, 500),
    category: String(b.category || "Mains").trim().slice(0, 40) || "Mains",
    emoji: String(b.emoji || "🍽️").slice(0, 8),
    available: b.available !== false && b.available !== "0",
    model: blobUrl(b.model), iosModel: blobUrl(b.iosModel), image: blobUrl(b.image),
  };
}
