import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LayoutDashboard, Package, Heart, UserRound, ShoppingBag, ArrowRight } from "lucide-react";
import { DashboardLayout, type SidebarItem } from "@/layouts/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  component: CustomerDashboard,
});

const sidebarItems: SidebarItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "saved", label: "Saved Products", icon: Heart },
  { id: "profile", label: "My Profile", icon: UserRound },
];

function CustomerDashboard() {
  const { user } = useAuth();
  const { count, saved } = useCart();
  const [active, setActive] = useState("overview");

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
        <section className="rounded-xl border bg-card p-8">
          <Package className="mb-4 h-10 w-10 text-muted-foreground" />
          <h2 className="text-xl font-bold">My Orders</h2>
          <p className="mt-2 text-muted-foreground">
            Your order history will appear here once we connect the order service to this dashboard.
          </p>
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
