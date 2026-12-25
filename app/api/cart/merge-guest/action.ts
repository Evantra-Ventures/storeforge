"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getGuestCart,
  clearGuestCart,
  type GuestCartItem,
} from "@/lib/cart/guest-cart";

/**
 * Server action: folds the guest cookie cart into the signed-in user's
 * database cart. Runs from the cart page after sign-in so nothing a shopper
 * picked up anonymously is lost. Returns to the caller page when done.
 */
export async function mergeGuestCartAction(returnTo: string) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(returnTo);
  }

  const guestCart = await getGuestCart();
  const byTenant = new Map<string, GuestCartItem[]>();
  for (const item of guestCart.items) {
    if (item.quantity <= 0) continue;
    const list = byTenant.get(item.tenantId) || [];
    list.push(item);
    byTenant.set(item.tenantId, list);
  }

  for (const [tenantId, guestItems] of byTenant) {
    let { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("tenant_id", tenantId)
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (!cart) {
      const { data: newCart, error } = await supabase
        .from("carts")
        .insert({ tenant_id: tenantId, user_id: user.id, status: "active" })
        .select("id")
        .single();
      if (error || !newCart) continue;
      cart = newCart;
    }

    for (const item of guestItems) {
      let query = supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("cart_id", cart.id)
        .eq("product_id", item.productId);
      query =
        item.variantId !== null
          ? query.eq("variant_id", item.variantId)
          : query.is("variant_id", null);

      const { data: existing } = await query.maybeSingle();

      if (existing) {
        await supabase
          .from("cart_items")
          .update({
            quantity: Math.min(
              Number(existing.quantity || 0) + item.quantity,
              99,
            ),
          })
          .eq("id", existing.id);
      } else {
        await supabase.from("cart_items").insert({
          cart_id: cart.id,
          product_id: item.productId,
          variant_id: item.variantId,
          quantity: item.quantity,
        });
      }
    }
  }

  await clearGuestCart();
  redirect(returnTo);
}
