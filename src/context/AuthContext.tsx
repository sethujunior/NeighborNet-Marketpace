import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Role, User } from "@/types";
import { authService, type RegisterPayload } from "@/services";
import { tokenStore } from "@/services/api";

interface AuthState {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (p: RegisterPayload) => Promise<User>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);
const USER_KEY = "nn_user";

export function dashboardPathFor(role: Role) {
  if (role === "ADMIN") return "/admin" as const;
  if (role === "VENDOR") return "/vendor" as const;
  return "/dashboard" as const;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (raw && tokenStore.get()) setUser(JSON.parse(raw));
    setReady(true);
  }, []);

  const persist = (token: string, u: User) => {
    tokenStore.set(token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const value: AuthState = {
    user,
    ready,
    login: async (e, p) => {
      const r = await authService.login(e, p);
      return persist(r.token, r.user);
    },
    register: async (payload) => {
      const r = await authService.register(payload);
      return persist(r.token, r.user);
    },
    logout: () => {
      tokenStore.clear();
      localStorage.removeItem(USER_KEY);
      setUser(null);
    },
    hasRole: (...roles) => !!user && roles.includes(user.role),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
