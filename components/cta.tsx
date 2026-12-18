"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { LAUNCH_STAGE, ctaDestination, type CtaPlacement } from "@/lib/launch";
import { WaitlistForm, openWaitlist } from "@/components/waitlist";

// The only call-to-action component. Every "get the app" prompt on the site is a
// <Cta>, so flipping LAUNCH_STAGE in lib/launch.ts changes all of them.
//
// variant
//   button  a yellow pill (header, hero, close, sticky bar)
//   line    one quiet sentence with a link (under the scene player)
//   block   the full prompt (/app, end of scene, saved word): the waitlist form,
//           or on desktop a QR code and on iPhone the App Store button

type Variant = "button" | "line" | "block";

const BUTTON_LABEL = {
  waitlist: "Join the waitlist",
  testflight: "Join the beta",
  appstore: "Download on the App Store",
} as const;

export function Cta({
  placement,
  variant = "button",
  className,
  children,
  trackView = true,
}: {
  placement: CtaPlacement;
  variant?: Variant;
  className?: string;
  /** For variant="line": the sentence around the link. */
  children?: ReactNode;
  /** Off for CTAs that start hidden (e.g. the header pill), so cta_view means "seen". */
  trackView?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const stage = LAUNCH_STAGE;
  const href = ctaDestination(placement);

  useEffect(() => {
    const el = ref.current;
    if (!trackView || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        track("cta_view", { placement, stage, variant });
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [placement, stage, variant, trackView]);

  function onClick(event: MouseEvent, via: "button" | "link" | "badge") {
    track("cta_click", { placement, stage, variant, via });
    if (href) {
      track(
        "app_store_click",
        { placement, stage, destination: stage === "appstore" ? "app_store" : "testflight" },
        { beacon: true }
      );
    } else {
      event.preventDefault();
      openWaitlist();
    }
  }

  const classes = (base: string) => [base, className].filter(Boolean).join(" ");

  if (variant === "line") {
    const label = stage === "waitlist" ? "Join the waitlist" : "Get Shizen for iPhone";
    return (
      <p ref={ref as React.RefObject<HTMLParagraphElement>} className={classes("cta-line")} data-stage={stage}>
        {children}{children ? " " : null}
        {href ? (
          <a href={href} onClick={(e) => onClick(e, "link")}>{label}</a>
        ) : (
          <button type="button" className="link" onClick={(e) => onClick(e, "link")}>{label}</button>
        )}
      </p>
    );
  }

  if (variant === "block") {
    return (
      <div ref={ref as React.RefObject<HTMLDivElement>} className={classes("cta-block")} data-stage={stage}>
        {href ? (
          <>
            <figure className="cta-qr">
              {/* Built by app/qr/[placement]/route.ts with a "_qr" campaign token. */}
              <img src={`/qr/${placement}`} width="160" height="160" alt="QR code to get Shizen on iPhone" />
              <figcaption>Scan with your iPhone camera.</figcaption>
            </figure>
            <a className="store cta-badge" href={href} onClick={(e) => onClick(e, "badge")}>
              {BUTTON_LABEL[stage]}
            </a>
          </>
        ) : (
          <WaitlistForm onAttempt={() => track("cta_click", { placement, stage, variant, via: "form" })} />
        )}
      </div>
    );
  }

  return href ? (
    <a
      ref={ref as React.RefObject<HTMLAnchorElement>}
      className={classes("store")}
      href={href}
      data-stage={stage}
      onClick={(e) => onClick(e, "button")}
    >
      {BUTTON_LABEL[stage]}
    </a>
  ) : (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      className={classes("store")}
      data-stage={stage}
      onClick={(e) => onClick(e, "button")}
    >
      {BUTTON_LABEL[stage]}
    </button>
  );
}
