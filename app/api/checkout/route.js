import { NextResponse } from "next/server";
import Stripe from "stripe";
import crypto from "crypto";
import { PRODUCTS, ALLOWED_CURRENCIES } from "@/lib/products";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-12-18.acacia",
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { productId, quantity } = body;

    const product = PRODUCTS[productId];
    if (!product) throw new Error("Invalid product");

    if (quantity < 1) {
      throw new Error("Invalid quantity");
    }

    if (!ALLOWED_CURRENCIES.includes(product.currency)) {
      throw new Error("Currency not allowed");
    }

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        payment_method_types: ["card"],

        metadata: {
          productId,
          quantity: quantity.toString(),
        },

        success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cancel`,

        line_items: [
          {
            price_data: {
              currency: product.currency,
              product_data: { name: product.name },
              unit_amount: product.price,
            },
            quantity,
          },
        ],
      },
      {
        idempotencyKey: crypto.randomUUID(),
      }
    );

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
