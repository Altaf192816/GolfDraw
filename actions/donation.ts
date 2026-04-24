"use server";

import { z } from "zod";
import { razorpay } from "@/lib/razorpay";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const donationSchema = z.object({
  charity_id: z.uuid("Please select a charity"),
  amount: z
    .number({
      message: "Amount must be a number",
    })
    .int("Amount must be a whole number")
    .min(100, "Minimum donation is ₹100")
    .max(100000, "Maximum donation is ₹1,00,000"),
});

export async function createDonationOrder(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const raw = {
    charity_id: formData.get("charity_id") as string,
    amount: Number(formData.get("amount")),
  };

  const parsed = donationSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { charity_id, amount } = parsed.data;

  const order = await razorpay.orders.create({
    amount: amount * 100,
    currency: "INR",
    notes: {
      charity_id,
      user_id: user.id,
      source: "donation",
    },
  });

  return {
    orderId: order.id,
    amount: amount * 100,
    currency: "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    charityId: charity_id,
    userId: user.id,
  };
}
export async function verifyDonation(data: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  charity_id: string;
  amount: number;
  user_id: string | null;
}) {
  const crypto = await import("node:crypto");
  const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!razorpaySecret) {
    return { error: "Server configuration error" };
  }

  const expectedSignature = crypto
    .createHmac("sha256", razorpaySecret)
    .update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== data.razorpay_signature) {
    return { error: "Payment verification failed" };
  }

  const { error } = await supabaseAdmin.from("charity_contributions").insert({
    user_id: data.user_id,
    charity_id: data.charity_id,
    amount: data.amount,
    percentage: 100,
    source: "donation",
  });

  if (error) return { error: error.message };

  return { success: true };
}
