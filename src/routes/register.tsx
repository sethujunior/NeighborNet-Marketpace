import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { GraduationCap, Home, Loader2, Store } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { useAuth, dashboardPathFor } from "@/context/AuthContext";
import type { RegisterPayload } from "@/services";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — NeighbourNet" },
      {
        name: "description",
        content: "Join NeighbourNet as a student, vendor or resident and start trading locally.",
      },
      { property: "og:title", content: "Create account — NeighbourNet" },
      { property: "og:description", content: "Join NeighbourNet and start trading locally." },
    ],
  }),
  component: Register,
});

const roles = [
  { value: "STUDENT", label: "Student", icon: GraduationCap },
  { value: "VENDOR", label: "Vendor", icon: Store },
  { value: "RESIDENT", label: "Resident", icon: Home },
] as const;

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    role: "STUDENT" as RegisterPayload["role"],
    terms: false,
  });
  type FormErrors = Partial<
    Record<"firstName" | "lastName" | "email" | "phone" | "password" | "confirm" | "terms", string>
  >;

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: FormErrors = {};
    if (f.firstName.trim().length < 2) er.firstName = "Required";
    if (f.lastName.trim().length < 2) er.lastName = "Required";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email address";
    if (!/^(\+27|0)[6-8][0-9]{8}$/.test(f.phone.replace(/\s/g, "")))
      er.phone = "Enter a valid SA mobile number (e.g. 082 123 4567)";
    if (f.password.length < 8 || !/[A-Z]/.test(f.password) || !/[0-9]/.test(f.password))
      er.password = "Min 8 characters with an uppercase letter and a number";
    if (f.confirm !== f.password) er.confirm = "Passwords do not match";
    if (!f.terms) er.terms = "You must accept the terms";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const u = await register({
        firstName: f.firstName.trim(),
        lastName: f.lastName.trim(),
        email: f.email.trim(),
        phone: f.phone,
        password: f.password,
        role: f.role,
      });
      toast.success("Account created! Welcome to NeighbourNet.");
      navigate({ to: dashboardPathFor(u.role), replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex justify-center py-12">
      <div className="card-surface w-full max-w-xl p-8">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Join thousands of neighbours buying and selling locally.
        </p>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <div>
            <span className="text-sm font-medium">I am a…</span>
            <div className="mt-2 grid grid-cols-3 gap-3">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r.value}
                  onClick={() => setF({ ...f, role: r.value })}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-sm font-medium transition ${f.role === r.value ? "border-secondary bg-accent text-accent-foreground" : "border-border"}`}
                >
                  <r.icon className="h-5 w-5" />
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="First name"
              value={f.firstName}
              onChange={set("firstName")}
              {...(errors.firstName ? { error: errors.firstName } : {})}
            />
            <FormField
              label="Last name"
              value={f.lastName}
              onChange={set("lastName")}
              {...(errors.lastName ? { error: errors.lastName } : {})}
            />
          </div>
          <FormField
            label="Email address"
            type="email"
            value={f.email}
            onChange={set("email")}
            {...(errors.email ? { error: errors.email } : {})}
          />
          <FormField
            label="Phone number"
            type="tel"
            placeholder="082 123 4567"
            value={f.phone}
            onChange={set("phone")}
            {...(errors.phone ? { error: errors.phone } : {})}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Password"
              type="password"
              value={f.password}
              onChange={set("password")}
              {...(errors.password ? { error: errors.password } : {})}
            />
            <FormField
              label="Confirm password"
              type="password"
              value={f.confirm}
              onChange={set("confirm")}
              {...(errors.confirm ? { error: errors.confirm } : {})}
            />
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={f.terms}
              onChange={(e) => setF({ ...f, terms: e.target.checked })}
              className="mt-0.5 accent-secondary"
            />
            <span>I agree to the NeighbourNet terms and conditions and privacy policy.</span>
          </label>
          {errors.terms && <span className="text-xs text-destructive">{errors.terms}</span>}
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading && <Loader2 className="animate-spin" />}Create account
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-secondary hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
