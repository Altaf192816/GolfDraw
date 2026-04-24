"use client";

import { useState } from "react";
import { updateCharityAction } from "@/actions/charity";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Charity } from "@/types";

interface Props {
  charities: Pick<Charity, "id" | "name">[];
  currentCharityId: string | null;
  currentPercentage: number;
}

export default function CharityUpdatePopover({
  charities,
  currentCharityId,
  currentPercentage,
}: Props) {
  const [open, setOpen] = useState(false);
  const [charityId, setCharityId] = useState(currentCharityId ?? "");
  const [percentage, setPercentage] = useState(currentPercentage);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    setSuccess(false);

    formData.set("charity_id", charityId);
    formData.set("charity_percentage", percentage.toString());

    const result = await updateCharityAction(formData);

    if (result?.error) {
      setError(result.error);
    } else {
      setSuccess(true);
      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
      }, 1500);
    }

    setLoading(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 h-7 px-2 text-xs"
        >
          Change
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 bg-slate-800 border-slate-700 p-4"
        align="end"
      >
        <div className="mb-4">
          <h4 className="text-sm font-medium text-white">Change charity</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Update your charity and contribution percentage
          </p>
        </div>
        <form action={handleSubmit} className="space-y-4">
          {/* Charity select */}
          <div className="space-y-1.5">
            <Label className="text-slate-400 text-xs">Charity</Label>
            <Select value={charityId} onValueChange={setCharityId}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white focus:ring-emerald-500 h-9 text-sm">
                <SelectValue placeholder="Select a charity" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {charities.map((c) => (
                  <SelectItem
                    key={c.id}
                    value={c.id}
                    className="text-white focus:bg-slate-700 text-sm"
                  >
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Contribution slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-slate-400 text-xs">Contribution</Label>
              <span className="text-emerald-400 text-xs font-medium">
                {percentage}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              value={percentage}
              onChange={(e) => setPercentage(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-xs text-slate-600">
              <span>10% (min)</span>
              <span>50%</span>
            </div>
          </div>
          {error && (
            <Alert variant="destructive" className="py-2">
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="border-emerald-500/30 bg-emerald-500/10 py-2">
              <AlertDescription className="text-emerald-400 text-xs">
                Charity updated successfully!
              </AlertDescription>
            </Alert>
          )}
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              className="flex-1 border-slate-600 text-slate-400 hover:bg-slate-700 h-8 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading || !charityId}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white h-8 text-xs"
            >
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
