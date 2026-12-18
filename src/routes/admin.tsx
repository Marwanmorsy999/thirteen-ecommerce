import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminSetup } from "@/components/admin/AdminSetup";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type AdminAuthState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "admin"; email: string }
  | { status: "unauthorized"; email: string };

type AuthUser = {
  email?: string;
  app_metadata?: Record<string, unknown>;
};

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

function AdminPage() {
  const [auth, setAuth] = useState<AdminAuthState>({
    status: isSupabaseConfigured ? "loading" : "signed-out",
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Admin — We Run Nothing";
    if (!supabase) return;

    let active = true;
    const updateAuth = (user: AuthUser | null) => {
      if (!active) return;
      if (!user) {
        setAuth({ status: "signed-out" });
        return;
      }
      const userEmail = user.email || "Admin";
      setAuth(
        user.app_metadata?.role === "admin"
          ? { status: "admin", email: userEmail }
          : { status: "unauthorized", email: userEmail }
      );
    };

    void supabase.auth.getSession().then(({ data }) => updateAuth(data.session?.user || null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      updateAuth(session?.user || null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  if (!isSupabaseConfigured) return <AdminSetup />;
  if (auth.status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f2f0e8] text-sm text-muted-foreground">
        Checking admin session…
      </div>
    );
  }
  if (auth.status === "admin") {
    return <AdminDashboard email={auth.email} onSignOut={() => void supabase?.auth.signOut()} />;
  }

  return (
    <div className="min-h-screen bg-field px-5 py-8 text-background md:px-10 md:py-12">
      <main className="mx-auto mt-10 max-w-md bg-background p-7 text-foreground shadow-xl md:mt-20 md:p-10">
        <p className="eyebrow text-[9px] text-muted-foreground">
          We Run Nothing&nbsp; / &nbsp;Store admin
        </p>
        <h1 className="display mt-4 text-4xl tracking-[-0.05em]">Sign in.</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Use the staff account invited in Supabase Auth. Customer accounts do not have access to
          this area.
        </p>

        {auth.status === "unauthorized" ? (
          <div
            role="alert"
            className="mt-7 border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          >
            <p>This account does not have store-admin access.</p>
            <p className="mt-2 text-xs leading-relaxed">
              Signed in as {auth.email}. An owner must set <code>app_metadata.role</code> to{" "}
              <code>admin</code> in Supabase. After that, sign out and back in.
            </p>
            <button onClick={() => void supabase?.auth.signOut()} className="mt-4 underline">
              Sign out
            </button>
          </div>
        ) : (
          <form onSubmit={signIn} className="mt-7 space-y-5">
            <label className="block text-xs font-medium">
              Email
              <input
                className="mt-2 w-full border border-border bg-background px-3 py-3 text-sm outline-none focus:border-field"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="block text-xs font-medium">
              Password
              <input
                className="mt-2 w-full border border-border bg-background px-3 py-3 text-sm outline-none focus:border-field"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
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
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-field px-5 py-4 eyebrow text-[10px] text-background hover:bg-clay disabled:opacity-50"
            >
              {busy ? "Signing in…" : "Sign in to admin"}
            </button>
          </form>
        )}
        <Link
          to="/"
          className="mt-7 inline-block text-xs text-muted-foreground hover:text-foreground"
        >
          ← Back to storefront
        </Link>
      </main>
    </div>
  );
}
