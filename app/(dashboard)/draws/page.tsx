import { format } from "date-fns";
import { getPublishedDraws } from "@/actions/draw";
import Navbar from "@/components/home/Navbar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils/common";

export default async function DrawsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { draws } = await getPublishedDraws();

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar user={user} />

      <div className="max-w-3xl mx-auto px-4 pt-28 pb-16">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">Draw results</h1>
          <p className="text-slate-400">
            Monthly draw results — published once per month
          </p>
        </div>

        {draws.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <p className="text-lg mb-2">No draws published yet</p>
            <p className="text-sm">Check back after the first monthly draw</p>
          </div>
        ) : (
          <div className="space-y-5">
            {draws.map((draw) => (
              <Card key={draw.id} className="bg-slate-900 border-slate-800">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-base">
                      {draw.title}
                    </CardTitle>
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                      Published
                    </Badge>
                  </div>
                  <p className="text-slate-500 text-xs">
                    {draw.published_at
                      ? format(new Date(draw.published_at), "dd MMM yyyy")
                      : ""}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Drawn numbers */}
                  {draw.draw_numbers && (
                    <div>
                      <p className="text-xs text-slate-500 mb-2">
                        Drawn numbers
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {draw.draw_numbers.map((n: number) => (
                          <div
                            key={n}
                            className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-sm"
                          >
                            {n}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prize pools */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3">
                      <div className="text-sm font-bold text-emerald-400">
                        {formatCurrency(draw.five_match_pool)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        5-match jackpot
                      </div>
                    </div>
                    <div className="text-center bg-blue-500/5 border border-blue-500/20 rounded-xl p-3">
                      <div className="text-sm font-bold text-blue-400">
                        {formatCurrency(draw.four_match_pool)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        4-match pool
                      </div>
                    </div>
                    <div className="text-center bg-violet-500/5 border border-violet-500/20 rounded-xl p-3">
                      <div className="text-sm font-bold text-violet-400">
                        {formatCurrency(draw.three_match_pool)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        3-match pool
                      </div>
                    </div>
                  </div>

                  {draw.jackpot_carried_over > 0 && (
                    <p className="text-xs text-amber-400">
                      ↑ Includes {formatCurrency(draw.jackpot_carried_over)}{" "}
                      jackpot carried over from previous month
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
