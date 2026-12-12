"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import type { PlaceSuggestion } from "@/lib/places";
import { searchPlaces } from "@/lib/places";
import { cn } from "@/lib/utils";

/** Adapted from `adopt/shadcn-ui-ui/.../ui/input-group.tsx` (inline start + clear). */
export function RouteSearchBar({
  onPick,
  className,
}: {
  onPick: (place: PlaceSuggestion) => void;
  className?: string;
}) {
  const { t } = useLang();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const suggestions = useMemo(() => searchPlaces(query), [query]);
  const listId = "map-place-suggestions";

  const pick = (place: PlaceSuggestion) => {
    onPick(place);
    setQuery(place.name);
    setOpen(false);
  };

  const submit = () => {
    const first = suggestions[0];
    if (first) {
      pick(first);
      return;
    }
    if (query.trim()) {
      toast.error(t("mapSearchNoMatch"));
    }
  };

  return (
    <div className={cn("relative", className)}>
      <div className="flex h-12 items-center gap-2 rounded-[16px] border border-border-input bg-surface-card pl-4 pr-1.5 focus-within:ring-2 focus-within:ring-hud-pill focus-within:ring-offset-2 focus-within:ring-offset-bg-canvas">
        <Search aria-hidden className="size-5 shrink-0 text-ink-muted" strokeWidth={2} />
        <input
          id="map-place-search"
          name="map-place-search"
          type="search"
          value={query}
          placeholder={t("mapSearchPlaceholder")}
          autoComplete="off"
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label={t("mapSearchPlaceholder")}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            }
            if (event.key === "Escape") setOpen(false);
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-muted/70 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            aria-label={t("clear", { field: t("mapSearchPlaceholder") })}
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-action-later focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
          >
            <X aria-hidden className="size-4" strokeWidth={2.5} />
          </button>
        ) : null}
      </div>

      {open && suggestions.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={t("mapSearchPlaceholder")}
          className="absolute left-0 right-0 top-[52px] z-[500] overflow-hidden rounded-[16px] border border-border-input/40 bg-surface-card shadow-[0_6px_0_0_var(--surface-card-shadow)]"
        >
          {suggestions.map((place) => (
            <li key={place.name} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => pick(place)}
                className="flex min-h-11 w-full items-center px-4 text-left text-[15px] font-medium text-ink hover:bg-accent-voice-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-hud-pill"
              >
                {place.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
