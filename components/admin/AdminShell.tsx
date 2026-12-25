"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const adminLinks = [
  { label: "Overview", href: "/admin" },
  { label: "Stores", href: "/admin/stores" },
  { label: "Payout approvals", href: "/admin/payouts" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Audit logs", href: "/admin/audit-logs" },
  { label: "Suspicious activity", href: "/admin/suspicious" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const supabase = createClient();

  const nav = (
    <nav className="space-y-1">
      {adminLinks.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${
              active
                ? "bg-white/10 text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
      <div className="pt-4">
        <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Merchant area
        </p>
        <Link
          href="/dashboard"
          onClick={() => setMenuOpen(false)}
          className="block rounded-2xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          Merchant dashboard
        </Link>
        <Link
          href="/my-orders"
          onClick={() => setMenuOpen(false)}
          className="block rounded-2xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          My orders
        </Link>
      </div>
    </nav>
  );

  const signOut = async () => {
    await fetch("/api/auth/evantra/logout", { method: "POST" });
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-slate-200 bg-slate-950 lg:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <Link href="/admin" className="inline-flex items-center">
            <Image
              src="/images/logo/dark-logo.png"
              alt="StoreForge"
              width={170}
              height={44}
              priority
              className="h-9 w-auto"
            />
          </Link>
          <p className="mt-3 text-xs text-slate-400">Platform administration</p>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-6">{nav}</div>
        <div className="border-t border-white/10 px-6 py-5 text-xs text-slate-400">
          StoreForge Admin Console
        </div>
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-slate-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <Image
                src="/images/logo/dark-logo.png"
                alt="StoreForge"
                width={150}
                height={40}
                className="h-8 w-auto"
              />
              <button
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl p-2 text-slate-300 hover:bg-white/10"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5">{nav}</div>
            <div className="border-t border-white/10 px-4 py-4">
              <button
                onClick={signOut}
                className="w-full rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <button
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="rounded-xl border border-slate-200 p-2"
          >
            <span className="block h-0.5 w-5 bg-slate-950" />
            <span className="mt-1 block h-0.5 w-5 bg-slate-950" />
            <span className="mt-1 block h-0.5 w-5 bg-slate-950" />
          </button>
          <Link href="/admin" className="flex items-center">
            <Image
              src="/images/logo/primary-logo.png"
              alt="StoreForge"
              width={140}
              height={36}
              className="h-7 w-auto"
            />
          </Link>
          <button
            onClick={signOut}
            className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="lg:pl-72">
        {/* Desktop header */}
        <header className="hidden border-b border-slate-200 bg-white/90 px-8 py-4 backdrop-blur lg:block">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              {adminLinks.find((l) =>
                l.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(l.href)
              )?.label || "Admin"}
            </p>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Merchant dashboard
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
