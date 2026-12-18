import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { OrderStatus, StoreOrder } from "@/lib/admin-api";
import { formatOrderStatus, nextOrderStatuses, orderStatuses } from "@/lib/order-status";
import { StatusBadge } from "./StatusBadge";

export function OrdersPanel({
  orders,
  onUpdateStatus,
}: {
  orders: StoreOrder[];
  onUpdateStatus: (id: string, status: OrderStatus) => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(orders[0]?.id || null);
  const [statusDraft, setStatusDraft] = useState<OrderStatus>(orders[0]?.status || "pending");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = filter === "all" || order.status === filter;
      const matchesSearch =
        !search ||
        [
          String(order.order_number),
          order.customer_name,
          order.customer_phone,
          order.customer_email || "",
        ].some((value) => value.toLowerCase().includes(search));
      return matchesStatus && matchesSearch;
    });
  }, [orders, query, filter]);

  const selected = filtered.find((order) => order.id === selectedId) || filtered[0] || null;
  const availableTransitions = selected ? nextOrderStatuses(selected.status) : [];

  useEffect(() => {
    if (selected) setStatusDraft(selected.status);
  }, [selected]);

  const saveStatus = async () => {
    if (!selected || !availableTransitions.includes(statusDraft)) return;
    setSaving(true);
    setError(null);
    try {
      await onUpdateStatus(selected.id, statusDraft);
    } catch (updateError) {
      setError(
        updateError instanceof Error ? updateError.message : "Could not update order status."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <div>
        <p className="eyebrow text-[9px] text-muted-foreground">Fulfilment / Management</p>
        <h2 className="display mt-2 text-4xl tracking-[-0.05em]">Orders</h2>
      </div>

      <div className="mt-8 grid gap-5 border-b border-border pb-4 sm:grid-cols-[1fr_180px]">
        <label className="flex items-center gap-3 border-b border-border pb-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search order, customer, phone, or email"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="border border-border bg-background px-3 py-2 text-xs uppercase tracking-wider outline-none"
        >
          <option value="all">All statuses</option>
          {orderStatuses.map((status) => (
            <option key={status} value={status}>
              {formatOrderStatus(status)}
            </option>
          ))}
        </select>
      </div>

      {orders.length === 0 ? (
        <div className="mt-6 border border-dashed border-border px-6 py-16 text-center">
          <p className="display text-2xl">No orders yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Customer orders placed through the store will appear here.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
          No orders match those filters.
        </div>
      ) : (
        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_370px]">
          <div className="overflow-x-auto border border-border bg-background">
            <table className="w-full min-w-[620px] text-left">
              <thead className="border-b border-border bg-[#efede5] text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Placed</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className={`transition-colors hover:bg-secondary/50 ${
                      selected?.id === order.id ? "bg-secondary/60" : ""
                    }`}
                  >
                    <td className="px-4 py-4 text-sm font-medium">
                      <button
                        type="button"
                        onClick={() => setSelectedId(order.id)}
                        aria-pressed={selected?.id === order.id}
                        aria-label={`View order ${order.order_number}`}
                        className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-field"
                      >
                        #{order.order_number}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm">{order.customer_name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{order.customer_phone}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      {shortDate(order.created_at)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-4 text-right text-sm tabular-nums">
                      {money(order.subtotal, order.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selected && (
            <aside className="h-fit border border-border bg-background p-5 md:p-6">
              <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="eyebrow text-[9px] text-muted-foreground">
                    Order / {selected.order_number}
                  </p>
                  <h3 className="display mt-2 text-2xl">{selected.customer_name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(selected.created_at).toLocaleString()}
                  </p>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="space-y-2 border-b border-border py-4 text-sm">
                <a href={`tel:${selected.customer_phone}`} className="inline-block hover:underline">
                  {selected.customer_phone}
                </a>
                {selected.customer_email && (
                  <a
                    href={`mailto:${selected.customer_email}`}
                    className="block text-muted-foreground hover:underline"
                  >
                    {selected.customer_email}
                  </a>
                )}
                <p className="pt-1 text-muted-foreground">
                  {selected.customer_address}, {selected.customer_city}
                </p>
                {selected.customer_notes && (
                  <p className="border-l-2 border-clay pl-3 pt-2 text-xs leading-relaxed">
                    {selected.customer_notes}
                  </p>
                )}
              </div>

              <div className="space-y-4 border-b border-border py-4">
                {selected.items.map((item, index) => (
                  <div key={`${item.slug}-${index}`} className="flex items-center gap-3">
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt=""
                        className="h-14 w-12 bg-secondary object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.colorway} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="text-xs tabular-nums">
                      {money(item.line_total, selected.currency)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between py-4 text-sm font-medium">
                <span>Items total</span>
                <span className="tabular-nums">{money(selected.subtotal, selected.currency)}</span>
              </div>
              <p className="mb-4 text-[10px] uppercase tracking-wider text-muted-foreground">
                Payment: cash on delivery · Delivery fees excluded
              </p>

              <label className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Update status
                <select
                  value={statusDraft}
                  onChange={(event) => setStatusDraft(event.target.value as OrderStatus)}
                  disabled={availableTransitions.length === 0}
                  className="mt-2 w-full border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-field disabled:opacity-50"
                >
                  <option value={selected.status}>{formatOrderStatus(selected.status)}</option>
                  {availableTransitions.map((status) => (
                    <option key={status} value={status}>
                      {formatOrderStatus(status)}
                    </option>
                  ))}
                </select>
              </label>
              {error && (
                <p role="alert" className="mt-3 text-xs text-red-700">
                  {error}
                </p>
              )}
              <button
                onClick={() => void saveStatus()}
                disabled={
                  saving ||
                  statusDraft === selected.status ||
                  !availableTransitions.includes(statusDraft)
                }
                className="mt-4 w-full bg-field py-3 eyebrow text-[9px] text-background hover:bg-clay disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? "Saving…" : "Save status"}
              </button>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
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
