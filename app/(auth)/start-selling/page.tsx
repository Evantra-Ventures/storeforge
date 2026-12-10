"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

function normalizeStoreName(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export default function StartSellingPage() {
  const [storeName, setStoreName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleMerchantSignup = () => {
    const safeStoreName = normalizeStoreName(storeName);
    if (!safeStoreName) return;
    setLoading(true);
    const returnTo = `/onboarding?storeName=${encodeURIComponent(safeStoreName)}`;
    window.location.assign(`/api/auth/evantra/start?returnTo=${encodeURIComponent(returnTo)}`);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-slate-950 px-12 py-12 lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.22),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.22),transparent_35%)]" />
          <div className="absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />

          <div className="relative">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo/dark-logo.png"
                alt="StoreForge"
                width={180}
                height={48}
                priority
                className="h-9 w-auto"
              />
            </Link>
          </div>

          <div className="relative max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-slate-200">
              <Image
                src="/images/logo/icon64x64.png"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5"
              />
              <span>Merchant signup</span>
            </div>

            <h1 className="text-5xl font-bold leading-tight tracking-tight">
              Start selling online with your own branded storefront.
            </h1>

            <p className="mt-6 text-lg leading-8 text-slate-300">
              Create your store, upload products, customize your storefront,
              manage orders, send customer updates, and grow your ecommerce
              business from one dashboard.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-bold">Launch</p>
                <p className="mt-1 text-sm text-slate-400">your shop</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-bold">Sell</p>
                <p className="mt-1 text-sm text-slate-400">products</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-bold">Grow</p>
                <p className="mt-1 text-sm text-slate-400">customers</p>
              </div>
            </div>
          </div>

          <div className="relative text-sm text-slate-400">
            Shopping as a customer? Create a customer account instead.
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12 text-slate-950">
          <div className="w-full max-w-md">
            <div className="mb-10 lg:hidden">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/images/logo/primary-logo.png"
                  alt="StoreForge"
                  width={180}
                  height={48}
                  priority
                  className="h-9 w-auto"
                />
              </Link>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <div>
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950">
                  <Image
                    src="/images/logo/icon64x64.png"
                    alt=""
                    width={34}
                    height={34}
                    className="h-9 w-9"
                  />
                </div>

                <p className="text-sm font-semibold uppercase tracking-wide text-sky-600">
                  Start selling
                </p>

                <h1 className="mt-3 text-3xl font-bold tracking-tight">
                  Create your merchant account
                </h1>

                <p className="mt-3 text-slate-500">
                  Sign up as a merchant to create your shop, customize your
                  storefront, and start managing products and orders.
                </p>
              </div>

              <div className="mt-8 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Store name
                  </label>

                  <input
                    className="w-full rounded-2xl border border-slate-200 px-4 py-4 outline-none transition focus:border-slate-950"
                    placeholder="Example: Tech World"
                    value={storeName}
                    onChange={(event) => setStoreName(event.target.value)}
                    disabled={loading}
                  />
                </div>

                <button
                  onClick={handleMerchantSignup}
                  disabled={loading || !storeName.trim()}
                  className="w-full rounded-2xl bg-slate-950 px-6 py-4 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Redirecting to Evantra..." : "Continue with Evantra"}
                </button>
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6 text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-slate-950 hover:underline"
                >
                  Log in
                </Link>
              </div>

              <div className="mt-4 text-sm text-slate-500">
                Want to shop instead?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-slate-950 hover:underline"
                >
                  Create customer account
                </Link>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-slate-500">
              Merchant accounts are used for storefront setup, product
              management, orders, analytics, marketing, and payouts.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
