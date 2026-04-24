"use server";

import { razorpay } from "@/lib/razorpay";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const PLANS = {
  monthly: {
    amount: Number(process.env.MONTHLY_PLAN_AMOUNT),
    period: "monthly" as const,
    interval: 1,
  },
  yearly: {
    amount: Number(process.env.YEARLY_PLAN_AMOUNT),
    period: "yearly" as const,
    interval: 1,
  },
};

export async function createRazorpayOrder(plan: "monthly" | "yearly") {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const planConfig = PLANS[plan];

  const order = await razorpay.orders.create({
    amount: planConfig.amount,
    currency: "INR",
    notes: {
      supabase_user_id: user.id,
      plan,
    },
  });

  return {
    orderId: order.id,
    amount: planConfig.amount,
    currency: "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  };
}

export async function verifyAndActivateSubscription(data: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  plan: "monthly" | "yearly";
  userId: string;
}) {
  const crypto = await import("node:crypto");
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!razorpayKeySecret) {
    return { error: "Razorpay key secret is not configured" };
  }

  const expectedSignature = crypto
    .createHmac("sha256", razorpayKeySecret)
    .update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== data.razorpay_signature) {
    return { error: "Payment verification failed" };
  }

  const now = new Date();
  const periodEnd = new Date(now);

  if (data.plan === "monthly") {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  } else {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  }

  const { error } = await supabaseAdmin
    .from("subscriptions")
    .update({
      plan: data.plan,
      status: "active",
      razorpay_order_id: data.razorpay_order_id,
      razorpay_payment_id: data.razorpay_payment_id,
      current_period_start: now.toISOString(),
      current_period_end: periodEnd.toISOString(),
      updated_at: now.toISOString(),
    })
    .eq("user_id", data.userId);

  if (error) return { error: error.message };

  // Record charity contribution
  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("charity_id, charity_percentage")
    .eq("id", data.userId)
    .single();

  if (profile?.charity_id) {
    const planAmount =
      data.plan === "monthly"
        ? Number(process.env.MONTHLY_PLAN_AMOUNT)
        : Number(process.env.YEARLY_PLAN_AMOUNT);

    const charityAmount =
      (planAmount * (profile.charity_percentage ?? 10)) / 100 / 100;

    await supabaseAdmin.from("charity_contributions").insert({
      user_id: data.userId,
      charity_id: profile.charity_id,
      amount: charityAmount,
      percentage: profile.charity_percentage ?? 10,
      subscription_period_start: now.toISOString(),
      subscription_period_end: periodEnd.toISOString(),
    });
  }

  return { success: true };
}

export async function cancelSubscription(userId: string) {
  const { error } = await supabaseAdmin
    .from("subscriptions")
    .update({
      status: "cancelled",
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  if (error) return { error: error.message };
  return { success: true };
}

export async function checkAndUpdateSubscriptionStatus(userId: string) {
  const { data: subscription } = await supabaseAdmin
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (!subscription) return;
  if (subscription.status !== "active") return;

  const now = new Date();
  const periodEnd = new Date(subscription.current_period_end);

  if (now > periodEnd) {
    await supabaseAdmin
      .from("subscriptions")
      .update({
        status: "lapsed",
        updated_at: now.toISOString(),
      })
      .eq("user_id", userId);
  }
}
