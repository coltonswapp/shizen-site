import Link from "next/link";

/** Main homepage sections, in page order. */
const SECTIONS = [
  ["#stage", "Demo"],
  ["#feed", "Feed"],
  ["#moves", "How it works"],
] as const;

/** The title bar's links, the same on every page. On the homepage the sections are in-page anchors. */
export function SiteNav({ home = false, current }: { home?: boolean; current?: "/scenes" | "/feed" }) {
  return (
    <nav className="nav" aria-label="Main">
      {SECTIONS.map(([hash, label]) =>
        hash === "#feed" && current === "/feed"
          ? <Link key={hash} href="/feed" aria-current="page">{label}</Link>
          : home ? <a key={hash} href={hash}>{label}</a> : <Link key={hash} href={`/${hash}`}>{label}</Link>
      )}
      <Link className="nav-destination" href="/scenes" aria-current={current === "/scenes" ? "page" : undefined}>Free scenes</Link>
    </nav>
  );
}
