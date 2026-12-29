import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MediaIcon } from "@/components/media-icon";
import { SiteHeader } from "@/components/site-header";
import { TESTFLIGHT_URL } from "@/lib/launch";
import styles from "./beta.module.css";

export const metadata: Metadata = {
  title: "Shizen beta",
  description: "Open your Shizen beta invitation on your iPhone.",
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return [{ feature: "kana" }];
}

export default async function BetaPage({ params }: PageProps<"/beta/[feature]">) {
  const { feature } = await params;
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.exec(feature)?.[0] !== feature) notFound();

  const testFlight = /^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]+$/.exec(TESTFLIGHT_URL.trim())?.[0];

  return (
    <>
      <SiteHeader trackView={false} />
      <main className={styles.page}>
        <div>
          <h1 className={styles.title}>Open the Shizen beta</h1>
          <a className={`store ${styles.openApp}`} href={`shizen://beta/${feature}`}>
            Open Shizen
            <MediaIcon name="external" size={16} />
          </a>
          <div className={styles.help}>
            <p>
              <strong>Need to install or update?</strong>
              {testFlight ? (
                <><a href={testFlight}>Get Shizen in TestFlight</a> on your iPhone.</>
              ) : (
                "On your iPhone, use the TestFlight invitation from the person who shared this link."
              )}
            </p>
            <p>
              <strong>Beta feature didn’t open?</strong>
              Tap the original beta link from Messages or Mail.
            </p>
          </div>
        </div>
        <Image
          src="/assets/shizen-app-icon.png"
          width={60}
          height={60}
          alt="Shizen app icon"
          className={styles.appIcon}
          unoptimized
        />
      </main>
    </>
  );
}
