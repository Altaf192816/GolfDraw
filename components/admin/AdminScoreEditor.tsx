"use client";

import { format, parseISO, startOfDay } from "date-fns";
import { useState, useTransition } from "react";
import { DayPicker } from "react-day-picker";
import { adminEditScoreAction } from "@/actions/admin";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Loader from "@/components/ui/Loader";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";
import type { Score } from "@/types";
import "react-day-picker/dist/style.css";

interface Props {
  scores: Score[];
  userId: string;
}

export default function AdminScoreEditor({ scores, userId }: Props) {
  const [editingScore, setEditingScore] = useState<Score | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function startEdit(score: Score) {
    setEditingScore(score);
    setSelectedDate(parseISO(score.score_date));
    setError(null);
    setSuccess(null);
  }

  function cancelEdit() {
    setEditingScore(null);
    setSelectedDate(undefined);
    setError(null);
  }

  const disabledDates = scores
    .filter((s) => s.id !== editingScore?.id)
    .map((s) => parseISO(s.score_date));

  const disabledMatcher = [...disabledDates, { after: startOfDay(new Date()) }];

  function handleSubmit(formData: FormData) {
    if (!editingScore || !selectedDate) return;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      formData.set("score_id", editingScore.id);
      formData.set("score_date", format(selectedDate, "yyyy-MM-dd"));

      const result = await adminEditScoreAction(formData);

      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess("Score updated successfully");
        setEditingScore(null);
        setSelectedDate(undefined);
      }
    });
  }

  if (scores.length === 0) {
    return (
      <p className="text-slate-500 text-sm text-center py-4">
        No scores entered yet
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {success && (
        <Alert className="border-emerald-500/30 bg-emerald-500/10 py-2">
          <AlertDescription className="text-emerald-400 text-xs">
            {success}
          </AlertDescription>
        </Alert>
      )}

      {/* Score list */}
      {!editingScore && (
        <div className="space-y-2">
          {scores.map((score, index) => (
            <div
              key={score.id}
              className="flex items-center justify-between bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-emerald-400">
                    {score.score}
                  </span>
                </div>
                <div>
                  <p className="text-white text-sm">
                    {format(parseISO(score.score_date), "dd MMM yyyy")}
                  </p>
                  {index === 0 && (
                    <p className="text-xs text-slate-500">Most recent</p>
                  )}
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => startEdit(score)}
                className="text-slate-400 hover:text-white hover:bg-slate-700 h-7 text-xs"
              >
                Edit
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Edit form */}
      {editingScore && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-medium text-white">Editing score</p>
            <button
              type="button"
              onClick={cancelEdit}
              disabled={isPending}
              className="text-slate-500 hover:text-white text-xs transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>

          <form action={handleSubmit} className="space-y-3">
            {/* Score input */}
            <div className="space-y-1.5">
              <Label className="text-slate-400 text-xs">Score (1–45)</Label>
              <Input
                name="score"
                type="number"
                min={1}
                max={45}
                defaultValue={editingScore.score}
                required
                className="bg-slate-700 border-slate-600 text-white focus-visible:ring-emerald-500 h-9"
              />
            </div>

            {/* Date picker */}
            <div className="space-y-1.5">
              <Label className="text-slate-400 text-xs">Date played</Label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal bg-slate-700 border-slate-600 hover:bg-slate-600 h-9 text-sm",
                      !selectedDate ? "text-slate-500" : "text-white",
                    )}
                  >
                    {selectedDate
                      ? format(selectedDate, "dd MMM yyyy")
                      : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto p-0 bg-slate-800 border-slate-700"
                  align="start"
                >
                  <DayPicker
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      setSelectedDate(date);
                      setCalendarOpen(false);
                    }}
                    disabled={disabledMatcher}
                    toDate={new Date()}
                    className="text-white p-3"
                    classNames={{
                      months: "flex flex-col",
                      caption: "flex justify-center pt-1 relative items-center",
                      caption_label: "text-sm font-medium text-white",
                      nav: "space-x-1 flex items-center",
                      nav_button:
                        "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 text-white",
                      nav_button_previous: "absolute left-1",
                      nav_button_next: "absolute right-1",
                      table: "w-full border-collapse space-y-1",
                      head_row: "flex",
                      head_cell:
                        "text-slate-500 rounded-md w-9 font-normal text-xs",
                      row: "flex w-full mt-2",
                      cell: "h-9 w-9 text-center text-sm p-0 relative",
                      day: "h-9 w-9 p-0 font-normal rounded-md text-white hover:bg-emerald-600",
                      day_selected: "bg-emerald-600 text-white",
                      day_today: "border border-emerald-500 text-emerald-400",
                      day_outside: "text-slate-600 opacity-50",
                      day_disabled:
                        "text-slate-600 opacity-30 cursor-not-allowed hover:bg-transparent",
                      day_hidden: "invisible",
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertDescription className="text-xs">{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={cancelEdit}
                disabled={isPending}
                className="flex-1 border-slate-600 text-slate-400 hover:bg-slate-700 h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || !selectedDate}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white h-8 text-xs"
              >
                {isPending ? (
                  <div className="flex items-center justify-center gap-1.5">
                    <Loader size="sm" />
                    <span>Saving...</span>
                  </div>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
