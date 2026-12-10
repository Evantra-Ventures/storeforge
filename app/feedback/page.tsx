import type { Metadata } from "next";
import Link from "next/link";
import FeedbackForm from "@/components/legal/FeedbackForm";
import { COMPANY } from "@/lib/legal/company";

export const metadata: Metadata = {
  title: "Feedback",
  description:
    "Share feedback, report a problem with an order, or tell us how StoreForge can improve.",
};

export default function FeedbackPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
          >
            <span aria-hidden="true">←</span> Back to StoreForge
          </Link>
        </div>
        <div className="mx-auto max-w-3xl px-4 pb-10 sm:px-6 sm:pb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Customer feedback
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            We are listening
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-300">
            Tell us what worked, what went wrong, or what you want to see next.
            Order problems and support questions go straight to the team.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <FeedbackForm />
        </div>

        <div className="mt-8 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="font-semibold text-slate-950">Prefer email?</p>
            <p className="mt-2">
              Write to{" "}
              <a
                href={`mailto:${COMPANY.supportEmail}`}
                className="font-medium text-blue-700 underline underline-offset-2"
              >
                {COMPANY.supportEmail}
              </a>
              . For issues with a specific order, include the order number and
              the store name.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="font-semibold text-slate-950">Before you report</p>
            <p className="mt-2">
              Check the{" "}
              <Link href="/faq" className="underline">
                FAQ
              </Link>{" "}
              and the{" "}
              <Link href="/delivery-and-refunds" className="underline">
                Delivery &amp; Refunds
              </Link>{" "}
              page — many questions are answered there.
            </p>
          </div>
        </div>

        <p className="mt-8 text-xs leading-6 text-slate-500">
          We use the details you submit only to respond to your feedback and fix
          issues. See our{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>{" "}
          for how we handle personal data.
        </p>
      </main>
    </div>
  );
}
