// Central API client for the Spring Boot backend.
// Set VITE_API_BASE_URL (e.g. http://localhost:8080) and VITE_USE_MOCK=false to go live.

export const API_BASE_URL = import.meta.env["VITE_API_BASE_URL"] ?? "http://localhost:8080";
export const USE_MOCK = (import.meta.env["VITE_USE_MOCK"] ?? "true") !== "false";

/** All endpoint paths in one place — rename to match your controllers. */
export const ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    me: "/api/auth/me",
    forgot: "/api/auth/forgot-password",
  },
  users: {
    list: "/api/users",
    byId: (id: string) => `/api/users/${id}`,
    status: (id: string) => `/api/users/${id}/status`,
  },
  products: {
    list: "/api/products",
    byId: (id: string) => `/api/products/${id}`,
    mine: "/api/products/mine",
    sold: (id: string) => `/api/products/${id}/sold`,
  },
  cart: {
    get: "/api/cart",
    items: "/api/cart/items",
    item: (id: string) => `/api/cart/items/${id}`,
  },
  orders: {
    list: "/api/orders",
    mine: "/api/orders/mine",
    byId: (id: string) => `/api/orders/${id}`,
    vendor: "/api/orders/vendor",
  },
  payments: { create: "/api/payments", byOrder: (id: string) => `/api/payments/order/${id}` },
  reviews: { byProduct: (id: string) => `/api/products/${id}/reviews`, create: "/api/reviews" },
  notifications: {
    list: "/api/notifications",
    read: (id: string) => `/api/notifications/${id}/read`,
  },
} as const;

const TOKEN_KEY = "nn_token";
export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const isForm = init.body instanceof FormData;
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new ApiError(res.status, text || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** Simulated latency for demo mode so loading states are visible. */
export const mockDelay = <T>(value: T, ms = 400) =>
  new Promise<T>((r) => setTimeout(() => r(value), ms));
