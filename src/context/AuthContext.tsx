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

// eslint-disable-next-line react-refresh/only-export-components
export function dashboardPathFor(role: Role) {
  if (role === "ADMIN") return "/admin" as const;
  if (role === "VENDOR") return "/vendor" as const;
  return "/dashboard" as const;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    const token = tokenStore.get();

    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser) as User;
        setUser(parsedUser);
      } catch {
        tokenStore.clear();
        localStorage.removeItem(USER_KEY);
      }
    } else {
      tokenStore.clear();
      localStorage.removeItem(USER_KEY);
    }

    setReady(true);
  }, []);

  const handleAuthResponse = (
    response: Awaited<ReturnType<typeof authService.login>> | User,
  ): User => {
    const authResponse = response as {
      token?: string;
      user?: User;
    };

    if (typeof authResponse.token === "string" && authResponse.user) {
      tokenStore.set(authResponse.token);
      localStorage.setItem(USER_KEY, JSON.stringify(authResponse.user));
      setUser(authResponse.user);
      return authResponse.user;
    }

    // Registration currently returns a user without a JWT.
    // The user must log in to access protected backend endpoints.
    const userResponse = response as User;
    tokenStore.clear();
    localStorage.removeItem(USER_KEY);
    setUser(null);
    return userResponse;
  };

  const value: AuthState = {
    user,
    ready,

    login: async (email, password) => {
      const response = await authService.login(email, password);
      return handleAuthResponse(response);
    },

    register: async (payload) => {
      const response = await authService.register(payload);
      return handleAuthResponse(response);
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

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
