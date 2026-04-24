"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const signupSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  charityId: z.uuid("Please select a charity"),
  charityPercentage: z.number().min(10).max(100).default(10),
});

const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function signupAction(formData: FormData) {
  const raw = {
    fullName: formData.get("fullName") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    charityId: formData.get("charityId") as string,
    charityPercentage: Number(formData.get("charityPercentage") ?? 10),
  };

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { fullName, email, password, charityId, charityPercentage } =
    parsed.data;

  const supabase = await createClient();

  // Step 1 — create auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });

  if (authError) return { error: authError.message };
  if (!authData.user) return { error: "Signup failed. Please try again." };

  // Step 2 — create profile
  const { error: profileError } = await supabaseAdmin.from("profiles").insert({
    id: authData.user.id,
    email,
    full_name: fullName,
    role: "user",
    charity_id: charityId,
    charity_percentage: charityPercentage,
    updated_at: new Date().toISOString(),
  });

  if (profileError) return { error: profileError.message };

  // Step 3 — create inactive subscription row
  const { error: subError } = await supabaseAdmin.from("subscriptions").insert({
    user_id: authData.user.id,
    status: "inactive",
    updated_at: new Date().toISOString(),
  });

  if (subError) return { error: subError.message };

  redirect("/dashboard");
}

export async function loginAction(formData: FormData) {
  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) return { error: error.message };

  redirect("/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
