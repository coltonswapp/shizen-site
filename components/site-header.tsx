import Link from "next/link";
import { Cta } from "@/components/cta";

export function SiteHeader() {
  return (
    <header className="top">
      <Link className="mark" href="/">
        Shizen
      </Link>
      <Cta placement="header" />
    </header>
  );
}
