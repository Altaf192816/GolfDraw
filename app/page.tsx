import CharitiesSection from "@/components/home/CharitiesSection";
import CTASection from "@/components/home/CTASection";
import DrawMechanics from "@/components/home/DrawMechanics";
import HeroSection from "@/components/home/HeroSection";
import HowItWorks from "@/components/home/HowItWorks";
import Navbar from "@/components/home/Navbar";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: charities } = await supabase
    .from("charities")
    .select("id, name, description, image_url, featured")
    .eq("active", true)
    .order("featured", { ascending: false })
    .limit(6);

  return (
    <main className="min-h-screen bg-slate-950 text-white py-12">
      <Navbar user={null} />
      <HeroSection />
      <HowItWorks />
      <DrawMechanics />
      <CharitiesSection charities={charities ?? []} />
      <CTASection />
    </main>
  );
}
