import { useState } from "react";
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  // Save to Supabase
  const { error: dbError } = await supabase.from("orders").insert({
    full_name: form.full_name,
    phone: form.phone,
    address: form.address,
    city: form.city,
    items: orderItems,
    total: subtotal,
    status: "pending",
  });

  if (dbError) {
    setError("Something went wrong. Please try again.");
    setLoading(false);
    return;
  }

  // Call Paymob API
  try {
    const res = await fetch("/api/paymob", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: subtotal,
        billing: form,
      }),
    });

    const data = await res.json();

    if (data.iframeUrl) {
      window.location.href = data.iframeUrl;
    } else {
      throw new Error("No iframe URL");
    }
  } catch (err) {
    // Fallback to WhatsApp if Paymob fails
    const lines = items
      .map((i) => `— ${i.product.name}, ${i.product.color}, Size ${i.size} × ${i.qty}`)
      .join("\n");
    const message = encodeURIComponent(
      `Hi, I'd like to order:\n${lines}\n\nTotal: ${subtotal.toLocaleString()} EGP\n\nName: ${form.full_name}\nPhone: ${form.phone}\nAddress: ${form.address}, ${form.city}`
    );
    window.open(`https://wa.me/201551331420?text=${message}`, "_blank");
  }

  onSuccess();
};
    setLoading(true);
    setError("");

    const orderItems: OrderItem[] = items.map((item) => ({
      name: item.product.name,
      color: item.product.color,
      size: item.size,
      qty: item.qty,
      price: item.product.price,
    }));

    // Save to Supabase
    const { error: dbError } = await supabase.from("orders").insert({
      full_name: form.full_name,
      phone: form.phone,
      address: form.address,
      city: form.city,
      items: orderItems,
      total: subtotal,
      status: "pending",
    });

    if (dbError) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
      return;
    }

    // Send confirmation emails (fire and forget)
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
      }),
    }).catch(() => {/* silently ignore email errors */});

    // Send WhatsApp message
    const lines = items
      .map((i) => `— ${i.product.name}, ${i.product.color}, Size ${i.size} × ${i.qty}`)
      .join("\n");

    const message = encodeURIComponent(
      `Hi, I'd like to order:\n${lines}\n\nTotal: ${subtotal.toLocaleString()} EGP\n\nName: ${form.full_name}\nPhone: ${form.phone}\nAddress: ${form.address}, ${form.city}`
    );

    window.open(`https://wa.me/201551331420?text=${message}`, "_blank");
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
            {loading ? "Processing..." : "Pay Now →"}
          </button>
          <p className="mt-3 text-xs text-muted-foreground text-center">
  		Secure payment via Paymob. Falls back to WhatsApp if needed.
	</p>
          </p>
        </div>
      </div>
    </div>
  );
}
