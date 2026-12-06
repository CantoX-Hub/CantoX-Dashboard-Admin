import { request } from "./client";

export const MAX_UPLOAD_MB = 5;

/** POST /admin/upload (multipart: file, optional folder, default "templates") → { url } on Cloudinary. Needs the admin session. */
export async function uploadImage(file: File, folder = "templates"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file (JPG, PNG, WebP or SVG).");
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`Images must be ${MAX_UPLOAD_MB}MB or smaller.`);
  const form = new FormData();
  form.append("file", file);
  form.append("folder", folder);
  const res = await request<{ url: string }>({ url: "/admin/upload", method: "POST", data: form });
  return res.url;
}

/** GET /health. The backend sleeps when idle, so this allows for a slow wake-up. */
export async function checkHealth(): Promise<boolean> {
  try {
    await request({ url: "/health", timeout: 45_000 });
    return true;
  } catch {
    return false;
  }
}
