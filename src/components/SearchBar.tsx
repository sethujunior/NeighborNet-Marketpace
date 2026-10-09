import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function SearchBar({
  initial = "",
  onSearch,
  large,
  className,
}: {
  initial?: string;
  onSearch?: (q: string) => void;
  large?: boolean;
  className?: string;
}) {
  const [q, setQ] = useState(initial);
  const navigate = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(q);
    else navigate({ to: "/marketplace", search: { q } });
  };
  return (
    <form
      onSubmit={submit}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl border border-border bg-card p-1.5 shadow-card",
        className,
      )}
    >
      <Search
        className={cn("ml-2 shrink-0 text-muted-foreground", large ? "h-5 w-5" : "h-4 w-4")}
      />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search textbooks, laptops, furniture…"
        className={cn(
          "min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
          large ? "py-2.5 text-base" : "py-1.5 text-sm",
        )}
        aria-label="Search products"
      />
      <button
        type="submit"
        className={cn(
          "rounded-lg bg-secondary font-semibold text-secondary-foreground transition hover:bg-secondary/90",
          large ? "px-6 py-3" : "px-4 py-2 text-sm",
        )}
      >
        Search
      </button>
    </form>
  );
}
