"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const charityUpdateSchema = z.object({
  charity_id: z.string().uuid("Please select a charity"),
  charity_percentage: z
    .number()
    .min(10, "Minimum contribution is 10%")
    .max(100, "Maximum contribution is 100%"),
});

export async function updateCharityAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return { error: "Not authenticated" };

  const raw = {
    charity_id: formData.get("charity_id") as string,
    charity_percentage: Number(formData.get("charity_percentage")),
  };

  const parsed = charityUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { charity_id, charity_percentage } = parsed.data;

  const { error } = await supabase
    .from("profiles")
    .update({
      charity_id,
      charity_percentage,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return { success: true };
}
