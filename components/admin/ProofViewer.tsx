"use client";

import { useState } from "react";
import { getProofSignedUrl } from "@/actions/winners";
import { Button } from "@/components/ui/button";

export default function ProofViewer({ proofPath }: { proofPath: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleView() {
    setLoading(true);
    setError(null);
    const result = await getProofSignedUrl(proofPath);
    if (result.error && !result.url) {
      setError(result.error);
    } else if (result.url) {
      setUrl(result.url);
      window.open(result.url, "_blank");
    }
    setLoading(false);
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-3">
      <p className="text-slate-400 text-xs break-all">{proofPath}</p>
      {error && <p className="text-red-400 text-xs">{error}</p>}
      <Button
        type="button"
        size="sm"
        onClick={handleView}
        disabled={loading}
        className="bg-emerald-600 hover:bg-emerald-500 text-white h-8 text-xs"
      >
        {loading ? "Loading..." : "View proof file ↗"}
      </Button>
    </div>
  );
}
