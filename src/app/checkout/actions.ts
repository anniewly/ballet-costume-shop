"use server";

import type { CartItem } from "@/lib/cart";
import { getCostume } from "@/lib/catalog";
import { site } from "@/lib/site";
import { getSupabase } from "@/lib/supabase";
import { type Address, newOrderId, type TestOrder } from "@/lib/test-orders";

export type Contact = { name: string; email: string; address: Address };
export type PlaceOrderResult = { order: TestOrder } | { error: string };

const MAX_FIELD = 200;
const clean = (value: unknown) => String(value ?? "").trim().slice(0, MAX_FIELD);
const dollars = (cents: number) => cents / 100;

/**
 * Places a test order from the built-in checkout. Prices come from the
 * catalog, never from the browser. When Supabase is set up the order is saved
 * to the `orders` table; either way it's returned so the browser can show it.
 */
export async function placeTestOrder(items: CartItem[], contact: Contact): Promise<PlaceOrderResult> {
  const lines = [];
  for (const item of Array.isArray(items) ? items : []) {
    const costume = await getCostume(item?.slug);
    const quantity = Number(item?.quantity);
    if (
      !costume ||
      !costume.sizes.includes(item.size) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > site.maxQuantity
    ) {
      return { error: "Something in your cart is no longer available. Please check it and try again." };
    }
    lines.push({ costume, size: item.size, quantity });
  }
  if (lines.length === 0) return { error: "Your cart is empty." };

  const address: Address = {
    line1: clean(contact?.address?.line1),
    line2: clean(contact?.address?.line2) || undefined,
    city: clean(contact?.address?.city),
    state: clean(contact?.address?.state),
    postal_code: clean(contact?.address?.postal_code),
  };
  const name = clean(contact?.name);
  const email = clean(contact?.email);
  if (!name || !email.includes("@") || !address.line1 || !address.city || !address.state || !address.postal_code) {
    return { error: "Please fill in your name, email and full address." };
  }

  const subtotal = lines.reduce((sum, l) => sum + l.costume.price * l.quantity, 0);
  const order: TestOrder = {
    id: newOrderId(),
    name,
    email,
    address,
    lines: lines.map(({ costume, size, quantity }) => ({
      label: `${costume.name} (size ${size})`,
      quantity,
      amount: costume.price * quantity,
    })),
    shipping: site.flatShipping,
    total: subtotal + site.flatShipping,
  };

  const supabase = getSupabase();
  if (supabase) {
    const { error } = await supabase.from("orders").insert({
      id: order.id,
      customer_name: name,
      email,
      address_line1: address.line1,
      address_line2: address.line2 ?? null,
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      items: lines.map(({ costume, size, quantity }) => ({
        slug: costume.slug,
        name: costume.name,
        size,
        quantity,
        unit_price: dollars(costume.price),
      })),
      subtotal: dollars(subtotal),
      shipping: dollars(order.shipping),
      total: dollars(order.total),
    });
    if (error) {
      console.error("Saving the test order failed", error);
      return { error: "We couldn't place your order. Please try again in a moment." };
    }
  }
  return { order };
}
