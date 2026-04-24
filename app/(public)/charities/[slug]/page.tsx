import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { uuidv4 } from "zod";
import Navbar from "@/components/home/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CharityEvent } from "@/types";

export default async function CharityProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data: charity } = await supabaseAdmin
    .from("charities")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .single();

  if (!charity) notFound();

  // Auth check for navbar only
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const events: CharityEvent[] = charity.events ?? [];

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar user={user} />

      <div className="max-w-3xl mx-auto px-4 pt-28 pb-16">
        <Link
          href="/charities"
          className="text-slate-500 hover:text-white text-sm transition-colors mb-8 inline-block"
        >
          ← All charities
        </Link>

        <div className="h-56 md:h-72 bg-slate-800 rounded-2xl overflow-hidden mb-8 relative">
          {charity.image_url ? (
            <Image
              src={charity.image_url}
              alt={charity.name}
              fill
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600">
              No image available
            </div>
          )}
          {charity.featured && (
            <div className="absolute top-4 left-4">
              <Badge className="bg-emerald-500 text-white border-0">
                Featured charity
              </Badge>
            </div>
          )}
        </div>

        <h1 className="text-3xl font-bold text-white mb-4">{charity.name}</h1>

        {charity.website && (
          <Link
            href={charity.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 text-sm hover:underline mb-4 inline-block"
          >
            {charity.website} ↗
          </Link>
        )}

        <p className="text-slate-400 leading-relaxed mb-8">
          {charity.description}
        </p>

        {events.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">
              Upcoming golf events
            </h2>
            <div className="space-y-3">
              {events.map((event, i) => (
                <div
                  key={`${uuidv4()}-${i}`}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-5 py-4 flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <span className="text-emerald-400 text-base">⛳</span>
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">
                      {event.title}
                    </p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {event.date}
                      {event.location ? ` · ${event.location}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {user && (
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href={"/subscribe"} className="flex-1">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white">
                Subscribe & support {charity.name}
              </Button>
            </Link>
            <Link href={`/donate?charity=${charity.id}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                Make a one-off donation
              </Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
