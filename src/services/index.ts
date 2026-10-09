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

const PRODUCT_STORAGE_KEY = "nn_demo_products";

function getDemoProducts(): Product[] {
  const saved = localStorage.getItem(PRODUCT_STORAGE_KEY);

  if (!saved) return [...mock.products];

  try {
    return JSON.parse(saved) as Product[];
  } catch {
    return [...mock.products];
  }
}

function saveDemoProducts(products: Product[]): void {
  localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
}

export const productService = {
  list: (): Promise<Product[]> =>
    USE_MOCK ? mockDelay(getDemoProducts()) : apiRequest(ENDPOINTS.products.list),

  get: (id: string): Promise<Product | undefined> =>
    USE_MOCK
      ? mockDelay(getDemoProducts().find((p) => p.id === id))
      : apiRequest(ENDPOINTS.products.byId(id)),

  create: (data: FormData): Promise<Product> => {
    if (!USE_MOCK) {
      return apiRequest(ENDPOINTS.products.list, {
        method: "POST",
        body: data,
      });
    }

    const imageUrl = String(data.get("imageUrl") || "").trim();

    const product: Product = {
      id: `p-${crypto.randomUUID()}`,
      name: String(data.get("name") || ""),
      description: String(data.get("description") || ""),
      price: Number(data.get("price") || 0),
      category: String(data.get("category") || ""),
      condition: data.get("condition") === "NEW" ? "NEW" : "USED",
      images: imageUrl ? [imageUrl] : [],
      location: String(data.get("location") || ""),
      sellerId: String(data.get("sellerId") || ""),
      sellerName: String(data.get("sellerName") || ""),
      sellerRating: 0,
      stock: Number(data.get("stock") || 0),
      status: "ACTIVE",
      popularity: 0,
      createdAt: new Date().toISOString(),
    };

    saveDemoProducts([...getDemoProducts(), product]);
    return mockDelay(product);
  },

  update: (id: string, data: Partial<Product>): Promise<Product> => {
    if (!USE_MOCK) {
      return apiRequest(ENDPOINTS.products.byId(id), {
        method: "PUT",
        body: JSON.stringify(data),
      });
    }

    const products = getDemoProducts();
    const existing = products.find((p) => p.id === id);

    if (!existing) {
      return Promise.reject(new ApiError(404, "Product not found"));
    }

    const updated: Product = {
      ...existing,
      ...data,
      id: existing.id,
      sellerId: existing.sellerId,
    };

    saveDemoProducts(products.map((p) => (p.id === id ? updated : p)));
    return mockDelay(updated);
  },

  remove: (id: string): Promise<void> => {
    if (!USE_MOCK) {
      return apiRequest(ENDPOINTS.products.byId(id), {
        method: "DELETE",
      });
    }

    saveDemoProducts(getDemoProducts().filter((p) => p.id !== id));
    return mockDelay(undefined);
  },

  markSold: (id: string): Promise<void> => {
    if (!USE_MOCK) {
      return apiRequest(ENDPOINTS.products.sold(id), {
        method: "PATCH",
      });
    }

    saveDemoProducts(
      getDemoProducts().map((p) => (p.id === id ? { ...p, status: "SOLD" as const } : p)),
    );

    return mockDelay(undefined);
  },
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
