import { QueryClient } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, useLocation } from "@tanstack/react-router";
import { CartProvider } from "@/lib/cart";
import { CartDrawer } from "@/components/CartDrawer";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Cursor } from "@/components/Cursor";
import { BackToTop } from "@/components/BackToTop";
import { EmailPopup } from "@/components/EmailPopup";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="max-w-lg">
        <p className="eyebrow text-muted-foreground">Error 404</p>
        <h1 className="display text-[clamp(5rem,20vw,12rem)] leading-[0.85] mt-4">404</h1>
        <p className="mt-6 text-base md:text-lg text-foreground/70 leading-relaxed">
          This page got lost in the wash. It happens to the best of them.
        </p>
        <Link
          to="/"
          className="mt-10 inline-flex px-7 py-3.5 bg-foreground text-background eyebrow hover:opacity-90 transition-opacity"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const location = useLocation();
  return (
    <CartProvider>
      <div className="flex flex-col min-h-screen">
        <Cursor />
	<BackToTop />
        <AnnouncementBar />
        <Navbar />
        <main key={location.pathname} className="flex-1 page-transition">
          <Outlet />
        </main>
        <Footer />
      </div>
      <CartDrawer />
    </CartProvider>
	<Cursor />
	<BackToTop />
	<EmailPopup />
  );
}