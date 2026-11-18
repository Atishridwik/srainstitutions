"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="page-content">
      <h1>Something went wrong</h1>
      <p>Please try loading this page again.</p>
      <button onClick={reset}>Try again</button>
      <Link prefetch={false} href="/">Return home</Link>
    </main>
  );
}
