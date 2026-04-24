"use client";

import { format, parseISO, startOfDay } from "date-fns";
import { useState, useTransition } from "react";
import { DayPicker } from "react-day-picker";
import { addScoreAction } from "@/actions/scores";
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
  existingScores: Score[];
}

export default function ScoreEntryForm({ existingScores }: Props) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const disabledDates = existingScores.map((s) => parseISO(s.score_date));
  const disabledMatcher = [...disabledDates, { after: startOfDay(new Date()) }];

  function handleSubmit(formData: FormData) {
    if (!selectedDate) {
      setError("Please select a date");
      return;
    }

    setError(null);
    setSuccess(false);

    startTransition(async () => {
      formData.set("score_date", format(selectedDate, "yyyy-MM-dd"));

      const result = await addScoreAction(formData);

      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setSelectedDate(undefined);
        const form = document.getElementById("score-form") as HTMLFormElement;
        form?.reset();
        setTimeout(() => setSuccess(false), 3000);
      }
    });
  }

  const atLimit = existingScores.length >= 5;

  return (
    <form id="score-form" action={handleSubmit} className="space-y-4">
      {atLimit && (
        <Alert className="border-amber-500/30 bg-amber-500/10">
          <AlertDescription className="text-amber-400 text-sm">
            You have 5 scores. Adding a new one will remove your oldest score.
          </AlertDescription>
        </Alert>
      )}

      {/* Score Input */}
      <div className="space-y-1.5">
        <Label className="text-slate-400">
          Stableford score{" "}
          <span className="text-slate-500 text-xs">(1 – 45)</span>
        </Label>
        <Input
          name="score"
          type="number"
          min={1}
          max={45}
          required
          placeholder="e.g. 32"
          className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
        />
      </div>

      {/* Date Picker */}
      <div className="space-y-1.5">
        <Label className="text-slate-400">Date played</Label>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal bg-slate-700 border-slate-600 hover:bg-slate-600",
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
                month: "space-y-4",
                caption: "flex justify-center pt-1 relative items-center",
                caption_label: "text-sm font-medium text-white",
                nav: "space-x-1 flex items-center",
                nav_button: cn(
                  "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 text-white",
                ),
                nav_button_previous: "absolute left-1",
                nav_button_next: "absolute right-1",
                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell: "text-slate-500 rounded-md w-9 font-normal text-xs",
                row: "flex w-full mt-2",
                cell: "h-9 w-9 text-center text-sm p-0 relative",
                day: cn(
                  "h-9 w-9 p-0 font-normal rounded-md",
                  "text-white hover:bg-emerald-600 hover:text-white",
                  "focus:bg-emerald-600 focus:text-white",
                ),
                day_selected: "bg-emerald-600 text-white hover:bg-emerald-500",
                day_today: "border border-emerald-500 text-emerald-400",
                day_outside: "text-slate-600 opacity-50",
                day_disabled:
                  "text-slate-600 opacity-30 cursor-not-allowed hover:bg-transparent hover:text-slate-600",
                day_hidden: "invisible",
              }}
            />
          </PopoverContent>
        </Popover>
        {disabledDates.length > 0 && (
          <p className="text-xs text-slate-500">
            Greyed out dates already have a score entered.
          </p>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-emerald-500/30 bg-emerald-500/10">
          <AlertDescription className="text-emerald-400">
            Score added successfully!
          </AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={isPending || !selectedDate}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50"
      >
        {isPending ? (
          <div className="flex items-center justify-center gap-2">
            <Loader size="sm" />
            <span>Adding score...</span>
          </div>
        ) : (
          "Add score"
        )}
      </Button>
    </form>
  );
}
