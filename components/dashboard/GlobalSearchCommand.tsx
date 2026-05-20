"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Search, User } from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

type SearchHit = { id: string; label: string; type: "patient" | "appointment"; href: string };

export function GlobalSearchCommand() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchHit[]>([]);
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const t = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const json = (await res.json()) as { success?: boolean; data?: SearchHit[] };
        setResults(json.data ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => window.clearTimeout(t);
  }, [open, query]);

  return (
    <>
      <button
        type="button"
        className="border-input bg-background text-muted-foreground flex h-9 w-full max-w-sm items-center gap-2 rounded-md border px-3 text-left text-sm shadow-xs md:w-64"
        onClick={() => setOpen(true)}
      >
        <Search className="size-4 shrink-0" />
        <span className="flex-1 truncate">Search…</span>
        <kbd className="bg-muted pointer-events-none hidden h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium opacity-100 sm:inline-flex">
          ⌘K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search" description="Patients and appointments">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Type at least 2 characters…" value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>{loading ? "Searching…" : query.trim().length < 2 ? "Keep typing…" : "No results."}</CommandEmpty>
            {results.length > 0 ? (
              <CommandGroup heading="Results">
                {results.map((hit) => (
                  <CommandItem
                    key={hit.id}
                    keywords={[hit.label, hit.type]}
                    onSelect={() => {
                      setOpen(false);
                      router.push(hit.href);
                    }}
                  >
                    {hit.type === "patient" ? <User className="size-4" /> : <CalendarDays className="size-4" />}
                    {hit.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
