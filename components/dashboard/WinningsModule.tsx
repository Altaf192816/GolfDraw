import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils/common";
import ProofUpload from "./ProofUpload";

interface Winning {
  id: string;
  match_type: string;
  prize_amount: number;
  proof_url: string | null;
  verification_status: string;
  payout_status: string;
  draws: {
    title: string;
    published_at: string;
    draw_numbers: number[];
  } | null;
}

interface Props {
  winnings: Winning[];
}

function getMatchBadge(matchType: string) {
  if (matchType === "five_match")
    return (
      <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
        5 match — Jackpot
      </Badge>
    );
  if (matchType === "four_match")
    return (
      <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
        4 match
      </Badge>
    );
  return (
    <Badge className="bg-violet-500/10 text-violet-400 border-violet-500/20 text-xs">
      3 match
    </Badge>
  );
}

function getVerificationBadge(status: string) {
  if (status === "approved")
    return (
      <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
        Approved
      </Badge>
    );
  if (status === "rejected")
    return (
      <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-xs">
        Rejected
      </Badge>
    );
  return (
    <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-xs">
      Pending
    </Badge>
  );
}

function getPayoutBadge(status: string) {
  if (status === "paid")
    return (
      <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
        Paid
      </Badge>
    );
  return (
    <Badge className="bg-slate-500/10 text-slate-400 border-slate-500/20 text-xs">
      Pending
    </Badge>
  );
}

export default function WinningsModule({ winnings }: Props) {
  if (winnings.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        <div className="text-3xl mb-2">🏆</div>
        <p className="text-sm">No winnings yet.</p>
        <p className="text-xs mt-1">
          Enter scores and participate in the monthly draw.
        </p>
      </div>
    );
  }

  const totalWon = winnings
    .filter((w) => w.payout_status === "paid")
    .reduce((sum, w) => sum + w.prize_amount, 0);

  return (
    <div className="space-y-4">
      {/* Total won */}
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 flex items-center justify-between">
        <span className="text-sm text-slate-400">Total paid out</span>
        <span className="text-lg font-bold text-emerald-400">
          {formatCurrency(totalWon)}
        </span>
      </div>

      {/* Winnings list */}
      <div className="space-y-3">
        {winnings.map((w) => (
          <div
            key={w.id}
            className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-white">
                  {w.draws?.title ?? "Draw"}
                </p>
                {w.draws?.published_at && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {format(new Date(w.draws.published_at), "dd MMM yyyy")}
                  </p>
                )}
              </div>
              <span className="text-sm font-bold text-emerald-400">
                {formatCurrency(w.prize_amount)}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {getMatchBadge(w.match_type)}
              <span className="text-white text-sm">verification:</span>
              {getVerificationBadge(w.verification_status)}
              <span className="text-white text-sm">payout:</span>
              {getPayoutBadge(w.payout_status)}
            </div>

            {/* Proof upload */}
            {w.verification_status !== "approved" && (
              <ProofUpload
                winnerId={w.id}
                hasProof={!!w.proof_url}
                verificationStatus={w.verification_status}
              />
            )}

            {w.verification_status === "rejected" && (
              <p className="text-xs text-red-400">
                Your proof was rejected. Please re-upload a clear screenshot of
                your scores.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
