import Link from "next/link";
import { COMPANY } from "@/lib/legal/company";

const policyLinks = [
  { href: "/terms", label: "Terms of Use" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/delivery-and-refunds", label: "Delivery & Refunds" },
  { href: "/feedback", label: "Feedback" },
];

const helpLinks = [
  { href: "/faq", label: "FAQ" },
  { href: "/start-selling", label: "Start selling" },
  { href: "/client-area", label: "Sign in" },
  { href: "/my-orders", label: "My orders" },
];

/**
 * Site-wide footer. Makes legal and support pages reachable from every page,
 * which is also what payment providers check during merchant onboarding.
 */
export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 md:gap-10 md:py-16">
        <div className="col-span-2 md:col-span-2">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-slate-950"
          >
            {COMPANY.name}
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
            A multi-tenant ecommerce platform for launching and running online
            stores. StoreForge builds the infrastructure; each merchant sells
            their own products and owns their own customer relationship.
          </p>
          <p className="mt-4 text-sm text-slate-500">
            Support:{" "}
            <a
              href={`mailto:${COMPANY.supportEmail}`}
              className="font-medium text-slate-900 underline-offset-2 hover:underline"
            >
              {COMPANY.supportEmail}
            </a>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {COMPANY.businessAddress}
          </p>
        </div>

        <nav aria-label="Legal">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Legal
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {policyLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-slate-600 transition hover:text-slate-950"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Help
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {helpLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-slate-600 transition hover:text-slate-950"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>
          <p>
            Policies effective {COMPANY.effectiveDate} · v
            {COMPANY.policyVersion}
          </p>
        </div>
      </div>
    </footer>
  );
}
