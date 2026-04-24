"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

async function verifyAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated", isAdmin: false };

  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { error: "Not authorized", isAdmin: false };
  }
  return { error: null, isAdmin: true };
}

// ── USER MANAGEMENT ──────────────────────────────────────

export async function getAllUsers() {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select(`
      *,
      subscriptions (status, plan, current_period_end)
    `)
    .eq("role", "user")
    .order("created_at", { ascending: false });

  if (error) return { users: [], error: error.message };
  return { users: data, error: null };
}

export async function updateUserAction(formData: FormData) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  const userId = formData.get("user_id") as string;
  const fullName = formData.get("full_name") as string;
  const role = formData.get("role") as string;

  const { error } = await supabaseAdmin
    .from("profiles")
    .update({
      full_name: fullName,
      role,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateSubscriptionStatusAction(
  userId: string,
  status: string,
) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  const { error } = await supabaseAdmin
    .from("subscriptions")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  return { success: true };
}

// ── CHARITY MANAGEMENT ───────────────────────────────────

const charitySchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  image_url: z.string().optional(),
  website: z.string().optional(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export async function createCharityAction(formData: FormData) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  const raw = {
    name: formData.get("name") as string,
    slug: (formData.get("name") as string)
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, ""),
    description: formData.get("description") as string,
    image_url: formData.get("image_url") as string,
    website: formData.get("website") as string,
    featured: formData.get("featured") === "true",
    active: true,
  };

  const parsed = charitySchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { error } = await supabaseAdmin.from("charities").insert({
    ...parsed.data,
    updated_at: new Date().toISOString(),
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/charities");
  revalidatePath("/charities");
  return { success: true };
}

export async function updateCharityAdminAction(formData: FormData) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  const charityId = formData.get("charity_id") as string;

  const { error } = await supabaseAdmin
    .from("charities")
    .update({
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      image_url: formData.get("image_url") as string,
      website: formData.get("website") as string,
      featured: formData.get("featured") === "true",
      active: formData.get("active") === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", charityId);

  if (error) return { error: error.message };

  revalidatePath("/admin/charities");
  revalidatePath("/charities");
  return { success: true };
}

export async function deleteCharityAction(charityId: string) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  // Soft delete — set active = false
  const { error } = await supabaseAdmin
    .from("charities")
    .update({
      active: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", charityId);

  if (error) return { error: error.message };

  revalidatePath("/admin/charities");
  return { success: true };
}

export async function getAdminUserScores(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("scores")
    .select("*")
    .eq("user_id", userId)
    .order("score_date", { ascending: false });

  if (error) return { scores: [], error: error.message };
  return { scores: data, error: null };
}

export async function adminEditScoreAction(formData: FormData) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  const scoreId = formData.get("score_id") as string;
  const score = Number(formData.get("score"));
  const score_date = formData.get("score_date") as string;

  if (!scoreId) return { error: "Score ID required" };
  if (score < 1 || score > 45)
    return { error: "Score must be between 1 and 45" };

  // Duplicate date check — exclude current score
  const { data: duplicate } = await supabaseAdmin
    .from("scores")
    .select("id")
    .eq("score_date", score_date)
    .neq("id", scoreId)
    .single();

  if (duplicate) return { error: "A score already exists for this date" };

  const { error } = await supabaseAdmin
    .from("scores")
    .update({
      score,
      score_date,
      updated_at: new Date().toISOString(),
    })
    .eq("id", scoreId);

  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  return { success: true };
}
