import { CheckCircle2, CircleAlert } from "lucide-react";

export function SetupPanel({
  databaseReady,
  productsWithImages,
  productsMissingPrices,
}: {
  databaseReady: boolean;
  productsWithImages: number;
  productsMissingPrices: number;
}) {
  const checks = [
    {
      title: "Supabase database and RLS",
      done: databaseReady,
      detail: databaseReady
        ? "Connected; the authenticated admin queries are responding."
        : "Apply the SQL migration and confirm the signed-in admin role.",
    },
    {
      title: "Product photography",
      done: productsWithImages > 0,
      detail: `${productsWithImages} catalog products currently have images.`,
    },
    {
      title: "Product pricing",
      done: productsMissingPrices === 0,
      detail: productsMissingPrices
        ? `${productsMissingPrices} product(s) need a confirmed price.`
        : "All catalog products have a price.",
    },
    {
      title: "Cash-on-delivery orders",
      done: databaseReady,
      detail: databaseReady
        ? "Checkout saves COD orders and checks live stock in the database."
        : "Requires the order RPC in the SQL migration.",
    },
    {
      title: "Delivery pricing and zones",
      done: false,
      detail:
        "No delivery areas, charges, or tax rules are configured; order totals show merchandise only.",
    },
    {
      title: "Apparel size/fit variants",
      done: false,
      detail:
        "Inventory is currently one stock count per product. Confirm size/fit options and stock before launch.",
    },
    {
      title: "Order emails and abuse controls",
      done: false,
      detail: "No transactional email, CAPTCHA, or public-order rate limit is connected yet.",
    },
  ];
  const readyCount = checks.filter((check) => check.done).length;

  return (
    <section>
      <p className="eyebrow text-[9px] text-muted-foreground">Operations / Checklist</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="display text-4xl tracking-[-0.05em]">What is missing?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {readyCount} of {checks.length} store-readiness checks are complete.
          </p>
        </div>
        <span className="border border-clay/30 bg-clay/5 px-3 py-2 eyebrow text-[9px] text-clay">
          Checkout is COD only
        </span>
      </div>
      <div className="mt-8 border border-border bg-background">
        {checks.map((check) => (
          <article
            key={check.title}
            className="grid gap-3 border-b border-border p-5 last:border-b-0 sm:grid-cols-[28px_1fr_auto] sm:items-start"
          >
            <div className="pt-0.5">
              {check.done ? (
                <CheckCircle2 className="h-5 w-5 text-field" />
              ) : (
                <CircleAlert className="h-5 w-5 text-clay" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium">{check.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{check.detail}</p>
            </div>
            <span className={`eyebrow text-[9px] ${check.done ? "text-field" : "text-clay"}`}>
              {check.done ? "Ready" : "Needs setup"}
            </span>
          </article>
        ))}
      </div>
      <div className="mt-6 border border-border bg-[#efede5] p-5 text-sm leading-relaxed text-muted-foreground">
        <strong className="text-foreground">Before launch:</strong> confirm product names and
        details, prices, sizes and per-size stock, delivery regions and fees, exchange/return
        policy, customer support contact, and who receives new-order alerts. Cash on delivery is the
        only payment method implemented.
      </div>
    </section>
  );
}
