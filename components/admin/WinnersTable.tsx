"use client";

import { useState } from "react";
import {
  approveWinnerAction,
  getProofSignedUrl,
  markPaidAction,
  rejectWinnerAction,
} from "@/actions/winners";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDrawerDirection } from "@/hooks/useDrawerDirection";
import { formatCurrency, formatDate } from "@/lib/utils/common";
import ProofViewer from "./ProofViewer";

interface Winner {
  id: string;
  match_type: string;
  prize_amount: number;
  proof_url: string | null;
  verification_status: string;
  payout_status: string;
  draws: { title: string; published_at: string } | null;
  profiles: { full_name: string; email: string } | null;
}

export default function WinnersTable({ winners }: { winners: Winner[] }) {
  const [selected, setSelected] = useState<Winner | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const direction = useDrawerDirection();

  async function handleApprove(id: string) {
    setLoading(`approve-${id}`);
    await approveWinnerAction(id);
    setLoading(null);
    setSelected(null);
  }

  async function handleReject(id: string) {
    setLoading(`reject-${id}`);
    await rejectWinnerAction(id);
    setLoading(null);
    setSelected(null);
  }

  async function handleMarkPaid(id: string) {
    setLoading(`paid-${id}`);
    await markPaidAction(id);
    setLoading(null);
    setSelected(null);
  }

  function getVerificationBadge(status: string) {
    if (status === "approved")
      return (
        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
          Approved
        </Badge>
      );
    if (status === "rejected")
      return (
        <Badge className="bg-red-500/10 text-red-400 border-red-500/20">
          Rejected
        </Badge>
      );
    return (
      <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20">
        Pending
      </Badge>
    );
  }

  function getPayoutBadge(status: string) {
    if (status === "paid")
      return (
        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
          Paid
        </Badge>
      );
    return (
      <Badge className="bg-slate-500/10 text-slate-400 border-slate-500/20">
        Pending
      </Badge>
    );
  }

  function getMatchBadge(type: string) {
    if (type === "five_match")
      return (
        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
          5 match
        </Badge>
      );
    if (type === "four_match")
      return (
        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
          4 match
        </Badge>
      );
    return (
      <Badge className="bg-violet-500/10 text-violet-400 border-violet-500/20">
        3 match
      </Badge>
    );
  }

  if (winners.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500">
        <p>No winners yet</p>
      </div>
    );
  }

  return (
    <>
      <div className="border border-slate-800 rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">User</TableHead>
              <TableHead className="text-slate-400">Draw</TableHead>
              <TableHead className="text-slate-400">Match</TableHead>
              <TableHead className="text-slate-400">Prize</TableHead>
              <TableHead className="text-slate-400">Proof</TableHead>
              <TableHead className="text-slate-400">Verification</TableHead>
              <TableHead className="text-slate-400">Payout</TableHead>
              <TableHead className="text-slate-400">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {winners.map((winner) => (
              <TableRow
                key={winner.id}
                className="border-slate-800 hover:bg-slate-800/50"
              >
                <TableCell>
                  <div>
                    <p className="text-white text-sm font-medium">
                      {winner.profiles?.full_name ?? "—"}
                    </p>
                    <p className="text-slate-500 text-xs">
                      {winner.profiles?.email}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="text-slate-300 text-sm">
                  {winner.draws?.title ?? "—"}
                </TableCell>
                <TableCell>{getMatchBadge(winner.match_type)}</TableCell>
                <TableCell className="text-emerald-400 font-medium text-sm">
                  {formatCurrency(winner.prize_amount)}
                </TableCell>
                <TableCell>
                  {winner.proof_url ? (
                    <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-xs">
                      Uploaded
                    </Badge>
                  ) : (
                    <Badge className="bg-slate-500/10 text-slate-400 border-slate-500/20 text-xs">
                      Not uploaded
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {getVerificationBadge(winner.verification_status)}
                </TableCell>
                <TableCell>{getPayoutBadge(winner.payout_status)}</TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelected(winner)}
                    className="text-slate-400 hover:text-white hover:bg-slate-700 h-7 text-xs"
                  >
                    Review →
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Drawer */}
      <Drawer
        open={!!selected}
        direction={direction}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DrawerContent className="bg-slate-900 border-slate-700">
          {selected && (
            <div className="p-6 space-y-6">
              <DrawerHeader className="p-0">
                <DrawerTitle className="text-white">Review winner</DrawerTitle>
              </DrawerHeader>

              {/* Winner info */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">User</span>
                  <span className="text-white">
                    {selected.profiles?.full_name}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Draw</span>
                  <span className="text-white">{selected.draws?.title}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Match type</span>
                  {getMatchBadge(selected.match_type)}
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Prize amount</span>
                  <span className="text-emerald-400 font-bold">
                    {formatCurrency(selected.prize_amount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Verification</span>
                  {getVerificationBadge(selected.verification_status)}
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Payout</span>
                  {getPayoutBadge(selected.payout_status)}
                </div>
              </div>

              {/* Proof preview */}
              {selected.proof_url ? (
                <div>
                  <p className="text-xs text-slate-500 mb-2">Proof uploaded</p>
                  <ProofViewer proofPath={selected.proof_url} />
                </div>
              ) : (
                <div className="bg-slate-800 border border-dashed border-slate-600 rounded-xl p-6 text-center">
                  <p className="text-slate-500 text-sm">
                    No proof uploaded yet
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="space-y-3">
                {selected.verification_status === "pending" &&
                  selected.proof_url && (
                    <div className="flex gap-3">
                      <Button
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white"
                        onClick={() => handleApprove(selected.id)}
                        disabled={loading === `approve-${selected.id}`}
                      >
                        {loading === `approve-${selected.id}`
                          ? "Approving..."
                          : "Approve"}
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/10"
                        onClick={() => handleReject(selected.id)}
                        disabled={loading === `reject-${selected.id}`}
                      >
                        {loading === `reject-${selected.id}`
                          ? "Rejecting..."
                          : "Reject"}
                      </Button>
                    </div>
                  )}
                {selected.verification_status === "approved" &&
                  selected.payout_status === "pending" && (
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
                      onClick={() => handleMarkPaid(selected.id)}
                      disabled={loading === `paid-${selected.id}`}
                    >
                      {loading === `paid-${selected.id}`
                        ? "Updating..."
                        : "Mark as paid"}
                    </Button>
                  )}
                {!selected.proof_url && (
                  <p className="text-center text-slate-500 text-sm">
                    Waiting for winner to upload proof
                  </p>
                )}
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
