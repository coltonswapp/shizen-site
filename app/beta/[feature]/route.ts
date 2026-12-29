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
       <p>Already have Shizen on your iPhone? Open it to activate this beta feature.</p>
       <a class="open-app" href="shizen://beta/${feature}">Open Shizen</a>
       <p>If you need the app or the feature doesn’t open, install or update Shizen in TestFlight, then try again.</p>
       ${testFlight
         ? `<a href="${testFlight}">Get Shizen in TestFlight</a>`
         : "<p>Use the TestFlight invitation from the person who sent you this link.</p>"}
       <p>You can also tap the original beta link from Messages or Mail.</p>`
    : `<h1>This beta link is invalid</h1>
       <p>Open the original link or ask the sender for a new one.</p>`;

  // Serve the fallback without the marketing layout or client analytics.
  return new Response(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Shizen beta</title>
  <style>
    body { margin: 0; background: #f7f5ef; color: #292720; font: 1rem/1.55 system-ui, sans-serif; }
    main { box-sizing: border-box; max-width: 34rem; margin: 12vh auto 0; padding: 1.5rem; }
    h1 { margin: .35em 0; font-size: clamp(2rem, 7vw, 3rem); line-height: 1.1; }
    a { color: inherit; font-weight: 650; text-underline-offset: .18em; }
    .open-app { display: inline-block; padding: .75rem 1rem; background: #ffdc63; border-radius: .6rem; text-decoration: none; }
    a:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  </style>
</head>
<body><main><span>Shizen</span>${content}</main></body>
</html>`, {
    status: validSlug ? 200 : 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}
