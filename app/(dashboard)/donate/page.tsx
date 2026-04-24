import { redirect } from "next/navigation";
import DonationForm from "@/components/charities/DonationForm";
import Navbar from "@/components/home/Navbar";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Donate — GolfDraw",
  description: "Make a one-off donation to a charity of your choice",
};

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ charity?: string }>;
}) {
  const { charity } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: charities } = await supabase
    .from("charities")
    .select("id, name")
    .eq("active", true)
    .order("name");

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar user={user} />

      <div className="max-w-lg mx-auto px-4 pt-28 pb-16">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-3">
            Make a donation
          </h1>
          <p className="text-slate-400">
            Support a charity directly. 100% of your donation goes to your
            chosen charity.
          </p>
        </div>

        <DonationForm
          charities={charities ?? []}
          preselectedCharityId={charity}
        />

        <p className="text-center text-slate-600 text-xs mt-6">
          Payments processed securely via Razorpay. GolfDraw does not store your
          payment details.
        </p>
      </div>
    </main>
  );
}
