import type { Metadata } from "next";
import { Cta } from "@/components/cta";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LAUNCH_STAGE } from "@/lib/launch";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Get Shizen for iPhone",
  description:
    "Shizen is an iPhone app for understanding spoken Japanese: 170+ voiced conversations, every word tappable, N5 to N3.",
  path: "/app",
});

const COPY = {
  waitlist: {
    kicker: "Coming to iPhone",
    lede: "170+ everyday conversations at full speed, with every word tappable. Leave your email and we’ll write the day it’s out.",
  },
  testflight: {
    kicker: "Public beta",
    lede: "170+ everyday conversations at full speed, with every word tappable. Join the beta on TestFlight.",
  },
  appstore: {
    kicker: "On the App Store",
    lede: "170+ everyday conversations at full speed, with every word tappable.",
  },
} as const;

export default function AppPage() {
  const copy = COPY[LAUNCH_STAGE];
  return (
    <>
      <SiteHeader />
      <main className="hero app-page">
        <div className="copy">
          <p className="kicker">{copy.kicker}</p>
          <h1>Shizen for iPhone</h1>
          <p className="lede">{copy.lede}</p>
          <Cta placement="app_page" variant="block" />
        </div>
        <div className="device">
          <img
            className="app-shot"
            src="/assets/screens/lesson-path.webp"
            width="780"
            height="1571"
            alt="Shizen home screen showing a unit’s lesson path, with one lesson finished, one in progress, and two locked"
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
