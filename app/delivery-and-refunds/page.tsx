import type { Metadata } from "next";
import PolicyShell from "@/components/legal/PolicyShell";
import {
  COMPANY,
  DELIVERY_WINDOWS,
  REFUND_WINDOW_DAYS,
} from "@/lib/legal/company";

export const metadata: Metadata = {
  title: "Delivery & Refunds",
  description:
    "Delivery timelines, shipping charges, returns, refunds, and how to report an issue with a StoreForge order.",
};

const toc = [
  { href: "#delivery", label: "Delivery" },
  { href: "#timelines", label: "Delivery timelines" },
  { href: "#charges", label: "Shipping charges" },
  { href: "#tracking", label: "Order tracking" },
  { href: "#returns", label: "Returns and exchanges" },
  { href: "#refunds", label: "Refunds" },
  { href: "#non-refundable", label: "What is not refundable" },
  { href: "#report", label: "How to report a problem" },
  { href: "#contact", label: "Contact" },
];

export default function DeliveryAndRefundsPage() {
  return (
    <PolicyShell
      eyebrow="Help"
      title="Delivery & Refunds"
      summary="This page explains how orders are delivered, what shipping costs, and how returns and refunds work. Merchants may publish their own timeframes; where they do, the merchant's policy applies to that store."
      updated={COMPANY.effectiveDate}
      version={COMPANY.policyVersion}
      toc={toc}
    >
      <h2 id="delivery">Delivery</h2>
      <p>
        Orders are fulfilled by the merchant you bought from. StoreForge
        provides the storefront, checkout, and order tracking, but physical
        delivery is handled by the merchant or their chosen courier. Delivery
        estimates start from the moment an order is confirmed, not from the
        moment you place it.
      </p>

      <h2 id="timelines">Delivery timelines</h2>
      <p>
        Standard estimates are shown below. Processing time (packing and
        dispatch) is usually 1–2 business days. Final estimates are confirmed by
        the merchant and shown at checkout.
      </p>
      <table>
        <thead>
          <tr>
            <th>Zone</th>
            <th>Estimated delivery</th>
            <th>Indicative fee</th>
          </tr>
        </thead>
        <tbody>
          {DELIVERY_WINDOWS.map((row) => (
            <tr key={row.zone}>
              <td>{row.zone}</td>
              <td>{row.time}</td>
              <td>{row.fee}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        These timings are estimates and can be affected by stock, courier
        availability, public holidays, weather, and customs. A merchant must
        tell you if an order will be materially delayed.
      </p>

      <h2 id="charges">Shipping charges</h2>
      <p>
        Shipping charges are calculated at checkout based on the delivery
        address, item weight or size, and the merchant&rsquo;s settings. Any
        customs duties or import taxes on international orders are the
        recipient&rsquo;s responsibility.
      </p>

      <h2 id="tracking">Order tracking</h2>
      <p>
        When an order is placed or dispatched, you receive an email
        confirmation, and you can view updates in{" "}
        <a href="/my-orders">My Orders</a>. Merchants may also send tracking
        numbers and delivery notifications.
      </p>

      <h2 id="returns">Returns and exchanges</h2>
      <p>
        You may request a return within{" "}
        <strong>{REFUND_WINDOW_DAYS} days</strong> of delivery if the item is
        faulty, damaged, not as described, or incorrect. To be accepted, items
        must be unused, in their original packaging, with all accessories,
        unless the item is faulty or damaged on arrival.
      </p>
      <ul>
        <li>
          Contact the merchant through the order confirmation or{" "}
          <a href="/feedback">Feedback</a> and include your order number and
          photos of any damage.
        </li>
        <li>
          Wait for the merchant to confirm the return and provide return
          instructions before sending anything back.
        </li>
        <li>
          Return shipping is the buyer&rsquo;s responsibility unless the return
          is caused by the merchant (faulty, wrong, or damaged item).
        </li>
      </ul>

      <h2 id="refunds">Refunds</h2>
      <p>
        Approved refunds are processed to the original payment method. Once the
        merchant confirms the refund:
      </p>
      <ul>
        <li>
          Paystack card refunds typically take 5–10 business days to appear;
        </li>
        <li>mobile-money refunds may take up to 5 business days;</li>
        <li>
          a refund may be issued as store credit if you agree to that
          alternative in writing.
        </li>
      </ul>
      <p>
        Orders cancelled before dispatch are refunded in full. Orders cancelled
        after dispatch fall under the returns process. Where a merchant cannot
        fulfil a confirmed order, the merchant must refund you.
      </p>

      <h2 id="non-refundable">What is not refundable</h2>
      <ul>
        <li>perishable goods and personalised or custom-made items;</li>
        <li>
          digital goods or services already accessed or consumed, where the
          merchant disclosed this at checkout;
        </li>
        <li>items damaged by misuse or after the return window;</li>
        <li>
          return shipping costs, unless the item was faulty, damaged, wrong, or
          not as described.
        </li>
      </ul>

      <h2 id="report">How to report a problem</h2>
      <p>
        If an order is late, damaged, or not what you expected, contact the
        merchant first using the details in your order confirmation. If you
        cannot reach the merchant or the issue is unresolved, send a{" "}
        <a href="/feedback">feedback report</a> with your order number or email{" "}
        <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>.
        We will try to mediate.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        Delivery and refund questions:{" "}
        <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>.
        See also our <a href="/terms">Terms of Use</a> and{" "}
        <a href="/privacy">Privacy Policy</a>.
      </p>
    </PolicyShell>
  );
}
