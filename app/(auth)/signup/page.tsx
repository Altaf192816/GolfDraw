import Link from "next/link";
import SignupForm from "@/components/auth/SignupForm";
import { createClient } from "@/lib/supabase/server";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ charity?: string }>;
}) {
  const { charity } = await searchParams;
  const supabase = await createClient();

  const { data: charities } = await supabase
    .from("charities")
    .select("id, name, description")
    .eq("active", true)
    .order("name");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Join the Platform
          </h1>
          <p className="text-slate-400">
            Play golf. Win prizes. Support charity.
          </p>
        </div>
        <SignupForm
          charities={charities ?? []}
          preselectedCharityId={charity ?? null}
        />
        <p className="text-center text-slate-400 text-sm mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-400 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
