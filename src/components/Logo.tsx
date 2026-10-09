import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <circle cx="7" cy="8" r="2.5" className="fill-secondary" />
          <circle cx="17" cy="8" r="2.5" className="fill-primary-foreground" />
          <circle cx="12" cy="17" r="2.5" className="fill-secondary" />
          <path d="M7 8 12 17 17 8Z" className="stroke-primary-foreground" strokeWidth="1.3" />
        </svg>
      </div>
      <span
        className={cn(
          "font-display text-lg font-extrabold tracking-tight",
          light ? "text-primary-foreground" : "text-primary",
        )}
      >
        Neighbour<span className="text-secondary">Net</span>
      </span>
    </Link>
  );
}
