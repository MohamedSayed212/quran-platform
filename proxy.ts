import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Keep in sync with lib/i18n/config.ts (proxy bundles separately from the app).
const locales = ["ar", "en"];
const defaultLocale = "ar";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if there is any supported locale in the pathname
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`,
  );

  if (pathnameHasLocale) return;

  // Redirect if there is no locale, e.g. /quran -> /ar/quran
  request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    // Skip internal paths (_next) and static files (favicon.ico, *.svg, ...)
    "/((?!_next|.*\\..*).*)",
  ],
};
