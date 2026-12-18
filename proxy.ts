import { NextResponse, type NextRequest } from "next/server";
import { getScene } from "@/lib/scenes";

// Unknown scene slugs get a real 404. With Cache Components the scene page's
// shell starts streaming before notFound() runs, which would answer 200.
export function proxy(request: NextRequest) {
  const slug = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  if (getScene(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_scene-not-found", request.url));
}

export const config = {
  matcher: "/scenes/:slug",
};
