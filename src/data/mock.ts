// DEMO DATA ONLY — not stored anywhere. Replaced by Spring Boot API responses once connected.
import type { Category, Notification, Order, Product, Review, User } from "@/types";

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;

export const categories: Category[] = [
  { slug: "electronics", name: "Electronics", icon: "Laptop", count: 128 },
  { slug: "textbooks", name: "Textbooks", icon: "BookOpen", count: 342 },
  { slug: "fashion", name: "Fashion", icon: "Shirt", count: 215 },
  { slug: "furniture", name: "Furniture", icon: "Armchair", count: 87 },
  { slug: "transport", name: "Transport", icon: "Bike", count: 41 },
  { slug: "home-garden", name: "Home & Garden", icon: "Sprout", count: 96 },
  { slug: "food", name: "Food & Drinks", icon: "Coffee", count: 63 },
  { slug: "services", name: "Services", icon: "Wrench", count: 74 },
];

const p = (o: Partial<Product> & Pick<Product, "id" | "name" | "price" | "category" | "images">): Product => ({
  description: "",
  condition: "USED",
  location: "Bellville, Cape Town",
  sellerId: "u2",
  sellerName: "Thabo Nkosi",
  sellerRating: 4.7,
  stock: 1,
  status: "ACTIVE",
  popularity: 50,
  createdAt: "2026-10-01",
  ...o,
});

export const products: Product[] = [
  p({ id: "p1", name: "MacBook Air M2 13\" 256GB", price: 14500, category: "electronics", condition: "USED", images: [img("photo-1496181133206-80ce9b88a853"), img("photo-1517336714731-489689fd1ca8")], description: "Lightly used MacBook Air M2, battery health 92%. Comes with original charger and box. Perfect for coding and assignments.", sellerName: "Thabo Nkosi", location: "Bellville, Cape Town", popularity: 98, createdAt: "2026-10-07" }),
  p({ id: "p2", name: "Campbell Biology 12th Edition", price: 650, category: "textbooks", images: [img("photo-1544947950-fa07a98d237f")], description: "Required for BIO101. Minimal highlighting, all pages intact.", sellerName: "Lerato Mokoena", sellerId: "u1", sellerRating: 4.9, location: "Hatfield, Pretoria", popularity: 76, createdAt: "2026-10-06" }),
  p({ id: "p3", name: "Mountain Bike 27.5\" Aluminium", price: 3200, category: "transport", images: [img("photo-1485965120184-e220f721d03e")], description: "21-speed mountain bike, recently serviced. Great for getting to campus.", sellerName: "Pieter van Wyk", sellerId: "u4", location: "Stellenbosch", popularity: 64, createdAt: "2026-10-05" }),
  p({ id: "p4", name: "Sony WH-1000XM4 Headphones", price: 3800, category: "electronics", images: [img("photo-1505740420928-5e560c06d30e")], description: "Noise-cancelling headphones, excellent condition. Great for library study sessions.", sellerName: "Ayanda Dlamini", location: "Braamfontein, Johannesburg", popularity: 88, createdAt: "2026-10-04" }),
  p({ id: "p5", name: "Nike Air Max Sneakers (Size 8)", price: 1200, category: "fashion", condition: "NEW", images: [img("photo-1542291026-7eec264c27ff")], description: "Brand new, never worn. Wrong size ordered.", sellerName: "Kasi Kicks", sellerId: "u2", sellerRating: 4.8, stock: 4, location: "Soweto, Johannesburg", popularity: 81, createdAt: "2026-10-07" }),
  p({ id: "p6", name: "LED Study Desk Lamp", price: 280, category: "home-garden", condition: "NEW", images: [img("photo-1507473885765-e6ed057f782c")], description: "Adjustable brightness desk lamp with USB charging port. Load-shedding friendly rechargeable battery.", sellerName: "Kasi Kicks", sellerId: "u2", stock: 12, location: "Rondebosch, Cape Town", popularity: 70, createdAt: "2026-10-03" }),
  p({ id: "p7", name: "Canon EOS 2000D Camera Kit", price: 5900, category: "electronics", images: [img("photo-1516035069371-29a1b244cc32")], description: "Includes 18-55mm lens, bag and 32GB SD card. Ideal for photography students.", sellerName: "Naledi Khumalo", location: "Durban North", popularity: 59, createdAt: "2026-09-30" }),
  p({ id: "p8", name: "Ergonomic Study Chair", price: 950, category: "furniture", images: [img("photo-1503602642458-232111445657")], description: "Comfortable wooden chair, solid build. Collection only.", sellerName: "Pieter van Wyk", sellerId: "u4", location: "Stellenbosch", popularity: 40, createdAt: "2026-09-28" }),
  p({ id: "p9", name: "Indoor Plant Bundle (3 pots)", price: 350, category: "home-garden", condition: "NEW", images: [img("photo-1485955900006-10f4d324d411")], description: "Three easy-care indoor plants in ceramic pots. Brighten up your res room.", sellerName: "Green Corner Nursery", sellerId: "u2", stock: 20, location: "Observatory, Cape Town", popularity: 55, createdAt: "2026-10-02" }),
  p({ id: "p10", name: "Freshly Roasted Coffee Beans 1kg", price: 240, category: "food", condition: "NEW", images: [img("photo-1509042239860-f550ce710b93")], description: "Locally roasted single-origin beans. Fuel for exam season.", sellerName: "Campus Brew Co.", sellerId: "u2", stock: 30, location: "Hatfield, Pretoria", popularity: 92, createdAt: "2026-10-08" }),
  p({ id: "p11", name: "Samsung Galaxy A54 128GB", price: 4300, category: "electronics", images: [img("photo-1511707171634-5f897ff02aa9")], description: "Unlocked, no scratches, includes case and screen protector.", sellerName: "Ayanda Dlamini", location: "Braamfontein, Johannesburg", popularity: 85, createdAt: "2026-10-06" }),
  p({ id: "p12", name: "Classic Analogue Wristwatch", price: 890, category: "fashion", images: [img("photo-1523275335684-37898b6baf30")], description: "Minimalist watch with leather strap. New battery fitted.", sellerName: "Lerato Mokoena", sellerId: "u1", location: "Hatfield, Pretoria", popularity: 47, createdAt: "2026-09-25" }),
];

export const vendors = [
  { id: "v1", name: "Kasi Kicks", tagline: "Fresh sneakers from Soweto", rating: 4.8, products: 34, image: img("photo-1542291026-7eec264c27ff") },
  { id: "v2", name: "Campus Brew Co.", tagline: "Locally roasted coffee", rating: 4.9, products: 12, image: img("photo-1509042239860-f550ce710b93") },
  { id: "v3", name: "Green Corner Nursery", tagline: "Plants for every res room", rating: 4.7, products: 58, image: img("photo-1485955900006-10f4d324d411") },
];

export const reviews: Review[] = [
  { id: "r1", productId: "p1", authorName: "Sipho M.", rating: 5, comment: "Exactly as described. Seller met me on campus — smooth transaction!", createdAt: "2026-10-02" },
  { id: "r2", productId: "p1", authorName: "Jessica P.", rating: 4, comment: "Great laptop, minor scuff not mentioned but still happy.", createdAt: "2026-09-27" },
  { id: "r3", productId: "p4", authorName: "Kagiso T.", rating: 5, comment: "Noise cancelling is a game changer in res.", createdAt: "2026-09-20" },
  { id: "r4", productId: "p10", authorName: "Zanele N.", rating: 5, comment: "Best coffee on campus, delivered same day.", createdAt: "2026-10-05" },
];

export const notifications: Notification[] = [
  { id: "n1", type: "ORDER", title: "Order shipped", message: "Order #NN-1042 is on its way.", read: false, createdAt: "2026-10-08T09:12:00" },
  { id: "n2", type: "LISTING", title: "New interest", message: "3 people saved your 'Campbell Biology' listing.", read: false, createdAt: "2026-10-07T16:40:00" },
  { id: "n3", type: "REVIEW", title: "New review", message: "Sipho left you a 5-star review.", read: true, createdAt: "2026-10-06T11:05:00" },
  { id: "n4", type: "SYSTEM", title: "Welcome to NeighbourNet", message: "Complete your profile to build trust.", read: true, createdAt: "2026-10-01T08:00:00" },
];

export const orders: Order[] = [
  { id: "NN-1042", buyerId: "u1", buyerName: "Lerato Mokoena", items: [{ productId: "p4", name: "Sony WH-1000XM4 Headphones", price: 3800, quantity: 1, image: products[3].images[0] }], total: 3800, status: "SHIPPED", fulfilment: "DELIVERY", createdAt: "2026-10-07" },
  { id: "NN-1039", buyerId: "u1", buyerName: "Sipho Mabaso", items: [{ productId: "p10", name: "Freshly Roasted Coffee Beans 1kg", price: 240, quantity: 2, image: products[9].images[0] }], total: 480, status: "COMPLETED", fulfilment: "COLLECTION", createdAt: "2026-10-03" },
  { id: "NN-1035", buyerId: "u3", buyerName: "Zanele Ndlovu", items: [{ productId: "p5", name: "Nike Air Max Sneakers", price: 1200, quantity: 1, image: products[4].images[0] }], total: 1200, status: "PAID", fulfilment: "DELIVERY", createdAt: "2026-10-01" },
  { id: "NN-1031", buyerId: "u4", buyerName: "Kagiso Tau", items: [{ productId: "p6", name: "LED Study Desk Lamp", price: 280, quantity: 3, image: products[5].images[0] }], total: 840, status: "READY_FOR_COLLECTION", fulfilment: "COLLECTION", createdAt: "2026-09-29" },
];

export const demoUsers: User[] = [
  { id: "u1", firstName: "Lerato", lastName: "Mokoena", email: "student@demo.co.za", role: "STUDENT", joinedAt: "2025-02-10", location: "Pretoria", status: "ACTIVE" },
  { id: "u2", firstName: "Thabo", lastName: "Nkosi", email: "vendor@demo.co.za", role: "VENDOR", joinedAt: "2024-11-03", location: "Cape Town", status: "ACTIVE" },
  { id: "u3", firstName: "Zanele", lastName: "Ndlovu", email: "resident@demo.co.za", role: "RESIDENT", joinedAt: "2025-06-21", location: "Johannesburg", status: "ACTIVE" },
  { id: "u4", firstName: "Admin", lastName: "Team", email: "admin@demo.co.za", role: "ADMIN", joinedAt: "2024-01-01", location: "Cape Town", status: "ACTIVE" },
  { id: "u5", firstName: "Pieter", lastName: "van Wyk", email: "pieter@demo.co.za", role: "RESIDENT", joinedAt: "2025-08-14", location: "Stellenbosch", status: "SUSPENDED" },
];

export const reportedListings = [
  { id: "rp1", productId: "p11", productName: "Samsung Galaxy A54 128GB", reason: "Suspected stolen item", reporter: "Anonymous", date: "2026-10-07" },
  { id: "rp2", productId: "p12", productName: "Classic Analogue Wristwatch", reason: "Misleading description", reporter: "Kagiso T.", date: "2026-10-05" },
];

export const communityPosts = [
  { id: "c1", type: "Announcement", title: "Campus Market Day — 18 October", body: "Join us on the main lawn from 9am. Free stall registration for students.", date: "2026-10-08", author: "NeighbourNet Team" },
  { id: "c2", type: "Event", title: "Textbook Swap at the Library", body: "Bring your old textbooks and swap them for next semester's reading list.", date: "2026-10-15", author: "SRC Academic Office" },
  { id: "c3", type: "Service", title: "Affordable Laptop Repairs", body: "Screen replacements and battery swaps from R450. Student discount available.", date: "2026-10-04", author: "FixIt Braam" },
  { id: "c4", type: "Update", title: "New Safe Meet-Up Points", body: "Campus security has added three well-lit meet-up spots for marketplace exchanges.", date: "2026-10-02", author: "Campus Protection" },
  { id: "c5", type: "Event", title: "Load-shedding Study Hub", body: "Generator-powered study space open 24/7 during exams at the community hall.", date: "2026-10-20", author: "Ward 12 Residents" },
  { id: "c6", type: "Service", title: "Home Tutoring — Maths & Science", body: "Grade 8–12 tutoring by final-year engineering students. R150/hour.", date: "2026-09-30", author: "Mpho S." },
];

export const formatRand = (n: number) =>
  "R" + n.toLocaleString("en-ZA", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).replace(/,/g, " ");
