import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { authService } from "@/services";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — NeighbourNet" },
      {
        name: "description",
        content: "Request a password reset link for your NeighbourNet account.",
      },
      { property: "og:title", content: "Reset password — NeighbourNet" },
      { property: "og:description", content: "Reset your NeighbourNet password." },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "sent">("idle");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address");
    setErr("");
    setState("loading");
    await authService.forgotPassword(email);
    setState("sent");
  };
  return (
    <div className="container-page flex justify-center py-14">
      <div className="card-surface w-full max-w-md p-8">
        {state === "sent" ? (
          <div className="text-center">
            <MailCheck className="mx-auto h-12 w-12 text-secondary" />
            <h1 className="mt-4 text-2xl font-bold">Check your inbox</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              If an account exists for {email}, a reset link will be sent.
            </p>
            <Button asChild className="mt-6">
              <Link to="/login">Back to login</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <h1 className="text-2xl font-bold">Forgot your password?</h1>
            <p className="text-sm text-muted-foreground">
              Enter your email and we'll send you a reset link.
            </p>
            <FormField
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={err}
            />
            <Button type="submit" className="w-full" disabled={state === "loading"}>
              {state === "loading" ? "Sending…" : "Send reset link"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
