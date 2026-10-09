import { apiRequest, ENDPOINTS } from "./api";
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

// Real Spring Boot API only. No demo users, products, or localStorage product data.
export type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: Exclude<Role, "ADMIN">;
};

type BackendUser = Omit<User, "id" | "joinedAt"> & { id: number };
type BackendLoginResponse = { token: string; user: BackendUser };

function mapBackendUser(user: BackendUser): User {
  return {
    ...user,
    id: String(user.id),
    joinedAt: new Date().toISOString(),
  };
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiRequest<BackendLoginResponse>(ENDPOINTS.auth.login, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    return { token: response.token, user: mapBackendUser(response.user) };
  },

  async register(payload: RegisterPayload): Promise<User> {
    const response = await apiRequest<BackendUser>(ENDPOINTS.auth.register, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return mapBackendUser(response);
  },

  async forgotPassword(_email: string): Promise<void> {
    throw new Error("Password reset has not been implemented in Spring Boot yet.");
  },
};

export const userService = {
  async list(): Promise<User[]> {
    // The existing /users/getAll endpoint returns JPA entities; do not expose
    // their password fields to the browser. Use a safe DTO endpoint first.
    throw new Error("User listing requires a safe backend DTO endpoint.");
  },
  async setStatus(_id: string, _status: "ACTIVE" | "SUSPENDED"): Promise<void> {
    throw new Error("User status changes are not connected to Spring Boot yet.");
  },
};

// Backend response from GET /products/getAll (ProductResponse DTO).
type BackendProduct = {
  productId: number;
  productName: string;
  description: string | null;
  price: number;
  quantity: number;
  productCondition: string;
  imageUrl: string | null;
  status: string;
  sellerId: number;
  sellerName: string;
  categoryId: number;
  categoryName: string;
};

function mapBackendProduct(product: BackendProduct): Product {
  return {
    id: String(product.productId),
    name: product.productName,
    description: product.description ?? "",
    price: Number(product.price),
    category: product.categoryName,
    condition: product.productCondition === "NEW" ? "NEW" : "USED",
    images: product.imageUrl ? [product.imageUrl] : [],
    // Product currently has no location column in the backend.
    location: "",
    sellerId: String(product.sellerId),
    sellerName: product.sellerName,
    sellerRating: 0,
    stock: product.quantity,
    status: product.status === "SOLD" ? "SOLD" : "ACTIVE",
    popularity: 0,
    createdAt: new Date().toISOString(),
  };
}

// IDs must match your actual MySQL categories table. These assume the eight
// categories were inserted in the same order as previously discussed.
const CATEGORY_IDS: Record<string, number> = {
  electronics: 1,
  textbooks: 2,
  fashion: 3,
  furniture: 4,
  transport: 5,
  "home-garden": 6,
  food: 7,
  services: 8,
};

function getCategoryId(category: string): number {
  const normalized = category.trim().toLowerCase();
  const namedCategories: Record<string, string> = {
    "home & garden": "home-garden",
    "food & drinks": "food",
  };
  const key = namedCategories[normalized] ?? normalized;
  const id = CATEGORY_IDS[key];
  if (!id) throw new Error(`Unknown category: ${category}`);
  return id;
}

function backendProductPayload(product: Product) {
  return {
    productId: Number(product.id),
    productName: product.name,
    description: product.description,
    price: product.price,
    quantity: product.stock,
    productCondition: product.condition,
    imageUrl: product.images[0] ?? "",
    status: product.status,
    seller: { userId: Number(product.sellerId) },
    category: { categoryId: getCategoryId(product.category) },
  };
}

export const productService = {
  async list(): Promise<Product[]> {
    const products = await apiRequest<BackendProduct[]>("/products/getAll");
    return products.map(mapBackendProduct);
  },

  async get(id: string): Promise<Product | undefined> {
    // Read from the safe DTO-based listing, not the raw JPA entity endpoint.
    const products = await productService.list();
    return products.find((p) => p.id === id);
  },

  async create(data: FormData): Promise<Product> {
    const sellerId = Number(data.get("sellerId"));
    if (!Number.isInteger(sellerId) || sellerId <= 0) {
      throw new Error("Please log in as a vendor before adding a product.");
    }
    const payload = {
      productName: String(data.get("name") ?? ""),
      description: String(data.get("description") ?? ""),
      price: Number(data.get("price")),
      quantity: Number(data.get("stock")),
      productCondition: String(data.get("condition") ?? "USED"),
      imageUrl: String(data.get("imageUrl") ?? "").trim(),
      status: "ACTIVE",
      seller: { userId: sellerId },
      category: { categoryId: getCategoryId(String(data.get("category") ?? "")) },
    };
    // apiRequest adds the Bearer token saved by AuthContext after login.
    const created = await apiRequest<{ productId?: number }>("/products/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const savedProducts = await productService.list();
    const saved = savedProducts.find((p) => p.id === String(created?.productId));
    if (saved) return saved;
    // Some controller implementations return no product ID. The product was
    // already saved; avoid sending another POST and making a duplicate.
    const fallback = savedProducts
      .filter((p) => p.sellerId === String(sellerId) && p.name === payload.productName)
      .at(-1);
    if (fallback) return fallback;
    throw new Error("Product saved, but could not be retrieved from the Marketplace.");
  },

  async update(id: string, data: Partial<Product>): Promise<Product> {
    const existing = await productService.get(id);
    if (!existing) throw new Error("Product not found.");
    const updated = { ...existing, ...data, id, sellerId: existing.sellerId };
    await apiRequest<unknown>("/products/update", {
      method: "PUT",
      body: JSON.stringify(backendProductPayload(updated)),
    });
    return (await productService.get(id)) ?? updated;
  },

  async remove(id: string): Promise<void> {
    await apiRequest<void>(`/products/delete/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async markSold(id: string): Promise<void> {
    await productService.update(id, { status: "SOLD" });
  },
};

// The remaining features have not been verified against backend endpoints.
// Do not invent orders, payments, reviews, or notifications in the UI.
export const cartService = {
  async addItem(_productId: string, _quantity: number): Promise<void> {
    throw new Error("Cart API has not been connected to Spring Boot yet.");
  },
  async removeItem(_productId: string): Promise<void> {
    throw new Error("Cart API has not been connected to Spring Boot yet.");
  },
};

export interface CreateOrderPayload {
  items: { productId: string; quantity: number }[];
  fulfilment: "DELIVERY" | "COLLECTION";
  customer: {
    name: string;
    email: string;
    phone: string;
    address?: string;
  };
  paymentMethod: PaymentMethod;
}

export const orderService = {
  // Empty while the backend order listing is unimplemented. No fake orders.
  async create(payload: CreateOrderPayload, _total: number): Promise<{ id: string }> {
    const response = await apiRequest<{
      orderId: number;
      totalAmount: number;
      status: string;
    }>("/orders/checkout", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        items: payload.items.map((item) => ({
          productId: Number(item.productId),
          quantity: item.quantity,
        })),
      }),
    });

    return { id: String(response.orderId) };
  },
};

export const paymentService = {
  async create(_orderId: string, _amount: number, _method: PaymentMethod): Promise<Payment> {
    throw new Error("Payments have not been connected to Spring Boot yet.");
  },
};

export const reviewService = {
  async byProduct(_id: string): Promise<Review[]> {
    return [];
  },
  async create(
    _productId: string,
    _rating: number,
    _comment: string,
    _authorName: string,
  ): Promise<Review> {
    throw new Error("Reviews have not been connected to Spring Boot yet.");
  },
};

export const notificationService = {
  async list(): Promise<Notification[]> {
    return [];
  },
  async markRead(_id: string): Promise<void> {
    throw new Error("Notifications have not been connected to Spring Boot yet.");
  },
};
