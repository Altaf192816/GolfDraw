"use client";

import { format, parseISO, startOfDay } from "date-fns";
import { useState, useTransition } from "react";
import { DayPicker } from "react-day-picker";
import { editScoreAction } from "@/actions/scores";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import Loader from "@/components/ui/Loader";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Score } from "@/types";
import "react-day-picker/dist/style.css";

interface Props {
  score: Score;
  allScores: Score[];
  open: boolean;
  onClose: () => void;
}

export default function EditScoreDialog({
  score,
  allScores,
  open,
  onClose,
}: Props) {
  const [selectedDate, setSelectedDate] = useState<Date>(
    parseISO(score.score_date),
  );
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const disabledDates = allScores
    .filter((s) => s.id !== score.id)
    .map((s) => parseISO(s.score_date));

  const disabledMatcher = [...disabledDates, { after: startOfDay(new Date()) }];

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      formData.set("score_id", score.id);
      formData.set("score_date", format(selectedDate, "yyyy-MM-dd"));

      const result = await editScoreAction(formData);

      if (result?.error) {
        setError(result.error);
      } else {
        onClose();
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-white">Edit score</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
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
              defaultValue={score.score}
              required
              className="bg-slate-700 border-slate-600 text-white focus-visible:ring-emerald-500"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-slate-400">Date played</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
                >
                  {format(selectedDate, "dd MMM yyyy")}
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
                    if (date) {
                      setSelectedDate(date);
                      setCalendarOpen(false);
                    }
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
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="flex-1 border-slate-600 text-slate-400 hover:bg-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {isPending ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader size="sm" />
                  <span>Saving...</span>
                </div>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
