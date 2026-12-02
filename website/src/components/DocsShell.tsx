"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Command } from "cmdk";
import { ChevronRight, MessageSquareText, Moon, PanelLeft, Search, Sun, X } from "lucide-react";

export type NavDoc = { slug: string; title: string; group?: string };
export type NavCategory = { slug: string; title: string; docs: NavDoc[] };

const noop = () => () => {};
const useModKey = () =>
  useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"),
    () => "Ctrl",
  );

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));

// Every typed word must appear somewhere in the item (cmdk's default fuzzy match is too loose).
const filter = (value: string, search: string, keywords?: string[]) => {
  const hay = [value, ...(keywords ?? [])].join(" ").toLowerCase();
  return search.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w)) ? 1 : 0;
};

export default function DocsShell({ siteName, nav, children }: { siteName: string; nav: NavCategory[]; children: React.ReactNode }) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const router = useRouter();
  const mod = useModKey();

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) setDesktopOpen((o) => !o);
    else setMobileOpen((o) => !o);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.code === "KeyK") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (mod && e.code === "KeyB") {
        e.preventDefault();
        toggleSidebar();
      } else if (e.code === "Slash" && !mod && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        if (e.shiftKey) toggleSidebar();
        else setSearchOpen(true);
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const sidebar = (onClose?: () => void) => (
    <div className="flex h-full w-64 flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <Link href="/" onClick={onClose} className="flex items-center gap-2 text-sm font-semibold">
          <MessageSquareText className="size-4 text-accent" aria-hidden />
          <span className="truncate">{siteName}</span>
        </Link>
        {onClose && (
          <button onClick={onClose} aria-label="Close sidebar" className="rounded-md p-1.5 hover:bg-surface">
            <X className="size-4" />
          </button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto py-2" aria-label="Topics">
        {nav.map((c) => (
          <SidebarCategory key={c.slug} category={c} onNavigate={onClose} />
        ))}
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* desktop sidebar: width animates, inner wrapper keeps its width so content doesn't reflow */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 overflow-hidden border-border bg-surface/40 transition-[width,visibility] duration-300 lg:block ${
          desktopOpen ? "w-64 border-r" : "invisible w-0"
        }`}
        aria-hidden={!desktopOpen}
      >
        {sidebar()}
      </aside>

      {/* mobile drawer */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 lg:hidden ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 border-r border-border bg-background transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "invisible -translate-x-full"
        }`}
        inert={!mobileOpen}
        aria-label="Sidebar"
      >
        {sidebar(() => setMobileOpen(false))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
          <button onClick={toggleSidebar} aria-label="Toggle sidebar" title="Toggle sidebar (Shift+/)" className="rounded-md p-2 hover:bg-surface">
            <PanelLeft className="size-4" />
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm text-muted hover:text-foreground"
          >
            <Search className="size-4" aria-hidden />
            <span className="flex-1 text-left">Search topics…</span>
            <kbd className="rounded border border-border px-1.5 font-mono text-[11px]">{mod} K</kbd>
          </button>
          <div className="flex-1" />
          <button
            onClick={() => {
              const dark = document.documentElement.classList.toggle("dark");
              try {
                localStorage.setItem("theme", dark ? "dark" : "light");
              } catch {}
            }}
            aria-label="Toggle theme"
            className="rounded-md p-2 hover:bg-surface"
          >
            <Sun className="hidden size-4 dark:block" />
            <Moon className="size-4 dark:hidden" />
          </button>
        </header>
        <main className="flex-1">{children}</main>
      </div>

      <Command.Dialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        label="Search topics"
        filter={filter}
        className="overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search className="size-4 text-muted" aria-hidden />
          <Command.Input placeholder="Search topics…" className="h-12 flex-1 bg-transparent text-sm outline-none" />
        </div>
        <Command.List className="max-h-[60vh] overflow-y-auto p-2">
          <Command.Empty className="p-6 text-center text-sm text-muted">No topics found.</Command.Empty>
          {nav.map((c) => (
            <Command.Group key={c.slug} heading={c.title}>
              {c.docs.map((d) => (
                <Command.Item
                  key={d.slug}
                  value={d.slug}
                  keywords={[d.title, c.title, d.group ?? ""]}
                  onSelect={() => {
                    setSearchOpen(false);
                    router.push(`/docs/${d.slug}`);
                  }}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-sm"
                >
                  <span className="truncate">{d.title}</span>
                  {d.group && <span className="shrink-0 text-xs text-muted">{d.group}</span>}
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
      </Command.Dialog>
    </div>
  );
}

function SidebarCategory({ category, onNavigate }: { category: NavCategory; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = category.docs.some((d) => pathname === `/docs/${d.slug}`);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = toggled ?? isActive;
  const id = `cat-${category.slug}`;

  const items = category.docs.map((d, i) => ({ d, heading: d.group && d.group !== category.docs[i - 1]?.group ? d.group : undefined }));

  return (
    <div className="border-b border-border/60">
      <button
        onClick={() => setToggled(!open)}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[13px] font-semibold hover:bg-surface"
      >
        {category.title}
        <ChevronRight className={`size-4 text-muted transition-transform duration-300 ${open ? "rotate-90" : ""}`} aria-hidden />
      </button>
      <div
        id={id}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        inert={!open}
      >
        <ul className="overflow-hidden">
          {items.map(({ d, heading }) => {
            const active = pathname === `/docs/${d.slug}`;
            return (
              <li key={d.slug}>
                {heading && <p className="px-6 pt-2 pb-1 text-[11px] font-medium tracking-wide text-muted [font-variant:small-caps]">{heading}</p>}
                <Link
                  href={`/docs/${d.slug}`}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`mx-2 mb-0.5 block rounded-md px-4 py-1.5 text-[13px] ${
                    active ? "bg-accent/15 font-medium text-accent" : "text-muted hover:bg-surface hover:text-foreground"
                  }`}
                >
                  {d.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
