import Link from "next/link";

export function SiteNav({ current }: { current?: "/scenes" | "/feed" }) {
  return (
    <nav className="nav" aria-label="Main">
      <Link href="/#breakdown">Demo</Link>
      <Link href="/feed" aria-current={current === "/feed" ? "page" : undefined}>Feed</Link>
      <Link href="/#method">How it works</Link>
      <Link className="nav-destination" href="/scenes" aria-current={current === "/scenes" ? "page" : undefined}>Free scenes</Link>
    </nav>
  );
}
