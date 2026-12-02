import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Markdown from "@/components/Markdown";
import { getContent, getDoc } from "@/lib/content";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  return getContent().docs.map((d) => ({ slug: d.slug.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) return {};
  const title = `${doc.title} — ${doc.category}`;
  const description = doc.description || SITE.description;
  return {
    title,
    description,
    alternates: { canonical: `/docs/${doc.slug}` },
    openGraph: { type: "article", title, description, url: `/docs/${doc.slug}`, siteName: SITE.name },
    twitter: { card: "summary", title, description },
  };
}

export default async function DocPage({ params }: Props) {
  const slug = (await params).slug.join("/");
  const doc = getDoc(slug);
  if (!doc) notFound();
  const { docs } = getContent();
  const i = docs.indexOf(doc);
  const prev = docs[i - 1];
  const next = docs[i + 1];
  const empty = !doc.body && !doc.images.length && !doc.visualizations.length;

  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-foreground">
          {SITE.shortName}
        </Link>
        {[doc.category, doc.group].filter(Boolean).map((c) => (
          <span key={c} className="flex items-center gap-1">
            <ChevronRight className="size-3" aria-hidden /> {c}
          </span>
        ))}
        <ChevronRight className="size-3" aria-hidden />
        <span className="text-foreground">{doc.title}</span>
      </nav>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{doc.title}</h1>
      {doc.description && <p className="mt-2 text-sm text-muted">{doc.description}</p>}

      <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert prose-pre:overflow-x-auto prose-img:rounded-lg prose-headings:scroll-mt-20">
        {empty ? <p className="text-muted italic">This topic is still being written.</p> : <Markdown>{doc.body}</Markdown>}

        {doc.images.map((img) => (
          <figure key={img.src}>
            {/* eslint-disable-next-line @next/next/no-img-element -- repo diagrams of unknown size */}
            <img src={img.src} alt={img.alt} loading="lazy" className="mx-auto" />
            <figcaption className="text-center">{img.alt}</figcaption>
          </figure>
        ))}

        {doc.visualizations.map((src) => (
          <figure key={src} className="not-prose my-8">
            <iframe src={src} sandbox="allow-scripts" title={`Visualization: ${doc.title}`} className="h-[480px] w-full rounded-lg border border-border bg-white" />
            <a href={src} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:underline">
              <Maximize2 className="size-3.5" aria-hidden /> Open full screen
            </a>
          </figure>
        ))}
      </div>

      <nav className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2" aria-label="Pagination">
        {prev ? (
          <Link href={`/docs/${prev.slug}`} className="rounded-xl border border-border p-4 hover:border-accent">
            <span className="flex items-center gap-1 text-xs text-muted">
              <ChevronLeft className="size-3" aria-hidden /> Previous
            </span>
            <span className="mt-1 block text-sm font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/docs/${next.slug}`} className="rounded-xl border border-border p-4 text-right hover:border-accent">
            <span className="flex items-center justify-end gap-1 text-xs text-muted">
              Next <ChevronRight className="size-3" aria-hidden />
            </span>
            <span className="mt-1 block text-sm font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
