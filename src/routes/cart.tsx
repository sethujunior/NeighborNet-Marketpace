import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const { items, count, subtotal, setQty, remove } = useCart();

  return (
    <main className="container-page py-10">
      <Link
        to="/marketplace"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft size={16} />
        Continue Shopping
      </Link>

      <h1 className="mb-2 text-3xl font-bold">Shopping Cart</h1>
      <p className="mb-8 text-muted-foreground">
        {count} {count === 1 ? "item" : "items"} in your cart
      </p>

      {items.length === 0 ? (
        <div className="rounded-xl border bg-card px-6 py-16 text-center">
          <ShoppingBag className="mx-auto mb-4 h-14 w-14 text-muted-foreground" />
          <h2 className="mb-2 text-xl font-semibold">Your cart is empty</h2>
          <p className="mb-6 text-muted-foreground">
            Explore the marketplace and add something you like.
          </p>
          <Button asChild>
            <Link to="/marketplace">Browse Products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <section className="space-y-4 lg:col-span-2">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex flex-col gap-4 rounded-xl border bg-card p-5 sm:flex-row"
              >
                <img
                  src={product.images?.[0] || "/placeholder.svg"}
                  alt={product.name}
                  className="h-28 w-28 rounded-lg bg-muted object-cover"
                />

                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div>
                    <Link
                      to="/product/$id"
                      params={{ id: product.id }}
                      className="font-semibold hover:text-primary"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-lg font-bold">R{product.price.toFixed(2)}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center rounded-lg border">
                      <button
                        onClick={() => setQty(product.id, quantity - 1)}
                        disabled={quantity <= 1}
                        className="p-2 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="min-w-10 text-center">{quantity}</span>
                      <button
                        onClick={() => setQty(product.id, quantity + 1)}
                        disabled={quantity >= product.stock}
                        className="p-2 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <button
                      onClick={() => remove(product.id)}
                      className="flex items-center gap-2 text-sm text-destructive hover:underline"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>

                <p className="font-bold sm:text-right">R{(product.price * quantity).toFixed(2)}</p>
              </div>
            ))}
          </section>

          <aside className="h-fit rounded-xl border bg-card p-6">
            <h2 className="mb-6 text-xl font-bold">Order Summary</h2>

            <div className="mb-4 flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>R{subtotal.toFixed(2)}</span>
            </div>

            <div className="mb-5 flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span>Calculated at checkout</span>
            </div>

            <div className="mb-6 flex justify-between border-t pt-4 text-lg font-bold">
              <span>Subtotal</span>
              <span>R{subtotal.toFixed(2)}</span>
            </div>

            <p className="mb-4 text-xs text-muted-foreground">
              Delivery fees, if applicable, will be added at checkout.
            </p>

            <Button asChild className="w-full">
              <Link to="/checkout">Proceed to Checkout</Link>
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Checkout will be available once we build the next page.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
