import type { Metadata } from "next";
import PolicyShell from "@/components/legal/PolicyShell";
import { COMPANY } from "@/lib/legal/company";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "The agreement that governs your use of the StoreForge platform, storefronts, merchant accounts, and checkout.",
};

const toc = [
  { href: "#acceptance", label: "1. Acceptance of these terms" },
  { href: "#definitions", label: "2. Definitions" },
  { href: "#accounts", label: "3. Accounts and eligibility" },
  { href: "#merchants", label: "4. Merchant responsibilities" },
  { href: "#customers", label: "5. Customer responsibilities" },
  { href: "#payments", label: "6. Payments and fees" },
  { href: "#prohibited", label: "7. Prohibited activities" },
  { href: "#ip", label: "8. Intellectual property" },
  { href: "#third-party", label: "9. Third-party services" },
  { href: "#suspension", label: "10. Suspension and termination" },
  { href: "#disclaimers", label: "11. Disclaimers" },
  { href: "#liability", label: "12. Limitation of liability" },
  { href: "#indemnity", label: "13. Indemnity" },
  { href: "#changes", label: "14. Changes to these terms" },
  { href: "#law", label: "15. Governing law and disputes" },
  { href: "#contact", label: "16. Contact" },
];

export default function TermsPage() {
  return (
    <PolicyShell
      eyebrow="Legal"
      title="Terms of Use"
      summary="These terms are a legal agreement between you and StoreForge. They explain what you may do on the platform, what merchants and customers are each responsible for, and how disputes and payments are handled."
      updated={COMPANY.effectiveDate}
      version={COMPANY.termsVersion}
      toc={toc}
    >
      <p>
        Welcome to {COMPANY.name}. By accessing or using our website,
        storefronts, dashboards, APIs, or any related service (together, the
        &ldquo;Platform&rdquo;), you agree to be bound by these Terms of Use. If
        you do not agree, please do not use the Platform.
      </p>

      <h2 id="acceptance">1. Acceptance of these terms</h2>
      <p>
        You accept these terms by creating an account, signing in, browsing a
        store, placing an order, or otherwise using the Platform. If you use the
        Platform on behalf of a business, you confirm you are authorised to bind
        that business, and &ldquo;you&rdquo; refers to the business.
      </p>
      <p>
        Where a merchant publishes their own store policies (for example
        shipping, returns, or warranties), those policies apply to purchases
        from that merchant in addition to these terms. If there is a conflict
        about a specific purchase, the merchant&rsquo;s published policy
        controls for that purchase to the extent permitted by law.
      </p>

      <h2 id="definitions">2. Definitions</h2>
      <ul>
        <li>
          <strong>Platform</strong> means the StoreForge website, storefronts,
          merchant dashboards, APIs, and supporting services.
        </li>
        <li>
          <strong>Merchant</strong> means a business or individual that uses the
          Platform to sell products or services through a storefront.
        </li>
        <li>
          <strong>Customer</strong> means a person who browses a storefront or
          buys from a Merchant.
        </li>
        <li>
          <strong>Content</strong> means text, images, product listings, prices,
          logos, and other material uploaded to or displayed on the Platform.
        </li>
      </ul>

      <h2 id="accounts">3. Accounts and eligibility</h2>
      <p>
        You must be at least 18 years old, or the age of majority in your
        jurisdiction, to create an account or place an order. You agree to give
        accurate information and to keep your login credentials secure. You are
        responsible for activity that happens under your account.
      </p>
      <p>
        Sign-in is provided through {COMPANY.productLine} Identity. We may use
        the verified email address associated with your identity to link your
        account across stores.
      </p>

      <h2 id="merchants">4. Merchant responsibilities</h2>
      <p>If you sell on the Platform, you agree to:</p>
      <ul>
        <li>
          provide accurate product descriptions, prices, stock levels, and
          delivery information;
        </li>
        <li>
          publish clear store policies covering delivery, returns, refunds, and
          contact details;
        </li>
        <li>
          fulfil orders in a timely manner and communicate delays to customers;
        </li>
        <li>
          comply with all applicable laws, including consumer protection, tax,
          and product-safety rules;
        </li>
        <li>
          handle customer data lawfully and only for the purposes of fulfilling
          orders and providing support;
        </li>
        <li>
          maintain a valid payout account with our payment partner and keep
          Know-Your-Business information current.
        </li>
      </ul>
      <p>
        Merchants are solely responsible for the products and services they
        offer, the accuracy of their listings, and their own taxes and
        regulatory obligations. StoreForge is a platform provider and is not the
        seller of merchant products.
      </p>

      <h2 id="customers">5. Customer responsibilities</h2>
      <p>
        When you buy from a Merchant, you agree to provide accurate delivery and
        contact details, pay the amounts shown at checkout, and follow the
        Merchant&rsquo;s return and refund process for any issue with an order.
        StoreForge may help mediate but does not itself guarantee merchant
        performance.
      </p>

      <h2 id="payments">6. Payments and fees</h2>
      <p>
        Payments are processed by Paystack or other payment partners. By paying
        through the Platform you also agree to the payment partner&rsquo;s
        terms. Prices, currencies, taxes, and delivery charges are set by the
        Merchant and shown at checkout before you confirm an order.
      </p>
      <p>
        Merchant subscription or platform fees, where applicable, are described
        in your merchant agreement or pricing page. Refunds for orders are
        handled according to the{" "}
        <a href="/delivery-and-refunds">Delivery &amp; Refunds policy</a> and
        the Merchant&rsquo;s own published policy.
      </p>

      <h2 id="prohibited">7. Prohibited activities</h2>
      <p>You may not use the Platform to:</p>
      <ul>
        <li>sell illegal, counterfeit, stolen, or dangerous goods;</li>
        <li>misrepresent products, prices, availability, or your identity;</li>
        <li>infringe intellectual property or privacy rights of others;</li>
        <li>
          distribute malware, spam, or attempt to gain unauthorised access to
          accounts, systems, or data;
        </li>
        <li>
          scrape, overload, or interfere with the Platform&rsquo;s operation;
        </li>
        <li>
          process payments for goods or services you do not intend to deliver.
        </li>
      </ul>
      <p>
        We may remove content or suspend accounts that breach these rules, and
        may report unlawful activity to the relevant authorities.
      </p>

      <h2 id="ip">8. Intellectual property</h2>
      <p>
        The Platform, including its software, design, and trademarks, is owned
        by {COMPANY.productLine} and its licensors and is protected by
        intellectual property laws. Merchants retain ownership of the Content
        they upload and grant StoreForge a limited licence to host, display, and
        process that Content to operate the Platform.
      </p>

      <h2 id="third-party">9. Third-party services</h2>
      <p>
        The Platform relies on third parties such as Supabase (database and
        storage), Paystack (payments), and Resend (email). Their availability
        and terms may affect the Platform. We are not responsible for outages or
        acts of third parties, but we work to keep integrations reliable.
      </p>

      <h2 id="suspension">10. Suspension and termination</h2>
      <p>
        You may stop using the Platform at any time. We may suspend or terminate
        access if you breach these terms, if required by law, or to protect the
        Platform or other users. Provisions that by their nature should survive
        termination, such as intellectual property, disclaimers, and limitation
        of liability, will continue to apply.
      </p>

      <h2 id="disclaimers">11. Disclaimers</h2>
      <p>
        The Platform is provided on an &ldquo;as is&rdquo; and &ldquo;as
        available&rdquo; basis. To the fullest extent permitted by law, we
        disclaim all warranties, express or implied, including fitness for a
        particular purpose and non-infringement. We do not warrant that the
        Platform will be uninterrupted, error-free, or free of harmful
        components.
      </p>

      <h2 id="liability">12. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, StoreForge is not liable for
        indirect, incidental, special, or consequential damages, or for lost
        profits, revenue, or data. Our total liability arising out of or
        relating to the Platform will not exceed the greater of the fees you
        paid to StoreForge in the twelve months before the claim or GHS 500.
        Nothing in these terms limits liability that cannot be limited by law.
      </p>

      <h2 id="indemnity">13. Indemnity</h2>
      <p>
        You agree to indemnify and hold StoreForge harmless from claims,
        damages, and expenses arising from your Content, your products or
        services, or your breach of these terms or applicable law.
      </p>

      <h2 id="changes">14. Changes to these terms</h2>
      <p>
        We may update these terms from time to time. When we make material
        changes we will update the version and effective date at the top of this
        page and, where appropriate, notify you. Continued use of the Platform
        after changes take effect means you accept the updated terms.
      </p>

      <h2 id="law">15. Governing law and disputes</h2>
      <p>
        These terms are governed by the laws of the Republic of Ghana, without
        regard to conflict-of-law rules. Before starting formal proceedings, you
        agree to contact us so we can try to resolve the issue informally. Any
        unresolved dispute will be subject to the exclusive jurisdiction of the
        courts of Ghana, unless mandatory consumer law in your country provides
        otherwise.
      </p>

      <h2 id="contact">16. Contact</h2>
      <p>
        Questions about these terms can be sent to{" "}
        <a href={`mailto:${COMPANY.legalEmail}`}>{COMPANY.legalEmail}</a> or by
        post to {COMPANY.businessAddress}. For general support, use{" "}
        <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>.
      </p>
    </PolicyShell>
  );
}
