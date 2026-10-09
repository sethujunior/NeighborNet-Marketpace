import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, SearchX } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState, LoadingSpinner } from "@/components/common";
import { categories } from "@/data/mock";
import { productService } from "@/services";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";

type Search = {
  q?: string | undefined;
  category?: string | undefined;
};

export const Route = createFileRoute("/marketplace")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
    category: typeof s["category"] === "string" && s["category"] ? s["category"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Marketplace — NeighbourNet" },
      {
        name: "description",
        content:
          "Browse affordable new and used products from your local community, priced in Rand.",
      },
      { property: "og:title", content: "Marketplace — NeighbourNet" },
      {
        property: "og:description",
        content: "Browse affordable new and used products from your local community.",
      },
    ],
  }),
  component: Marketplace,
});

function Marketplace() {
  const { q = "", category = "" } = Route.useSearch();
  const navigate = useNavigate({ from: "/marketplace" });
  const [all, setAll] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [cond, setCond] = useState<"" | "NEW" | "USED">("");
  const [sort, setSort] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    productService
      .list()
      .then(setAll)
      .catch(() => setError("Could not load products."));
  }, []);

  const list = useMemo(() => {
    if (!all) return [];
    let r = all.filter((p) => p.status === "ACTIVE");
    if (q) r = r.filter((p) => (p.name + p.description).toLowerCase().includes(q.toLowerCase()));
    if (category) {
      const selected = categories.find((c) => c.slug === category);

      if (selected) {
        r = r.filter((p) => p.category.toLowerCase() === selected.name.toLowerCase());
      }
    }
    if (cond) r = r.filter((p) => p.condition === cond);
    if (min) r = r.filter((p) => p.price >= +min);
    if (max) r = r.filter((p) => p.price <= +max);
    const s = [...r];
    if (sort === "price-asc") s.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") s.sort((a, b) => b.price - a.price);
    if (sort === "newest") s.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === "popular") s.sort((a, b) => b.popularity - a.popularity);
    return s;
  }, [all, q, category, cond, min, max, sort]);

  const field =
    "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">Marketplace</h1>
      </div>
      <SearchBar
        key={q}
        initial={q}
        onSearch={(v) => navigate({ search: (p) => ({ ...p, q: v || undefined }) })}
      />
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        <Chip
          active={!category}
          onClick={() => navigate({ search: (p) => ({ ...p, category: undefined }) })}
        >
          All
        </Chip>
        {categories.map((c) => (
          <Chip
            key={c.slug}
            active={category === c.slug}
            onClick={() => navigate({ search: (p) => ({ ...p, category: c.slug }) })}
          >
            {c.name}
          </Chip>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <Button
          variant="outline"
          className="lg:hidden"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal />
          Filters
        </Button>
        <aside
          className={`${showFilters ? "block" : "hidden"} card-surface h-fit space-y-5 p-5 lg:block`}
        >
          <div>
            <div className="mb-2 text-sm font-semibold">Price (R)</div>
            <div className="flex gap-2">
              <input
                className={field}
                placeholder="Min"
                type="number"
                min={0}
                value={min}
                onChange={(e) => setMin(e.target.value)}
              />
              <input
                className={field}
                placeholder="Max"
                type="number"
                min={0}
                value={max}
                onChange={(e) => setMax(e.target.value)}
              />
            </div>
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold">Condition</div>
            {(["", "NEW", "USED"] as const).map((c) => (
              <label key={c} className="flex items-center gap-2 py-1 text-sm">
                <input
                  type="radio"
                  checked={cond === c}
                  onChange={() => setCond(c)}
                  className="accent-secondary"
                />
                {c === "" ? "Any" : c === "NEW" ? "New" : "Used"}
              </label>
            ))}
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold">Sort by</div>
            <select className={field} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="popular">Popularity</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              setMin("");
              setMax("");
              setCond("");
              setSort("newest");
              navigate({ search: {} });
            }}
          >
            Reset filters
          </Button>
        </aside>
        <div>
          {error ? (
            <EmptyState title="Something went wrong" description={error} />
          ) : !all ? (
            <LoadingSpinner label="Loading products…" />
          ) : list.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No products found"
              description="Try a different search or clear some filters."
            />
          ) : (
            <>
              <p className="mb-4 text-sm text-muted-foreground">{list.length} products</p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-secondary"}`}
    >
      {children}
    </button>
  );
}
