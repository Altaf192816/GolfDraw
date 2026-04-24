"use client";

import { format, parseISO } from "date-fns";
import { useState } from "react";
import { uuidv4 } from "zod";
import { deleteScoreAction } from "@/actions/scores";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Score } from "@/types";
import EditScoreDialog from "./EditScoreDialog";

interface Props {
  scores: Score[];
}

export default function ScoreList({ scores }: Props) {
  const [editingScore, setEditingScore] = useState<Score | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(scoreId: string) {
    setDeletingId(scoreId);
    await deleteScoreAction(scoreId);
    setDeletingId(null);
  }

  if (scores.length === 0) {
    return (
      <div className="text-center py-10 text-slate-500">
        <div className="text-4xl mb-3">⛳</div>
        <p className="text-sm">No scores yet. Add your first score above.</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {/* Score count indicator */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-slate-500">
            {scores.length} of 5 scores used
          </span>
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={`${i}-${uuidv4()}`}
                className={`w-2 h-2 rounded-full ${
                  i < scores.length ? "bg-emerald-500" : "bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>

        {scores.map((score, index) => (
          <div
            key={score.id}
            className="flex items-center gap-4 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3"
          >
            {/* Score value */}
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <span className="text-lg font-bold text-emerald-400">
                {score.score}
              </span>
            </div>

            {/* Date + label */}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white">
                {format(parseISO(score.score_date), "dd MMM yyyy")}
              </div>
              {index === 0 && (
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs mt-0.5">
                  Most recent
                </Badge>
              )}
              {index === scores.length - 1 && scores.length === 5 && (
                <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-xs mt-0.5">
                  Oldest — replaced next
                </Badge>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setEditingScore(score)}
                className="text-slate-400 hover:text-white hover:bg-slate-700 h-8 px-2"
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(score.id)}
                disabled={deletingId === score.id}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 px-2"
              >
                {deletingId === score.id ? "..." : "Delete"}
              </Button>
            </div>
          </div>
        ))}
      </div>

      {editingScore && (
        <EditScoreDialog
          score={editingScore}
          allScores={scores}
          open={!!editingScore}
          onClose={() => setEditingScore(null)}
        />
      )}
    </>
  );
}
