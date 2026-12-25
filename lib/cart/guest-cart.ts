/**
 * Guest cart, stored in a cookie.
 *
 * Ecommerce reality: shoppers browse and fill a cart without an account and
 * only sign in when they are ready to pay. The `carts` table is keyed on
 * `user_id` and locked by RLS to the signed-in user, so anonymous carts live
 * in this cookie instead. On sign-in the cart page merges these items into
 * the user's database cart (see mergeGuestCartIntoUserCart).
 *
 * This module is client-safe: on the server it uses `next/headers`, in the
 * browser it reads/writes `document.cookie` directly. (The cart cookie is not
 * HTTP-only because the client cart page updates it; it holds only product
 * ids and quantities, never credentials.)
 */

export const GUEST_CART_COOKIE = "storeforge_guest_cart";

export type GuestCartItem = {
  tenantId: string;
  productId: string;
  variantId: string | null;
  quantity: number;
};

type GuestCart = {
  items: GuestCartItem[];
};

const MAX_ITEMS = 50;

function isServer() {
  return typeof window === "undefined";
}

function base64UrlDecode(raw: string) {
  const normalized = raw.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "===".slice((normalized.length + 3) % 4);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(padded, "base64").toString("utf8");
  }
  return decodeURIComponent(
    Array.from(atob(padded))
      .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
      .join(""),
  );
}

function base64UrlEncode(value: string) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "utf8").toString("base64url");
  }
  return btoa(
    encodeURIComponent(value).replace(/%([0-9A-Fa-f]{2})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    ),
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function parseCart(raw: string | undefined | null): GuestCart {
  if (!raw) return { items: [] };
  try {
    const parsed = JSON.parse(base64UrlDecode(raw));
    if (parsed && Array.isArray(parsed.items)) {
      return { items: parsed.items.slice(0, MAX_ITEMS) };
    }
  } catch {
    // Corrupted cookie: start a fresh cart rather than failing the page.
  }
  return { items: [] };
}

function encodeCart(cart: GuestCart) {
  return base64UrlEncode(JSON.stringify(cart));
}

async function readServerCookie() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  return cookieStore.get(GUEST_CART_COOKIE)?.value;
}

function readClientCookie() {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${GUEST_CART_COOKIE}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function writeClientCookie(value: string) {
  const maxAge = 60 * 60 * 24 * 30; // 30 days
  document.cookie = `${GUEST_CART_COOKIE}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
}

function deleteClientCookie() {
  document.cookie = `${GUEST_CART_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export async function getGuestCart(): Promise<GuestCart> {
  const raw = isServer() ? await readServerCookie() : readClientCookie();
  return parseCart(raw);
}

export async function setGuestCart(items: GuestCartItem[]) {
  const encoded = encodeCart({ items: items.slice(0, MAX_ITEMS) });
  if (isServer()) {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    cookieStore.set(GUEST_CART_COOKIE, encoded, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  } else {
    writeClientCookie(encoded);
  }
}

export async function clearGuestCart() {
  if (isServer()) {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    cookieStore.delete(GUEST_CART_COOKIE);
  } else {
    deleteClientCookie();
  }
}

/**
 * Adds an item for the guest, merging quantities for the same product and
 * variant inside the same tenant.
 */
export async function addToGuestCart(item: GuestCartItem) {
  const cart = await getGuestCart();
  const existing = cart.items.find(
    (entry) =>
      entry.tenantId === item.tenantId &&
      entry.productId === item.productId &&
      (entry.variantId || null) === (item.variantId || null),
  );

  if (existing) {
    existing.quantity = Math.min(existing.quantity + item.quantity, 99);
    await setGuestCart(cart.items);
    return;
  }

  // A guest cart spans stores, but one checkout happens per store: keep only
  // the latest store's items so the cart page is never confusing.
  const sameTenant = cart.items.filter(
    (entry) => entry.tenantId === item.tenantId,
  );
  const items = (sameTenant.length ? sameTenant : cart.items).concat({
    ...item,
    quantity: Math.min(item.quantity, 99),
  });
  await setGuestCart(items);
}
