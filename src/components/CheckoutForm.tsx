import { useState, type FormEvent } from "react";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import type { BagItem } from "@/lib/bag-context";
import { requireSupabase } from "@/lib/supabase";

export type CreatedOrder = {
  id: string;
  order_number: number;
  currency: string;
  subtotal: number;
};

export function CheckoutForm({
  items,
  onBack,
  onSuccess,
}: {
  items: BagItem[];
  onBack: () => void;
  onSuccess: (order: CreatedOrder) => void;
}) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const client = requireSupabase();
      const { data, error: orderError } = await client.rpc("place_store_order", {
        p_customer_name: customerName.trim(),
        p_customer_phone: phone.trim(),
        p_customer_email: email.trim() || null,
        p_customer_address: address.trim(),
        p_customer_city: city.trim(),
        p_customer_notes: notes.trim(),
        p_items: items.map(({ product, quantity }) => ({
          slug: product.slug,
          quantity,
        })),
      });
      if (orderError) throw orderError;
      if (!data || typeof data !== "object" || !("order_number" in data)) {
        throw new Error(
          "The order was created, but its confirmation could not be read. Please contact the store."
        );
      }
      onSuccess(data as CreatedOrder);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We could not place the order. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const inputClassName =
    "mt-1.5 w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-field";

  return (
    <form onSubmit={submit} className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-4 md:px-8">
        <button
          type="button"
          onClick={onBack}
          aria-label="Return to bag"
          className="grid h-8 w-8 place-items-center border border-border hover:border-field"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h3 className="eyebrow text-[10px]">Delivery details</h3>
          <p className="mt-1 text-[10px] text-muted-foreground">Payment on delivery</p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 md:px-8">
        <label className="block text-xs font-medium">
          Full name
          <input
            className={inputClassName}
            autoComplete="name"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            required
            minLength={2}
            maxLength={120}
          />
        </label>
        <label className="block text-xs font-medium">
          Phone number
          <input
            className={inputClassName}
            autoComplete="tel"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
            minLength={6}
            maxLength={40}
          />
        </label>
        <label className="block text-xs font-medium">
          Email <span className="font-normal text-muted-foreground">(optional)</span>
          <input
            className={inputClassName}
            autoComplete="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={320}
          />
        </label>
        <label className="block text-xs font-medium">
          Street address
          <textarea
            className={`${inputClassName} min-h-20 resize-y`}
            autoComplete="street-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            required
            minLength={4}
            maxLength={500}
          />
        </label>
        <label className="block text-xs font-medium">
          City / delivery area
          <input
            className={inputClassName}
            autoComplete="address-level2"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            required
            minLength={2}
            maxLength={120}
          />
        </label>
        <label className="block text-xs font-medium">
          Delivery notes <span className="font-normal text-muted-foreground">(optional)</span>
          <textarea
            className={`${inputClassName} min-h-16 resize-y`}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={1000}
          />
        </label>
        {error && (
          <p
            role="alert"
            className="border border-red-300 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-800"
          >
            {error}
          </p>
        )}
      </div>

      <div className="border-t border-border px-6 py-5 md:px-8">
        <p className="mb-4 text-[10px] leading-relaxed text-muted-foreground">
          Submitting reserves available stock and places a cash-on-delivery order. Delivery fees are
          not included; the store will confirm them before dispatch.
        </p>
        <button
          type="submit"
          disabled={busy || items.length === 0}
          className="flex w-full items-center justify-center gap-2 bg-field py-4 eyebrow text-[9px] text-background transition-colors hover:bg-clay disabled:opacity-50"
        >
          {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {busy ? "Placing order…" : "Place cash-on-delivery order"}
        </button>
      </div>
    </form>
  );
}
