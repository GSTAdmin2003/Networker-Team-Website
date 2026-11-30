import { NextResponse, type NextRequest } from "next/server";
import { localeFromPath, LOCALE_HEADER } from "@/lib/i18n/request";

// Tags every page request with its locale so the global 404 page (which
// gets no params) can render in the visitor's language.
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, localeFromPath(request.nextUrl.pathname));
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Pages only: skip Next internals and files with an extension.
  matcher: ["/((?!_next/|.*\\.[^/]+$).*)"],
};
