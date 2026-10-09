import { createFileRoute } from "@tanstack/react-router";
import { CategoryCard } from "@/components/CategoryCard";
import { categories } from "@/data/mock";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "Categories — NeighbourNet" },
      {
        name: "description",
        content:
          "Shop electronics, textbooks, fashion, furniture and more from your local community.",
      },
      { property: "og:title", content: "Categories — NeighbourNet" },
      { property: "og:description", content: "Shop by category on NeighbourNet Marketplace." },
    ],
  }),
  component: () => (
    <div className="container-page py-10">
      <h1 className="text-3xl font-bold">Browse categories</h1>
      <p className="mt-2 text-muted-foreground">Find exactly what you need from people nearby.</p>
      <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <CategoryCard key={c.slug} category={c} />
        ))}
      </div>
    </div>
  ),
});
