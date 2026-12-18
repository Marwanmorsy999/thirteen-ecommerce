import type { ReactNode } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Package, ShoppingBag, Truck } from "lucide-react";
import type { Product } from "@/lib/products";
import type { StoreOrder } from "@/lib/admin-api";
import { StatusBadge } from "./StatusBadge";

export function OverviewPanel({
  products,
  orders,
  onViewProducts,
  onViewOrders,
  schemaReady,
}: {
  products: Product[];
  orders: StoreOrder[];
  onViewProducts: () => void;
  onViewOrders: () => void;
  schemaReady: boolean;
}) {
  const liveProducts = products.filter((product) => product.published).length;
  const lowStock = products.filter(
    (product) => product.published && product.stock > 0 && product.stock <= 5
  ).length;
  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const missingPrices = products.filter((product) => !product.price || product.price <= 0).length;
  const readiness = [
    { label: "Database & admin access", done: schemaReady },
    { label: "Published products have prices", done: missingPrices === 0 && liveProducts > 0 },
    { label: "Cash-on-delivery orders", done: schemaReady },
    { label: "Optional online payments", done: false },
    { label: "Shipping rates & regions", done: false },
    { label: "Order email notifications", done: false },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-[9px] text-muted-foreground">Store operations / Overview</p>
        <h2 className="display mt-2 text-4xl tracking-[-0.05em]">Good to see you.</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your products, orders, and setup status in one place.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={<Package className="h-4 w-4" />}
          label="Live products"
          value={liveProducts}
          note={`${products.length} total in catalog`}
        />
        <Metric
          icon={<ShoppingBag className="h-4 w-4" />}
          label="Pending orders"
          value={pendingOrders}
          note="Awaiting confirmation"
        />
        <Metric
          icon={<AlertTriangle className="h-4 w-4" />}
          label="Low stock"
          value={lowStock}
          note="5 units or fewer"
        />
        <Metric
          icon={<Truck className="h-4 w-4" />}
          label="Orders in progress"
          value={
            orders.filter((order) => ["confirmed", "packed", "shipped"].includes(order.status))
              .length
          }
          note="Confirmed through shipped"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <section className="border border-border bg-background">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="eyebrow text-[9px] text-muted-foreground">Latest activity</p>
              <h3 className="mt-1 text-base font-medium">Recent orders</h3>
            </div>
            <button
              onClick={onViewOrders}
              className="inline-flex items-center gap-2 eyebrow text-[9px] text-muted-foreground hover:text-foreground"
            >
              All orders <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {orders.length === 0 ? (
            <div className="px-5 py-10 text-sm text-muted-foreground">
              No orders yet. New customer checkouts will show here.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {orders.slice(0, 5).map((order) => (
                <button
                  key={order.id}
                  onClick={onViewOrders}
                  className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 text-left hover:bg-secondary/40 sm:grid-cols-[1fr_auto_auto]"
                >
                  <div>
                    <p className="text-sm font-medium">
                      #{order.order_number} · {order.customer_name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                  <span className="hidden text-sm tabular-nums sm:inline">
                    {money(order.subtotal, order.currency)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="border border-border bg-background">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="eyebrow text-[9px] text-muted-foreground">What is missing</p>
              <h3 className="mt-1 text-base font-medium">Store readiness</h3>
            </div>
            <span className="eyebrow text-[9px] text-clay">
              {readiness.filter((item) => !item.done).length} to do
            </span>
          </div>
          <ul className="divide-y divide-border px-5">
            {readiness.map((item) => (
              <li key={item.label} className="flex items-center gap-3 py-3.5 text-sm">
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 text-field" />
                ) : (
                  <span className="h-4 w-4 rounded-full border border-clay/50" />
                )}
                <span className={item.done ? "text-muted-foreground" : ""}>{item.label}</span>
                <span className="ml-auto text-[9px] uppercase tracking-wider text-muted-foreground">
                  {item.done ? "Ready" : "Missing"}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-5 py-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              COD is implemented. Delivery rates, customer email updates, and public-order abuse
              controls need setup; add online payments only if you decide to offer them.
            </p>
            <button
              onClick={onViewProducts}
              className="mt-4 eyebrow text-[9px] text-clay hover:underline"
            >
              Review catalog →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  note,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  note: string;
}) {
  return (
    <article className="border border-border bg-background p-5">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="eyebrow text-[9px]">{label}</span>
        {icon}
      </div>
      <p className="display mt-5 text-4xl tabular-nums">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{note}</p>
    </article>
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
