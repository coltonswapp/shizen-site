import { NextResponse, type NextRequest } from "next/server";
import { hasGrammarPage } from "@/lib/grammar-pages";
import { getScene } from "@/lib/scenes";

// Check content slugs before Cache Components starts streaming the page shell.
// Otherwise a first request for an unknown slug can answer 200 before notFound().
export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/");
  const grammar = segments[1] === "learn";
  let slug: string;
  try {
    slug = decodeURIComponent(segments[grammar ? 3 : 2] ?? "");
  } catch {
    return NextResponse.rewrite(new URL("/_scene-not-found", request.url));
  }
  if (grammar ? hasGrammarPage(slug) : getScene(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_scene-not-found", request.url));
}

export const config = {
  matcher: ["/scenes/:slug", "/learn/grammar/:slug"],
};
