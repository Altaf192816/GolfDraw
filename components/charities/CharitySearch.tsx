"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import type { Charity } from "@/types";
import CharityCard from "./CharityCard";

interface Props {
  charities: Pick<
    Charity,
    "id" | "name" | "slug" | "description" | "image_url" | "featured"
  >[];
}

export default function CharitySearch({ charities }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return charities;
    return charities.filter(
      (c) =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.description?.toLowerCase().includes(query.toLowerCase()),
    );
  }, [query, charities]);

  const featured = filtered.filter((c) => c.featured);
  const rest = filtered.filter((c) => !c.featured);

  return (
    <div>
      {/* Search input */}
      <div className="mb-8">
        <Input
          type="text"
          placeholder="Search charities..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500 max-w-md"
        />
        {query && (
          <p className="text-slate-500 text-sm mt-2">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""} for
            &quot;{query}&quot;
          </p>
        )}
      </div>

      {/* No results */}
      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <p className="text-lg mb-2">No charities found</p>
          <p className="text-sm">Try a different search term</p>
        </div>
      )}

      {/* Featured */}
      {!query && featured.length > 0 && (
        <div className="mb-10">
          <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4">
            Featured
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {featured.map((charity) => (
              <CharityCard key={charity.id} charity={charity} />
            ))}
          </div>
        </div>
      )}

      {/* All charities */}
      {rest.length > 0 && (
        <div>
          {!query && featured.length > 0 && (
            <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4">
              All charities
            </h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {(query ? filtered : rest).map((charity) => (
              <CharityCard key={charity.id} charity={charity} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
