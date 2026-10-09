import { Link } from "@tanstack/react-router";
import { Heart, MapPin, Star } from "lucide-react";
import type { Product } from "@/types";
import { formatRand } from "@/data/mock";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const { saved, toggleSaved } = useCart();
  const isSaved = saved.includes(product.id);
  return (
    <div className="card-surface group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className={cn(
            "absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold",
            product.condition === "NEW"
              ? "bg-secondary text-secondary-foreground"
              : "bg-card text-foreground",
          )}
        >
          {product.condition === "NEW" ? "New" : "Used"}
        </span>
        <button
          onClick={() => toggleSaved(product.id)}
          aria-label={isSaved ? "Remove from saved" : "Save product"}
          className="absolute right-3 top-3 rounded-full bg-card/90 p-2 backdrop-blur transition hover:scale-110"
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isSaved ? "fill-destructive text-destructive" : "text-foreground",
            )}
          />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 font-semibold">{product.name}</h3>
        <div className="text-xl font-bold text-primary">{formatRand(product.price)}</div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
            {product.sellerName}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {product.location.split(",")[0]}
          </span>
        </div>
        <Button asChild variant="outline" className="mt-auto w-full">
          <Link to="/product/$id" params={{ id: product.id }}>
            View Details
          </Link>
        </Button>
      </div>
    </div>
  );
}
