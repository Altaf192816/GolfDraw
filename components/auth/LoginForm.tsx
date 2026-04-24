"use client";

import { useState, useTransition } from "react";
import { loginAction } from "@/actions/auth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Loader from "../ui/Loader";

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await loginAction(formData);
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
              placeholder="Your password"
              className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isPending}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            {isPending ? (
              <div className="flex items-center justify-center gap-2">
                <Loader size="sm" />
                <span>Signing in...</span>
              </div>
            ) : (
              "Sign in"
            )}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}
