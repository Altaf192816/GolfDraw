"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createRazorpayOrder,
  verifyAndActivateSubscription,
} from "@/actions/subscription";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils/common";

interface Props {
  userId: string;
}

export default function SubscribePlans({ userId }: Props) {
  const [loading, setLoading] = useState<"monthly" | "yearly" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubscribe(plan: "monthly" | "yearly") {
    setLoading(plan);
    setError(null);

    try {
      const order = await createRazorpayOrder(plan);
      if ("error" in order) {
        setError(order.error ?? "Failed to create order. Please try again.");
        setLoading(null);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      document.body.appendChild(script);

      script.onload = () => {
        const options = {
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: "Golf Platform",
          description: `${plan === "monthly" ? "Monthly" : "Yearly"} Subscription`,
          order_id: order.orderId,
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const result = await verifyAndActivateSubscription({
              ...response,
              plan,
              userId,
            });

            if (result.error) {
              setError(
                result.error ??
                  "Failed to activate subscription. Please try again.",
              );
              setLoading(null);
              return;
            }

            router.push("/dashboard?subscribed=true");
          },
          prefill: { contact: "", email: "" },
          theme: { color: "#10b981" },
          modal: {
            ondismiss: () => setLoading(null),
          },
        };

        // @ts-expect-error Razorpay is loaded via script
        const rzp = new window.Razorpay(options);
        rzp.open();
      };
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Monthly</CardTitle>
            <div className="text-3xl font-bold text-emerald-400">
              {formatCurrency(999)}
              <span className="text-base text-slate-400 font-normal">
                /month
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>✓ Monthly prize draw entry</li>
              <li>✓ Score tracking (5 scores)</li>
              <li>✓ Charity contribution</li>
              <li>✓ Cancel anytime</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
              onClick={() => handleSubscribe("monthly")}
              disabled={loading !== null}
            >
              {loading === "monthly" ? "Processing..." : "Subscribe monthly"}
            </Button>
          </CardFooter>
        </Card>

        {/* Yearly */}
        <Card className="bg-slate-800 border-emerald-500">
          <div className="p-4">
            <Badge className="bg-emerald-500 text-white">BEST VALUE</Badge>
          </div>
          <CardHeader>
            <CardTitle className="text-white">Yearly</CardTitle>
            <div className="text-3xl font-bold text-emerald-400">
              {formatCurrency(9999)}
              <span className="text-base text-slate-400 font-normal">
                /year
              </span>
            </div>
            <p className="text-emerald-400 text-sm">Save 17%</p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>✓ All monthly features</li>
              <li>✓ Priority draw entries</li>
              <li>✓ Bigger charity impact</li>
              <li>✓ Discounted rate</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
              onClick={() => handleSubscribe("yearly")}
              disabled={loading !== null}
            >
              {loading === "yearly" ? "Processing..." : "Subscribe yearly"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
