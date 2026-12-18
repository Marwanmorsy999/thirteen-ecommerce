import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCw,
  Settings2,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/products";
import type { OrderStatus, ProductInput, StoreOrder } from "@/lib/admin-api";
import {
  deleteProduct,
  listAdminProducts,
  listOrders,
  saveProduct,
  updateOrderStatus,
} from "@/lib/admin-api";
import brandWordmark from "@/assets/brand-wordmark.png";
import { OrdersPanel } from "./OrdersPanel";
import { OverviewPanel } from "./OverviewPanel";
import { ProductEditor } from "./ProductEditor";
import { ProductsPanel } from "./ProductsPanel";
import { SetupPanel } from "./SetupPanel";

type Tab = "overview" | "products" | "orders" | "setup";

const navigation: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "setup", label: "What's missing", icon: Settings2 },
];

export function AdminDashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();

  const refresh = useCallback(async () => {
    setLoading(true);
    setDataError(null);
    try {
      const [catalog, orderList] = await Promise.all([listAdminProducts(), listOrders()]);
      setProducts(catalog);
      setOrders(orderList);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : "Could not load admin data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleProductSave = async (input: ProductInput, id?: string) => {
    await saveProduct(input, id);
    setEditorOpen(false);
    setEditingProduct(undefined);
    setNotice(id ? "Product changes saved." : "Product added to catalog.");
    await refresh();
  };

  const handleProductDelete = async (product: Product) => {
    if (!product.id) return;
    const accepted = window.confirm(
      `Delete “${product.name}” from the catalog? Existing order records keep their item snapshots.`
    );
    if (!accepted) return;
    try {
      await deleteProduct(product.id);
      setNotice(
        "Product deleted. Its images remain in storage so past order snapshots still have their photos."
      );
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not delete product.");
    }
  };

  const handleStatusUpdate = async (id: string, status: OrderStatus) => {
    await updateOrderStatus(id, status);
    await refresh();
    setNotice("Order status updated.");
  };

  const openNewProduct = () => {
    setEditingProduct(undefined);
    setEditorOpen(true);
  };

  const activeTab = navigation.find((item) => item.id === tab);
  const ready = !loading && !dataError;
  const productsMissingPrices = products.filter(
    (product) => !product.price || product.price <= 0
  ).length;
  const productsWithImages = products.filter((product) => product.images.length > 0).length;

  return (
    <div className="min-h-screen bg-[#f2f0e8] text-foreground lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="bg-field text-background lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-5 lg:block lg:px-6 lg:py-7">
          <Link to="/" aria-label="Return to storefront" className="inline-block">
            <img src={brandWordmark} alt="We Run Nothing" className="w-[118px]" />
          </Link>
          <span className="eyebrow text-[8px] text-white/45 lg:mt-4 lg:block">Store admin</span>
        </div>
        <nav
          aria-label="Admin navigation"
          className="grid grid-cols-4 gap-1 p-2 lg:block lg:space-y-1 lg:px-3 lg:py-6"
        >
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-1 px-1 py-2 text-[8px] uppercase tracking-wider transition-colors sm:text-[9px] lg:min-h-0 lg:w-full lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:py-3 lg:text-[10px] ${
                tab === id
                  ? "bg-white/15 text-white"
                  : "text-white/55 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
              {label}
            </button>
          ))}
        </nav>
        <div className="hidden border-t border-white/15 px-6 py-5 lg:mt-auto lg:block">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> View storefront
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/85 px-5 py-4 md:px-8 md:py-5">
          <div>
            <p className="eyebrow text-[8px] text-muted-foreground">
              We Run Nothing&nbsp; / &nbsp;Admin
            </p>
            <h1 className="mt-1 text-sm font-medium">{activeTab?.label || "Store dashboard"}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[220px] truncate text-xs text-muted-foreground sm:block">
              {email}
            </span>
            <button
              onClick={() => void refresh()}
              disabled={loading}
              className="grid h-9 w-9 place-items-center border border-border hover:border-field disabled:opacity-50"
              aria-label="Refresh dashboard"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onSignOut}
              className="inline-flex items-center gap-2 border border-border px-3 py-2 eyebrow text-[8px] text-muted-foreground hover:border-clay hover:text-clay sm:text-[9px]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-5 py-7 md:px-8 md:py-10">
          {notice && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-4 border border-field/20 bg-field/5 px-4 py-3 text-sm text-field"
            >
              {notice}
              <button
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="text-xs underline"
              >
                Dismiss
              </button>
            </div>
          )}
          {dataError && (
            <div
              role="alert"
              className="mb-6 border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            >
              <p className="font-medium">Could not load the admin data.</p>
              <p className="mt-1 text-xs leading-relaxed">{dataError}</p>
              <p className="mt-2 text-xs">
                Confirm the Supabase migration is applied and this user has the admin role.
              </p>
            </div>
          )}
          {loading ? (
            <div className="grid min-h-72 place-items-center text-sm text-muted-foreground">
              Loading store data…
            </div>
          ) : (
            <>
              {tab === "overview" && (
                <OverviewPanel
                  products={products}
                  orders={orders}
                  schemaReady={ready}
                  onViewProducts={() => setTab("products")}
                  onViewOrders={() => setTab("orders")}
                />
              )}
              {tab === "products" && (
                <ProductsPanel
                  products={products}
                  onAdd={openNewProduct}
                  onEdit={(product) => {
                    setEditingProduct(product);
                    setEditorOpen(true);
                  }}
                  onDelete={(product) => void handleProductDelete(product)}
                />
              )}
              {tab === "orders" && (
                <OrdersPanel orders={orders} onUpdateStatus={handleStatusUpdate} />
              )}
              {tab === "setup" && (
                <SetupPanel
                  databaseReady={ready}
                  productsWithImages={productsWithImages}
                  productsMissingPrices={productsMissingPrices}
                />
              )}
            </>
          )}
        </main>
      </div>

      {editorOpen && (
        <ProductEditor
          product={editingProduct}
          onClose={() => {
            setEditorOpen(false);
            setEditingProduct(undefined);
          }}
          onSave={handleProductSave}
        />
      )}
    </div>
  );
}
