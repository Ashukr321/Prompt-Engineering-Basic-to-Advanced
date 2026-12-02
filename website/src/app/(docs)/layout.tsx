import DocsShell, { type NavCategory } from "@/components/DocsShell";
import { getContent } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const nav: NavCategory[] = getContent().categories.map((c) => ({
    slug: c.slug,
    title: c.title,
    docs: c.docs.map(({ slug, title, group }) => ({ slug, title, group })),
  }));
  return (
    <DocsShell siteName={SITE.name} nav={nav}>
      {children}
    </DocsShell>
  );
}
