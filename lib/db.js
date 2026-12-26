import { neon } from "@neondatabase/serverless";

let sqlInst, ready;
export function sql() {
  // Vercel's Neon integration sets POSTGRES_URL; a manual setup may use DATABASE_URL.
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error("DATABASE_URL (or POSTGRES_URL) is not set");
  return (sqlInst ??= neon(url));
}

export async function ensureSchema() {
  ready ??= sql()`CREATE TABLE IF NOT EXISTS dishes (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Mains',
    price DOUBLE PRECISION NOT NULL DEFAULT 0,
    emoji TEXT NOT NULL DEFAULT '🍽️',
    model_url TEXT, ios_model_url TEXT, image_url TEXT,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now())`;
  await ready;
}

export const toApi = r => ({
  id: r.id, name: r.name, description: r.description, category: r.category,
  price: r.price, emoji: r.emoji, available: r.available,
  model: r.model_url, iosModel: r.ios_model_url, image: r.image_url,
});
