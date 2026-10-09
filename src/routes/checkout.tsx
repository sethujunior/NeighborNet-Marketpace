import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CreditCard, MapPin, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { orderService } from "@/services";
import type { PaymentMethod } from "@/types";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clear } = useCart();

  const [fulfilment, setFulfilment] = useState<"DELIVERY" | "COLLECTION">("DELIVERY");
  const [method, setMethod] = useState<PaymentMethod>("EFT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!items.length || loading) return;

    if (method === "CARD") {
      toast.info("Card payments are not configured yet. Please choose EFT or Cash on Collection.");
      return;
    }

    setLoading(true);

    try {
      const order = await orderService.create(
        {
          items: items.map(({ product, quantity }) => ({
            productId: product.id,
            quantity,
          })),
          fulfilment,
          paymentMethod: method,
          customer: {
            name,
            email,
            phone,
            ...(fulfilment === "DELIVERY" ? { address } : {}),
          },
        },
        subtotal,
      );

      clear();

      toast.success(`Order #${order.id} placed successfully!`);

      void navigate({ to: "/marketplace" });
    } catch (error) {
      console.error("Checkout failed:", error);

      toast.error(
        error instanceof Error ? error.message : "Unable to place your order. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="container-page py-16 text-center">
        <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add products to your cart before checking out.</p>
        <Button asChild className="mt-6">
          <Link to="/marketplace">Browse Marketplace</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="container-page py-10">
      <Link
        to="/cart"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft size={16} />
        Back to Cart
      </Link>

      <h1 className="mb-2 text-3xl font-bold">Checkout</h1>
      <p className="mb-8 text-muted-foreground">Complete your order details below.</p>

      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border bg-card p-6">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
              <MapPin size={20} />
              Fulfilment Method
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {(["DELIVERY", "COLLECTION"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setFulfilment(option);

                    if (option === "DELIVERY" && method === "CASH_ON_COLLECTION") {
                      setMethod("EFT");
                    }
                  }}
                  className={`rounded-lg border p-4 text-left font-semibold ${
                    fulfilment === option ? "border-primary bg-primary/5" : "hover:bg-muted"
                  }`}
                >
                  {option === "DELIVERY" ? "Delivery" : "Collection"}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border bg-card p-6">
            <h2 className="mb-5 text-xl font-bold">Contact Details</h2>

            <div className="grid gap-4">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-lg border bg-background p-3"
              />

              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-lg border bg-background p-3"
              />

              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="w-full rounded-lg border bg-background p-3"
              />

              {fulfilment === "DELIVERY" && (
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Delivery address"
                  rows={3}
                  className="w-full rounded-lg border bg-background p-3"
                />
              )}
            </div>
          </section>

          <section className="rounded-xl border bg-card p-6">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-bold">
              <CreditCard size={20} />
              Payment Method
            </h2>

            <div className="space-y-3">
              {(
                [
                  ["EFT", "Electronic Funds Transfer"],
                  ["CARD", "Card (Coming Soon)"],
                  ["CASH_ON_COLLECTION", "Cash on Collection"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={`flex items-center gap-3 rounded-lg border p-4 ${
                    value === "CASH_ON_COLLECTION" && fulfilment === "DELIVERY"
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={method === value}
                    disabled={
                      value === "CARD" ||
                      (value === "CASH_ON_COLLECTION" && fulfilment === "DELIVERY")
                    }
                    onChange={() => setMethod(value)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              No online payment is processed. Arrange payment with the seller.
            </p>
          </section>
        </div>

        <aside className="h-fit rounded-xl border bg-card p-6">
          <h2 className="mb-5 text-xl font-bold">Order Summary</h2>

          <div className="space-y-3">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between gap-4 text-sm">
                <span>
                  {product.name} × {quantity}
                </span>
                <span>R{(product.price * quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex justify-between border-t pt-4 text-lg font-bold">
            <span>Subtotal</span>
            <span>R{subtotal.toFixed(2)}</span>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Delivery charges are not included. Collection arrangements and payment details must be
            confirmed with the seller.
          </p>

          <Button className="mt-6 w-full" type="submit" disabled={loading}>
            {loading ? "Processing..." : "Place Order"}
          </Button>
        </aside>
      </form>
    </main>
  );
}
