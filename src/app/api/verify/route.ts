import crypto from "crypto";
import { NextRequest } from "next/server";

function getEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return new Response(JSON.stringify({ error: "Missing fields" }), { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", getEnv("RAZORPAY_KEY_SECRET"))
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const isValid = expected === razorpay_signature;
  return Response.json({ valid: isValid });
}

export const dynamic = "force-dynamic";

