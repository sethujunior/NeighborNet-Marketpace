// Service layer. Each function uses demo data when USE_MOCK is true,
// otherwise calls the Spring Boot REST API. Authorisation MUST be enforced by the backend.
import { apiRequest, ENDPOINTS, mockDelay, USE_MOCK, ApiError } from "./api";
import * as mock from "@/data/mock";
import type {
  AuthResponse,
  Notification,
  Order,
  Payment,
  PaymentMethod,
  Product,
  Review,
  Role,
  User,
} from "@/types";

// ---------- Auth ----------
export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: Exclude<Role, "ADMIN">;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    if (!USE_MOCK)
      return apiRequest(ENDPOINTS.auth.login, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    const user = mock.demoUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || password.length < 6) {
      await mockDelay(null, 500);
      throw new ApiError(401, "Invalid email or password");
    }
    return mockDelay({ token: `demo-token-${user.id}`, user }, 600);
  },
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (!USE_MOCK)
      return apiRequest(ENDPOINTS.auth.register, { method: "POST", body: JSON.stringify(payload) });
    const user: User = {
      id: `u${Date.now()}`,
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      joinedAt: new Date().toISOString(),
    };
    return mockDelay({ token: `demo-token-${user.id}`, user }, 700);
  },
  async forgotPassword(email: string): Promise<void> {
    if (!USE_MOCK)
      return apiRequest(ENDPOINTS.auth.forgot, { method: "POST", body: JSON.stringify({ email }) });
    await mockDelay(null, 600);
  },
};

// ---------- Users ----------
export const userService = {
  list: (): Promise<User[]> =>
    USE_MOCK ? mockDelay(mock.demoUsers) : apiRequest(ENDPOINTS.users.list),
  setStatus: (id: string, status: "ACTIVE" | "SUSPENDED"): Promise<void> =>
    USE_MOCK
      ? mockDelay(undefined)
      : apiRequest(ENDPOINTS.users.status(id), {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }),
};

// ---------- Products ----------
export const productService = {
  list: (): Promise<Product[]> =>
    USE_MOCK ? mockDelay(mock.products) : apiRequest(ENDPOINTS.products.list),
  get: async (id: string): Promise<Product | undefined> =>
    USE_MOCK
      ? mockDelay(mock.products.find((p) => p.id === id))
      : apiRequest(ENDPOINTS.products.byId(id)),
  create: (data: FormData): Promise<Product> =>
    USE_MOCK
      ? mockDelay({} as Product)
      : apiRequest(ENDPOINTS.products.list, { method: "POST", body: data }),
  update: (id: string, data: Partial<Product>): Promise<Product> =>
    USE_MOCK
      ? mockDelay({} as Product)
      : apiRequest(ENDPOINTS.products.byId(id), { method: "PUT", body: JSON.stringify(data) }),
  remove: (id: string): Promise<void> =>
    USE_MOCK ? mockDelay(undefined) : apiRequest(ENDPOINTS.products.byId(id), { method: "DELETE" }),
  markSold: (id: string): Promise<void> =>
    USE_MOCK ? mockDelay(undefined) : apiRequest(ENDPOINTS.products.sold(id), { method: "PATCH" }),
};

// ---------- Cart (client-side in demo; sync endpoints ready) ----------
export const cartService = {
  addItem: (productId: string, quantity: number): Promise<void> =>
    USE_MOCK
      ? Promise.resolve()
      : apiRequest(ENDPOINTS.cart.items, {
          method: "POST",
          body: JSON.stringify({ productId, quantity }),
        }),
  removeItem: (productId: string): Promise<void> =>
    USE_MOCK ? Promise.resolve() : apiRequest(ENDPOINTS.cart.item(productId), { method: "DELETE" }),
};

// ---------- Orders ----------
export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  fulfilment: "DELIVERY" | "COLLECTION";
  customer: { name: string; email: string; phone: string; address?: string };
}
export const orderService = {
  mine: (): Promise<Order[]> =>
    USE_MOCK ? mockDelay(mock.orders) : apiRequest(ENDPOINTS.orders.mine),
  vendor: (): Promise<Order[]> =>
    USE_MOCK ? mockDelay(mock.orders) : apiRequest(ENDPOINTS.orders.vendor),
  all: (): Promise<Order[]> =>
    USE_MOCK ? mockDelay(mock.orders) : apiRequest(ENDPOINTS.orders.list),
  create: (payload: CreateOrderPayload, total: number): Promise<Order> =>
    USE_MOCK
      ? mockDelay(
          {
            id: `NN-${Math.floor(1000 + Math.random() * 9000)}`,
            buyerId: "demo",
            buyerName: payload.customer.name,
            items: [],
            total,
            status: "PENDING",
            fulfilment: payload.fulfilment,
            createdAt: new Date().toISOString(),
          },
          900,
        )
      : apiRequest(ENDPOINTS.orders.list, { method: "POST", body: JSON.stringify(payload) }),
};

// ---------- Payments (mock only — no card data collected) ----------
export const paymentService = {
  create: (orderId: string, amount: number, method: PaymentMethod): Promise<Payment> =>
    USE_MOCK
      ? mockDelay({
          id: `pay_${Date.now()}`,
          orderId,
          amount,
          method,
          status: "PENDING",
          createdAt: new Date().toISOString(),
        })
      : apiRequest(ENDPOINTS.payments.create, {
          method: "POST",
          body: JSON.stringify({ orderId, amount, method }),
        }),
};

// ---------- Reviews ----------
export const reviewService = {
  byProduct: (id: string): Promise<Review[]> =>
    USE_MOCK
      ? mockDelay(mock.reviews.filter((r) => r.productId === id))
      : apiRequest(ENDPOINTS.reviews.byProduct(id)),
  create: (
    productId: string,
    rating: number,
    comment: string,
    authorName: string,
  ): Promise<Review> =>
    USE_MOCK
      ? mockDelay({
          id: `r${Date.now()}`,
          productId,
          rating,
          comment,
          authorName,
          createdAt: new Date().toISOString(),
        })
      : apiRequest(ENDPOINTS.reviews.create, {
          method: "POST",
          body: JSON.stringify({ productId, rating, comment }),
        }),
};

// ---------- Notifications ----------
export const notificationService = {
  list: (): Promise<Notification[]> =>
    USE_MOCK ? mockDelay(mock.notifications, 200) : apiRequest(ENDPOINTS.notifications.list),
  markRead: (id: string): Promise<void> =>
    USE_MOCK
      ? Promise.resolve()
      : apiRequest(ENDPOINTS.notifications.read(id), { method: "PATCH" }),
};
