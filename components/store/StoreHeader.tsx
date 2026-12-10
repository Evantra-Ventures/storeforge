"use client";

import { useState } from "react";
import CustomerNotificationBell from "@/components/customer/CustomerNotificationBell";

type StoreHeaderProps = {
  tenant: {
    id: string;
    slug: string;
    name: string;
    contact_email?: string | null;
    logo_url?: string | null;
  };
  settings: { primary_color: string };
};

/**
 * Sticky storefront header.
 *
 * Phones get one compact row — brand, cart, and a menu toggle — with account
 * links inside a collapsible panel. Tablet and up expose the icon actions plus
 * an inline account nav, so desktop keeps every destination one click away.
 */
export default function StoreHeader({ tenant, settings }: StoreHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sf-header">
      <div className="sf-header-inner">
        <a href={`/store/${tenant.slug}`} className="sf-brand">
          <span
            className="sf-brand-mark"
            style={{ backgroundColor: settings.primary_color }}
          >
            {tenant.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tenant.logo_url} alt={tenant.name} />
            ) : (
              tenant.name?.slice(0, 1) || "S"
            )}
          </span>

          <span className="min-w-0">
            <span className="sf-brand-name block">{tenant.name}</span>
            <span className="sf-brand-sub block">
              {tenant.contact_email || "Powered by StoreForge"}
            </span>
          </span>
        </a>

        <div className="sf-actions">
          <a
            href={`/store/${tenant.slug}/cart`}
            className="sf-cart-button"
            style={{ backgroundColor: settings.primary_color }}
          >
            <span aria-hidden="true">🛒</span>
            <span className="hidden sm:inline">Cart</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="sf-mobile-menu"
            aria-label={menuOpen ? "Close account menu" : "Open account menu"}
            className="sf-icon-link lg:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <a
            href={`/customer/profile?store=${tenant.slug}`}
            className="sf-icon-link hidden sm:inline-flex"
            title="My profile"
            aria-label="My profile"
          >
            👤
          </a>

          <a
            href="/my-orders"
            className="sf-icon-link hidden sm:inline-flex"
            title="My orders"
            aria-label="My orders"
          >
            📦
          </a>

          <a
            href="/wishlist"
            className="sf-icon-link hidden sm:inline-flex"
            title="Wishlist"
            aria-label="Wishlist"
          >
            ♡
          </a>

          <a
            href={`/customer/notifications?store=${tenant.slug}`}
            className="sf-icon-link hidden sm:inline-flex"
            title="Notifications"
            aria-label="Notifications"
          >
            🔔
          </a>
        </div>
      </div>

      {menuOpen && (
        <div
          id="sf-mobile-menu"
          className="sf-mobile-menu mx-auto max-w-7xl px-3 pb-3 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            <a href="/my-orders" className="sf-chip">
              My orders
            </a>
            <a href="/wishlist" className="sf-chip">
              Wishlist
            </a>
            <a
              href={`/customer/profile?store=${tenant.slug}`}
              className="sf-chip"
            >
              My profile
            </a>
            <a
              href={`/customer/loyalty?store=${tenant.slug}`}
              className="sf-chip"
            >
              Rewards
            </a>
            <a
              href={`/customer/notifications?store=${tenant.slug}`}
              className="sf-chip col-span-2"
            >
              Notifications
            </a>
          </div>
        </div>
      )}

      <nav
        className="sf-nav-desktop mx-auto max-w-7xl px-3 sm:px-6"
        aria-label="Account"
      >
        <CustomerNotificationBell tenantId={tenant.id} />
        <a href={`/customer/loyalty?store=${tenant.slug}`} className="sf-chip">
          Rewards
        </a>
        <a href={`/customer/profile?store=${tenant.slug}`} className="sf-chip">
          My profile
        </a>
        <a href="/my-orders" className="sf-chip">
          My orders
        </a>
        <a href="/wishlist" className="sf-chip">
          Wishlist
        </a>
        <a
          href={`/customer/notifications?store=${tenant.slug}`}
          className="sf-chip"
        >
          Notifications
        </a>
      </nav>
    </header>
  );
}
