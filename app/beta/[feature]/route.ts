import { TESTFLIGHT_URL } from "@/lib/launch";

function testFlightJoinURL() {
  // Only render the configured link if it is an Apple TestFlight invitation.
  const match = /^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]+$/.exec(TESTFLIGHT_URL.trim());
  return match?.[0];
}

export async function GET(_request: Request, context: RouteContext<"/beta/[feature]">) {
  const { feature } = await context.params;
  const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.exec(feature)?.[0] === feature;
  const testFlight = testFlightJoinURL();
  const content = validSlug
    ? `<h1>Open the Shizen beta</h1>
       <a class="open-app" href="shizen://beta/${feature}">Open Shizen</a>
       <div class="help">
         <p><strong>Need to install or update?</strong>${testFlight
           ? `<a href="${testFlight}">Get Shizen in TestFlight</a> on your iPhone.`
           : "On your iPhone, use the TestFlight invitation from the person who shared this link."}</p>
         <p><strong>Beta feature didn’t open?</strong>Tap the original beta link from Messages or Mail.</p>
       </div>`
    : `<h1>This beta link is invalid</h1>
       <p class="message">Open the original link or ask the sender for a new one.</p>`;

  // Serve the fallback without the marketing layout or client analytics.
  return new Response(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Shizen beta</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #fff;
      color: #000;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", system-ui, sans-serif;
      letter-spacing: -.022em;
      -webkit-font-smoothing: antialiased;
    }
    .page {
      display: grid;
      grid-template-rows: 1fr auto;
      gap: 32px;
      min-height: 100svh;
      max-width: 30rem;
      margin: 0 auto;
      padding: 40px 24px max(28px, env(safe-area-inset-bottom));
    }
    main { align-self: center; text-align: center; }
    h1 {
      margin: 0 auto 24px;
      max-width: 12ch;
      font-size: clamp(2.25rem, 9vw, 3.5rem);
      line-height: 1.04;
      letter-spacing: -.055em;
      text-wrap: balance;
    }
    a { color: #000; font-weight: 600; text-underline-offset: .18em; }
    a:focus-visible { outline: 2px solid #007aff; outline-offset: 3px; }
    .open-app {
      display: inline-grid;
      place-items: center;
      min-height: 52px;
      min-width: 10rem;
      padding: 0 24px;
      border-radius: 999px;
      background: linear-gradient(155deg, #ffe66a 0%, #ffd21b 40%, #ffcc00 75%, #ffd948 100%);
      box-shadow: 0 3px 9px #91700020, inset 0 1px 1px #fff8, inset 0 -1px 2px #b58c0030;
      text-decoration: none;
    }
    .open-app:hover { background: #f0c000; }
    .open-app:active { transform: scale(.98); }
    .help {
      margin: 36px auto 0;
      padding: 2px 16px;
      border-radius: 22px;
      background: #f2f2f2;
      text-align: left;
    }
    .help p, .message { color: #54545b; font-size: .9375rem; line-height: 1.45; }
    .help p { margin: 0; padding: 12px 0; }
    .help p + p { border-top: 1px solid #dedee3; }
    .help strong { display: block; margin-bottom: 2px; color: #000; font-weight: 600; }
    .app-icon { display: block; width: 60px; height: 60px; margin: 0 auto; border-radius: 14px; }
    @media (prefers-contrast: more), (prefers-reduced-transparency: reduce) {
      .open-app { background: #ffcc00; }
    }
  </style>
</head>
<body>
  <div class="page">
    <main>${content}</main>
    <footer><img class="app-icon" src="/assets/shizen-app-icon.png" width="60" height="60" alt="Shizen app icon"></footer>
  </div>
</body>
</html>`, {
    status: validSlug ? 200 : 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}
