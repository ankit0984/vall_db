import { getSessionCookie } from "better-auth/cookies";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  GUEST_ONLY_ROUTES,
  HOME_ROUTE,
  LOGIN_ROUTE,
  PUBLIC_ROUTES,
  TWO_FACTOR_SETUP_ROUTE,
  TWO_FACTOR_VERIFY_ROUTE,
  VERIFY_EMAIL_ROUTES,
} from "@/lib/routes";

const TWO_FACTOR_COOKIE_NAMES = [
  "better-auth.two_factor",
  "__Secure-better-auth.two_factor",
  "better-auth-two_factor",
  "__Secure-better-auth-two_factor",
];

const redirectTo = (path, request) =>
  NextResponse.redirect(new URL(path, request.url));

const getVerifyEmailRoute = (session) => {
  const email = session?.user?.email ?? "";
  return email
    ? `/auth/verify-email?email=${encodeURIComponent(email)}`
    : "/auth/verify-email";
};

const getAuthenticatedRedirect = (session) => {
  if (!session?.user) {
    return HOME_ROUTE;
  }

  if (!session.user.emailVerified) {
    return getVerifyEmailRoute(session);
  }

  if (!session.user.twoFactorEnabled) {
    return TWO_FACTOR_SETUP_ROUTE;
  }

  return HOME_ROUTE;
};

const hasTwoFactorCookie = (request) =>
  TWO_FACTOR_COOKIE_NAMES.some((cookieName) => request.cookies.has(cookieName));

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);
  let session = null;

  if (sessionCookie) {
    session = await auth.api
      .getSession({
        headers: request.headers,
      })
      .catch(() => null);
  }

  if (GUEST_ONLY_ROUTES.includes(pathname)) {
    if (session) {
      return redirectTo(getAuthenticatedRedirect(session), request);
    }
    return NextResponse.next();
  }

  if (VERIFY_EMAIL_ROUTES.includes(pathname)) {
    if (session?.user?.emailVerified) {
      return redirectTo(getAuthenticatedRedirect(session), request);
    }
    return NextResponse.next();
  }

  if (pathname === TWO_FACTOR_SETUP_ROUTE) {
    if (!session) {
      return redirectTo(LOGIN_ROUTE, request);
    }

    if (!session.user.emailVerified) {
      return redirectTo(getVerifyEmailRoute(session), request);
    }

    if (session.user.twoFactorEnabled) {
      return redirectTo(HOME_ROUTE, request);
    }

    return NextResponse.next();
  }

  if (pathname === TWO_FACTOR_VERIFY_ROUTE) {
    if (session) {
      return redirectTo(getAuthenticatedRedirect(session), request);
    }

    if (!hasTwoFactorCookie(request)) {
      return redirectTo(LOGIN_ROUTE, request);
    }

    return NextResponse.next();
  }

  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }

  if (!session) {
    return redirectTo(LOGIN_ROUTE, request);
  }

  const redirectPath = getAuthenticatedRedirect(session);

  if (redirectPath !== HOME_ROUTE) {
    return redirectTo(redirectPath, request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[^/]+$).*)"],
};
