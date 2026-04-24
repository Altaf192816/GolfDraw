import { format } from "date-fns";
import { uuidv4 } from "zod";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatCurrency } from "@/lib/utils/common";

export default async function AdminReportsPage() {
  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { count: totalDraws },
    { data: draws },
    { data: contributions },
    { data: winners },
  ] = await Promise.all([
    supabaseAdmin
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "user"),
    supabaseAdmin
      .from("subscriptions")
      .select("*", { count: "exact", head: true })
      .eq("status", "active"),
    supabaseAdmin
      .from("draws")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabaseAdmin
      .from("draws")
      .select(
        "title, pool_total, five_match_pool, four_match_pool, three_match_pool, published_at, status",
      )
      .eq("status", "published")
      .order("published_at", { ascending: false }),
    supabaseAdmin.from("charity_contributions").select("amount, source"),
    supabaseAdmin
      .from("winners")
      .select("prize_amount, payout_status, verification_status"),
  ]);

  const totalPrizePool = (draws ?? []).reduce(
    (sum, d) => sum + (d.pool_total ?? 0),
    0,
  );
  const totalPaidOut = (winners ?? [])
    .filter((w) => w.payout_status === "paid")
    .reduce((sum, w) => sum + (w.prize_amount ?? 0), 0);
  const totalCharityContributions = (contributions ?? []).reduce(
    (sum, c) => sum + (c.amount ?? 0),
    0,
  );
  const totalWinners = winners?.length ?? 0;
  const approvedWinners = (winners ?? []).filter(
    (w) => w.verification_status === "approved",
  ).length;

  const stats = [
    { label: "Total users", value: totalUsers ?? 0 },
    { label: "Active subscribers", value: activeSubscribers ?? 0 },
    { label: "Draws published", value: totalDraws ?? 0 },
    { label: "Total prize pool", value: formatCurrency(totalPrizePool) },
    { label: "Total paid out", value: formatCurrency(totalPaidOut) },
    {
      label: "Charity contributions",
      value: formatCurrency(totalCharityContributions),
    },
    { label: "Total winners", value: totalWinners },
    { label: "Verified winners", value: approvedWinners },
  ];

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-xl font-bold text-white">Reports & analytics</h1>
        <p className="text-slate-500 text-sm mt-1">
          Platform statistics and draw history
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-slate-400">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Draw history table */}
      {(draws ?? []).length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-white mb-4">
            Draw history
          </h2>
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-800 hover:bg-transparent">
                  <TableHead className="text-slate-400">Draw</TableHead>
                  <TableHead className="text-slate-400">Published</TableHead>
                  <TableHead className="text-slate-400">Pool total</TableHead>
                  <TableHead className="text-slate-400">5-match</TableHead>
                  <TableHead className="text-slate-400">4-match</TableHead>
                  <TableHead className="text-slate-400">3-match</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {draws ? (
                  draws.map((draw, i) => (
                    <TableRow
                      key={`${uuidv4()}-${i}`}
                      className="border-slate-800 hover:bg-slate-800/50"
                    >
                      <TableCell className="text-white font-medium text-sm">
                        {draw.title}
                      </TableCell>
                      <TableCell className="text-slate-400 text-sm">
                        {draw.published_at
                          ? format(new Date(draw.published_at), "dd MMM yyyy")
                          : "—"}
                      </TableCell>
                      <TableCell className="text-emerald-400 font-medium text-sm">
                        {formatCurrency(draw.pool_total)}
                      </TableCell>
                      <TableCell className="text-slate-300 text-sm">
                        {formatCurrency(draw.five_match_pool)}
                      </TableCell>
                      <TableCell className="text-slate-300 text-sm">
                        {formatCurrency(draw.four_match_pool)}
                      </TableCell>
                      <TableCell className="text-slate-300 text-sm">
                        {formatCurrency(draw.three_match_pool)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <p>No draws found</p>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
