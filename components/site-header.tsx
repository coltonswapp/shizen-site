import Link from "next/link";
import type { ReactNode } from "react";
import { Cta } from "@/components/cta";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader({ home = false, current, brandHref = "/", brandIcon, navigation, trackView = true }: {
  home?: boolean;
  current?: "/scenes" | "/feed";
  brandHref?: string;
  brandIcon?: ReactNode;
  navigation?: ReactNode;
  trackView?: boolean;
}) {
  return (
    <header className="top">
      <Link className="mark" href={brandHref}>
        {brandIcon}
        Shizen
      </Link>
      {navigation ?? <SiteNav home={home} current={current} />}
      <Cta placement="header" trackView={trackView} />
    </header>
  );
}
