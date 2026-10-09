export type Role = "STUDENT" | "VENDOR" | "RESIDENT" | "ADMIN";
export type Condition = "NEW" | "USED";
export type ProductStatus = "ACTIVE" | "SOLD" | "PENDING_REVIEW" | "REMOVED";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: Role;
  avatarUrl?: string;
  location?: string;
  rating?: number;
  joinedAt: string;
  status?: "ACTIVE" | "SUSPENDED";
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  condition: Condition;
  images: string[];
  location: string;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  stock: number;
  status: ProductStatus;
  popularity: number;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  "PENDING" | "PAID" | "SHIPPED" | "READY_FOR_COLLECTION" | "COMPLETED" | "CANCELLED";

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  items: { productId: string; name: string; price: number; quantity: number; image: string }[];
  total: number;
  status: OrderStatus;
  fulfilment: "DELIVERY" | "COLLECTION";
  createdAt: string;
}

export type PaymentMethod = "CARD" | "EFT" | "CASH_ON_COLLECTION";

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  status: "PENDING" | "SUCCESS" | "FAILED";
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: "ORDER" | "LISTING" | "REVIEW" | "SYSTEM";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Category {
  slug: string;
  name: string;
  icon: string;
  count: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}
