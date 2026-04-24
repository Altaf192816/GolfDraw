"use client";

import { useState } from "react";
import { createDonationOrder, verifyDonation } from "@/actions/donation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils/common";
import type { Charity } from "@/types";

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2500];

interface Props {
  charities: Pick<Charity, "id" | "name">[];
  preselectedCharityId?: string;
}

export default function DonationForm({
  charities,
  preselectedCharityId,
}: Props) {
  const [charityId, setCharityId] = useState(preselectedCharityId ?? "");
  const [amount, setAmount] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDonate() {
    if (!charityId) {
      setError("Please select a charity");
      return;
    }
    if (!amount || amount < 100) {
      setError("Minimum donation amount is ₹100");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.set("charity_id", charityId);
    formData.set("amount", amount.toString());

    const order = await createDonationOrder(formData);

    if ("error" in order && order.error) {
      setError(order.error);
      setLoading(false);
      return;
    }

    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    document.body.appendChild(script);

    script.onload = () => {
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "GolfDraw",
        description: "Charitable Donation",
        order_id: order.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          if (!order.userId) {
            setError("User not authenticated");
            setLoading(false);
            return;
          }

          if (!order.charityId) {
            setError("Charity not found");
            setLoading(false);
            return;
          }

          const result = await verifyDonation({
            ...response,
            charity_id: order.charityId,
            amount: Number(amount),
            user_id: order.userId,
          });

          if (result.error) {
            setError(result.error);
            setLoading(false);
            return;
          }

          setSuccess(true);
          setAmount("");
          setLoading(false);
        },
        prefill: { contact: "", email: "" },
        theme: { color: "#10b981" },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      // @ts-expect-error Razorpay loaded via script
      const rzp = new window.Razorpay(options);
      rzp.open();
    };
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white">Make a donation</CardTitle>
        <p className="text-slate-400 text-sm">
          One-off donation — no subscription required
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Charity select */}
        <div className="space-y-1.5">
          <Label className="text-slate-400">Choose a charity</Label>
          <Select value={charityId} onValueChange={setCharityId}>
            <SelectTrigger className="bg-slate-700 border-slate-600 text-white focus:ring-emerald-500">
              <SelectValue placeholder="Select a charity" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              {charities.map((c) => (
                <SelectItem
                  key={c.id}
                  value={c.id}
                  className="text-white focus:bg-slate-700"
                >
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Quick amount buttons */}
        <div className="space-y-1.5">
          <Label className="text-slate-400">Amount</Label>
          <div className="flex gap-2 flex-wrap">
            {QUICK_AMOUNTS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAmount(a)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  amount === a
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white"
                }`}
              >
                {formatCurrency(a)}
              </button>
            ))}
          </div>
        </div>

        {/* Custom amount */}
        <div className="space-y-1.5">
          <Label className="text-slate-400 text-xs">
            Or enter custom amount (₹)
          </Label>
          <Input
            type="number"
            min={100}
            max={100000}
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value ? Number(e.target.value) : "")
            }
            placeholder="Min ₹100"
            className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
          />
        </div>

        {/* Summary */}
        {amount && charityId && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-3">
            <p className="text-emerald-400 text-sm">
              You are donating{" "}
              <span className="font-semibold">
                {formatCurrency(Number(amount))}
              </span>{" "}
              to{" "}
              <span className="font-semibold">
                {charities.find((c) => c.id === charityId)?.name}
              </span>
            </p>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-emerald-500/30 bg-emerald-500/10">
            <AlertDescription className="text-emerald-400">
              Thank you for your donation! Your contribution has been recorded.
            </AlertDescription>
          </Alert>
        )}

        <Button
          onClick={handleDonate}
          disabled={loading || !charityId || !amount}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50"
        >
          {loading
            ? "Processing..."
            : `Donate ${amount ? formatCurrency(Number(amount)) : ""}`}
        </Button>
      </CardContent>
    </Card>
  );
}
