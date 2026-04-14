import Link from "next/link";
import { ABOUT_ROUTE, LOGIN_ROUTE, TERMS_ROUTE } from "@/lib/routes";

export default function PrivacyPage() {
  return (
    <main className="min-h-svh bg-zinc-50 px-6 py-16 text-zinc-950">
      <div className="mx-auto max-w-3xl rounded-3xl border bg-white p-8 shadow-sm">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
            Public Page
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-base leading-7 text-zinc-600">
            This placeholder privacy page is public so visitors can review it
            before creating an account or signing in.
          </p>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-7 text-zinc-700">
          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              Data handled during auth
            </h2>
            <p>
              Authentication flows may process email addresses, password hashes,
              login metadata, recovery actions, and two-factor verification
              state.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              Session cookies
            </h2>
            <p>
              Better Auth manages secure session cookies and route protection
              for authenticated areas of the application.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-950">Changes</h2>
            <p>
              Replace this copy with your actual privacy language before
              production launch.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={LOGIN_ROUTE}
            className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-medium text-white"
          >
            Sign in
          </Link>
          <Link
            href={TERMS_ROUTE}
            className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900"
          >
            Terms of service
          </Link>
          <Link
            href={ABOUT_ROUTE}
            className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900"
          >
            About
          </Link>
        </div>
      </div>
    </main>
  );
}
