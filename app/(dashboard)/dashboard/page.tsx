import Link from "next/link";
import { redirect } from "next/navigation";
import { checkAndUpdateSubscriptionStatus } from "@/actions/subscription";
import { getUserWinnings } from "@/actions/winners";
import CharityUpdatePopover from "@/components/dashboard/CharityUpdatePopover";
import DashboardNav from "@/components/dashboard/DashboardNav";
import ParticipationModule from "@/components/dashboard/ParticipationModule";
import ScoreEntryForm from "@/components/dashboard/ScoreEntryForm";
import ScoreList from "@/components/dashboard/ScoreList";
import WinningsModule from "@/components/dashboard/WinningsModule";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils/common";
import type { Charity, Score } from "@/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  await checkAndUpdateSubscriptionStatus(user.id);

  const [
    { data: profile },
    { data: subscription },
    { data: scores },
    { data: charities },
    { winnings },
    { data: publishedDraws },
  ] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("*, charities(id, name)")
      .eq("id", user.id)
      .single(),
    supabaseAdmin
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .single(),
    supabaseAdmin
      .from("scores")
      .select("*")
      .eq("user_id", user.id)
      .order("score_date", { ascending: false }),
    supabaseAdmin
      .from("charities")
      .select("id, name")
      .eq("active", true)
      .order("name"),
    getUserWinnings(user.id),
    supabaseAdmin
      .from("draws")
      .select("id, title, status, published_at, scheduled_at")
      .eq("status", "published")
      .order("published_at", { ascending: false }),
  ]);

  const charityData = (profile as any)?.charities;

  async function signOut() {
    "use server";
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white py-12">
      <DashboardNav
        fullName={profile?.full_name ?? null}
        email={user.email ?? null}
        signOutAction={signOut}
      />
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {profile?.full_name?.split(" ")[0] ?? "Player"}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your scores and track your draw entries
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Subscription */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                Subscription
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Badge
                  className={
                    subscription?.status === "active"
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-red-500/10 text-red-400 border-red-500/20"
                  }
                >
                  {subscription?.status ?? "inactive"}
                </Badge>
                <span className="text-sm text-white capitalize">
                  {subscription?.plan ?? "No plan"} plan
                </span>
              </div>
              {subscription?.current_period_end && (
                <p className="text-xs text-slate-500 mt-2">
                  Renews {formatDate(subscription.current_period_end)}
                </p>
              )}
              {subscription?.status !== "active" && (
                <Link
                  href="/subscribe"
                  className="inline-block mt-3 text-xs text-emerald-400 hover:underline"
                >
                  Subscribe to enter draws →
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Charity */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-400">
                  Your charity
                </CardTitle>
                <CharityUpdatePopover
                  charities={charities ?? []}
                  currentCharityId={profile?.charity_id ?? null}
                  currentPercentage={profile?.charity_percentage ?? 10}
                />
              </div>
            </CardHeader>
            <CardContent>
              {charityData ? (
                <>
                  <p className="text-white font-medium">{charityData.name}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {profile?.charity_percentage ?? 10}% of your subscription
                  </p>
                </>
              ) : (
                <p className="text-slate-500 text-sm">No charity selected</p>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-base">
                Add a score
              </CardTitle>
              <p className="text-xs text-slate-500">
                Stableford format · 1 to 45 points
              </p>
            </CardHeader>
            <CardContent>
              {subscription?.status === "active" ? (
                <ScoreEntryForm existingScores={(scores as Score[]) ?? []} />
              ) : (
                <div className="text-center py-6">
                  <p className="text-slate-500 text-sm mb-3">
                    Active subscription required to enter scores
                  </p>
                  <Link
                    href="/subscribe"
                    className="text-emerald-400 text-sm hover:underline"
                  >
                    Subscribe now →
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-base">
                Your scores
              </CardTitle>
              <p className="text-xs text-slate-500">
                Last 5 scores · most recent first
              </p>
            </CardHeader>
            <CardContent>
              <ScoreList scores={(scores as Score[]) ?? []} />
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-base">
                Draw participation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ParticipationModule
                scores={scores ?? []}
                subscription={subscription}
                publishedDraws={publishedDraws ?? []}
                winningsCount={winnings.length}
              />
            </CardContent>
          </Card>
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white text-base">Winnings</CardTitle>
            </CardHeader>
            <CardContent>
              <WinningsModule winnings={winnings} />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
