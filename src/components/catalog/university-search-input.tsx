"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { LoaderCircle, MapPin, Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { VERIFICATION_LABELS } from "@/lib/catalog/constants";
import { countryName } from "@/lib/data/countries";

type UniversitySuggestion = {
  slug: string;
  name: string;
  city: string;
  countryCode: string;
  verificationStatus: keyof typeof VERIFICATION_LABELS;
};

type SuggestionsResponse = {
  items: UniversitySuggestion[];
};

export function UniversitySearchInput({
  inputId,
  defaultValue = "",
  placeholder = "Start typing a university name",
}: {
  inputId: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const listId = `university-suggestions-${useId()}`;
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<UniversitySuggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const term = query.trim();
    const controller = new AbortController();

    if (!term) {
      return () => controller.abort();
    }

    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setHasError(false);

      try {
        const response = await fetch(
          `/api/catalog/universities/suggest?q=${encodeURIComponent(term)}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (!response.ok) throw new Error("University search failed.");
        const payload = (await response.json()) as SuggestionsResponse;
        setSuggestions(payload.items);
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setHasError(true);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!suggestions.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index <= 0 ? suggestions.length : index) - 1);
    } else if (event.key === "Enter" && activeIndex >= 0) {
      const activeSuggestion = suggestions[activeIndex];
      if (activeSuggestion) {
        event.preventDefault();
        document.getElementById(`${listId}-option-${activeIndex}`)?.click();
      }
    }
  }

  const showSuggestions = isOpen && Boolean(query.trim());
  const activeSuggestion = suggestions[activeIndex];

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsOpen(false);
          setActiveIndex(-1);
        }
      }}
    >
      <Search
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2"
      />
      <Input
        id={inputId}
        name="q"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={showSuggestions}
        aria-controls={
          !isLoading && suggestions.length > 0 ? listId : undefined
        }
        aria-activedescendant={
          activeSuggestion ? `${listId}-option-${activeIndex}` : undefined
        }
        autoComplete="off"
        maxLength={80}
        value={query}
        placeholder={placeholder}
        className="h-11 rounded-xl pr-4 pl-10 text-sm"
        onChange={(event) => {
          setQuery(event.target.value);
          setSuggestions([]);
          setActiveIndex(-1);
          setIsLoading(false);
          setHasError(false);
          setIsOpen(true);
        }}
        onFocus={() => {
          if (query.trim()) setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />

      {showSuggestions ? (
        <div className="border-border bg-popover absolute top-full z-50 mt-2 w-full overflow-hidden rounded-2xl border p-1.5 shadow-[0_20px_50px_-24px_rgb(23_22_56/0.4)]">
          {isLoading ? (
            <p
              role="status"
              className="text-muted-foreground flex items-center gap-2 px-3 py-3 text-xs"
            >
              <LoaderCircle
                aria-hidden="true"
                className="size-3.5 animate-spin"
              />
              Finding matching universities…
            </p>
          ) : null}

          {!isLoading && !hasError && suggestions.length ? (
            <div
              id={listId}
              role="listbox"
              aria-label="Matching universities"
              className="max-h-80 overflow-y-auto"
            >
              {suggestions.map((university, index) => (
                <Link
                  key={university.slug}
                  id={`${listId}-option-${index}`}
                  href={`/dashboard/universities/${encodeURIComponent(university.slug)}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                    activeIndex === index
                      ? "bg-primary/8 text-foreground"
                      : "hover:bg-muted/70"
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="bg-primary/8 text-primary grid size-9 shrink-0 place-items-center rounded-xl">
                    <MapPin aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">
                      {university.name}
                    </span>
                    <span className="text-muted-foreground mt-0.5 block truncate text-[11px]">
                      {university.city
                        ? `${university.city}, ${countryName(university.countryCode)}`
                        : countryName(university.countryCode)}
                    </span>
                  </span>
                  <span className="text-muted-foreground hidden shrink-0 text-[10px] sm:block">
                    {VERIFICATION_LABELS[university.verificationStatus]}
                  </span>
                </Link>
              ))}
            </div>
          ) : null}

          {!isLoading && !hasError && suggestions.length === 0 ? (
            <p className="text-muted-foreground px-3 py-3 text-xs">
              No universities begin with “{query.trim()}”. Search the full
              catalog to find names containing it.
            </p>
          ) : null}

          {hasError ? (
            <p
              role="status"
              className="text-muted-foreground px-3 py-3 text-xs"
            >
              Suggestions are unavailable right now. You can still search the
              full catalog.
            </p>
          ) : null}
          <button
            type="submit"
            className="text-primary border-border/70 hover:bg-muted/70 mt-1 flex w-full items-center justify-between border-t px-3 py-2.5 text-left text-xs font-semibold transition-colors"
            onClick={() => setIsOpen(false)}
          >
            Search all matching universities
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
