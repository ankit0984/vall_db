import Link from "next/link";
import { ABOUT_ROUTE, LOGIN_ROUTE, PRIVACY_ROUTE } from "@/lib/routes";

export default function TermsPage() {
  return (
    <main className="min-h-svh bg-zinc-50 px-6 py-16 text-zinc-950">
      <div className="mx-auto max-w-3xl rounded-3xl border bg-white p-8 shadow-sm">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
            Public Page
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Terms of Service
          </h1>
          <p className="text-base leading-7 text-zinc-600">
            These placeholder terms page is intentionally public so users can
            read it before they authenticate.
          </p>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-7 text-zinc-700">
          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              Acceptable use
            </h2>
            <p>
              Users are responsible for the activity on their account and must
              keep credentials and recovery factors secure.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              Account security
            </h2>
            <p>
              You may be asked to verify your email address and complete
              two-factor authentication before accessing protected parts of the
              app.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-950">Changes</h2>
            <p>
              Update this page with your real legal language when the product
              terms are finalized.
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
            href={PRIVACY_ROUTE}
            className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-900"
          >
            Privacy policy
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
