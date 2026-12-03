"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useTransition } from "react";

interface Props {
  categories: string[];
  tags: string[];
  current: { search?: string; category?: string; tag?: string; sort?: string };
  resultCount: number;
}

export default function Filters({ categories, tags, current, resultCount }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(current.search ?? "");
  const [, startTransition] = useTransition();

  function update(next: Partial<Props["current"]>) {
    const params = new URLSearchParams();
    const merged = { ...current, ...next };
    if (merged.search) params.set("search", merged.search);
    if (merged.category) params.set("category", merged.category);
    if (merged.tag) params.set("tag", merged.tag);
    if (merged.sort && merged.sort !== "newest") params.set("sort", merged.sort);

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    update({ search });
  }

  const hasFilters = current.search || current.category || current.tag;

  return (
    <div className="border-y border-ink-600 py-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex w-full max-w-sm gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dispatches…"
            className="w-full rounded-sm border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-paper placeholder:text-paper-dim/60 focus:border-gold"
          />
          <button
            type="submit"
            className="shrink-0 rounded-sm border border-ink-600 px-3 py-2 text-sm text-paper-dim transition hover:border-gold hover:text-gold"
          >
            Go
          </button>
        </form>

        <div className="flex items-center gap-3">
          <label className="sr-only" htmlFor="sort">
            Sort
          </label>
          <select
            id="sort"
            value={current.sort ?? "newest"}
            onChange={(e) => update({ sort: e.target.value })}
            className="rounded-sm border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-paper-dim focus:border-gold"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <span className="font-mono text-xs text-paper-dim">{resultCount} found</span>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => update({ category: current.category === c ? undefined : c })}
              className={`rounded-full border px-3 py-1 text-xs uppercase tracking-wide transition ${
                current.category === c
                  ? "border-gold bg-gold text-ink-900"
                  : "border-ink-600 text-paper-dim hover:border-gold hover:text-gold"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => update({ tag: current.tag === t ? undefined : t })}
              className={`font-mono text-xs transition ${
                current.tag === t ? "text-gold" : "text-paper-dim hover:text-gold"
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      )}

      {hasFilters && (
        <button
          onClick={() => {
            setSearch("");
            router.push(pathname);
          }}
          className="mt-4 text-xs text-paper-dim underline decoration-dotted hover:text-gold"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
