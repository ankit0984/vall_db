import Link from "next/link";
import {
  LOGIN_ROUTE,
  PRIVACY_ROUTE,
  REGISTER_ROUTE,
  TERMS_ROUTE,
} from "@/lib/routes";

export default function AboutPage() {
  return (
    <main className="min-h-svh bg-zinc-50 px-6 py-16 text-zinc-950">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 rounded-3xl border bg-white p-8 shadow-sm">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
            Public Page
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            About Vault Manager
          </h1>
          <p className="max-w-2xl text-base leading-7 text-zinc-600">
            Vault Manager is the public-facing entry point for secure sign-in,
            verification, and account recovery flows. This page stays available
            without authentication.
          </p>
        </div>

        <div className="grid gap-4 rounded-2xl border bg-zinc-50 p-6 sm:grid-cols-3">
          <div>
            <p className="text-sm font-medium text-zinc-500">Public access</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">
              Anyone can reach this page, the reset-password page, and the legal
              pages.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-500">Protected app</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">
              Dashboard routes still require a valid Better Auth session.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-500">Auth flow</p>
            <p className="mt-2 text-sm leading-6 text-zinc-700">
              Logged-in users are redirected away from guest-only auth pages.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={LOGIN_ROUTE}
            className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-medium text-white"
          >
            Sign in
          </Link>
          <Link
            href={REGISTER_ROUTE}
            className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900"
          >
            Create account
          </Link>
          <Link
            href={TERMS_ROUTE}
            className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900"
          >
            Terms
          </Link>
          <Link
            href={PRIVACY_ROUTE}
            className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900"
          >
            Privacy
          </Link>
        </div>
      </div>
    </main>
  );
}
