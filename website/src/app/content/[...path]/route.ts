import fs from "node:fs";
import path from "node:path";
import { DEFAULT_ROOT, listAssets } from "@/lib/content";

// Only files listed here are prerendered; anything else (../README.md, website/package.json) is a 404.
export const dynamicParams = false;
export const dynamic = "force-static";

const TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
};

export function generateStaticParams() {
  return listAssets().map((rel) => ({ path: rel.split("/") }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const rel = (await params).path.map(decodeURIComponent).join("/");
  if (!listAssets().includes(rel)) return new Response("Not found", { status: 404 });
  const ext = path.extname(rel).toLowerCase();
  const headers: Record<string, string> = { "Content-Type": TYPES[ext] };
  // Visualizations run their own scripts; keep them in an opaque origin even when opened full screen.
  if (ext === ".html") headers["Content-Security-Policy"] = "sandbox allow-scripts";
  return new Response(fs.readFileSync(/*turbopackIgnore: true*/ path.join(DEFAULT_ROOT, rel)), { headers });
}
