import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContent } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function Home() {
  const { categories, docs } = getContent();
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8 sm:py-16">
      <p className="inline-flex rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
        {docs.length} topics · {categories.length} categories
      </p>
      <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">{SITE.name}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{SITE.description}</p>
      <Link
        href={`/docs/${docs[0].slug}`}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
      >
        Start reading <ArrowRight className="size-4" aria-hidden />
      </Link>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <section key={c.slug} className="rounded-xl border border-border bg-surface/60 p-5">
            <h2 className="text-sm font-semibold">{c.title}</h2>
            <ul className="mt-3 space-y-1.5">
              {c.docs.map((d) => (
                <li key={d.slug}>
                  <Link href={`/docs/${d.slug}`} className="text-sm text-muted hover:text-accent">
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
