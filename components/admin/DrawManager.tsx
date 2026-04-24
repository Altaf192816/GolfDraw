"use client";

import { endOfMonth, format, startOfMonth } from "date-fns";
import { useState } from "react";
import {
  createDrawAction,
  publishDrawAction,
  simulateDrawAction,
} from "@/actions/draw";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DrawResult, PrizeCalculation } from "@/lib/draw-engine";
import { formatCurrency } from "@/lib/utils/common";
import type { Draw } from "@/types";
import SimulationResults from "./SimulationResults";

interface Props {
  draws: Draw[];
}

export default function DrawManager({ draws }: Props) {
  const [drawMode, setDrawMode] = useState<"random" | "algorithmic">("random");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [simResults, setSimResults] = useState<{
    drawId: string;
    result: DrawResult;
    prizes: PrizeCalculation;
    drawnNumbers: number[];
    eligibleUsers: number;
  } | null>(null);

  // Check if draw exists for current month
  const now = new Date();
  const currentMonthDraw = draws.find((d) => {
    if (!d.scheduled_at) return false;
    const date = new Date(d.scheduled_at);
    return date >= startOfMonth(now) && date <= endOfMonth(now);
  });

  async function handleCreate(formData: FormData) {
    setLoading("create");
    setError(null);
    const result = await createDrawAction(formData);
    if (result?.error) {
      setError(result.error);
    } else {
      setCreateOpen(false);
    }
    setLoading(null);
  }

  async function handleSimulate(drawId: string) {
    setLoading(`sim-${drawId}`);
    setError(null);
    const result = await simulateDrawAction(drawId);
    if (result?.error) {
      setError(result.error);
    } else if (result.success) {
      setSimResults({
        drawId,
        result: result.result,
        prizes: result.prizes,
        drawnNumbers: result.drawnNumbers,
        eligibleUsers: result.eligibleUsers,
      });
    }
    setLoading(null);
  }

  async function handlePublish(drawId: string) {
    setLoading(`pub-${drawId}`);
    setError(null);
    const result = await publishDrawAction(drawId);
    if (result?.error) {
      setError(result.error);
    } else {
      setSimResults(null);
    }
    setLoading(null);
  }

  function getStatusBadge(status: string) {
    if (status === "published")
      return (
        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
          Published
        </Badge>
      );
    if (status === "simulated")
      return (
        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
          Simulated
        </Badge>
      );
    return (
      <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">
        Pending
      </Badge>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Draw management</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            One draw per calendar month
          </p>
        </div>
        {!currentMonthDraw && (
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            Create draw
          </Button>
        )}
        {currentMonthDraw && (
          <div className="text-xs text-slate-500 text-right">
            Draw exists for {format(now, "MMMM yyyy")}
            <br />
            Next draw from{" "}
            {format(
              startOfMonth(new Date(now.getFullYear(), now.getMonth() + 1)),
              "1 MMM yyyy",
            )}
          </div>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Draws list */}
      {draws.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p className="text-lg mb-2">No draws yet</p>
          <p className="text-sm">Create the first draw to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {draws.map((draw) => (
            <Card key={draw.id} className="bg-slate-900 border-slate-800">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-white text-base">
                      {draw.title}
                    </CardTitle>
                    <p className="text-slate-500 text-xs mt-1">
                      {draw.scheduled_at
                        ? format(new Date(draw.scheduled_at), "MMMM yyyy")
                        : "No date set"}
                    </p>
                  </div>
                  {getStatusBadge(draw.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Pool info */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center">
                    <div className="text-sm font-medium text-white">
                      {formatCurrency(draw.pool_total)}
                    </div>
                    <div className="text-xs text-slate-500">Total pool</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-amber-400">
                      {formatCurrency(draw.jackpot_carried_over)}
                    </div>
                    <div className="text-xs text-slate-500">Carried over</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-emerald-400">
                      {formatCurrency(
                        draw.pool_total + draw.jackpot_carried_over,
                      )}
                    </div>
                    <div className="text-xs text-slate-500">Jackpot pool</div>
                  </div>
                </div>

                {/* Draw numbers if simulated/published */}
                {draw.draw_numbers && draw.draw_numbers.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-500 mb-2">Draw numbers</p>
                    <div className="flex gap-2">
                      {draw.draw_numbers.map((n) => (
                        <div
                          key={n}
                          className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-sm"
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                {draw.status !== "published" && (
                  <div className="flex gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSimulate(draw.id)}
                      disabled={loading === `sim-${draw.id}`}
                      className="border-slate-700 text-slate-300 hover:bg-slate-800"
                    >
                      {loading === `sim-${draw.id}`
                        ? "Simulating..."
                        : draw.status === "simulated"
                          ? "Re-simulate"
                          : "Run simulation"}
                    </Button>
                    {draw.status === "simulated" && (
                      <Button
                        size="sm"
                        onClick={() => handlePublish(draw.id)}
                        disabled={loading === `pub-${draw.id}`}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        {loading === `pub-${draw.id}`
                          ? "Publishing..."
                          : "Publish results"}
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create draw dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Create draw</DialogTitle>
          </DialogHeader>

          <p className="text-slate-500 text-xs">
            Draw will be created for{" "}
            <span className="text-white font-medium">
              {format(now, "MMMM yyyy")}
            </span>
          </p>

          <form action={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-slate-400">Draw title</Label>
              <Input
                name="title"
                defaultValue={`${format(now, "MMMM yyyy")} Draw`}
                className="bg-slate-700 border-slate-600 text-white focus-visible:ring-emerald-500"
              />

              {/* Draw mode */}
              <div className="space-y-1.5">
                <Label className="text-slate-400">Draw mode</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawMode("random")}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      drawMode === "random"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-700 text-slate-400 hover:bg-slate-600"
                    }`}
                  >
                    Random
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawMode("algorithmic")}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      drawMode === "algorithmic"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-700 text-slate-400 hover:bg-slate-600"
                    }`}
                  >
                    Algorithmic
                  </button>
                </div>
                {drawMode === "algorithmic" && (
                  <p className="text-xs text-amber-400">
                    ⚠ Algorithmic mode is designed but uses random generation in
                    this version. Weighted scoring algorithm is planned for v2.
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                className="flex-1 border-slate-600 text-slate-400 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading === "create"}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                {loading === "create" ? "Creating..." : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Simulation results dialog */}
      {simResults && (
        <Dialog open={!!simResults} onOpenChange={() => setSimResults(null)}>
          <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">
                Simulation results
              </DialogTitle>
            </DialogHeader>
            <SimulationResults
              result={simResults.result}
              prizes={simResults.prizes}
              drawnNumbers={simResults.drawnNumbers}
              eligibleUsers={simResults.eligibleUsers}
            />
            <div className="flex gap-3 mt-2">
              <Button
                variant="outline"
                onClick={() => handleSimulate(simResults.drawId)}
                disabled={loading === `sim-${simResults.drawId}`}
                className="flex-1 border-slate-600 text-slate-400 hover:bg-slate-700"
              >
                Re-simulate
              </Button>
              <Button
                onClick={() => handlePublish(simResults.drawId)}
                disabled={loading === `pub-${simResults.drawId}`}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                {loading === `pub-${simResults.drawId}`
                  ? "Publishing..."
                  : "Publish results"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
