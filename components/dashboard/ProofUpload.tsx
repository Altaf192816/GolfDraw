"use client";

import { useRef, useState, useTransition } from "react";
import { uploadProofAction } from "@/actions/winners";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Loader from "@/components/ui/Loader";

interface Props {
  winnerId: string;
  hasProof: boolean;
  verificationStatus: string;
}

export default function ProofUpload({
  winnerId,
  hasProof,
  verificationStatus,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function handleUpload(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await uploadProofAction(formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess(true);
      }
    });
  }

  if (verificationStatus === "approved") {
    return (
      <span className="text-xs text-emerald-400 font-medium">
        ✓ Proof approved
      </span>
    );
  }

  function getButtonLabel() {
    if (isPending) return null;
    if (hasProof && verificationStatus === "rejected") return "Re-upload proof";
    if (hasProof) return "Replace proof";
    return "Upload proof";
  }

  return (
    <form action={handleUpload} className="space-y-2">
      <input type="hidden" name="winner_id" value={winnerId} />
      <input
        ref={fileRef}
        type="file"
        name="proof"
        accept=".jpg,.jpeg,.png,.webp,.pdf"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) {
            const form = e.target.closest("form") as HTMLFormElement;
            form?.requestSubmit();
          }
        }}
      />

      {error && (
        <Alert variant="destructive" className="py-1.5">
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <p className="text-xs text-emerald-400">Proof uploaded successfully</p>
      )}

      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => fileRef.current?.click()}
        disabled={isPending}
        className="border-slate-600 text-slate-300 hover:bg-slate-700 h-7 text-xs"
      >
        {isPending ? (
          <div className="flex items-center gap-1.5">
            <Loader size="sm" />
            <span>Uploading...</span>
          </div>
        ) : (
          getButtonLabel()
        )}
      </Button>
    </form>
  );
}
