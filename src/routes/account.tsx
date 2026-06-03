import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/account")({
  component: AccountPage,
});

type View = "login" | "signup" | "account";

function AccountPage() {
  const [view, setView] = useState<View>("login");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Account — 13";
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setView("account");
      setLoading(false);
    });
  }, []);

  if (loading) return null;

  return (
    <div className="min-h-screen px-5 md:px-10 pt-16 md:pt-24 pb-32">
      <div className="max-w-md mx-auto">
        {view === "login" && <LoginForm onSwitch={() => setView("signup")} onSuccess={() => setView("account")} />}
        {view === "signup" && <SignupForm onSwitch={() => setView("login")} onSuccess={() => setView("account")} />}
        {view === "account" && <AccountForm />}
      </div>
    </div>
  );
}

function LoginForm({ onSwitch, onSuccess }: { onSwitch: () => void; onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); }
    else onSuccess();
  };

  return (
    <>
      <p className="eyebrow text-muted-foreground">Account</p>
      <h1 className="display text-4xl md:text-5xl mt-4">Sign in</h1>
      <form onSubmit={handleSubmit} className="mt-10 space-y-4">
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ahmed@gmail.com" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-foreground text-background py-4 eyebrow hover:opacity-90 transition-opacity disabled:opacity-50 mt-2">
          {loading ? "Signing in..." : "Sign In →"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        No account?{" "}
        <button onClick={onSwitch} className="text-foreground underline underline-offset-4">Create one</button>
      </p>
    </>
  );
}

function SignupForm({ onSwitch, onSuccess }: { onSwitch: () => void; onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) { setError(error.message); setLoading(false); }
    else onSuccess();
  };

  return (
    <>
      <p className="eyebrow text-muted-foreground">Account</p>
      <h1 className="display text-4xl md:text-5xl mt-4">Create account</h1>
      <form onSubmit={handleSubmit} className="mt-10 space-y-4">
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ahmed@gmail.com" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-foreground text-background py-4 eyebrow hover:opacity-90 transition-opacity disabled:opacity-50 mt-2">
          {loading ? "Creating account..." : "Create Account →"}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <button onClick={onSwitch} className="text-foreground underline underline-offset-4">Sign in</button>
      </p>
    </>
  );
}

function AccountForm() {
  const [profile, setProfile] = useState({ full_name: "", phone: "", address: "", city: "" });
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email || "");
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (data) setProfile({ full_name: data.full_name || "", phone: data.phone || "", address: data.address || "", city: data.city || "" });
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("profiles").upsert({ id: user.id, ...profile, updated_at: new Date().toISOString() });
    if (error) setError("Failed to save. Try again.");
    else { setSaved(true); setTimeout(() => setSaved(false), 3000); }
    setSaving(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  if (loading) return null;

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <p className="eyebrow text-muted-foreground">Account</p>
          <h1 className="display text-4xl md:text-5xl mt-4">My Profile</h1>
        </div>
        <button onClick={handleSignOut} className="eyebrow text-xs text-muted-foreground hover:text-foreground transition-colors">Sign out</button>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{email}</p>
      <form onSubmit={handleSave} className="mt-10 space-y-4">
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Full Name</label>
          <input value={profile.full_name} onChange={(e) => setProfile(p => ({ ...p, full_name: e.target.value }))} placeholder="Ahmed Mohamed" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Phone Number</label>
          <input value={profile.phone} onChange={(e) => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="01012345678" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">Address</label>
          <input value={profile.address} onChange={(e) => setProfile(p => ({ ...p, address: e.target.value }))} placeholder="123 Street, Apartment 4" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        <div>
          <label className="eyebrow text-[10px] text-muted-foreground block mb-1.5">City</label>
          <input value={profile.city} onChange={(e) => setProfile(p => ({ ...p, city: e.target.value }))} placeholder="Cairo" className="w-full border border-border bg-transparent px-4 py-3 text-sm outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
        </div>
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button type="submit" disabled={saving} className="w-full bg-foreground text-background py-4 eyebrow hover:opacity-90 transition-opacity disabled:opacity-50">
          {saving ? "Saving..." : saved ? "Saved ✓" : "Save Changes →"}
        </button>
      </form>
    </>
  );
}