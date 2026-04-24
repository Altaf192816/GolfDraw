import { formatDate } from "@/lib/utils/common";

interface Draw {
  id: string;
  title: string;
  status: string;
  published_at: string | null;
  scheduled_at: string | null;
}

interface Props {
  scores: { id: string }[];
  subscription: { status: string } | null;
  publishedDraws: Draw[];
  winningsCount: number;
}

export default function ParticipationModule({
  scores,
  subscription,
  publishedDraws,
  winningsCount,
}: Props) {
  const isActive = subscription?.status === "active";
  const hasEnoughScores = scores.length >= 1;
  const isEligible = isActive && hasEnoughScores;

  return (
    <div className="space-y-4">
      {/* Eligibility */}
      <div
        className={`rounded-xl px-4 py-3 border ${
          isEligible
            ? "bg-emerald-500/10 border-emerald-500/20"
            : "bg-amber-500/10 border-amber-500/20"
        }`}
      >
        <p
          className={`text-sm font-medium ${
            isEligible ? "text-emerald-400" : "text-amber-400"
          }`}
        >
          {isEligible
            ? "✓ Eligible for next draw"
            : !isActive
              ? "⚠ Active subscription required"
              : "⚠ Add at least 1 score to be eligible"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center bg-slate-800/50 border border-slate-700 rounded-xl py-3">
          <div className="text-xl font-bold text-white">{scores.length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Scores entered</div>
        </div>
        <div className="text-center bg-slate-800/50 border border-slate-700 rounded-xl py-3">
          <div className="text-xl font-bold text-white">
            {publishedDraws.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Draws run</div>
        </div>
        <div className="text-center bg-slate-800/50 border border-slate-700 rounded-xl py-3">
          <div className="text-xl font-bold text-emerald-400">
            {winningsCount}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Times won</div>
        </div>
      </div>

      {/* Recent draws */}
      {publishedDraws.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500 uppercase tracking-wider">
            Recent draws
          </p>
          {publishedDraws.slice(0, 3).map((draw) => (
            <div
              key={draw.id}
              className="flex items-center justify-between bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2"
            >
              <span className="text-sm text-white">{draw.title}</span>
              <span className="text-xs text-slate-500">
                {draw.published_at ? formatDate(draw.published_at) : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
