import Razorpay from "razorpay";
import crypto from "crypto";
import { NextRequest } from "next/server";

function getEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

export async function POST(req: NextRequest) {
  const { amountInPaise } = await req.json();
  if (!amountInPaise || typeof amountInPaise !== "number" || amountInPaise < 1000) {
    return new Response(JSON.stringify({ error: "Invalid amount" }), { status: 400 });
  }

  const instance = new Razorpay({
    key_id: getEnv("RAZORPAY_KEY_ID"),
    key_secret: getEnv("RAZORPAY_KEY_SECRET"),
  });

  const receipt = crypto.randomBytes(8).toString("hex");

  try {
    const order = await instance.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
    });

    return Response.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error("Failed to create order", error);
    return new Response(JSON.stringify({ error: "Failed to create order" }), { status: 500 });
  }
}

export const dynamic = "force-dynamic";

