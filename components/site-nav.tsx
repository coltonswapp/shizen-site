import Link from "next/link";

/** Homepage sections, in page order. */
const SECTIONS = [
  ["#stage", "Demo"],
  ["#feed", "Feed"],
  ["#moves", "Method"],
  ["#in-the-app", "Stats"],
  ["#places-title", "Conversations"],
] as const;

/** The title bar's links, the same on every page. On the homepage the sections are in-page anchors. */
export function SiteNav({ home = false, current }: { home?: boolean; current?: "/scenes" }) {
  return (
    <nav className="nav" aria-label="Main">
      {SECTIONS.map(([hash, label]) =>
        home ? <a key={hash} href={hash}>{label}</a> : <Link key={hash} href={`/${hash}`}>{label}</Link>
      )}
      <Link href="/scenes" aria-current={current === "/scenes" ? "page" : undefined}>Free scenes</Link>
    </nav>
  );
}
