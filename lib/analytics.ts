// The only file that imports PostHog. Everything else calls `track()`.
//
// Privacy (matches content/privacy.html): cookieless mode, so nothing is stored
// in the browser; no autocapture, session recording, surveys, heatmaps or
// feature flags. Page views come from PostHog's history_change capture, which
// covers the first load and App Router navigations.
//
// Sends only from the production host. To test locally, set
// NEXT_PUBLIC_ANALYTICS_DEBUG=1; those events carry `is_debug: true`, like the
// app's debug builds, so they can be filtered out.

import posthog from "posthog-js";

/** Public project key (safe in the browser). Same PostHog project as the iOS app. */
const POSTHOG_KEY = "phc_owrOu2TKhnbINRtncNLKyqeTmzRXOciZJ44dZUMuRQa";
const POSTHOG_HOST = "https://us.i.posthog.com";
const PRODUCTION_HOST = "shizenapp.com";

/** Every event the site sends. Add new names here first. */
export type AnalyticsEvent =
  | "cta_view"
  | "cta_click"
  | "app_store_click"
  | "scene_view"
  | "scene_play"
  | "line_replay"
  | "word_inspect"
  | "scene_complete"
  | "grammar_example_play"
  | "web_vital";

export type AnalyticsProps = Record<string, string | number | boolean | null | undefined>;

let enabled = false;

function isDebug() {
  return process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "1";
}

/** Called once from instrumentation-client.ts, before the page is interactive. */
export function initAnalytics() {
  if (typeof window === "undefined" || enabled) return;
  const debug = isDebug();
  if (window.location.hostname !== PRODUCTION_HOST && !debug) return;

  try {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      defaults: "2026-08-30",
      cookieless_mode: "always",
      capture_pageview: "history_change",
      capture_pageleave: false,
      autocapture: false,
      rageclick: false,
      capture_dead_clicks: false,
      capture_heatmaps: false,
      capture_exceptions: false,
      capture_performance: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_web_experiments: true,
      advanced_disable_flags: true,
      disable_external_dependency_loading: true,
      person_profiles: "never",
    });
    posthog.register({ source: "web", ...(debug ? { is_debug: true } : {}) });
    enabled = true;
  } catch {
    // Analytics must never break the page.
  }
}

/**
 * `beacon` sends right away with navigator.sendBeacon, for clicks that leave the
 * page (App Store, TestFlight), where a batched event would be lost.
 */
export function track(event: AnalyticsEvent, props?: AnalyticsProps, { beacon = false } = {}) {
  if (typeof window === "undefined") return;
  const pagePath = typeof props?.page_path === "string" ? props.page_path : window.location.pathname;
  const sceneSlug = /^\/scenes\/([^/]+)$/.exec(pagePath)?.[1];
  const grammarSlug = /^\/learn\/grammar\/([^/]+)$/.exec(pagePath)?.[1];
  const properties = {
    ...props,
    page_path: pagePath,
    ...(sceneSlug ? { scene_slug: sceneSlug } : {}),
    ...(grammarSlug ? { grammar_slug: grammarSlug } : {}),
  };
  if (isDebug()) console.debug("[analytics]", event, properties);
  if (!enabled) return;
  try {
    posthog.capture(event, properties, beacon ? { transport: "sendBeacon", send_instantly: true } : undefined);
  } catch {
    // Ignore: a lost event is better than a broken click.
  }
}
