import { Link } from "@tanstack/react-router";
import {
  Armchair,
  Bike,
  BookOpen,
  Coffee,
  Laptop,
  Shirt,
  Sprout,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/types";

export const categoryIcons: Record<string, LucideIcon> = {
  Laptop,
  BookOpen,
  Shirt,
  Armchair,
  Bike,
  Sprout,
  Coffee,
  Wrench,
};

export function CategoryCard({ category }: { category: Category }) {
  const Icon = categoryIcons[category.icon] ?? Laptop;
  return (
    <Link
      to="/marketplace"
      search={{ category: category.slug }}
      className="card-surface group flex flex-col items-center gap-3 p-5 text-center transition-all hover:-translate-y-1 hover:border-secondary hover:shadow-lift"
    >
      <div className="rounded-2xl bg-accent p-4 text-accent-foreground transition-colors group-hover:bg-secondary group-hover:text-secondary-foreground">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <div className="font-semibold">{category.name}</div>
        <div className="text-xs text-muted-foreground">{category.count} listings</div>
      </div>
    </Link>
  );
}
