import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/lib/supabase";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

const ADMIN_PASSWORD = "M@rawan2006200";

function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Admin — 13";
  }, []);

  const login = () => {
    if (input === ADMIN_PASSWORD) {
      setAuthed(true);
      fetchOrders();
    } else {
      setError("Incorrect password.");
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setOrders(data as Order[]);
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("orders").update({ status }).eq("id", id);
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("Delete this order? This cannot be undone.")) return;
    setDeletingId(id);
    await supabase.from("orders").delete().eq("id", id);
    setOrders((prev) => prev.filter((o) => o.id !== id));
    setDeletingId(null);
  };

  const filteredOrders = orders
    .filter((o) => filter === "all" || o.status === filter)
    .filter((o) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        o.full_name?.toLowerCase().includes(q) ||
        o.phone?.toLowerCase().includes(q) ||
        (o as any).email?.toLowerCase().includes(q)
      );
    });

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + (o.total ?? 0), 0);

  const statusColor = (status: string) => {
    if (status === "pending") return "bg-yellow-100 text-yellow-800";
    if (status === "confirmed") return "bg-blue-100 text-blue-800";
    if (status === "shipped") return "bg-purple-100 text-purple-800";
    if (status === "delivered") return "bg-green-100 text-green-800";
    if (status === "cancelled") return "bg-red-100 text-red-800";
    return "bg-muted text-muted-foreground";
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <p className="display text-3xl mb-8 text-center">13 — Admin</p>
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()}
            placeholder="Password"
            className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50 mb-3"
          />
          {error && <p className="text-xs text-red-500 mb-3">{error}</p>}
          <button
            onClick={login}
            className="w-full bg-foreground text-background py-3 eyebrow hover:opacity-90 transition-opacity"
          >
            Enter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 md:px-10 pt-12 pb-32 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="eyebrow text-muted-foreground">13 — Admin</p>
          <h1 className="display text-3xl mt-1">Orders</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{orders.length} total</span>
          <button
            onClick={fetchOrders}
            className="eyebrow text-xs border border-border px-3 py-2 hover:bg-muted transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Revenue summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="border border-border p-4">
          <p className="eyebrow text-[10px] text-muted-foreground mb-1">Total Revenue</p>
          <p className="display text-xl tabular-nums">{totalRevenue.toLocaleString()} EGP</p>
        </div>
        <div className="border border-border p-4">
          <p className="eyebrow text-[10px] text-muted-foreground mb-1">Orders</p>
          <p className="display text-xl">{orders.length}</p>
        </div>
        <div className="border border-border p-4">
          <p className="eyebrow text-[10px] text-muted-foreground mb-1">Pending</p>
          <p className="display text-xl">{orders.filter((o) => o.status === "pending").length}</p>
        </div>
        <div className="border border-border p-4">
          <p className="eyebrow text-[10px] text-muted-foreground mb-1">Delivered</p>
          <p className="display text-xl">{orders.filter((o) => o.status === "delivered").length}</p>
        </div>
      </div>

      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, phone, or email…"
        className="w-full border border-border bg-transparent px-4 py-2.5 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50 mb-4"
      />

      {/* Filter tabs */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {["all", "pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`eyebrow text-[10px] px-3 py-1.5 border transition-colors ${
              filter === s
                ? "bg-foreground text-background border-foreground"
                : "border-border hover:bg-muted"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <p className="text-sm text-muted-foreground">No orders found.</p>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div key={order.id} className="border border-border p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-medium">{order.full_name}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{order.phone}</p>
                  {(order as any).email && (
                    <p className="text-sm text-muted-foreground">{(order as any).email}</p>
                  )}
                  <p className="text-sm text-muted-foreground">{order.address}, {order.city}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium tabular-nums">{order.total.toLocaleString()} EGP</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(order.created_at!).toLocaleDateString("en-GB", {
                      day: "numeric", month: "short", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div className="border-t border-border pt-4 mb-4">
                {(order.items as any[]).map((item, i) => (
                  <div key={i} className="flex justify-between text-sm py-1">
                    <span className="text-muted-foreground">
                      {item.name} · {item.color} · {item.size} × {item.qty}
                    </span>
                    <span className="tabular-nums">
                      {(item.price * item.qty).toLocaleString()} EGP
                    </span>
                  </div>
                ))}
              </div>

              {/* Status + actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`eyebrow text-[10px] px-2 py-1 rounded-sm ${statusColor(order.status!)}`}>
                  {order.status}
                </span>
                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.id!, e.target.value)}
                  className="text-xs border border-border bg-transparent px-2 py-1 outline-none cursor-pointer"
                >
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
                <a
                  href={`https://wa.me/${order.phone.replace(/^0/, "20")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eyebrow text-[10px] text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
                >
                  WhatsApp →
                </a>
                <button
                  onClick={() => deleteOrder(order.id!)}
                  disabled={deletingId === order.id}
                  className="eyebrow text-[10px] text-red-500 underline underline-offset-4 hover:text-red-700 transition-colors disabled:opacity-40"
                >
                  {deletingId === order.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
