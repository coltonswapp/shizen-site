import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="foot">
      <span>© 2026 Shizen</span>
      <nav className="foot-links" aria-label="Site">
        <Link href="/scenes">Free scenes</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </nav>
    </footer>
  );
}
