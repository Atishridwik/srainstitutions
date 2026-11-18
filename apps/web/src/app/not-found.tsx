import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main-content" className="page-content">
      <h1>Page not found</h1>
      <p>This page is unavailable.</p>
      <Link prefetch={false} href="/">Return to SRA International School</Link>
    </main>
  );
}
