"use server";

import { endOfMonth, startOfMonth } from "date-fns";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  calculatePoolTotal,
  calculatePrizes,
  type EligibleUser,
  generateDrawNumbers,
  matchUsers,
} from "@/lib/draw-engine";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const drawSchema = z.object({
  title: z.string().min(1, "Title is required"),
  draw_mode: z.enum(["random", "algorithmic"]).default("random"),
});

// Verify current user is admin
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

  return { error: null, isAdmin: true, userId: user.id };
}

export async function createDrawAction(formData: FormData) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  const raw = {
    title: formData.get("title") as string,
  };

  const parsed = drawSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { title, draw_mode: drawMode } = parsed.data;
  const now = new Date();

  // Check one draw per month rule
  const { data: existing } = await supabaseAdmin
    .from("draws")
    .select("id, status, title")
    .gte("scheduled_at", startOfMonth(now).toISOString())
    .lte("scheduled_at", endOfMonth(now).toISOString())
    .single();

  if (existing) {
    return {
      error: `A draw already exists for this month — "${existing.title}" (${existing.status})`,
    };
  }

  // Count active subscribers for pool calculation
  const { count: activeSubscribers } = await supabaseAdmin
    .from("subscriptions")
    .select("*", { count: "exact", head: true })
    .eq("status", "active");

  const poolTotal = calculatePoolTotal(activeSubscribers ?? 0);

  // Get previous month jackpot if any
  const { data: lastDraw } = await supabaseAdmin
    .from("draws")
    .select("jackpot_carried_over, five_match_pool, id")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(1)
    .single();

  const { count: lastFiveMatchWinners } = lastDraw
    ? await supabaseAdmin
        .from("winners")
        .select("*", { count: "exact", head: true })
        .eq("draw_id", lastDraw.id)
        .eq("match_type", "five_match")
    : { count: 0 };

  const jackpotCarriedOver =
    lastFiveMatchWinners === 0 && lastDraw
      ? (lastDraw.jackpot_carried_over ?? 0) + (lastDraw.five_match_pool ?? 0)
      : 0;

  const { error: insertError } = await supabaseAdmin.from("draws").insert({
    title,
    scheduled_at: now.toISOString(),
    status: "pending",
    draw_mode: drawMode,
    pool_total: poolTotal,
    jackpot_carried_over: jackpotCarriedOver,
    updated_at: now.toISOString(),
  });

  if (insertError) return { error: insertError.message };

  revalidatePath("/admin/draws");
  return { success: true };
}

export async function simulateDrawAction(drawId: string) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  // Fetch draw
  const { data: draw } = await supabaseAdmin
    .from("draws")
    .select("*")
    .eq("id", drawId)
    .single();

  if (!draw) return { error: "Draw not found" };
  if (draw.status === "published") {
    return { error: "Draw is already published" };
  }

  // Fetch all active subscribers with their scores
  const { data: activeSubscriptions } = await supabaseAdmin
    .from("subscriptions")
    .select("user_id")
    .eq("status", "active");

  if (!activeSubscriptions || activeSubscriptions.length === 0) {
    return { error: "No active subscribers found" };
  }

  const userIds = activeSubscriptions.map((s) => s.user_id);

  const { data: scores } = await supabaseAdmin
    .from("scores")
    .select("user_id, score")
    .in("user_id", userIds);

  // Group scores by user
  const userScoresMap = new Map<string, number[]>();
  for (const s of scores ?? []) {
    if (!userScoresMap.has(s.user_id)) {
      userScoresMap.set(s.user_id, []);
    }
    userScoresMap.get(s.user_id)?.push(s.score);
  }

  // Build eligible users list — must have at least 1 score
  const eligibleUsers: EligibleUser[] = [];
  for (const [userId, userScores] of userScoresMap.entries()) {
    if (userScores.length > 0) {
      eligibleUsers.push({ userId, scores: userScores });
    }
  }

  if (eligibleUsers.length === 0) {
    return { error: "No eligible users with scores found" };
  }

  // Generate draw numbers and run matching
  const drawnNumbers = generateDrawNumbers();
  const result = matchUsers(drawnNumbers, eligibleUsers);
  const prizes = calculatePrizes(
    draw.pool_total,
    draw.jackpot_carried_over,
    result,
  );

  // Update draw with simulation results
  await supabaseAdmin
    .from("draws")
    .update({
      status: "simulated",
      draw_numbers: drawnNumbers,
      five_match_pool: prizes.five_match_pool,
      four_match_pool: prizes.four_match_pool,
      three_match_pool: prizes.three_match_pool,
      updated_at: new Date().toISOString(),
    })
    .eq("id", drawId);

  revalidatePath("/admin/draws");

  return {
    success: true,
    result,
    prizes,
    drawnNumbers,
    eligibleUsers: eligibleUsers.length,
  };
}

export async function publishDrawAction(drawId: string) {
  const { error: authError, isAdmin } = await verifyAdmin();
  if (authError || !isAdmin) return { error: authError };

  const { data: draw } = await supabaseAdmin
    .from("draws")
    .select("*")
    .eq("id", drawId)
    .single();

  if (!draw) return { error: "Draw not found" };
  if (draw.status !== "simulated") {
    return { error: "Run simulation before publishing" };
  }
  if (!draw.draw_numbers || draw.draw_numbers.length === 0) {
    return { error: "No draw numbers found — run simulation first" };
  }

  // Re-run matching with stored draw numbers
  const { data: activeSubscriptions } = await supabaseAdmin
    .from("subscriptions")
    .select("user_id")
    .eq("status", "active");

  const userIds = (activeSubscriptions ?? []).map((s) => s.user_id);

  const { data: scores } = await supabaseAdmin
    .from("scores")
    .select("user_id, score")
    .in("user_id", userIds);

  const userScoresMap = new Map<string, number[]>();
  for (const s of scores ?? []) {
    if (!userScoresMap.has(s.user_id)) {
      userScoresMap.set(s.user_id, []);
    }
    userScoresMap.get(s.user_id)?.push(s.score);
  }

  const eligibleUsers: EligibleUser[] = [];
  for (const [userId, userScores] of userScoresMap.entries()) {
    if (userScores.length > 0) {
      eligibleUsers.push({ userId, scores: userScores });
    }
  }

  const result = matchUsers(draw.draw_numbers, eligibleUsers);
  const prizes = calculatePrizes(
    draw.pool_total,
    draw.jackpot_carried_over,
    result,
  );

  const now = new Date().toISOString();

  // Insert winners
  const winnersToInsert = [
    ...result.five_match.map((w) => ({
      draw_id: drawId,
      user_id: w.userId,
      match_type: "five_match" as const,
      matched_numbers: w.matchedNumbers,
      prize_amount: prizes.per_winner.five_match,
      verification_status: "pending" as const,
      payout_status: "pending" as const,
      updated_at: now,
    })),
    ...result.four_match.map((w) => ({
      draw_id: drawId,
      user_id: w.userId,
      match_type: "four_match" as const,
      matched_numbers: w.matchedNumbers,
      prize_amount: prizes.per_winner.four_match,
      verification_status: "pending" as const,
      payout_status: "pending" as const,
      updated_at: now,
    })),
    ...result.three_match.map((w) => ({
      draw_id: drawId,
      user_id: w.userId,
      match_type: "three_match" as const,
      matched_numbers: w.matchedNumbers,
      prize_amount: prizes.per_winner.three_match,
      verification_status: "pending" as const,
      payout_status: "pending" as const,
      updated_at: now,
    })),
  ];

  if (winnersToInsert.length > 0) {
    const { error: winnersError } = await supabaseAdmin
      .from("winners")
      .insert(winnersToInsert);

    if (winnersError) return { error: winnersError.message };
  }

  // Update draw status to published
  await supabaseAdmin
    .from("draws")
    .update({
      status: "published",
      published_at: now,
      five_match_pool: prizes.five_match_pool,
      four_match_pool: prizes.four_match_pool,
      three_match_pool: prizes.three_match_pool,
      updated_at: now,
    })
    .eq("id", drawId);

  revalidatePath("/admin/draws");
  revalidatePath("/draws");
  revalidatePath("/dashboard");

  return {
    success: true,
    winnersCount: winnersToInsert.length,
    result,
    prizes,
  };
}

export async function getDraws() {
  const { data, error } = await supabaseAdmin
    .from("draws")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return { draws: [], error: error.message };
  return { draws: data, error: null };
}

export async function getPublishedDraws() {
  const { data, error } = await supabaseAdmin
    .from("draws")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) return { draws: [], error: error.message };
  return { draws: data, error: null };
}
