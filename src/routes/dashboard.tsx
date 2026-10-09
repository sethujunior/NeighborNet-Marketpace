import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, Package, Heart, UserRound, ShoppingBag, ArrowRight } from "lucide-react";
import { DashboardLayout, type SidebarItem } from "@/layouts/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/services/api";

export const Route = createFileRoute("/dashboard")({
  component: CustomerDashboard,
});

const sidebarItems: SidebarItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "saved", label: "Saved Products", icon: Heart },
  { id: "profile", label: "My Profile", icon: UserRound },
];

type CustomerOrder = {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  status: string;
  items: {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
};

function CustomerDashboard() {
  const { user } = useAuth();
  const { count, saved } = useCart();

  const [active, setActive] = useState("overview");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (active !== "orders" || !user?.id) return;

    let cancelled = false;

    async function loadOrders() {
      setOrdersLoading(true);
      setOrdersError("");

      try {
        const data = await apiRequest<CustomerOrder[]>("/orders/mine");

        if (!cancelled) {
          setOrders(data);
        }
      } catch (error) {
        console.error("Unable to load orders:", error);

        if (!cancelled) {
          setOrdersError("Unable to load your orders. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    }

    void loadOrders();

    return () => {
      cancelled = true;
    };
  }, [active, user?.id]);

  const title = sidebarItems.find((item) => item.id === active)?.label ?? "Dashboard";

  return (
    <DashboardLayout
      roles={["STUDENT", "RESIDENT"]}
      title={title}
      items={sidebarItems}
      active={active}
      onSelect={setActive}
    >
      {active === "overview" && (
        <div className="space-y-8">
          <div className="rounded-xl border bg-card p-6">
            <h2 className="text-2xl font-bold">Welcome back, {user?.firstName ?? "Customer"}!</h2>

            <p className="mt-2 text-muted-foreground">
              Manage your shopping activity and explore products in your community.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border bg-card p-6">
              <ShoppingBag className="mb-4 h-6 w-6 text-primary" />
              <p className="text-sm text-muted-foreground">Cart Items</p>
              <p className="mt-1 text-3xl font-bold">{count}</p>
            </div>

            <div className="rounded-xl border bg-card p-6">
              <Heart className="mb-4 h-6 w-6 text-primary" />
              <p className="text-sm text-muted-foreground">Saved Products</p>
              <p className="mt-1 text-3xl font-bold">{saved.length}</p>
            </div>

            <div className="rounded-xl border bg-card p-6">
              <Package className="mb-4 h-6 w-6 text-primary" />
              <p className="text-sm text-muted-foreground">Orders</p>
              <p className="mt-1 text-sm font-medium">View My Orders</p>

              <button
                type="button"
                onClick={() => setActive("orders")}
                className="mt-2 text-sm font-semibold text-primary hover:underline"
              >
                Open Orders →
              </button>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-6">
            <h3 className="text-xl font-bold">Quick Actions</h3>

            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/marketplace">
                  Browse Marketplace <ArrowRight size={16} />
                </Link>
              </Button>

              <Button asChild variant="outline">
                <Link to="/cart">View Cart</Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {active === "orders" && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold">My Orders</h2>

          {ordersLoading ? (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-muted-foreground">Loading your orders...</p>
            </div>
          ) : ordersError ? (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-destructive">{ordersError}</p>
              <Button
                className="mt-5"
                variant="outline"
                onClick={() => {
                  setActive("overview");
                  setTimeout(() => setActive("orders"), 0);
                }}
              >
                Try Again
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border bg-card p-8 text-center">
              <Package className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <h3 className="text-xl font-bold">No orders yet</h3>

              <p className="mt-2 text-muted-foreground">
                Your orders will appear here after checkout.
              </p>

              <Button asChild className="mt-5">
                <Link to="/marketplace">Browse Marketplace</Link>
              </Button>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.orderId} className="rounded-xl border bg-card p-6">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h3 className="font-bold">Order #{order.orderId}</h3>

                    <p className="text-sm text-muted-foreground">
                      {new Date(order.orderDate).toLocaleString("en-ZA")}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold">R{Number(order.totalAmount).toFixed(2)}</p>

                    <p className="text-sm font-medium text-primary">{order.status}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t pt-4">
                  {order.items.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No item details available.</p>
                  ) : (
                    order.items.map((item, index) => (
                      <div
                        key={`${item.productId}-${index}`}
                        className="flex justify-between gap-3 text-sm"
                      >
                        <span>
                          {item.productName} × {item.quantity}
                        </span>

                        <span>R{Number(item.subtotal).toFixed(2)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {active === "saved" && (
        <section className="rounded-xl border bg-card p-8">
          <Heart className="mb-4 h-10 w-10 text-muted-foreground" />
          <h2 className="text-xl font-bold">Saved Products</h2>

          <p className="mt-2 text-muted-foreground">
            You currently have {saved.length} saved products.
          </p>

          <Button asChild className="mt-5">
            <Link to="/marketplace">Explore Products</Link>
          </Button>
        </section>
      )}

      {active === "profile" && (
        <section className="rounded-xl border bg-card p-6">
          <h2 className="mb-5 text-xl font-bold">My Profile</h2>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p className="font-semibold">
                {user?.firstName} {user?.lastName}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-semibold">{user?.email}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-semibold">{user?.phone || "Not provided"}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Account Type</p>
              <p className="font-semibold">{user?.role}</p>
            </div>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}
