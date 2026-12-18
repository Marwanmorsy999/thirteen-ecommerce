import { Link, Outlet, createRootRoute, useLocation, useRouter } from "@tanstack/react-router";
import { BackToTop } from "@/components/BackToTop";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { BagProvider } from "@/lib/bag";
import { useBag } from "@/lib/use-bag";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-5 text-center">
      <div>
        <p className="eyebrow text-muted-foreground">404</p>
        <h1 className="display mt-4 text-4xl md:text-5xl">Page not found</h1>
        <Link
          to="/"
          className="mt-8 inline-flex bg-foreground px-7 py-3.5 eyebrow text-background transition-opacity hover:opacity-80"
        >
          Home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-[65vh] items-center justify-center px-5 text-center">
      <div className="max-w-md">
        <h1 className="display text-3xl">This page could not load.</h1>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="bg-foreground px-6 py-3 eyebrow text-background transition-opacity hover:opacity-80"
          >
            Try again
          </button>
          <Link
            to="/"
            className="border border-border px-6 py-3 eyebrow transition-colors hover:bg-secondary"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const location = useLocation();
  if (location.pathname.startsWith("/admin")) return <Outlet />;

  return (
    <BagProvider>
      <StorefrontLayout />
    </BagProvider>
  );
}

function StorefrontLayout() {
  const location = useLocation();
  const { items, count, isOpen, open, close, remove, setQuantity, clear } = useBag();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar bagCount={count} onOpenBag={open} />
      <main key={location.pathname} className="page-transition flex-1">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
      <CartDrawer
        open={isOpen}
        onClose={close}
        items={items}
        onRemove={remove}
        onQuantityChange={setQuantity}
        onClear={clear}
      />
    </div>
  );
}
