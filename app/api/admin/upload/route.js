import { handleUpload } from "@vercel/blob/client";
import { isAdmin, deny } from "@/lib/auth";

// Browser uploads files straight to Vercel Blob (bypasses the ~4.5 MB serverless body limit).
// This route only hands out short-lived upload tokens, and only to a logged-in admin.
const OK_EXT = /\.(glb|usdz|jpe?g|png|webp)$/i;

export async function POST(request) {
  if (!isAdmin(request)) return deny();
  try {
    const body = await request.json();
    const json = await handleUpload({
      body, request,
      onBeforeGenerateToken: async pathname => {
        if (!OK_EXT.test(pathname)) throw new Error("Only .glb, .usdz, .jpg, .png, .webp files are allowed");
        return { maximumSizeInBytes: 50 * 1024 * 1024, addRandomSuffix: true };
      },
      onUploadCompleted: async () => {},
    });
    return Response.json(json);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
