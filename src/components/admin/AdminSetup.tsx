import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import brandWordmark from "@/assets/brand-wordmark.png";

export function AdminSetup() {
  return (
    <div className="min-h-screen bg-field px-5 py-8 text-background md:px-10 md:py-12">
      <header className="mx-auto flex max-w-5xl items-center justify-between">
        <img src={brandWordmark} alt="We Run Nothing" className="w-[130px]" />
        <Link to="/" className="eyebrow text-[10px] text-white/70 hover:text-white">
          Back to store
        </Link>
      </header>

      <main className="mx-auto mt-12 max-w-5xl rounded-sm bg-background p-6 text-foreground md:mt-20 md:p-12">
        <p className="eyebrow text-[10px] text-muted-foreground">
          Admin&nbsp; / &nbsp;Setup required
        </p>
        <h1 className="display mt-4 max-w-3xl text-4xl tracking-[-0.055em] md:text-6xl">
          Connect your store database.
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
          Admin sign-in, product records, image uploads, and saved orders use Supabase. No Supabase
          project is connected to this build yet, so admin data is intentionally unavailable rather
          than shown as a fake dashboard.
        </p>

        <div className="mt-10 grid gap-6 border-t border-border pt-8 md:grid-cols-3">
          <SetupStep number="01" title="Add project settings">
            Copy <code>.env.example</code> to <code>.env.local</code> and set the Supabase project
            URL and public anon key. Never put a service-role key in the browser app.
          </SetupStep>
          <SetupStep number="02" title="Create the schema">
            Run <code>supabase/migrations/20261217000000_storefront_admin.sql</code> in the Supabase
            SQL editor. It creates the catalog, orders, image bucket, row security, and COD order
            functions.
          </SetupStep>
          <SetupStep number="03" title="Grant admin access">
            Create an Auth user, then set <code>app_metadata.role</code> to <code>admin</code> using
            the instructions in the project README. Sign out and back in to refresh the role claim.
          </SetupStep>
        </div>

        <div className="mt-10 border border-clay/30 bg-clay/5 p-5 md:p-6">
          <p className="eyebrow text-[10px] text-clay">Still to configure</p>
          <ul className="mt-4 grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
            <li>Supabase project URL and anon key</li>
            <li>Database migration and storage bucket</li>
            <li>First admin user and role</li>
            <li>Confirmed product details, prices, and stock</li>
            <li>Delivery areas, fees, and return policy</li>
            <li>Apparel size/fit variants and per-size stock</li>
            <li>Order notifications and anti-abuse controls</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

function SetupStep({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <p className="eyebrow text-[10px] text-clay">{number}</p>
      <h2 className="mt-3 text-sm font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{children}</p>
    </section>
  );
}
