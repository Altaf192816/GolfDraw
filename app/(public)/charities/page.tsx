import Link from "next/link";
import CharitySearch from "@/components/charities/CharitySearch";
import Navbar from "@/components/home/Navbar";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Charities — GolfDraw",
  description: "Explore the charities supported by GolfDraw subscribers",
};

export default async function CharitiesPage() {
  const supabase = await createClient();

  const { data: charities } = await supabase
    .from("charities")
    .select("id, name, slug, description, image_url, featured")
    .eq("active", true)
    .order("featured", { ascending: false })
    .order("name", { ascending: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar user={user} />

      <div className="max-w-5xl mx-auto px-4 pt-28 pb-16">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">Our charities</h1>
          <p className="text-slate-400 text-lg max-w-xl">
            Every subscription contributes to one of these causes. Search,
            explore, and find the charity that matters most to you.
          </p>
        </div>

        <CharitySearch charities={charities ?? []} />

        {/* Donate CTA */}
        <div className="mt-16 text-center bg-slate-900 border border-slate-800 rounded-2xl py-10 px-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            Want to give more?
          </h2>
          <p className="text-slate-400 text-sm mb-5">
            Make a one-off donation to any charity — no subscription needed.
          </p>
          <Link
            href="/donate"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            Donate now
          </Link>
        </div>
      </div>
    </main>
  );
}
