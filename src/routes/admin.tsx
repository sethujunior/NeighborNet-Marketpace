import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, Users, Package, ShoppingBag, Flag, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout, type SidebarItem } from "@/layouts/DashboardLayout";
import { productService, userService, orderService } from "@/services";
import { reportedListings } from "@/data/mock";
import { Button } from "@/components/ui/button";
import type { User, Product, Order } from "@/types";

export const Route = createFileRoute("/admin")({
  component: AdminDashboard,
});

const sidebarItems: SidebarItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Manage Users", icon: Users },
  { id: "products", label: "Manage Products", icon: Package },
  { id: "reports", label: "Reported Listings", icon: Flag },
  { id: "orders", label: "All Orders", icon: ShoppingBag },
];

function AdminDashboard() {
  const [active, setActive] = useState("overview");
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    const result = await productService.list();
    setProducts(result);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const allOrders =
          typeof (orderService as unknown as { all?: () => Promise<Order[]> }).all === "function"
            ? await (orderService as unknown as { all: () => Promise<Order[]> }).all()
            : [];

        const [allUsers, allProducts] = await Promise.all([
          userService.list(),
          productService.list(),
        ]);

        if (!cancelled) {
          setUsers(allUsers);
          setProducts(allProducts);
          setOrders(allOrders);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load admin dashboard.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  async function changeProductStatus(product: Product, status: Product["status"]) {
    setUpdating(product.id);

    try {
      await productService.update(product.id, { status });
      await loadProducts();
      toast.success(`Product status changed to ${status}.`);
    } catch {
      toast.error("Unable to update product status.");
    } finally {
      setUpdating(null);
    }
  }

  const title = sidebarItems.find((item) => item.id === active)?.label ?? "Admin Dashboard";

  const activeProducts = products.filter((product) => product.status === "ACTIVE").length;

  return (
    <DashboardLayout
      roles={["ADMIN"]}
      title={title}
      items={sidebarItems}
      active={active}
      onSelect={setActive}
    >
      {loading ? (
        <p className="text-muted-foreground">Loading admin dashboard...</p>
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : (
        <div className="space-y-6">
          {active === "overview" && (
            <>
              <div className="rounded-xl border bg-card p-6">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-9 w-9 text-primary" />
                  <div>
                    <h2 className="text-2xl font-bold">Admin Control Panel</h2>
                    <p className="text-muted-foreground">
                      Manage NeighbourNet marketplace activity.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Registered Users" value={users.length} icon={Users} />
                <StatCard label="Active Products" value={activeProducts} icon={Package} />
                <StatCard label="Demo Orders" value={orders.length} icon={ShoppingBag} />
                <StatCard label="Reported Listings" value={reportedListings.length} icon={Flag} />
              </div>

              <section className="rounded-xl border bg-card p-6">
                <h3 className="mb-5 text-xl font-bold">Quick Actions</h3>

                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => setActive("users")}>Manage Users</Button>
                  <Button variant="outline" onClick={() => setActive("products")}>
                    Manage Products
                  </Button>
                  <Button variant="outline" onClick={() => setActive("reports")}>
                    Review Reports
                  </Button>
                </div>
              </section>
            </>
          )}

          {active === "users" && (
            <section className="overflow-hidden rounded-xl border bg-card">
              <div className="border-b p-5">
                <h2 className="text-xl font-bold">Registered Users</h2>
                <p className="text-sm text-muted-foreground">
                  Demo user accounts and their current status.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/50">
                    <tr>
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b">
                        <td className="p-4 font-medium">
                          {user.firstName} {user.lastName}
                        </td>
                        <td className="p-4">{user.email}</td>
                        <td className="p-4">{user.role}</td>
                        <td className="p-4">
                          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                            {user.status ?? "ACTIVE"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="p-4 text-xs text-muted-foreground">
                Suspending and reactivating users will be enabled after backend integration.
              </p>
            </section>
          )}

          {active === "products" && (
            <section className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Review product listings and change their visibility.
              </p>

              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-5"
                >
                  {product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-20 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-muted">
                      <Package className="text-muted-foreground" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">Seller: {product.sellerName}</p>
                    <p className="text-sm">
                      R{product.price.toFixed(2)} · {product.status}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {product.status !== "REMOVED" && (
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={updating === product.id}
                        onClick={() => changeProductStatus(product, "REMOVED")}
                      >
                        Remove Listing
                      </Button>
                    )}

                    {product.status === "REMOVED" && (
                      <Button
                        size="sm"
                        disabled={updating === product.id}
                        onClick={() => changeProductStatus(product, "ACTIVE")}
                      >
                        Restore Listing
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {active === "reports" && (
            <section className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Sample reports submitted against marketplace listings.
              </p>

              {reportedListings.map((report) => (
                <div key={report.id} className="rounded-xl border bg-card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Flag className="h-5 w-5 text-destructive" />
                    <h3 className="font-bold">{report.productName}</h3>
                  </div>

                  <p className="text-sm">
                    <strong>Reason:</strong> {report.reason}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Reported by {report.reporter} · {report.date}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Use Manage Products to moderate this listing.
                  </p>
                </div>
              ))}
            </section>
          )}

          {active === "orders" && (
            <section className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Marketplace order history from demo data.
              </p>

              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5"
                >
                  <div>
                    <h3 className="font-bold">{order.id}</h3>
                    <p className="text-sm text-muted-foreground">{order.buyerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.status} · {order.fulfilment}
                    </p>
                  </div>

                  <p className="text-lg font-bold">R{order.total.toFixed(2)}</p>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Users;
}) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <Icon className="mb-4 h-6 w-6 text-primary" />
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}
