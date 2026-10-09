import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  HandCoins,
  Leaf,
  MessageCircle,
  ShieldCheck,
  Store,
  Search,
  Users,
  Star,
} from "lucide-react";
import hero from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/SearchBar";
import { CategoryCard } from "@/components/CategoryCard";
import { ProductCard } from "@/components/ProductCard";
import { categories, products, vendors } from "@/data/mock";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NeighbourNet — Your Community. Your Marketplace." },
      {
        name: "description",
        content:
          "Buy, sell and trade affordable products with students, vendors and residents in your university community.",
      },
      { property: "og:title", content: "NeighbourNet — Your Community. Your Marketplace." },
      {
        property: "og:description",
        content: "Buy, sell and trade affordable products with your university community.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const recent = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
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
              <Leaf className="h-4 w-4 text-secondary" /> Trusted by 12 000+ neighbours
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
          {categories.map((c) => (
            <CategoryCard key={c.slug} category={c} />
          ))}
        </div>
      </section>

      <section className="container-page pb-16">
        <SectionHead title="Recently added" link="/marketplace" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="bg-card py-16">
        <div className="container-page">
          <SectionHead title="Featured local vendors" />
          <div className="grid gap-5 md:grid-cols-3">
            {vendors.map((v) => (
              <div
                key={v.id}
                className="card-surface flex items-center gap-4 p-4 transition hover:shadow-lift"
              >
                <img
                  src={v.image}
                  alt={v.name}
                  loading="lazy"
                  className="h-20 w-20 rounded-xl object-cover"
                />
                <div>
                  <div className="font-semibold">{v.name}</div>
                  <div className="text-sm text-muted-foreground">{v.tagline}</div>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    {v.rating} · {v.products} products
                  </div>
                </div>
              </div>
            ))}
          </div>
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
              t: "3. Meet & trade",
              d: "Pay securely, arrange delivery or collect at a safe meet-up point.",
            },
          ].map((s) => (
            <div key={s.t} className="card-surface p-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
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
              Every rand spent on NeighbourNet stays local — supporting student hustles and small
              businesses.
            </p>
            <Button asChild variant="hero" size="lg" className="mt-6">
              <Link to="/register">Join for free</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                t: "Verified members",
                d: "University & resident verification.",
              },
              { icon: Leaf, t: "Sustainable", d: "Give pre-loved items a second life." },
              { icon: Store, t: "Support local", d: "Discover vendors in your area." },
              { icon: MessageCircle, t: "Direct contact", d: "Chat to sellers before you buy." },
            ].map((b) => (
              <div
                key={b.t}
                className="rounded-2xl bg-primary-foreground/5 p-4 ring-1 ring-primary-foreground/10"
              >
                <b.icon className="h-5 w-5 text-secondary" />
                <div className="mt-2 font-semibold">{b.t}</div>
                <div className="text-sm text-primary-foreground/70">{b.d}</div>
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
