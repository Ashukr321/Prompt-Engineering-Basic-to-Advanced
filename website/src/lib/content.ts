import fs from "node:fs";
import path from "node:path";

// Reads the markdown notes from the repo root at build time. Every page is prerendered,
// so the server never touches these files at runtime (hence the turbopackIgnore hints).

export const DEFAULT_ROOT = process.env.CONTENT_DIR
  ? path.resolve(/*turbopackIgnore: true*/ process.env.CONTENT_DIR)
  : path.resolve(/*turbopackIgnore: true*/ process.cwd(), "..");

export const IMAGE_EXT = [".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif"];
export const ASSET_EXT = [...IMAGE_EXT, ".html"];
export const SKIP_DIRS = new Set(["website", "node_modules", ".git", ".claude", ".next"]);
// Repo paths of images that are unrelated to any note and should not be placed anywhere.
export const IGNORED_IMAGES: string[] = [];

// Note sections hidden on the site (matched against heading text); the markdown files keep them.
export const HIDDEN_SECTIONS = ["Project Architecture"];

const ACRONYMS = ["AI", "API", "CSS", "CSRF", "HTML", "HTTP", "JSON", "LLM", "PWA", "RAG", "SQL", "URL", "XSS", "CoT", "ToT", "FAQ"];
const SPECIAL_DOCS = ["readme", "concept"];

export type Img = { src: string; alt: string };
export type Doc = {
  slug: string;
  title: string;
  description: string;
  category: string; // category title
  categorySlug: string;
  group?: string;
  file: string; // repo-relative path ("" for an image-only folder page)
  body: string;
  images: Img[]; // auto-placed images not linked in the body
  visualizations: string[]; // /content URLs of html files
};
export type Category = { slug: string; title: string; docs: Doc[] };
export type Content = { categories: Category[]; docs: Doc[]; assets: string[] };

const stripNum = (s: string) => s.replace(/^\d+[-_. ]+/, "");
const slugify = (s: string) =>
  stripNum(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const words = (s: string) =>
  stripNum(s)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

export function humanize(name: string) {
  return words(name)
    .map((w) => ACRONYMS.find((a) => a.toLowerCase() === w) ?? w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

const isMd = (f: string) => f.toLowerCase().endsWith(".md");
const isReadme = (f: string) => f.toLowerCase() === "readme.md";
const extOf = (f: string) => path.extname(f).toLowerCase();
export const contentUrl = (rel: string) => "/content/" + rel.split("/").map(encodeURIComponent).join("/");

function listDir(abs: string) {
  return fs
    .readdirSync(/*turbopackIgnore: true*/ abs, { withFileTypes: true })
    .filter((e) => !e.name.startsWith(".") && !SKIP_DIRS.has(e.name))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
}

/** Every servable asset in the repo, as repo-relative posix paths. */
export function listAssets(root = DEFAULT_ROOT): string[] {
  const out: string[] = [];
  const walk = (rel: string) => {
    for (const e of listDir(path.join(/*turbopackIgnore: true*/ root, rel))) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(r);
      else if (ASSET_EXT.includes(extOf(e.name))) out.push(r);
    }
  };
  walk("");
  return out;
}

function splitTitle(raw: string, fallback: string) {
  const m = raw.match(/^\s*#\s+(.+?)\s*#*\s*$/m);
  const first = raw.split("\n").find((l) => /^#{1,6}\s/.test(l));
  if (m && first?.startsWith("# ") && m[1].length <= 60) {
    return { title: m[1].trim(), body: raw.replace(m[0], "").trim() };
  }
  return { title: fallback, body: raw.trim() };
}

// Drops each hidden section from its heading up to the next heading of the same or higher level.
function hideSections(md: string) {
  const lines = md.split("\n");
  const out: string[] = [];
  let skipLevel = 0;
  let fence = false;
  for (const l of lines) {
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    const h = !fence && l.match(/^(#{1,6})\s+(.*)$/);
    if (h && skipLevel && h[1].length <= skipLevel) skipLevel = 0;
    if (h && !skipLevel && HIDDEN_SECTIONS.some((t) => h[2].toLowerCase().includes(t.toLowerCase()))) skipLevel = h[1].length;
    if (!skipLevel) out.push(l);
  }
  return out.join("\n");
}

function describe(body: string) {
  let inFence = false;
  for (const block of body.split(/\n\s*\n/)) {
    const lines = block.split("\n");
    for (const l of lines) if (/^\s*(```|~~~)/.test(l)) inFence = !inFence;
    const first = lines[0].trim();
    if (inFence || /^(```|~~~|#|<|!\[|\||[-*+] |\d+\.|---|___)/.test(first)) continue;
    const text = lines
      .map((l) => l.replace(/^\s*>\s?/, ""))
      .join(" ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length < 20) continue;
    return text.length <= 160 ? text : text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
  }
  return "";
}

export function loadContent(root = DEFAULT_ROOT): Content {
  const assets = listAssets(root);
  const assetSet = new Set(assets);
  const docs: Doc[] = [];
  const byFile = new Map<string, Doc>(); // repo-relative md path → doc
  const byDir = new Map<string, Doc[]>(); // repo-relative dir → docs in that dir (README first)

  const read = (rel: string) => fs.readFileSync(/*turbopackIgnore: true*/ path.join(root, rel), "utf8");
  const add = (doc: Doc, dir: string) => {
    docs.push(doc);
    if (doc.file) byFile.set(doc.file, doc);
    byDir.set(dir, [...(byDir.get(dir) ?? []), doc]);
    return doc;
  };
  const makeDoc = (rel: string, slug: string, cat: Category, group: string | undefined, fallbackTitle: string, forceTitle?: string): Doc => {
    const { title, body } = splitTitle(hideSections(read(rel)), fallbackTitle);
    return {
      slug,
      title: forceTitle ?? title,
      description: describe(body),
      category: cat.title,
      categorySlug: cat.slug,
      group,
      file: rel,
      body,
      images: [],
      visualizations: [],
    };
  };

  const top = listDir(root);
  const categories: Category[] = top
    .filter((e) => e.isDirectory() && /^\d+[-_]/.test(e.name))
    .map((e) => {
      const dir = e.name;
      const cat: Category = { slug: slugify(dir), title: humanize(dir), docs: [] };
      const walk = (rel: string, slugBase: string, group?: string) => {
        const entries = listDir(path.join(/*turbopackIgnore: true*/ root, rel));
        const files = entries.filter((x) => x.isFile() && isMd(x.name));
        const dirs = entries.filter((x) => x.isDirectory());
        const folderTitle = humanize(path.posix.basename(rel));
        const readme = files.find((f) => isReadme(f.name));
        if (readme) add(makeDoc(`${rel}/${readme.name}`, slugBase, cat, group, folderTitle, folderTitle), rel);
        for (const f of files.filter((f) => f !== readme)) {
          const base = f.name.slice(0, -3);
          const special = SPECIAL_DOCS.includes(base.toLowerCase());
          add(
            makeDoc(`${rel}/${f.name}`, `${slugBase}/${slugify(base)}`, cat, group, humanize(special ? path.posix.basename(rel) : base), special ? folderTitle : undefined),
            rel,
          );
        }
        if (!files.length && assets.some((a) => path.posix.dirname(a) === rel && IMAGE_EXT.includes(extOf(a)))) {
          // image-only folder: give it a page so its diagrams still show
          add({ slug: slugBase, title: folderTitle, description: `Diagrams for ${folderTitle}.`, category: cat.title, categorySlug: cat.slug, group, file: "", body: "", images: [], visualizations: [] }, rel);
        }
        for (const d of dirs) walk(`${rel}/${d.name}`, `${slugBase}/${slugify(d.name)}`, group ?? humanize(d.name));
      };
      walk(dir, cat.slug);
      cat.docs = docs.filter((d) => d.categorySlug === cat.slug);
      return cat;
    })
    .filter((c) => c.docs.length);

  // Root markdown: README becomes "Overview" in the first category; other root notes form a "Reference" category.
  const rootMd = top.filter((e) => e.isFile() && isMd(e.name));
  const rootReadme = rootMd.find((e) => isReadme(e.name));
  if (rootReadme && categories[0]) {
    const cat = categories[0];
    const doc = add(makeDoc(rootReadme.name, `${cat.slug}/overview`, cat, undefined, "Overview", "Overview"), "");
    cat.docs.unshift(doc);
    docs.splice(docs.indexOf(doc), 1);
    docs.unshift(doc);
  }
  const extra = rootMd.filter((e) => e !== rootReadme);
  if (extra.length) {
    const cat: Category = { slug: "reference", title: "Reference", docs: [] };
    for (const e of extra) cat.docs.push(add(makeDoc(e.name, `reference/${slugify(e.name.slice(0, -3))}`, cat, undefined, humanize(e.name.slice(0, -3))), ""));
    categories.push(cat);
  }

  // Rewrite links and images in bodies; remember which images each body shows.
  const linked = new Set<string>();
  const resolveRel = (fromFile: string, href: string) => {
    let p = href.split(/[?#]/)[0];
    try {
      p = decodeURIComponent(p);
    } catch {}
    return path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), p)).replace(/\/$/, "");
  };
  const isExternal = (h: string) => /^([a-z]+:|\/\/|#|\/)/i.test(h);
  const docUrlFor = (rel: string) => {
    const d =
      byFile.get(rel) ??
      byFile.get(`${rel}/README.md`) ??
      byFile.get(`${rel}/readme.md`) ??
      (rel === "." ? byFile.get("README.md") : undefined) ??
      // a folder without a README links to its first note
      docs.find((x) => x.file.startsWith(`${rel}/`) || (x.file === "" && byDir.get(rel)?.includes(x)));
    return d && `/docs/${d.slug}`;
  };
  for (const doc of docs) {
    if (!doc.file) continue;
    const asset = (src: string) => {
      if (isExternal(src)) return src;
      const rel = resolveRel(doc.file, src);
      if (!assetSet.has(rel)) return src;
      linked.add(rel);
      doc.images = doc.images.filter((i) => i.src !== contentUrl(rel));
      return contentUrl(rel);
    };
    doc.body = doc.body
      .replace(/(<img\b[^>]*?\ssrc=)(["'])(.*?)\2/gi, (_, pre, q, src) => `${pre}${q}${asset(src)}${q}`)
      .replace(/(!\[[^\]]*\]\()(<[^>]+>|[^)\s]+)/g, (_, pre, src) => pre + asset(src.replace(/^<|>$/g, "")).replace(/ /g, "%20"))
      .replace(/(?<!!)\[([^\]]+)\]\((<[^>]+>|[^)\s]+)([^)]*)\)/g, (all, text, href, rest) => {
        href = href.replace(/^<|>$/g, "");
        if (isExternal(href)) return all;
        const rel = resolveRel(doc.file, href);
        const hash = href.includes("#") ? href.slice(href.indexOf("#")) : "";
        const url = docUrlFor(rel) ?? (assetSet.has(rel) ? contentUrl(rel) : undefined);
        return url ? `[${text}](${url}${hash}${rest})` : text;
      });
  }

  // Auto-place images not linked from markdown, and HTML visualizations.
  const nearest = (dir: string): Doc | undefined => {
    for (let d = dir; ; d = path.posix.dirname(d)) {
      const key = d === "." ? "" : d;
      const list = byDir.get(key);
      if (list?.length) return list.find((x) => isReadme(path.posix.basename(x.file)) || !x.file) ?? list[0];
      if (key === "") return undefined;
    }
  };
  for (const rel of assets) {
    if (IGNORED_IMAGES.includes(rel)) continue;
    const url = contentUrl(rel);
    if (extOf(rel) === ".html") {
      nearest(path.posix.dirname(rel))?.visualizations.push(url);
      continue;
    }
    const imgWords = words(path.posix.basename(rel, path.posix.extname(rel)));
    const alt = humanize(path.posix.basename(rel, path.posix.extname(rel)));
    const matches = docs.filter((d) => d.file && imgWords.length && imgWords.every((w) => words(path.posix.basename(d.file, ".md")).includes(w)));
    const targets = matches.length ? matches : linked.has(rel) ? [] : [nearest(path.posix.dirname(rel))].filter((d): d is Doc => !!d);
    for (const d of targets) if (!d.body.includes(url) && !d.images.some((i) => i.src === url)) d.images.push({ src: url, alt });
  }

  return { categories, docs, assets };
}

let cache: Content | undefined;
export const getContent = () => (cache ??= loadContent());
export const getDoc = (slug: string) => getContent().docs.find((d) => d.slug === slug);
