import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatCurrency } from "@/lib/utils/common";

export default async function AdminPage() {
  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { data: draws },
    { data: contributions },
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
      .select("pool_total, status")
      .eq("status", "published"),
    supabaseAdmin.from("charity_contributions").select("amount"),
  ]);

  const totalPrizePool = (draws ?? []).reduce(
    (sum, d) => sum + (d.pool_total ?? 0),
    0,
  );
  const totalCharityContributions = (contributions ?? []).reduce(
    (sum, c) => sum + (c.amount ?? 0),
    0,
  );

  const stats = [
    { label: "Total users", value: totalUsers ?? 0 },
    { label: "Active subscribers", value: activeSubscribers ?? 0 },
    { label: "Total prize pool", value: formatCurrency(totalPrizePool) },
    {
      label: "Charity contributions",
      value: formatCurrency(totalCharityContributions),
    },
  ];

  const links = [
    { href: "/admin/draws", label: "Draw management" },
    { href: "/admin/users", label: "User management" },
    { href: "/admin/charities", label: "Charity management" },
    { href: "/admin/winners", label: "Winner verification" },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-white">Admin dashboard</h1>

      {/* Stats */}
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

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-4">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="bg-slate-900 border-slate-800 hover:border-emerald-500/50 transition-colors cursor-pointer">
              <CardContent className="p-4">
                <p className="text-white font-medium text-sm">{link.label}</p>
                <p className="text-emerald-400 text-xs mt-1">Manage →</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
