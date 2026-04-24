"use server";

import { error } from "console";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function uploadProofAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated" };

  const file = formData.get("proof") as File;
  const winnerId = formData.get("winner_id") as string;

  if (!file || file.size === 0) return { error: "No file selected" };

  // Validate file type
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ];
  if (!allowedTypes.includes(file.type)) {
    return { error: "Only JPG, PNG, WEBP or PDF files allowed" };
  }

  // Validate file size — 5MB max
  if (file.size > 5 * 1024 * 1024) {
    return { error: "File size must be under 5MB" };
  }

  // Verify winner belongs to this user
  const { data: winner } = await supabaseAdmin
    .from("winners")
    .select("id, user_id, verification_status")
    .eq("id", winnerId)
    .single();

  if (!winner) return { error: "Winner record not found" };
  if (winner.user_id !== user.id) return { error: "Not authorized" };

  const ext = file.name.split(".").pop();
  const path = `${winnerId}/proof.${ext}`;

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("winner-proofs")
    .upload(path, file, { upsert: true });

  if (uploadError) return { error: uploadError.message };

  // Update winner record
  const { error: updateError } = await supabaseAdmin
    .from("winners")
    .update({
      proof_url: path,
      verification_status: "pending",
      updated_at: new Date().toISOString(),
    })
    .eq("id", winnerId);

  if (updateError) return { error: updateError.message };

  revalidatePath("/dashboard");
  return { success: true };
}

export async function approveWinnerAction(winnerId: string) {
  const { error } = await supabaseAdmin
    .from("winners")
    .update({
      verification_status: "approved",
      updated_at: new Date().toISOString(),
    })
    .eq("id", winnerId);

  if (error) return { error: error.message };

  revalidatePath("/admin/winners");
  return { success: true };
}

export async function rejectWinnerAction(winnerId: string) {
  const { error } = await supabaseAdmin
    .from("winners")
    .update({
      verification_status: "rejected",
      updated_at: new Date().toISOString(),
    })
    .eq("id", winnerId);

  if (error) return { error: error.message };

  revalidatePath("/admin/winners");
  return { success: true };
}

export async function markPaidAction(winnerId: string) {
  const { error } = await supabaseAdmin
    .from("winners")
    .update({
      payout_status: "paid",
      updated_at: new Date().toISOString(),
    })
    .eq("id", winnerId);

  if (error) return { error: error.message };

  revalidatePath("/admin/winners");
  return { success: true };
}

export async function getUserWinnings(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("winners")
    .select(`
      *,
      draws (title, published_at, draw_numbers)
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { winnings: [], error: error.message };
  return { winnings: data, error: null };
}

export async function getAllWinners() {
  const { data, error } = await supabaseAdmin
    .from("winners")
    .select(`
      *,
      draws (title, published_at),
      profiles (full_name, email)
    `)
    .order("created_at", { ascending: false });

  if (error) return { winners: [], error: error.message };
  return { winners: data, error: null };
}

export async function getProofSignedUrl(proofPath: string) {
  const { data, error } = await supabaseAdmin.storage
    .from("winner-proofs")
    .createSignedUrl(proofPath, 60 * 60); // 1 hour expiry

  if (error) return { error: error.message };
  return { url: data.signedUrl };
}
