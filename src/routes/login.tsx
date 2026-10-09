import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { useAuth, dashboardPathFor } from "@/context/AuthContext";
import { USE_MOCK } from "@/services/api";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => {
    const redirect = typeof s["redirect"] === "string" ? s["redirect"] : undefined;

    return redirect ? { redirect } : {};
  },
  head: () => ({
    meta: [
      { title: "Log in — NeighbourNet" },
      { name: "description", content: "Log in to buy, sell and manage your NeighbourNet account." },
      { property: "og:title", content: "Log in — NeighbourNet" },
      { property: "og:description", content: "Log in to your NeighbourNet account." },
    ],
  }),
  component: Login,
});

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) er["email"] = "Enter a valid email address";
    if (password.length < 6) er["password"] = "Password must be at least 6 characters";
    setErrors(er);
    setFormError("");
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.firstName}!`);
      navigate({
        to: redirect && redirect.startsWith("/") ? redirect : dashboardPathFor(u.role),
        replace: true,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex justify-center py-14">
      <div className="card-surface w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">Log in to your NeighbourNet account.</p>
        {USE_MOCK && (
          <div className="mt-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs">
            <strong>Demo mode:</strong> use student@, vendor@, resident@ or admin@demo.co.za with
            any 6+ character password.
          </div>
        )}
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <FormField
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...(errors["email"] ? { error: errors["email"] } : {})}
            autoComplete="email"
          />
          <FormField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            {...(errors["password"] ? { error: errors["password"] } : {})}
            autoComplete="current-password"
          />
          <div className="text-right">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-secondary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          {formError && (
            <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {formError}
            </div>
          )}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading && <Loader2 className="animate-spin" />}Log in
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/register" className="font-semibold text-secondary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
