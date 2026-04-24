"use client";

import { useState, useTransition } from "react";
import {
  getAdminUserScores,
  updateSubscriptionStatusAction,
  updateUserAction,
} from "@/actions/admin";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import Loader from "@/components/ui/Loader";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDrawerDirection } from "@/hooks/useDrawerDirection";
import type { Score } from "@/types";
import AdminScoreEditor from "./AdminScoreEditor";

interface User {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  charity_percentage: number;
  created_at: string;
  subscriptions:
    | {
        status: string;
        plan: string | null;
        current_period_end: string | null;
      }[]
    | null;
}

export default function UsersTable({ users }: { users: User[] }) {
  const [selected, setSelected] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [subStatus, setSubStatus] = useState("");
  const [userScores, setUserScores] = useState<Score[]>([]);
  const [scoresLoading, setScoresLoading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const direction = useDrawerDirection();

  async function openDrawer(user: User) {
    setSelected(user);
    setSubStatus(user.subscriptions?.[0]?.status ?? "inactive");
    setError(null);
    setScoresLoading(true);
    const { scores } = await getAdminUserScores(user.id);
    setUserScores(scores);
    setScoresLoading(false);
  }

  function handleUpdate(formData: FormData) {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      formData.set("user_id", selected.id);
      const result = await updateUserAction(formData);
      if (result?.error) {
        setError(result.error);
      } else {
        await updateSubscriptionStatusAction(selected.id, subStatus);
        setSelected(null);
      }
    });
  }

  function getSubBadge(status: string) {
    if (status === "active")
      return (
        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
          Active
        </Badge>
      );
    if (status === "cancelled")
      return (
        <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-xs">
          Cancelled
        </Badge>
      );
    return (
      <Badge className="bg-slate-500/10 text-slate-400 border-slate-500/20 text-xs">
        Inactive
      </Badge>
    );
  }

  return (
    <>
      <div className="border border-slate-800 rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">Name</TableHead>
              <TableHead className="text-slate-400">Email</TableHead>
              <TableHead className="text-slate-400">Plan</TableHead>
              <TableHead className="text-slate-400">Status</TableHead>
              <TableHead className="text-slate-400">Charity %</TableHead>
              <TableHead className="text-slate-400">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => {
              const sub = user.subscriptions?.[0];
              return (
                <TableRow
                  key={user.id}
                  className="border-slate-800 hover:bg-slate-800/50"
                >
                  <TableCell className="text-white font-medium text-sm">
                    {user.full_name ?? "—"}
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm">
                    {user.email}
                  </TableCell>
                  <TableCell className="text-slate-300 text-sm capitalize">
                    {sub?.plan ?? "—"}
                  </TableCell>
                  <TableCell>
                    {getSubBadge(sub?.status ?? "inactive")}
                  </TableCell>
                  <TableCell className="text-slate-300 text-sm">
                    {user.charity_percentage}%
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openDrawer(user)}
                      className="text-slate-400 hover:text-white hover:bg-slate-700 h-7 text-xs"
                    >
                      Edit →
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Drawer */}
      <Drawer
        direction={direction}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DrawerContent className="bg-slate-900 border-slate-700">
          {selected && (
            <div className="p-6 space-y-5 overflow-auto no-scrollbar">
              <DrawerHeader className="p-0">
                <DrawerTitle className="text-white">Edit user</DrawerTitle>
              </DrawerHeader>

              {/* Section 1 — User details form */}
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">
                  User details
                </p>
                <form action={handleUpdate} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-slate-400">Full name</Label>
                    <Input
                      name="full_name"
                      defaultValue={selected.full_name ?? ""}
                      className="bg-slate-800 border-slate-700 text-white focus-visible:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-400">Role</Label>
                    <Select name="role" defaultValue={selected.role}>
                      <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="user" className="text-white">
                          User
                        </SelectItem>
                        <SelectItem value="admin" className="text-white">
                          Admin
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-slate-400">
                      Subscription status
                    </Label>
                    <Select value={subStatus} onValueChange={setSubStatus}>
                      <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="active" className="text-white">
                          Active
                        </SelectItem>
                        <SelectItem value="inactive" className="text-white">
                          Inactive
                        </SelectItem>
                        <SelectItem value="cancelled" className="text-white">
                          Cancelled
                        </SelectItem>
                        <SelectItem value="lapsed" className="text-white">
                          Lapsed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelected(null)}
                      disabled={isPending}
                      className="flex-1 border-slate-700 text-slate-400 hover:bg-slate-800"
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
              </div>

              <div className="border-t border-slate-800" />

              {/* Section 2 — Scores */}
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">
                  Golf scores ({userScores.length}/5)
                </p>
                {scoresLoading ? (
                  <Loader size="sm" text="Loading scores..." />
                ) : (
                  <AdminScoreEditor scores={userScores} userId={selected.id} />
                )}
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
