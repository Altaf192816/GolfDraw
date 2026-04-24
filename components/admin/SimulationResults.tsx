"use client";

import { Badge } from "@/components/ui/badge";
import type { DrawResult, PrizeCalculation } from "@/lib/draw-engine";
import { formatCurrency } from "@/lib/utils/common";

interface Props {
  result: DrawResult;
  prizes: PrizeCalculation;
  drawnNumbers: number[];
  eligibleUsers: number;
}

export default function SimulationResults({
  result,
  prizes,
  drawnNumbers,
  eligibleUsers,
}: Props) {
  const totalWinners =
    result.five_match.length +
    result.four_match.length +
    result.three_match.length;

  return (
    <div className="space-y-5">
      {/* Drawn numbers */}
      <div>
        <p className="text-xs text-slate-500 mb-2">Drawn numbers</p>
        <div className="flex gap-2">
          {drawnNumbers.map((n) => (
            <div
              key={n}
              className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-sm"
            >
              {n}
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center">
          <div className="text-xl font-bold text-white">{eligibleUsers}</div>
          <div className="text-xs text-slate-500 mt-0.5">Eligible users</div>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center">
          <div className="text-xl font-bold text-emerald-400">
            {totalWinners}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Total winners</div>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center">
          <div className="text-xl font-bold text-white">
            {result.five_match.length > 0 ? "Won" : "Rollover"}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Jackpot</div>
        </div>
      </div>

      {/* Prize tiers */}
      <div className="space-y-3">
        {/* 5 match */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                5 match — Jackpot
              </Badge>
              <span className="text-xs text-slate-500">
                {result.five_match.length} winner
                {result.five_match.length !== 1 ? "s" : ""}
              </span>
            </div>
            <span className="text-sm font-medium text-emerald-400">
              {formatCurrency(prizes.five_match_pool)}
            </span>
          </div>
          {result.five_match.length === 0 ? (
            <p className="text-xs text-amber-400">
              No winners — jackpot rolls over to next month
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              {formatCurrency(prizes.per_winner.five_match)} per winner
            </p>
          )}
        </div>

        {/* 4 match */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                4 match
              </Badge>
              <span className="text-xs text-slate-500">
                {result.four_match.length} winner
                {result.four_match.length !== 1 ? "s" : ""}
              </span>
            </div>
            <span className="text-sm font-medium text-blue-400">
              {formatCurrency(prizes.four_match_pool)}
            </span>
          </div>
          {result.four_match.length > 0 && (
            <p className="text-xs text-slate-500">
              {formatCurrency(prizes.per_winner.four_match)} per winner
            </p>
          )}
        </div>

        {/* 3 match */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Badge className="bg-violet-500/10 text-violet-400 border-violet-500/20">
                3 match
              </Badge>
              <span className="text-xs text-slate-500">
                {result.three_match.length} winner
                {result.three_match.length !== 1 ? "s" : ""}
              </span>
            </div>
            <span className="text-sm font-medium text-violet-400">
              {formatCurrency(prizes.three_match_pool)}
            </span>
          </div>
          {result.three_match.length > 0 && (
            <p className="text-xs text-slate-500">
              {formatCurrency(prizes.per_winner.three_match)} per winner
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
