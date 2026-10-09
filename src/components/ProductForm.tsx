import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { productService } from "@/services";
import { useAuth } from "@/context/AuthContext";
import type { Condition, Product } from "@/types";

interface ProductFormProps {
  product?: Product;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ProductForm({ product, onSuccess, onCancel }: ProductFormProps) {
  const { user } = useAuth();
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price.toString() ?? "");
  const [category, setCategory] = useState(product?.category ?? "electronics");
  const [condition, setCondition] = useState<Condition>(product?.condition ?? "NEW");
  const [stock, setStock] = useState(product?.stock.toString() ?? "1");
  const [location, setLocation] = useState(product?.location ?? "");
  const [imageUrl, setImageUrl] = useState(product?.images[0] ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || user.role !== "VENDOR") {
      toast.error("Only vendors can manage products.");
      return;
    }

    if (product && product.sellerId !== user.id) {
      toast.error("You can only edit your own products.");
      return;
    }

    setSaving(true);

    try {
      if (product) {
        await productService.update(product.id, {
          name,
          description,
          price: Number(price),
          category,
          condition,
          stock: Number(stock),
          location,
          images: imageUrl ? [imageUrl] : [],
        });

        toast.success("Product updated successfully!");
      } else {
        const data = new FormData();

        data.append("name", name);
        data.append("description", description);
        data.append("price", price);
        data.append("category", category);
        data.append("condition", condition);
        data.append("stock", stock);
        data.append("location", location);
        data.append("imageUrl", imageUrl);
        data.append("sellerId", user.id);
        data.append("sellerName", `${user.firstName} ${user.lastName}`);

        await productService.create(data);

        toast.success("Product added successfully!");
      }

      onSuccess();
    } catch {
      toast.error("Unable to save the product. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border bg-card p-6">
      <h2 className="text-xl font-bold">{product ? "Edit Product" : "Add New Product"}</h2>

      <div>
        <label className="mb-2 block text-sm font-medium">Product Name</label>
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border bg-background p-3"
          placeholder="Enter product name"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Description</label>
        <textarea
          required
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="w-full rounded-lg border bg-background p-3"
          rows={4}
          placeholder="Describe your product"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">Price (R)</label>
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className="w-full rounded-lg border bg-background p-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Stock Quantity</label>
          <input
            required
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            className="w-full rounded-lg border bg-background p-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Category</label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-lg border bg-background p-3"
          >
            <option value="electronics">Electronics</option>
            <option value="textbooks">Textbooks</option>
            <option value="fashion">Fashion</option>
            <option value="furniture">Furniture</option>
            <option value="transport">Transport</option>
            <option value="home-garden">Home & Garden</option>
            <option value="food">Food & Drinks</option>
            <option value="services">Services</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Condition</label>
          <select
            value={condition}
            onChange={(event) => setCondition(event.target.value as Condition)}
            className="w-full rounded-lg border bg-background p-3"
          >
            <option value="NEW">New</option>
            <option value="USED">Used</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Location</label>
        <input
          required
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          className="w-full rounded-lg border bg-background p-3"
          placeholder="e.g. Bellville, Cape Town"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Product Image URL</label>
        <input
          type="url"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          className="w-full rounded-lg border bg-background p-3"
          placeholder="https://example.com/product.jpg"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          For now, paste a publicly accessible image URL.
        </p>
      </div>

      {imageUrl && (
        <img
          src={imageUrl}
          alt="Product preview"
          className="h-40 w-40 rounded-lg border object-cover"
        />
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : product ? "Save Changes" : "Add Product"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
