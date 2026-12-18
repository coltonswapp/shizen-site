import qrcode from "qrcode-generator";
import { CTA_PLACEMENTS, LAUNCH_STAGE, ctaDestination, type CtaPlacement } from "@/lib/launch";

// QR codes for the desktop CTA block, built at build time: /qr/<placement>.
// Each one encodes that placement's link with a "_qr" campaign token, so scans
// show up separately in App Store Connect. No QR codes exist in the waitlist stage.

export function generateStaticParams() {
  if (LAUNCH_STAGE === "waitlist") return [];
  return CTA_PLACEMENTS.map((placement) => ({ placement }));
}

function qrSvg(text: string) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  const margin = 2;
  let path = "";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (qr.isDark(row, col)) path += `M${col + margin} ${row + margin}h1v1h-1z`;
    }
  }
  const box = size + margin * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges"><rect width="${box}" height="${box}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}

export async function GET(_request: Request, { params }: RouteContext<"/qr/[placement]">) {
  const { placement } = await params;
  const destination = (CTA_PLACEMENTS as readonly string[]).includes(placement)
    ? ctaDestination(placement as CtaPlacement, { qr: true })
    : null;
  if (!destination) return new Response("Not found", { status: 404 });

  return new Response(qrSvg(destination), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
