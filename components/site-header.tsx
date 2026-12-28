import Link from "next/link";
import type { ReactNode } from "react";
import { Cta } from "@/components/cta";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader({ current, brandHref = "/", brandIcon, navigation, trackView = true }: {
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
      {navigation ?? <SiteNav current={current} />}
      <Cta placement="header" trackView={trackView} />
    </header>
  );
}
