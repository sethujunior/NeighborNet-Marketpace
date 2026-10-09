import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-ring/30";

export function FormField({
  label,
  error,
  type = "text",
  className,
  ...props
}: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  const isPwd = type === "password";
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="text-sm font-medium">{label}</span>
      <div className="relative">
        <input
          {...props}
          type={isPwd && show ? "text" : type}
          className={cn(inputClass, isPwd && "pr-10", error && "border-destructive")}
          aria-invalid={!!error}
        />
        {isPwd && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && <span className="text-xs text-destructive">{error}</span>}
    </label>
  );
}
