// Rehype plugin: GitHub-style heading ids, so note links like `README.md#2-classification` land on the heading.
type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] };

const text = (n: Node): string => (n.type === "text" ? (n.value ?? "") : (n.children ?? []).map(text).join(""));

export function githubSlug(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

export default function rehypeHeadingIds() {
  return (tree: Node) => {
    const seen = new Map<string, number>();
    const walk = (n: Node) => {
      if (n.type === "element" && /^h[1-6]$/.test(n.tagName ?? "") && !n.properties?.id) {
        const base = githubSlug(text(n));
        const count = seen.get(base) ?? 0;
        seen.set(base, count + 1);
        n.properties = { ...n.properties, id: count ? `${base}-${count}` : base };
      }
      n.children?.forEach(walk);
    };
    walk(tree);
  };
}
