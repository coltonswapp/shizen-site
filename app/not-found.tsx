import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { pageMetadata } from "@/lib/site";

// No canonical, og:url or robots tag: the URL is whatever was mistyped, and
// Next.js already marks not-found responses noindex.
const { openGraph, ...base } = pageMetadata({
  title: "Page not found",
  description: "That page isn’t on shizenapp.com.",
  path: "/",
});

export const metadata: Metadata = {
  ...base,
  alternates: { canonical: null },
  openGraph: { ...openGraph, url: undefined },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="missing">
        <p className="kicker">404</p>
        <h1>This page isn’t here.</h1>
        <p>The link may be old, or the address might be a typo.</p>
        <p>
          <Link href="/">Back to shizenapp.com</Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
