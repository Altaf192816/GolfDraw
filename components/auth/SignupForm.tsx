"use client";

import { useState, useTransition } from "react";
import { signupAction } from "@/actions/auth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Loader from "../ui/Loader";

interface Charity {
  id: string;
  name: string;
  description: string | null;
}

interface Props {
  charities: Charity[];
  preselectedCharityId?: string | null;
}

export default function SignupForm({ charities, preselectedCharityId }: Props) {
  const [charityId, setCharityId] = useState(preselectedCharityId ?? "");
  const [error, setError] = useState<string | null>(null);
  const [percentage, setPercentage] = useState(10);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      formData.set("charityPercentage", percentage.toString());
      formData.set("charityId", charityId);
      const result = await signupAction(formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <form action={handleSubmit}>
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-slate-400">Full name</Label>
            <Input
              name="fullName"
              type="text"
              required
              placeholder="Your name"
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-slate-400">Email</Label>
            <Input
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-slate-400">Password</Label>
            <Input
              name="password"
              type="password"
              required
              placeholder="Min 8 characters"
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-slate-400">Choose your charity</Label>
            <Select
              onValueChange={setCharityId}
              defaultValue={preselectedCharityId ?? undefined}
              required
            >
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

          <div className="space-y-1.5">
            <Label className="text-slate-400">
              Charity contribution —{" "}
              <span className="text-emerald-400 font-medium">
                {percentage}%
              </span>
            </Label>
            <input
              type="range"
              min={10}
              max={50}
              value={percentage}
              onChange={(e) => setPercentage(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>10% (min)</span>
              <span>50%</span>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            {isPending ? (
              <div className="flex items-center justify-center gap-2">
                <Loader size="sm" />
                <span>Creating account...</span>
              </div>
            ) : (
              "Create account"
            )}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}
