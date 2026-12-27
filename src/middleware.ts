import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  apiAuthPrefix,
  authRoutes,
  DEFAULT_LOGIN_REDIRECT,
  protectedRoutePrefixes,
  publicRoutes,
  routes,
} from "./routes";

function matchesExactRoute(pathname: string, route: string) {
  const pathnameSegments = pathname.split("/").filter(Boolean);
  const routeSegments = route.split("/").filter(Boolean);

  if (pathnameSegments.length !== routeSegments.length) {
    return false;
  }

  return routeSegments.every((segment, index) => {
    const isDynamicSegment =
      segment.startsWith(":") ||
      (segment.startsWith("[") && segment.endsWith("]"));

    return isDynamicSegment || segment === pathnameSegments[index];
  });
}

function matchesAnyExactRoute(pathname: string, routeList: readonly string[]) {
  return routeList.some((route) => matchesExactRoute(pathname, route));
}

function matchesRoutePrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function matchesAnyPrefix(pathname: string, prefixes: readonly string[]) {
  return prefixes.some((prefix) => matchesRoutePrefix(pathname, prefix));
}

function hasSessionCookie(request: NextRequest) {
  return request.cookies.getAll().some(({ name }) => {
    return (
      name === "better-auth.session_token" ||
      name === "better-auth.session" ||
      name.startsWith("better-auth.session") ||
      name.startsWith("__Secure-better-auth.session") ||
      name.startsWith("__Host-better-auth.session")
    );
  });
}

function isProtectedPath(pathname: string) {
  return (
    matchesRoutePrefix(pathname, "/account/dashboard") ||
    matchesAnyPrefix(pathname, protectedRoutePrefixes)
  );
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isApiAuthRoute = pathname.startsWith(apiAuthPrefix);
  const isPublicRoute = matchesAnyExactRoute(pathname, publicRoutes);
  const isAuthRoute = matchesAnyExactRoute(pathname, authRoutes);
  const isProtectedRoute = isProtectedPath(pathname);
  const hasCookie = hasSessionCookie(request);

  if (process.env.NODE_ENV === "development") {
    console.log("🧠 BetterAuth Middleware");
    console.log({
      "➡️ Path": pathname,
      "🍪 Has Session Cookie": hasCookie,
      "🌐 Public": isPublicRoute,
      "🔐 Auth": isAuthRoute,
      "🛡️ Protected": isProtectedRoute,
      "🧩 API Auth": isApiAuthRoute,
    });
    console.log("------------------------");
  }

  if (isApiAuthRoute || isPublicRoute) {
    return NextResponse.next();
  }

  if (isAuthRoute) {
    if (hasCookie) {
      return NextResponse.redirect(
        new URL(DEFAULT_LOGIN_REDIRECT, request.url),
      );
    }

    return NextResponse.next();
  }

  if (isProtectedRoute && !hasCookie) {
    const loginUrl = new URL(routes.auth.login, request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
