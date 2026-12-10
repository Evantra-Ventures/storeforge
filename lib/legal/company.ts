export const COMPANY = {
  name: "StoreForge",
  productLine: "Evantra Commerce",
  supportEmail: "support@storeforge.app",
  legalEmail: "legal@storeforge.app",
  privacyEmail: "privacy@storeforge.app",
  feedbackEmail: "feedback@storeforge.app",
  businessAddress: "Accra, Ghana",
  /** Bump when wording materially changes. */
  termsVersion: "2026-12-10",
  policyVersion: "2026-12-10",
  effectiveDate: "10 December 2026",
} as const;

/**
 * Delivery ranges are indicative defaults. Merchants can override them in
 * their own storefront policies; the platform-wide page states the baseline.
 */
export const DELIVERY_WINDOWS = [
  {
    zone: "Accra & Greater Accra",
    time: "1–2 business days",
    fee: "Free for orders above GHS 200, otherwise GHS 15",
  },
  {
    zone: "Other regional capitals",
    time: "2–4 business days",
    fee: "From GHS 25, calculated at checkout",
  },
  {
    zone: "Remote / upcountry areas",
    time: "4–7 business days",
    fee: "From GHS 35, calculated at checkout",
  },
  {
    zone: "International",
    time: "7–14 business days",
    fee: "Carrier rates shown at checkout",
  },
] as const;

export const REFUND_WINDOW_DAYS = 7;
