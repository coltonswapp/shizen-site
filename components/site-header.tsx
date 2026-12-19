import Link from "next/link";
import { Cta } from "@/components/cta";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader({ current }: { current?: "/scenes" }) {
  return (
    <header className="top">
      <Link className="mark" href="/">
        Shizen
      </Link>
      <SiteNav current={current} />
      <Cta placement="header" />
    </header>
  );
}
