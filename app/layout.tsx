import type { Metadata } from "next";
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  SITE_NAME,
  SITE_URL,
  pageMetadata,
} from "@/lib/site";
import { WaitlistDialog } from "@/components/waitlist";
import { WebVitals } from "@/components/web-vitals";
import { SiteFooter } from "@/components/site-footer";
import { GlassRefraction } from "@/components/glass-refraction";
import { APP_STORE_ID, LAUNCH_STAGE } from "@/lib/launch";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMetadata({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    absoluteTitle: HOME_TITLE,
  }),
  title: {
    default: HOME_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  // Smart App Banner on iPhone Safari, once the App Store listing exists.
  ...(APP_STORE_ID ? { itunes: { appId: APP_STORE_ID } } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <GlassRefraction />
        {children}
        <SiteFooter />
        <WebVitals />
        {LAUNCH_STAGE === "waitlist" && <WaitlistDialog />}
      </body>
    </html>
  );
}
