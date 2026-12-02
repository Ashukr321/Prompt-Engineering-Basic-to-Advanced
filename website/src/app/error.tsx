"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold tracking-[0.2em] text-red-500 uppercase">Error</p>
        <h1 className="mt-3 text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted">Try again, or head back to the home page.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={reset} className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90">
            Try again
          </button>
          <Link href="/" className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
