import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY } from "@/lib/legal/company";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers to common questions about StoreForge accounts, stores, checkout, payments, delivery, refunds, and privacy.",
};

type Faq = { q: string; a: React.ReactNode };

const groups: { id: string; title: string; items: Faq[] }[] = [
  {
    id: "getting-started",
    title: "Getting started",
    items: [
      {
        q: "What is StoreForge?",
        a: (
          <>
            StoreForge is a multi-tenant ecommerce platform. Merchants create a
            store, add products, and sell online; customers can browse and buy
            from any store through a single, secure sign-in.
          </>
        ),
      },
      {
        q: "How do I create a store?",
        a: (
          <>
            Choose <Link href="/start-selling">Start selling</Link>, sign in,
            and finish onboarding with your store name and details. Once a store
            is created, its dashboard is available at any time by signing in.
          </>
        ),
      },
      {
        q: "How do I sign in?",
        a: (
          <>
            We use {COMPANY.productLine} Identity. After sign-in you are
            returned to the right place automatically: merchants go to their
            dashboard, customers go back to the store or their orders.
          </>
        ),
      },
    ],
  },
  {
    id: "orders",
    title: "Orders & checkout",
    items: [
      {
        q: "How do I track an order?",
        a: (
          <>
            Open <Link href="/my-orders">My Orders</Link> from any storefront to
            see status, history, and delivery updates. You can also use the
            order confirmation email or the merchant&rsquo;s tracking link.
          </>
        ),
      },
      {
        q: "Can I pay with card or mobile money?",
        a: (
          <>
            Payments are processed by Paystack, which supports cards and mobile
            money. Payment details are handled by Paystack and are not stored on
            StoreForge servers.
          </>
        ),
      },
      {
        q: "My payment failed — what should I do?",
        a: (
          <>
            Check that your card is active and has sufficient funds, then try
            again. If money was deducted but the order did not confirm, contact
            support with the order reference and the payment time; failed
            charges are usually reversed automatically.
          </>
        ),
      },
    ],
  },
  {
    id: "delivery-refunds",
    title: "Delivery & refunds",
    items: [
      {
        q: "How long does delivery take?",
        a: (
          <>
            Most orders are dispatched within 1–2 business days. Typical
            delivery is 1–2 days within Accra, 2–4 days to other regional
            capitals, and longer for remote and international addresses. See{" "}
            <Link href="/delivery-and-refunds">Delivery &amp; Refunds</Link> for
            full timelines.
          </>
        ),
      },
      {
        q: "How do I return an item or get a refund?",
        a: (
          <>
            Request a return within 7 days of delivery by contacting the
            merchant or sending a <Link href="/feedback">feedback report</Link>.
            Approved refunds go back to your original payment method, typically
            within 5–10 business days for cards.
          </>
        ),
      },
    ],
  },
  {
    id: "merchants",
    title: "For merchants",
    items: [
      {
        q: "What do I need to start selling?",
        a: (
          <>
            A store profile, products with prices and stock, delivery settings,
            and a linked Paystack account for payouts. You must also publish
            your own delivery, returns, and contact policy on your storefront.
          </>
        ),
      },
      {
        q: "How are my store's data protected?",
        a: (
          <>
            Each store&rsquo;s data is isolated at the database level with row
            level security, so other merchants cannot see your products, orders,
            or customers. You can only access your own store&rsquo;s data.
          </>
        ),
      },
      {
        q: "Who handles customer support?",
        a: (
          <>
            Merchants handle support for their own orders. StoreForge provides
            the platform, helps with payment or platform issues, and can mediate
            when a customer cannot reach a merchant.
          </>
        ),
      },
    ],
  },
  {
    id: "privacy",
    title: "Account & privacy",
    items: [
      {
        q: "How do I delete my account or data?",
        a: (
          <>
            Email{" "}
            <a href={`mailto:${COMPANY.privacyEmail}`}>
              {COMPANY.privacyEmail}
            </a>{" "}
            and we will action your request, subject to legal and accounting
            retention requirements. Order records may be retained where required
            by law.
          </>
        ),
      },
      {
        q: "Where can I read your policies?",
        a: (
          <>
            See our <Link href="/terms">Terms of Use</Link>,{" "}
            <Link href="/privacy">Privacy Policy</Link>, and{" "}
            <Link href="/delivery-and-refunds">Delivery &amp; Refunds</Link>{" "}
            policy.
          </>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
          >
            <span aria-hidden="true">←</span> Back to StoreForge
          </Link>
        </div>
        <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-6 sm:pb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Help centre
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Quick answers about accounts, orders, payments, delivery, refunds,
            and selling on StoreForge. Still stuck?{" "}
            <Link href="/feedback" className="underline">
              Send us feedback
            </Link>
            .
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-10">
          {groups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-title`}
            >
              <h2
                id={`${group.id}-title`}
                className="text-lg font-bold text-slate-950"
              >
                {group.title}
              </h2>

              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {group.items.map((item) => (
                  <details
                    key={item.q}
                    className="faq-item group border-b border-slate-100 last:border-b-0"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-50">
                      {item.q}
                      <span
                        aria-hidden="true"
                        className="faq-chevron text-slate-400"
                      >
                        ▾
                      </span>
                    </summary>
                    <div className="px-5 pb-5 text-sm leading-7 text-slate-600">
                      {item.a}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <p className="font-semibold text-slate-950">Need more help?</p>
          <p className="mt-2">
            Email{" "}
            <a
              href={`mailto:${COMPANY.supportEmail}`}
              className="font-medium text-blue-700 underline underline-offset-2"
            >
              {COMPANY.supportEmail}
            </a>{" "}
            or use the{" "}
            <Link
              href="/feedback"
              className="font-medium text-blue-700 underline underline-offset-2"
            >
              feedback form
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
