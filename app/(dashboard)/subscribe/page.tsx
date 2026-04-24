import { redirect } from "next/navigation";
import SubscribePlans from "@/components/subscription/SubscribePlans";
import { createClient } from "@/lib/supabase/server";

export default async function SubscribePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", user.id)
    .single();

  if (subscription?.status === "active") redirect("/dashboard");

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">
            Choose your plan
          </h1>
          <p className="text-slate-400">
            Every subscription contributes to your chosen charity
          </p>
        </div>
        <SubscribePlans userId={user.id} />
      </div>
    </div>
  );
}
