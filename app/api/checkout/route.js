import { NextResponse } from "next/server";
import Stripe from "stripe";
import crypto from "crypto";
import { PRODUCTS, ALLOWED_CURRENCIES } from "@/lib/products";

export async function POST(req) {
  try {
    const body = await req.json();
    const { productId, quantity, paymentMethod } = body;

    const product = PRODUCTS[productId];
    if (!product) throw new Error("Invalid product");

    if (quantity < 1) {
      throw new Error("Invalid quantity");
    }

    if (!ALLOWED_CURRENCIES.includes(product.currency)) {
      throw new Error("Currency not allowed");
    }

    // ================ SAFE PAY INTEGRATION ========================
    if (paymentMethod === "safepay") {

      const safepay = require('@sfpy/node-core')(
        process.env.SAFEPAY_SECRET_KEY,
        {
          authType: 'secret',
          host: 'https://sandbox.api.getsafepay.com',   // Change to https://api.getsafepay.com for live
        }
      );

      const amount = product.price * quantity;

      // STEP 01: Create tracker token
      const session = await safepay.payments.session.setup({
        merchant_api_key: process.env.SAFEPAY_PUBLIC_KEY,
        intent: "CYBERSOURCE",
        mode: "payment",
        currency: "PKR",
        amount: Math.round(amount * 100),   // amount in paisa (e.g. 1500 PKR = 150000)
        metadata: {
          order_id: productId,
        },
      });

      // STEP 02: Create Auth Token
      const auth = await safepay.client.passport.create();

      // STEP 03: Create Checkout URL
      const checkoutURL = safepay.checkout.createCheckoutUrl({
        tracker: session.data.tracker.token,
        tbt: auth.data,
        env: "sandbox",
        source: "popup",
        redirect_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/cancel`
      })
      console.log("checkoutURL:", checkoutURL);

      return NextResponse.json({ url: checkoutURL });

      // ================== SAFE PAY INTEGRATION ENDS ========================

    } else {
      // ================ STRIPE INTEGRATION ========================

      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2024-12-18.acacia",
      });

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

      // ================== STRIPE INTEGRATION ENDS ========================

      return NextResponse.json({ url: session.url });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

