"use server";

import { isAfter, parseISO, startOfDay } from "date-fns";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const scoreSchema = z.object({
  score: z
    .number({
      message: "Score must be a number",
    })
    .int("Score must be a whole number")
    .min(1, "Score must be at least 1")
    .max(45, "Score cannot exceed 45"),
  score_date: z
    .string()
    .min(1, "Date is required")
    .refine((val) => {
      const date = parseISO(val);
      return !Number.isNaN(date.getTime());
    }, "Invalid date format"),
});

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user)
    return { error: "Not authenticated", user: null, supabase: null };
  return { user, supabase, error: null };
}

export async function addScoreAction(formData: FormData) {
  const { user, supabase, error: authError } = await getAuthenticatedUser();
  if (authError || !user || !supabase) return { error: authError };

  // Parse input
  const raw = {
    score: Number(formData.get("score")),
    score_date: formData.get("score_date") as string,
  };

  // Zod validation
  const parsed = scoreSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { score, score_date } = parsed.data;

  // Check subscription is active
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", user.id)
    .single();

  if (!subscription || subscription.status !== "active") {
    revalidatePath("/dashboard");
    return { error: "You need an active subscription to enter scores" };
  }

  // Backend: future date check
  const scoreDate = parseISO(score_date);
  if (isAfter(startOfDay(scoreDate), startOfDay(new Date()))) {
    return { error: "Score date cannot be in the future" };
  }

  // Backend: duplicate date check
  const { data: existing } = await supabase
    .from("scores")
    .select("id")
    .eq("user_id", user.id)
    .eq("score_date", score_date)
    .single();

  if (existing) {
    return {
      error: "A score already exists for this date. Edit or delete it instead.",
    };
  }

  // Rolling 5-score logic
  const { data: allScores } = await supabase
    .from("scores")
    .select("id, score_date")
    .eq("user_id", user.id)
    .order("score_date", { ascending: true });

  if (allScores && allScores.length >= 5) {
    // Delete the oldest score
    const oldest = allScores[0];
    await supabase.from("scores").delete().eq("id", oldest.id);
  }

  // Insert new score
  const { error: insertError } = await supabase.from("scores").insert({
    user_id: user.id,
    score,
    score_date,
    updated_at: new Date().toISOString(),
  });

  if (insertError) {
    // Handle DB unique constraint violation gracefully
    if (insertError.code === "23505") {
      return { error: "A score already exists for this date" };
    }
    return { error: insertError.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function editScoreAction(formData: FormData) {
  const { user, supabase, error: authError } = await getAuthenticatedUser();
  if (authError || !user || !supabase) return { error: authError };

  const scoreId = formData.get("score_id") as string;
  if (!scoreId) return { error: "Score ID is required" };

  const raw = {
    score: Number(formData.get("score")),
    score_date: formData.get("score_date") as string,
  };

  const parsed = scoreSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { score, score_date } = parsed.data;

  // Future date check
  const scoreDate = parseISO(score_date);
  if (isAfter(startOfDay(scoreDate), startOfDay(new Date()))) {
    return { error: "Score date cannot be in the future" };
  }

  // Verify score belongs to this user
  const { data: existingScore } = await supabase
    .from("scores")
    .select("id, user_id")
    .eq("id", scoreId)
    .single();

  if (!existingScore || existingScore.user_id !== user.id) {
    return { error: "Score not found" };
  }

  // Duplicate date check — exclude current score
  const { data: duplicate } = await supabase
    .from("scores")
    .select("id")
    .eq("user_id", user.id)
    .eq("score_date", score_date)
    .neq("id", scoreId)
    .single();

  if (duplicate) {
    return { error: "A score already exists for this date" };
  }

  const { error: updateError } = await supabase
    .from("scores")
    .update({
      score,
      score_date,
      updated_at: new Date().toISOString(),
    })
    .eq("id", scoreId)
    .eq("user_id", user.id);

  if (updateError) return { error: updateError.message };

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteScoreAction(scoreId: string) {
  const { user, supabase, error: authError } = await getAuthenticatedUser();
  if (authError || !user || !supabase) return { error: authError };

  const { error: deleteError } = await supabase
    .from("scores")
    .delete()
    .eq("id", scoreId)
    .eq("user_id", user.id);

  if (deleteError) return { error: deleteError.message };

  revalidatePath("/dashboard");
  return { success: true };
}

export async function getUserScores(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("scores")
    .select("*")
    .eq("user_id", userId)
    .order("score_date", { ascending: false });

  if (error) return { scores: [], error: error.message };
  return { scores: data, error: null };
}
