/**
 * Replace the template library with the four website designs.
 *
 *   - Every template whose slug is not in TEMPLATES is deactivated (DELETE is a soft delete;
 *     the backend has no permanent delete).
 *   - Each slug in TEMPLATES is created, or updated and reactivated if it already exists.
 *   - Banners are uploaded from the website repo's /public folder through POST /admin/upload.
 *
 * Dry run by default (prints the plan). Add --apply to make the changes.
 *
 *   PowerShell:
 *     $env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="..."; node scripts/reset-templates.mjs
 *     node scripts/reset-templates.mjs --apply
 *
 * Optional env: API_URL (default https://cantox-backend.onrender.com/api/v1)
 *               WEBSITE_PUBLIC (default ../../cantoX-website/public, relative to this repo)
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = (process.env.API_URL ?? "https://cantox-backend.onrender.com/api/v1").replace(/\/$/, "");
const PUBLIC_DIR = path.resolve(ROOT, process.env.WEBSITE_PUBLIC ?? "../../cantoX-website/public");
const APPLY = process.argv.includes("--apply");
const REASON = "Template library reset to the four website designs";

/** Banners are paths inside the website's /public folder (from app/data/wedding-templates/*.ts) */
const TEMPLATES = [
  {
    slug: "gold-black",
    name: "Gold & Black",
    description: "A rich black and gold invitation with your story, events, gifts and RSVP contacts.",
    isPremium: true,
    banner: "templates/itunu-stephen/hero.jpg",
  },
  {
    slug: "gold-black-cream",
    name: "Gold, Black & Cream",
    description: "A cream monogram invitation in gold and black, built around your wedding hashtag.",
    isPremium: true,
    banner: "template3.png",
  },
  {
    slug: "burgundy-navy-blue",
    name: "Burgundy & Navy Blue",
    description: "A full wedding website in burgundy and navy with your story, gallery and getting-there details.",
    isPremium: true,
    banner: "templates/burgundy-navy/hero.jpg",
  },
  {
    slug: "ivory-green",
    name: "Ivory Green",
    description: "A clean, simple page with your names, date, venue and three pictures. Perfect for small weddings.",
    isPremium: false,
    banner: "template2.png",
  },
];

let cookie = "";

async function api(method, url, body) {
  const isForm = body instanceof FormData;
  const res = await fetch(`${API}${url}`, {
    method,
    headers: { ...(cookie && { Cookie: cookie }), ...(body && !isForm && { "Content-Type": "application/json" }) },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const set = res.headers.getSetCookie?.() ?? [];
  if (set.length) cookie = set.map((c) => c.split(";")[0]).join("; ");
  const text = await res.text();
  const json = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = json?.error?.message ?? json?.message ?? res.statusText;
    throw new Error(`${method} ${url} → ${res.status}: ${Array.isArray(msg) ? msg.join(" ") : msg}`);
  }
  return json && typeof json === "object" && !Array.isArray(json) && "data" in json ? json.data : json;
}

const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

async function upload(relPath) {
  const file = path.join(PUBLIC_DIR, relPath);
  const bytes = await readFile(file);
  const form = new FormData();
  form.append("file", new Blob([bytes], { type: MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream" }), path.basename(file));
  form.append("folder", "templates");
  const { url } = await api("POST", "/admin/upload", form);
  return url;
}

async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD first.");

  // Fail early if a banner file is missing
  for (const t of TEMPLATES) await readFile(path.join(PUBLIC_DIR, t.banner));

  console.log(`API ${API}${APPLY ? "" : "  (dry run, add --apply to make changes)"}`);
  console.log("Signing in… (the backend can take ~40s to wake)");
  const login = await api("POST", "/admin/auth/login", { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  console.log(`Signed in as ${login?.admin?.email ?? ADMIN_EMAIL}\n`);

  const existing = await api("GET", "/admin/templates");
  const keep = new Set(TEMPLATES.map((t) => t.slug));

  const toDeactivate = existing.filter((t) => !keep.has(t.slug) && t.active);
  console.log(`Deactivate (${toDeactivate.length}):`);
  for (const t of toDeactivate) console.log(`  - ${t.slug}  "${t.name}"`);
  const alreadyOff = existing.filter((t) => !keep.has(t.slug) && !t.active);
  if (alreadyOff.length) console.log(`  (${alreadyOff.length} already inactive, left as they are)`);

  console.log("\nCreate or update:");
  for (const t of TEMPLATES) {
    const found = existing.find((e) => e.slug === t.slug);
    console.log(`  ${found ? "update" : "create"}  ${t.slug}  "${t.name}"  ${t.isPremium ? "Premium" : "Free"}  banner: ${t.banner}`);
  }

  if (!APPLY) {
    console.log("\nDry run only. Run again with --apply to make these changes.");
    return;
  }

  console.log("");
  for (const t of toDeactivate) {
    await api("DELETE", `/admin/templates/${t.id}`, { reason: REASON });
    console.log(`✓ deactivated ${t.slug}`);
  }

  for (const t of TEMPLATES) {
    const bannerUrl = await upload(t.banner);
    const fields = { name: t.name, slug: t.slug, description: t.description, isPremium: t.isPremium, desktopBanner: bannerUrl, mobileBanner: bannerUrl };
    const found = existing.find((e) => e.slug === t.slug);
    if (found) {
      await api("PATCH", `/admin/templates/${found.id}`, { ...fields, active: true, reason: REASON });
      console.log(`✓ updated ${t.slug}`);
    } else {
      const created = await api("POST", "/admin/templates", { ...fields, reason: REASON });
      if (created && created.active === false) await api("PATCH", `/admin/templates/${created.id}`, { active: true, reason: REASON });
      console.log(`✓ created ${t.slug}`);
    }
  }

  await api("POST", "/admin/auth/logout").catch(() => undefined);
  console.log("\nDone.");
}

main().catch((e) => {
  console.error(`\n✗ ${e.message}`);
  process.exitCode = 1;
});
