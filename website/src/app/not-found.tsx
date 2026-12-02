import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold tracking-[0.2em] text-accent uppercase">404</p>
        <h1 className="mt-3 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-muted">That topic doesn&apos;t exist. Try the search on the home page.</p>
        <Link href="/" className="mt-6 inline-flex rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90">
          Back to home
        </Link>
      </div>
    </main>
  );
}
