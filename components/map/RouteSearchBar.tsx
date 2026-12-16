"use client";

import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { api, type GeoPlaceHit } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import type { PlaceSuggestion } from "@/lib/places";
import { searchPlaces } from "@/lib/places";
import { cn } from "@/lib/utils";

type Suggestion = PlaceSuggestion & { displayName?: string };

/**
 * Adapted from `adopt/shadcn-ui-ui/.../ui/input-group.tsx` (inline start + clear).
 * Live results come from the server geo proxy (free Nominatim, <=1 req/s
 * upstream, debounced 700ms — no per-keystroke autocomplete); the offline
 * gazetteer stays as the instant fallback and when offline.
 */
export function RouteSearchBar({
  onPick,
  className,
}: {
  onPick: (place: PlaceSuggestion) => void;
  className?: string;
}) {
  const { t, lang } = useLang();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState<Suggestion[]>([]);
  const requestIdRef = useRef(0);
  const needle = query.trim();

  const offlineHits = useMemo(() => searchPlaces(query), [query]);
  // Stale live hits for a previous query are dropped by derivation, not by setState-in-effect.
  const suggestions: Suggestion[] =
    needle.length >= 3 && live.length > 0 ? live : offlineHits;
  const listId = "map-place-suggestions";

  // Debounced live search: waits until typing pauses (>=3 chars), never per keystroke.
  useEffect(() => {
    if (needle.length < 3) return;
    const id = ++requestIdRef.current;
    const timer = window.setTimeout(() => {
      void api
        .searchPlacesLive(needle, lang === "en" ? "en" : "id")
        .then((result) => {
          if (requestIdRef.current !== id) return;
          setLive(
            result.results.map((hit: GeoPlaceHit) => ({
              name: hit.name,
              displayName: hit.displayName,
              lat: hit.lat,
              lng: hit.lng,
            })),
          );
        })
        .catch(() => {
          if (requestIdRef.current === id) setLive([]);
        });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [query, lang]);

  const pick = (place: Suggestion) => {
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
          className="absolute left-0 right-0 top-[52px] z-[500] max-h-[320px] overflow-hidden overflow-y-auto rounded-[16px] border border-border-input/40 bg-surface-card shadow-[0_6px_0_0_var(--surface-card-shadow)]"
        >
          {suggestions.map((place) => (
            <li key={`${place.name}-${place.lat}-${place.lng}`} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => pick(place)}
                className="flex min-h-11 w-full flex-col px-4 py-2 text-left text-ink hover:bg-accent-voice-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-hud-pill"
              >
                <span className="text-[15px] font-medium">{place.name}</span>
                {place.displayName && place.displayName !== place.name ? (
                  <span className="text-[12px] leading-snug text-ink-muted">{place.displayName}</span>
                ) : null}
                <span className="text-[11px] tabular-nums text-ink-muted">
                  {place.lat.toFixed(5)}, {place.lng.toFixed(5)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
