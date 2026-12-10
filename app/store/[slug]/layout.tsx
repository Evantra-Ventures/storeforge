import "@/app/globals-storefront.css";

/**
 * Storefront shell. Merchant-managed surface: its own presentation layer
 * (`globals-storefront.css`) and a single scroll container so the sticky
 * store header behaves the same on every store page.
 */
export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="sf-shell"
      style={{ background: "#f8fafc", color: "#0f172a" }}
    >
      {children}
    </div>
  );
}
