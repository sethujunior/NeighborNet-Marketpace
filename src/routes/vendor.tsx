import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  PlusCircle,
  Wallet,
  ArrowRight,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout, type SidebarItem } from "@/layouts/DashboardLayout";
import { ProductForm } from "@/components/ProductForm";
import { useAuth } from "@/context/AuthContext";
import { productService, orderService } from "@/services";
import { Button } from "@/components/ui/button";
import type { Product, Order } from "@/types";

export const Route = createFileRoute("/vendor")({
  component: VendorDashboard,
});

const sidebarItems: SidebarItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "My Products", icon: Package },
  { id: "orders", label: "Customer Orders", icon: ShoppingBag },
  { id: "sales", label: "Sales Overview", icon: Wallet },
];

function VendorDashboard() {
  const { user } = useAuth();

  const [active, setActive] = useState("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    if (!user?.id) return;

    const allProducts = await productService.list();
    setProducts(allProducts.filter((p) => p.sellerId === user.id));
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id || user.role !== "VENDOR") return;

    let cancelled = false;

    async function loadData() {
      try {
        const [allProducts, vendorOrders] = await Promise.all([
          productService.list(),
          orderService.vendor(),
        ]);

        if (!cancelled) {
          setProducts(allProducts.filter((p) => p.sellerId === user?.id));
          setOrders(vendorOrders);
        }
      } catch {
        if (!cancelled) setError("Unable to load vendor information.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.role]);

  function openAddForm() {
    setEditingProduct(undefined);
    setShowForm(true);
    setActive("products");
  }

  function openEditForm(product: Product) {
    if (product.sellerId !== user?.id) {
      toast.error("You can only edit your own products.");
      return;
    }

    setEditingProduct(product);
    setShowForm(true);
    setActive("products");
  }

  function closeForm() {
    setEditingProduct(undefined);
    setShowForm(false);
  }

  async function handleProductSaved() {
    try {
      await loadProducts();
      closeForm();
    } catch {
      toast.error("Product saved, but the list could not be refreshed.");
    }
  }

  async function handleDelete(product: Product) {
    if (product.sellerId !== user?.id) {
      toast.error("You can only delete your own products.");
      return;
    }

    const confirmed = window.confirm(`Are you sure you want to delete "${product.name}"?`);

    if (!confirmed) return;

    setDeleting(product.id);

    try {
      await productService.remove(product.id);
      await loadProducts();
      toast.success("Product deleted successfully!");
    } catch {
      toast.error("Unable to delete product.");
    } finally {
      setDeleting(null);
    }
  }

  const title = sidebarItems.find((item) => item.id === active)?.label ?? "Vendor Dashboard";

  const salesTotal = orders
    .filter((order) => ["PAID", "COMPLETED"].includes(order.status))
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <DashboardLayout
      roles={["VENDOR"]}
      title={title}
      items={sidebarItems}
      active={active}
      onSelect={(section) => {
        setActive(section);
        closeForm();
      }}
    >
      {loading ? (
        <p className="text-muted-foreground">Loading vendor dashboard...</p>
      ) : error ? (
        <p className="text-destructive">{error}</p>
      ) : (
        <div className="space-y-6">
          {active === "overview" && (
            <>
              <div className="rounded-xl border bg-card p-6">
                <h2 className="text-2xl font-bold">Welcome back, {user?.firstName}!</h2>
                <p className="mt-2 text-muted-foreground">
                  Manage your listings and monitor your marketplace activity.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-xl border bg-card p-6">
                  <Package className="mb-4 h-6 w-6 text-primary" />
                  <p className="text-sm text-muted-foreground">My Products</p>
                  <p className="mt-1 text-3xl font-bold">{products.length}</p>
                </div>

                <div className="rounded-xl border bg-card p-6">
                  <ShoppingBag className="mb-4 h-6 w-6 text-primary" />
                  <p className="text-sm text-muted-foreground">Demo Vendor Orders</p>
                  <p className="mt-1 text-3xl font-bold">{orders.length}</p>
                </div>

                <div className="rounded-xl border bg-card p-6">
                  <Wallet className="mb-4 h-6 w-6 text-primary" />
                  <p className="text-sm text-muted-foreground">Demo Order Value</p>
                  <p className="mt-1 text-3xl font-bold">R{salesTotal.toFixed(2)}</p>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-6">
                <h3 className="mb-4 text-xl font-bold">Quick Actions</h3>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={openAddForm}>
                    <PlusCircle size={16} />
                    Add New Product
                  </Button>
                  <Button variant="outline" onClick={() => setActive("products")}>
                    <Package size={16} />
                    View My Products
                  </Button>
                  <Button variant="outline" onClick={() => setActive("orders")}>
                    <ShoppingBag size={16} />
                    View Orders
                  </Button>
                </div>
              </div>
            </>
          )}

          {active === "products" && (
            <section className="space-y-5">
              {showForm ? (
                <ProductForm
                  key={editingProduct?.id ?? "new-product"}
                  {...(editingProduct ? { product: editingProduct } : {})}
                  onSuccess={handleProductSaved}
                  onCancel={closeForm}
                />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-muted-foreground">
                      Manage your marketplace product listings.
                    </p>
                    <Button onClick={openAddForm}>
                      <PlusCircle size={16} />
                      Add Product
                    </Button>
                  </div>

                  {products.length === 0 ? (
                    <div className="rounded-xl border bg-card p-8 text-center">
                      <Package className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
                      <h2 className="text-xl font-bold">No products yet</h2>
                      <p className="mt-2 text-muted-foreground">
                        Add your first product to start selling.
                      </p>
                      <Button className="mt-5" onClick={openAddForm}>
                        Add Your First Product
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {products.map((product) => (
                        <div key={product.id} className="overflow-hidden rounded-xl border bg-card">
                          {product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-44 w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-44 items-center justify-center bg-muted">
                              <Package className="h-12 w-12 text-muted-foreground" />
                            </div>
                          )}

                          <div className="space-y-3 p-5">
                            <h3 className="font-semibold">{product.name}</h3>

                            <p className="font-bold">R{product.price.toFixed(2)}</p>

                            <p className="text-sm text-muted-foreground">
                              Stock: {product.stock} | {product.status}
                            </p>

                            <Link
                              to="/product/$id"
                              params={{ id: product.id }}
                              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                            >
                              View Product <ArrowRight size={14} />
                            </Link>

                            <div className="flex flex-wrap gap-2 border-t pt-3">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEditForm(product)}
                              >
                                <Pencil size={14} />
                                Edit
                              </Button>

                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={deleting === product.id}
                                onClick={() => handleDelete(product)}
                              >
                                <Trash2 size={14} />
                                {deleting === product.id ? "Deleting..." : "Delete"}
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {active === "orders" && (
            <section className="space-y-4">
              <p className="text-sm text-muted-foreground">
                These are sample orders and are not yet linked to individual vendors.
              </p>

              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5"
                >
                  <div>
                    <p className="font-bold">{order.id}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.buyerName} · {order.status}
                    </p>
                  </div>
                  <p className="font-bold">R{order.total.toFixed(2)}</p>
                </div>
              ))}
            </section>
          )}

          {active === "sales" && (
            <section className="rounded-xl border bg-card p-6">
              <h2 className="text-xl font-bold">Sales Overview</h2>
              <p className="mt-3 text-muted-foreground">
                Demo total from paid and completed sample orders:
              </p>
              <p className="mt-4 text-3xl font-bold">R{salesTotal.toFixed(2)}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                Actual vendor earnings will be calculated from orders linked to this vendor after
                backend integration.
              </p>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
