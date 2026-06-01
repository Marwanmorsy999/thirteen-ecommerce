import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { OrderItem } from "@/lib/supabase";
import type { CartItem } from "@/lib/cart";

interface CheckoutFormProps {
  items: CartItem[];
  subtotal: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function CheckoutForm({ items, subtotal, onClose, onSuccess }: CheckoutFormProps) {
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session?.user) return;
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();
      if (data) {
        setForm((f) => ({
          ...f,
          full_name: data.full_name ?? f.full_name,
          phone: data.phone ?? f.phone,
          address: data.address ?? f.address,
          city: data.city ?? f.city,
        }));
      }
      if (session.user.email) {
        setForm((f) => ({ ...f, email: session.user.email ?? f.email }));
      }
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    if (!form.full_name || !form.phone || !form.address || !form.city) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    const orderItems: OrderItem[] = items.map((item) => ({
      name: item.product.name,
      color: item.product.color,
      size: item.size,
      qty: item.qty,
      price: item.product.price,
    }));

    const { error: dbError } = await supabase.from("orders").insert({
      full_name: form.full_name,
      phone: form.phone,
      address: form.address,
      city: form.city,
      items: orderItems,
      total: subtotal,
      status: "pending",
      payment_method: paymentMethod,
    });

    if (dbError) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
      return;
    }

    fetch("/api/send-confirmation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: form.full_name,
        phone: form.phone,
        email: form.email || null,
        address: form.address,
        city: form.city,
        items: orderItems,
        total: subtotal,
        payment_method: paymentMethod,
      }),
    }).catch(() => {});

    if (paymentMethod === "online") {
      try {
        const res = await fetch("/api/paymob", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: subtotal, billing: form }),
        });
        const data = await res.json();
        if (data.iframeUrl) {
          window.location.href = data.iframeUrl;
          return;
        }
        throw new Error("No iframe URL");
      } catch {
        setError("Payment setup failed. Please try cash on delivery.");
        setLoading(false);
        return;
      }
    }

    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-background w-full max-w-md border border-border p-8 z-10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <p className="eyebrow">Complete your order</p>
          <button onClick={onClose} className="p-1 hover:opacity-60 transition-opacity">
            <X className="w-5 h-5" strokeWidth={1.4} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Full Name</label>
            <input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Ahmed Mohamed"
              className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50"
            />
          </div>

          <div>
            <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Phone Number</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="01012345678"
              className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50"
            />
          </div>

          <div>
            <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">
              Email <span className="text-muted-foreground/50">(optional — for order confirmation)</span>
            </label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="ahmed@gmail.com"
              className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50"
            />
          </div>

          <div>
            <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Address</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="123 Street, Apartment 4"
              className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50"
            />
          </div>

          <div>
            <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">City</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Cairo"
              className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50"
            />
          </div>
        </div>

        <div className="mt-6">
          <p className="eyebrow text-[10px] text-muted-foreground mb-3">Payment Method</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setPaymentMethod("cod")}
              className={`py-3 px-4 text-sm border transition-colors ${
                paymentMethod === "cod"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-foreground hover:border-foreground"
              }`}
            >
              Cash on Delivery
            </button>
            <button
              onClick={() => setPaymentMethod("online")}
              className={`py-3 px-4 text-sm border transition-colors ${
                paymentMethod === "online"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-foreground hover:border-foreground"
              }`}
            >
              Pay Online
            </button>
          </div>
          {paymentMethod === "cod" && (
            <p className="mt-2 text-xs text-muted-foreground">
              Pay when your order arrives.
            </p>
          )}
          {paymentMethod === "online" && (
            <p className="mt-2 text-xs text-muted-foreground">
              Secure card payment via Paymob.
            </p>
          )}
        </div>

        {error && (
          <p className="mt-4 text-xs text-red-500">{error}</p>
        )}

        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex justify-between text-sm mb-4">
            <span className="text-muted-foreground">Total</span>
            <span className="font-medium tabular-nums">{subtotal.toLocaleString()} EGP</span>
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-foreground text-background py-4 eyebrow hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Processing..." : paymentMethod === "cod" ? "Place Order →" : "Pay Now →"}
          </button>
        </div>
      </div>
    </div>
  );
}
