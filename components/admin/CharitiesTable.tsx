"use client";

import { useState, useTransition } from "react";
import {
  createCharityAction,
  deleteCharityAction,
  updateCharityAdminAction,
} from "@/actions/admin";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDrawerDirection } from "@/hooks/useDrawerDirection";
import type { Charity } from "@/types";

export default function CharitiesTable({
  charities,
}: {
  charities: Charity[];
}) {
  const [selected, setSelected] = useState<Charity | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [featured, setFeatured] = useState(false);
  const [active, setActive] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Charity | null>(null);
  const direction = useDrawerDirection();

  function openEdit(charity: Charity) {
    setSelected(charity);
    setFeatured(charity.featured);
    setActive(charity.active);
    setIsNew(false);
    setError(null);
  }

  function openNew() {
    setSelected(null);
    setFeatured(false);
    setActive(true);
    setIsNew(true);
    setError(null);
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      formData.set("featured", featured.toString());
      formData.set("active", active.toString());

      let result:
        | { error: string | null; success?: undefined }
        | { success: boolean; error?: undefined } = { error: null };

      if (isNew) {
        result = await createCharityAction(formData);
      } else {
        formData.set("charity_id", selected?.id ?? "");
        result = await updateCharityAdminAction(formData);
      }

      if (result?.error) {
        setError(result.error);
      } else {
        setSelected(null);
        setIsNew(false);
      }
    });
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setIsDeleting(deleteTarget.id);
    await deleteCharityAction(deleteTarget.id);
    setIsDeleting(null);
    setDeleteTarget(null);
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button
          onClick={openNew}
          className="bg-emerald-600 hover:bg-emerald-500 text-white"
        >
          Add charity
        </Button>
      </div>

      <div className="border border-slate-800 rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">Name</TableHead>
              <TableHead className="text-slate-400">Featured</TableHead>
              <TableHead className="text-slate-400">Status</TableHead>
              <TableHead className="text-slate-400">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {charities.map((charity) => (
              <TableRow
                key={charity.id}
                className="border-slate-800 hover:bg-slate-800/50"
              >
                <TableCell className="text-white font-medium text-sm">
                  {charity.name}
                </TableCell>
                <TableCell>
                  {charity.featured ? (
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
                      Featured
                    </Badge>
                  ) : (
                    <span className="text-slate-600 text-xs">—</span>
                  )}
                </TableCell>
                <TableCell>
                  {charity.active ? (
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
                      Active
                    </Badge>
                  ) : (
                    <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-xs">
                      Inactive
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(charity)}
                      className="text-slate-400 hover:text-white hover:bg-slate-700 h-7 text-xs"
                    >
                      Edit →
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTarget(charity)}
                      disabled={isDeleting === charity.id}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-7 text-xs"
                    >
                      {isDeleting === charity.id ? (
                        <Loader size="sm" />
                      ) : (
                        "Delete"
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="bg-slate-900 border-slate-700 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Delete charity</DialogTitle>
            <DialogDescription className="text-slate-400">
              Are you sure you want to delete{" "}
              <span className="text-white font-medium">
                {deleteTarget?.name}
              </span>
              ? It will be hidden from users but not permanently removed.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-2">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={!!isDeleting}
              className="flex-1 border-slate-700 text-slate-400 hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={!!isDeleting}
              className="flex-1 bg-red-600 hover:bg-red-500 text-white"
            >
              {isDeleting ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader size="sm" />
                  <span>Deleting...</span>
                </div>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit / Add drawer */}
      <Drawer
        open={!!selected || isNew}
        direction={direction}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
            setIsNew(false);
          }
        }}
      >
        <DrawerContent className="bg-slate-900 border-slate-700">
          <div className="p-6 space-y-5">
            <DrawerHeader className="p-0">
              <DrawerTitle className="text-white">
                {isNew ? "Add charity" : "Edit charity"}
              </DrawerTitle>
            </DrawerHeader>

            <form action={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-slate-400">Name</Label>
                <Input
                  name="name"
                  defaultValue={selected?.name ?? ""}
                  className="bg-slate-800 border-slate-700 text-white focus-visible:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-400">Description</Label>
                <Input
                  name="description"
                  defaultValue={selected?.description ?? ""}
                  className="bg-slate-800 border-slate-700 text-white focus-visible:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-400">Image URL</Label>
                <Input
                  name="image_url"
                  defaultValue={selected?.image_url ?? ""}
                  placeholder="https://..."
                  className="bg-slate-800 border-slate-700 text-white focus-visible:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-400">Website</Label>
                <Input
                  name="website"
                  defaultValue={selected?.website ?? ""}
                  placeholder="https://..."
                  className="bg-slate-800 border-slate-700 text-white focus-visible:ring-emerald-500"
                />
              </div>

              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span className="text-sm text-slate-400">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span className="text-sm text-slate-400">Active</span>
                </label>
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
                  disabled={isPending}
                  onClick={() => {
                    setSelected(null);
                    setIsNew(false);
                  }}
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
                      <span>{isNew ? "Adding..." : "Saving..."}</span>
                    </div>
                  ) : isNew ? (
                    "Add charity"
                  ) : (
                    "Save changes"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
