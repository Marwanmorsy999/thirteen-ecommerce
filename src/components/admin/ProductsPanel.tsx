import { useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import type { Product } from "@/lib/products";

export function ProductsPanel({
  products,
  onAdd,
  onEdit,
  onDelete,
}: {
  products: Product[];
  onAdd: () => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return products;
    return products.filter((product) =>
      [product.name, product.slug, product.colorway].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  }, [products, query]);

  return (
    <section>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-[9px] text-muted-foreground">Catalog / Management</p>
          <h2 className="display mt-2 text-4xl tracking-[-0.05em]">Products</h2>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 bg-field px-5 py-3 eyebrow text-[10px] text-background hover:bg-clay"
        >
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>

      <div className="mt-8 flex items-center gap-3 border-b border-border pb-4">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, slug, or colorway"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <span className="shrink-0 eyebrow text-[9px] text-muted-foreground">
          {filtered.length} items
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-dashed border-border px-6 py-16 text-center">
          <p className="display text-2xl">
            {products.length === 0 ? "Your catalog is empty." : "No matches."}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {products.length === 0
              ? "Add a product, upload images, set a confirmed price and stock, then publish it."
              : "Try another search."}
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto border border-border bg-background">
          <table className="w-full min-w-[780px] text-left">
            <thead className="border-b border-border bg-[#efede5] text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((product) => (
                <tr key={product.id || product.slug} className="align-middle">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt=""
                        className="h-14 w-12 bg-secondary object-cover"
                      />
                      <div>
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {product.colorway} · /{product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm tabular-nums">
                    {product.price ? (
                      money(product.price, product.currency)
                    ) : (
                      <span className="text-clay">Not set</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm tabular-nums">{product.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 text-[9px] uppercase tracking-wider ${
                        product.published
                          ? "bg-field/10 text-field"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {product.published ? "Published" : "Draft"}
                    </span>
                    {product.featured && (
                      <span className="ml-2 text-[9px] uppercase tracking-wider text-clay">
                        Home
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => onEdit(product)}
                        className="inline-flex items-center gap-1.5 border border-border px-3 py-2 text-[9px] uppercase tracking-wider hover:border-field"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => onDelete(product)}
                        className="grid h-8 w-8 place-items-center border border-border text-muted-foreground hover:border-red-400 hover:text-red-700"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function money(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}
