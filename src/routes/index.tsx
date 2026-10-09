import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  HandCoins,
  Leaf,
  MessageCircle,
  ShieldCheck,
  Store,
  Search,
  Users,
  Laptop,
  BookOpen,
  Shirt,
  Armchair,
  Bike,
  Sprout,
  Coffee,
  Wrench,
  Package,
} from "lucide-react";
import hero from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/SearchBar";
import { ProductCard } from "@/components/ProductCard";
import { categories } from "@/data/mock";
import { productService } from "@/services";
import type { Product } from "@/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NeighbourNet — Your Community. Your Marketplace." },
      {
        name: "description",
        content:
          "Buy, sell and trade affordable products with students, vendors and residents in your university community.",
      },
      {
        property: "og:title",
        content: "NeighbourNet — Your Community. Your Marketplace.",
      },
      {
        property: "og:description",
        content: "Buy, sell and trade affordable products with your university community.",
      },
    ],
  }),
  component: Home,
});

const categoryIcons = {
  electronics: Laptop,
  textbooks: BookOpen,
  fashion: Shirt,
  furniture: Armchair,
  transport: Bike,
  "home-garden": Sprout,
  food: Coffee,
  services: Wrench,
};

function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const data = await productService.list();

        if (!cancelled) {
          setProducts(data.filter((p) => p.status === "ACTIVE"));
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load marketplace products.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const recent = useMemo(() => [...products].slice().reverse().slice(0, 8), [products]);

  const featuredVendors = useMemo(() => {
    const sellers = new Map<
      string,
      {
        id: string;
        name: string;
        image: string;
        count: number;
      }
    >();

    products.forEach((product) => {
      const existing = sellers.get(product.sellerId);

      if (existing) {
        existing.count++;
      } else {
        sellers.set(product.sellerId, {
          id: product.sellerId,
          name: product.sellerName || "Local Seller",
          image: product.images[0] || "",
          count: 1,
        });
      }
    });

    return [...sellers.values()].sort((a, b) => b.count - a.count).slice(0, 3);
  }, [products]);

  return (
    <>
      <section className="relative overflow-hidden">
        <img
          src={hero}
          alt="Students and residents trading at a campus market"
          width={1600}
          height={1008}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-gradient" />

        <div className="container-page relative py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl space-y-6 text-primary-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary/20 px-3 py-1 text-sm font-medium text-primary-foreground ring-1 ring-secondary/50">
              <Leaf className="h-4 w-4 text-secondary" />
              Discover your local community marketplace
            </span>

            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Your Community.
              <br />
              <span className="text-secondary">Your Marketplace.</span>
            </h1>

            <p className="text-lg text-primary-foreground/85">
              Students, vendors and residents buy, sell and connect — affordable finds from people
              just around the corner.
            </p>

            <SearchBar large className="max-w-xl" />

            <div className="flex flex-wrap gap-3">
              <Button asChild variant="hero" size="lg">
                <Link to="/marketplace">
                  Shop Now <ArrowRight />
                </Link>
              </Button>

              <Button asChild variant="heroOutline" size="lg">
                <Link to="/register">Start Selling</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <SectionHead title="Featured categories" link="/categories" />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map((category) => {
            const Icon = categoryIcons[category.slug as keyof typeof categoryIcons] ?? Package;

            const count = products.filter(
              (product) => product.category.toLowerCase() === category.name.toLowerCase(),
            ).length;

            return (
              <Link
                key={category.slug}
                to="/marketplace"
                search={{ category: category.slug }}
                className="card-surface flex flex-col items-center justify-center gap-2 p-6 text-center transition hover:shadow-lift"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-900">
                  <Icon className="h-7 w-7" />
                </div>

                <h3 className="font-semibold">{category.name}</h3>

                <p className="text-sm text-muted-foreground">
                  {loading ? "Loading..." : `${count} listings`}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page pb-16">
        <SectionHead title="Available products" link="/marketplace" />

        {loading ? (
          <p className="py-8 text-center text-muted-foreground">Loading products...</p>
        ) : error ? (
          <p className="py-8 text-center text-destructive">{error}</p>
        ) : recent.length === 0 ? (
          <div className="rounded-xl border bg-card p-8 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
            <h3 className="font-semibold">No products available yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              New listings will appear here when vendors add products.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-card py-16">
        <div className="container-page">
          <SectionHead title="Featured local vendors" />

          {loading ? (
            <p className="text-muted-foreground">Loading vendors...</p>
          ) : featuredVendors.length === 0 ? (
            <div className="rounded-xl border bg-background p-8 text-center">
              <Store className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <p>No active vendors with products yet.</p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-3">
              {featuredVendors.map((vendor) => (
                <div key={vendor.id} className="card-surface flex items-center gap-4 p-4">
                  {vendor.image ? (
                    <img
                      src={vendor.image}
                      alt={vendor.name}
                      loading="lazy"
                      className="h-20 w-20 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-muted">
                      <Store className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}

                  <div>
                    <div className="font-semibold">{vendor.name}</div>

                    <div className="text-sm text-muted-foreground">Local marketplace seller</div>

                    <div className="mt-1 text-xs text-muted-foreground">
                      {vendor.count} active {vendor.count === 1 ? "product" : "products"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container-page py-16">
        <h2 className="mb-10 text-center text-3xl font-bold">How NeighbourNet works</h2>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Users,
              t: "1. Join your community",
              d: "Sign up as a student, vendor or resident in minutes.",
            },
            {
              icon: Search,
              t: "2. Browse or list",
              d: "Find great deals nearby or post your own items for sale.",
            },
            {
              icon: HandCoins,
              t: "3. Place an order",
              d: "Choose delivery or collection and arrange payment with the seller.",
            },
          ].map((step) => (
            <div key={step.t} className="card-surface p-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <step.icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold">{step.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page">
        <div className="grid gap-8 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">
              Better for your wallet. Better for your community.
            </h2>

            <p className="mt-3 text-primary-foreground/75">
              Discover affordable products from local sellers and support small businesses in your
              community.
            </p>

            <Button asChild variant="hero" size="lg" className="mt-6">
              <Link to="/register">Join for free</Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                t: "Community marketplace",
                d: "Find products offered by people in your area.",
              },
              {
                icon: Leaf,
                t: "Sustainable",
                d: "Give pre-loved items a second life.",
              },
              {
                icon: Store,
                t: "Support local",
                d: "Discover local vendors and their products.",
              },
              {
                icon: MessageCircle,
                t: "Arrange collection",
                d: "Confirm delivery, collection and payment arrangements with sellers.",
              },
            ].map((benefit) => (
              <div
                key={benefit.t}
                className="rounded-2xl bg-primary-foreground/5 p-4 ring-1 ring-primary-foreground/10"
              >
                <benefit.icon className="h-5 w-5 text-secondary" />
                <div className="mt-2 font-semibold">{benefit.t}</div>
                <div className="text-sm text-primary-foreground/70">{benefit.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ title, link }: { title: string; link?: "/marketplace" | "/categories" }) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>

      {link && (
        <Link
          to={link}
          className="flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
