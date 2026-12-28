// One switch for every call to action on the site. Flip LAUNCH_STAGE (or set
// NEXT_PUBLIC_LAUNCH_STAGE for a preview build) and every <Cta> follows.
//
//   waitlist   → email form (the app isn't out yet)
//   testflight → TestFlight beta link
//   appstore   → App Store badge on iPhone, QR code on desktop
//
// A stage whose link is still empty falls back to "waitlist", so a half-filled
// config can never ship a dead button.

export type LaunchStage = "waitlist" | "testflight" | "appstore";

const REQUESTED_STAGE: LaunchStage = "waitlist";

/** Numeric App Store id, e.g. "6740000000". Empty until the listing exists. Also turns on the Smart App Banner. */
export const APP_STORE_ID = process.env.NEXT_PUBLIC_APP_STORE_ID ?? "";

/** Provider token ("pt") from App Store Connect → App Analytics → Campaigns. */
export const APP_STORE_PROVIDER_TOKEN = process.env.NEXT_PUBLIC_APP_STORE_PROVIDER_TOKEN ?? "";

/** Public TestFlight invite, e.g. "https://testflight.apple.com/join/XXXXXXXX". */
export const TESTFLIGHT_URL = process.env.NEXT_PUBLIC_TESTFLIGHT_URL ?? "";

/** Where a CTA sits. Also the App Store campaign token ("ct"), so keep these short and stable. */
export const CTA_PLACEMENTS = [
  "header",
  "hero",
  "close",
  "app_page",
  "player_line",
  "word_save",
  "scene_end",
  "grammar_end",
  "sticky_bar",
  "ask_later",
] as const;
export type CtaPlacement = (typeof CTA_PLACEMENTS)[number];

function parseStage(value: string | undefined): LaunchStage | undefined {
  return value === "waitlist" || value === "testflight" || value === "appstore" ? value : undefined;
}

function resolveStage(requested: LaunchStage): LaunchStage {
  if (requested === "appstore" && !APP_STORE_ID) return "waitlist";
  if (requested === "testflight" && !TESTFLIGHT_URL) return "waitlist";
  return requested;
}

export const LAUNCH_STAGE: LaunchStage = resolveStage(
  parseStage(process.env.NEXT_PUBLIC_LAUNCH_STAGE) ?? REQUESTED_STAGE
);

/**
 * App Store link that App Store Connect attributes to this placement.
 * `qr` marks scans separately (e.g. ct=hero_qr), since a scan can't be tracked on the web.
 */
export function appStoreUrl(placement: CtaPlacement, { qr = false } = {}) {
  const url = new URL(`https://apps.apple.com/app/apple-store/id${APP_STORE_ID}`);
  if (APP_STORE_PROVIDER_TOKEN) url.searchParams.set("pt", APP_STORE_PROVIDER_TOKEN);
  url.searchParams.set("ct", qr ? `${placement}_qr` : placement);
  url.searchParams.set("mt", "8");
  return url.toString();
}

/** Where the CTA sends someone in the current stage, or null for the waitlist form. */
export function ctaDestination(placement: CtaPlacement, { qr = false } = {}) {
  if (LAUNCH_STAGE === "appstore") return appStoreUrl(placement, { qr });
  if (LAUNCH_STAGE === "testflight") return TESTFLIGHT_URL;
  return null;
}
