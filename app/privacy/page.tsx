import type { Metadata } from "next";
import PolicyShell from "@/components/legal/PolicyShell";
import { COMPANY } from "@/lib/legal/company";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How StoreForge collects, uses, shares, and protects personal data for merchants and customers.",
};

const toc = [
  { href: "#who-we-are", label: "1. Who we are" },
  { href: "#data-we-collect", label: "2. Data we collect" },
  { href: "#how-we-use", label: "3. How we use data" },
  { href: "#legal-bases", label: "4. Legal bases" },
  { href: "#sharing", label: "5. Sharing data" },
  { href: "#merchant-data", label: "6. Merchant and customer roles" },
  { href: "#cookies", label: "7. Cookies" },
  { href: "#retention", label: "8. Retention" },
  { href: "#security", label: "9. Security" },
  { href: "#rights", label: "10. Your rights" },
  { href: "#children", label: "11. Children" },
  { href: "#international", label: "12. International transfers" },
  { href: "#changes", label: "13. Changes" },
  { href: "#contact", label: "14. Contact" },
];

export default function PrivacyPage() {
  return (
    <PolicyShell
      eyebrow="Legal"
      title="Privacy Policy"
      summary="This policy explains what personal data StoreForge collects, why we collect it, who we share it with, and the choices you have. It applies to our website, storefronts, and merchant dashboards."
      updated={COMPANY.effectiveDate}
      version={COMPANY.policyVersion}
      toc={toc}
    >
      <h2 id="who-we-are">1. Who we are</h2>
      <p>
        {COMPANY.name} (&ldquo;StoreForge&rdquo;, &ldquo;we&rdquo;,
        &ldquo;us&rdquo;) operates a multi-tenant ecommerce platform. We act as
        the data controller for account and platform data, and as a data
        processor for customer data that merchants collect through their
        storefronts. Our address is {COMPANY.businessAddress}. You can reach our
        privacy team at{" "}
        <a href={`mailto:${COMPANY.privacyEmail}`}>{COMPANY.privacyEmail}</a>.
      </p>

      <h2 id="data-we-collect">2. Data we collect</h2>
      <h3>Account data</h3>
      <ul>
        <li>
          Name, email address, and email verification status received from{" "}
          {COMPANY.productLine} Identity when you sign in;
        </li>
        <li>Your role, linked store, and account preferences.</li>
      </ul>
      <h3>Order and transaction data</h3>
      <ul>
        <li>
          Orders, cart contents, delivery addresses, contact details, and order
          history;
        </li>
        <li>
          Payment status, references, and amounts. Card and mobile-money details
          are handled by Paystack and are not stored on our servers.
        </li>
      </ul>
      <h3>Usage and technical data</h3>
      <ul>
        <li>
          Log data (IP address, browser type, timestamps), device information,
          and pages visited;
        </li>
        <li>
          Error and performance data used to keep the Platform reliable, plus
          optional product analytics.
        </li>
      </ul>
      <h3>Content you provide</h3>
      <ul>
        <li>
          Merchant product listings, images, store settings, and support
          messages;
        </li>
        <li>Reviews, feedback, wishlists, and notification preferences.</li>
      </ul>

      <h2 id="how-we-use">3. How we use data</h2>
      <ul>
        <li>to create and secure accounts and authenticate sign-in;</li>
        <li>
          to process orders, send receipts, notifications, and delivery updates;
        </li>
        <li>to operate, maintain, and improve the Platform;</li>
        <li>to prevent fraud, abuse, and security incidents;</li>
        <li>to provide support and respond to feedback;</li>
        <li>
          to comply with legal obligations and enforce our{" "}
          <a href="/terms">Terms of Use</a>.
        </li>
      </ul>

      <h2 id="legal-bases">4. Legal bases</h2>
      <p>
        Where required by law, we rely on the following legal bases: performance
        of a contract (to provide the Platform and fulfil orders), legitimate
        interests (security, fraud prevention, service improvement), consent
        (for optional analytics or marketing where required), and compliance
        with legal obligations. You can withdraw consent at any time where
        consent is the basis.
      </p>

      <h2 id="sharing">5. Sharing data</h2>
      <p>
        We share data only as needed to run the Platform and with appropriate
        safeguards. Categories of recipients include:
      </p>
      <ul>
        <li>
          <strong>Merchants</strong> — when you buy from a store, the merchant
          receives the order and delivery details needed to fulfil it.
        </li>
        <li>
          <strong>Infrastructure providers</strong> — Supabase for database,
          authentication, and storage.
        </li>
        <li>
          <strong>Payment processors</strong> — Paystack for payment collection,
          refunds, and payouts.
        </li>
        <li>
          <strong>Email providers</strong> — Resend for transactional and
          notification emails.
        </li>
        <li>
          <strong>Authorities</strong> — where required by law or to protect
          rights and safety.
        </li>
      </ul>
      <p>We do not sell personal data.</p>

      <h2 id="merchant-data">6. Merchant and customer roles</h2>
      <p>
        For purchases, the merchant decides what customer data it collects and
        how it uses it. We process that data on the merchant&rsquo;s
        instructions to run the store. If you have a request about a specific
        order, contact the merchant first; we will help as needed.
      </p>

      <h2 id="cookies">7. Cookies</h2>
      <p>
        We use essential cookies to keep you signed in and to protect sign-in
        (HTTP-only session cookies, CSRF/state cookies, and PKCE flow cookies).
        Optional analytics cookies are used only where enabled and permitted.
        You can control cookies in your browser; disabling essential cookies may
        prevent sign-in and checkout from working.
      </p>

      <h2 id="retention">8. Retention</h2>
      <p>
        We keep personal data only as long as needed for the purposes described
        here, to meet legal and accounting requirements (for example, order and
        payment records), and to resolve disputes. When data is no longer needed
        we delete or anonymise it.
      </p>

      <h2 id="security">9. Security</h2>
      <p>
        We use industry-standard measures including encryption in transit,
        HTTP-only and secure cookies, encrypted session storage, and database
        row-level security so one store cannot see another store&rsquo;s data.
        No system is completely secure; if a breach affects your data we will
        notify you and relevant authorities as required by law.
      </p>

      <h2 id="rights">10. Your rights</h2>
      <p>
        Depending on where you live, you may have the right to access, correct,
        delete, or restrict processing of your personal data, to object to
        processing, to data portability, and to withdraw consent. To exercise
        these rights, email{" "}
        <a href={`mailto:${COMPANY.privacyEmail}`}>{COMPANY.privacyEmail}</a>.
        You may also have the right to lodge a complaint with your local data
        protection authority. We respond within the time required by law.
      </p>

      <h2 id="children">11. Children</h2>
      <p>
        The Platform is not intended for children under 18. We do not knowingly
        collect personal data from children. If you believe a child has provided
        data, contact us and we will delete it.
      </p>

      <h2 id="international">12. International transfers</h2>
      <p>
        Our service providers may process data in countries other than yours.
        Where data is transferred internationally, we rely on appropriate
        safeguards such as standard contractual clauses and provider security
        commitments.
      </p>

      <h2 id="changes">13. Changes</h2>
      <p>
        We may update this policy. Material changes will be reflected in the
        version and effective date above and, where appropriate, communicated to
        you.
      </p>

      <h2 id="contact">14. Contact</h2>
      <p>
        Privacy questions and requests:{" "}
        <a href={`mailto:${COMPANY.privacyEmail}`}>{COMPANY.privacyEmail}</a>.
        General support:{" "}
        <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>.
      </p>
    </PolicyShell>
  );
}
