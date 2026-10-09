import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, MapPin, MessageCircle, ShoppingCart, Tag, Package } from "lucide-react";
import { toast } from "sonner";
import { productService, reviewService } from "@/services";
import { products, formatRand, categories } from "@/data/mock";
import type { Product, Review } from "@/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner, StarRating, EmptyState } from "@/components/common";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/product/$id")({
  head: ({ params }) => {
    const p = products.find((x) => x.id === params.id);
    const title = p
      ? `${p.name} — ${formatRand(p.price)} | NeighbourNet`
      : "Product — NeighbourNet";
    const desc = p?.description || "View this product on NeighbourNet Marketplace.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        ...(p
          ? [
              { property: "og:image", content: p.images[0] },
              { name: "twitter:image", content: p.images[0] },
            ]
          : []),
      ],
    };
  },
  component: ProductDetails,
});

function ProductDetails() {
  const { id } = Route.useParams();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [imgIdx, setImgIdx] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [posting, setPosting] = useState(false);
  const { add } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    setProduct(undefined);
    setImgIdx(0);
    productService.get(id).then((p) => setProduct(p ?? null));
    reviewService.byProduct(id).then(setReviews);
  }, [id]);

  if (product === undefined) return <LoadingSpinner label="Loading product…" />;
  if (product === null)
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Product not found"
          action={
            <Button asChild>
              <Link to="/marketplace">Back to marketplace</Link>
            </Button>
          }
        />
      </div>
    );

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;

  const submitReview = async () => {
    if (comment.trim().length < 10) {
      toast.error("Review must be at least 10 characters.");
      return;
    }

    setPosting(true);
    try {
      const r = await reviewService.create(
        product.id,
        rating,
        comment.trim(),
        user ? `${user.firstName} ${user.lastName[0]}.` : "Guest",
      );
      setReviews((s) => [r, ...s]);
      setComment("");
      toast.success("Thanks for your review!");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="container-page py-8">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link to="/marketplace" className="hover:text-foreground">
          Marketplace
        </Link>{" "}
        / <span className="text-foreground">{product.name}</span>
      </nav>
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="card-surface overflow-hidden">
            <img
              src={product.images[imgIdx]}
              alt={product.name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setImgIdx(i)}
                  className={`overflow-hidden rounded-lg border-2 ${i === imgIdx ? "border-secondary" : "border-transparent"}`}
                >
                  <img src={src} alt="" className="h-20 w-24 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-5">
          <div>
            <h1 className="text-3xl font-bold">{product.name}</h1>
            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <StarRating value={avg || product.sellerRating} />({reviews.length} reviews)
            </div>
          </div>
          <div className="text-4xl font-extrabold text-primary">{formatRand(product.price)}</div>
          <p className="text-muted-foreground">{product.description}</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info
              icon={Tag}
              label="Category"
              value={categories.find((c) => c.slug === product.category)?.name ?? product.category}
            />
            <Info
              icon={Package}
              label="Condition"
              value={product.condition === "NEW" ? "New" : "Used"}
            />
            <Info icon={MapPin} label="Location" value={product.location} />
            <Info
              icon={CheckCircle2}
              label="Availability"
              value={product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              variant="emerald"
              className="flex-1"
              disabled={product.stock < 1}
              onClick={() => {
                add(product);
                toast.success("Added to cart");
              }}
            >
              <ShoppingCart />
              Add to Cart
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={() =>
                toast.info(
                  `Messaging ${product.sellerName} will be available once the backend is connected.`,
                )
              }
            >
              <MessageCircle />
              Contact Seller
            </Button>
          </div>
          <div className="card-surface flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
              {product.sellerName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="flex-1">
              <div className="font-semibold">{product.sellerName}</div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <StarRating value={product.sellerRating} size={14} />
                {product.sellerRating}
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <h2 className="mb-4 text-2xl font-bold">Customer reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-muted-foreground">No reviews yet — be the first.</p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="card-surface p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{r.authorName}</span>
                    <StarRating value={r.rating} size={14} />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card-surface h-fit space-y-3 p-5">
          <h3 className="font-semibold">Write a review</h3>
          <StarRating value={rating} size={22} onChange={setRating} />
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience…"
            rows={4}
          />
          <Button className="w-full" onClick={submitReview} disabled={posting}>
            {posting ? "Posting…" : "Submit review"}
          </Button>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-2xl font-bold">Related products</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof Tag; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-muted p-3">
      <Icon className="mt-0.5 h-4 w-4 text-secondary" />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-medium">{value}</div>
      </div>
    </div>
  );
}
