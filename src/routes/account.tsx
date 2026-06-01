import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

export const Route = createFileRoute("/account")({
  component: AccountPage,
});

type View = "login" | "signup" | "profile";

interface Profile {
  full_name: string;
  phone: string;
  address: string;
  city: string;
}

function AccountPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<View>("login");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    phone: "",
    address: "",
    city: "",
  });
  const [profileStatus, setProfileStatus] = useState<"idle" | "loading" | "saved" | "error">("idle");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) {
        setView("profile");
        fetchProfile(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setView("profile");
        fetchProfile(session.user.id);
      } else {
        setView("login");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (data) {
      setProfile({
        full_name: data.full_name ?? "",
        phone: data.phone ?? "",
        address: data.address ?? "",
        city: data.city ?? "",
      });
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setErrorMsg(error.message);
      setStatus("error");
    } else {
      setStatus("idle");
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setErrorMsg(error.message);
      setStatus("error");
    } else {
      setStatus("success");
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setProfileStatus("loading");
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      ...profile,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      setProfileStatus("error");
    } else {
      setProfileStatus("saved");
      setTimeout(() => setProfileStatus("idle"), 2000);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="eyebrow text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-5 md:px-10 pt-20 pb-32">
      <div className="max-w-md">

        {/* Header */}
        <p className="eyebrow text-muted-foreground text-xs mb-4">Account</p>

        {/* AUTH VIEWS */}
        {(view === "login" || view === "signup") && (
          <>
            <h1 className="display text-4xl md:text-5xl mb-10">
              {view === "login" ? "Sign in." : "Join the list."}
            </h1>

            {/* Toggle */}
            <div className="flex gap-6 eyebrow text-sm mb-8 border-b border-border/50 pb-4">
              <button
                onClick={() => { setView("login"); setStatus("idle"); setErrorMsg(""); }}
                className={`transition-opacity ${view === "login" ? "opacity-100" : "opacity-40 hover:opacity-60"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setView("signup"); setStatus("idle"); setErrorMsg(""); }}
                className={`transition-opacity ${view === "signup" ? "opacity-100" : "opacity-40 hover:opacity-60"}`}
              >
                Create Account
              </button>
            </div>

            {view === "signup" && status === "success" ? (
              <div className="py-8">
                <p className="eyebrow text-sm">Account created ✓</p>
                <p className="mt-2 text-sm text-muted-foreground">Check your email to confirm, then sign in.</p>
                <button
                  onClick={() => { setView("login"); setStatus("idle"); }}
                  className="mt-6 eyebrow text-sm hover:opacity-60 transition-opacity"
                >
                  Sign In →
                </button>
              </div>
            ) : (
              <form onSubmit={view === "login" ? handleLogin : handleSignup} className="space-y-6">
                {/* Email */}
                <div className="border-b border-foreground/40 pb-3">
                  <input
                    type="email"
                    required
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === "loading"}
                    className="w-full bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                  />
                </div>
                {/* Password */}
                <div className="border-b border-foreground/40 pb-3">
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={status === "loading"}
                    className="w-full bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-500">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="eyebrow text-sm hover:opacity-60 disabled:opacity-40 transition-opacity"
                >
                  {status === "loading" ? "..." : view === "login" ? "Sign In →" : "Create Account →"}
                </button>
              </form>
            )}
          </>
        )}

        {/* PROFILE VIEW */}
        {view === "profile" && user && (
          <>
            <h1 className="display text-4xl md:text-5xl mb-2">Your Account</h1>
            <p className="text-sm text-muted-foreground mb-10">{user.email}</p>

            <form onSubmit={handleSaveProfile} className="space-y-6">
              <p className="eyebrow text-xs text-muted-foreground border-b border-border/50 pb-3">Saved Details</p>

              {[
                { key: "full_name", placeholder: "Full Name" },
                { key: "phone", placeholder: "Phone Number" },
                { key: "address", placeholder: "Address" },
                { key: "city", placeholder: "City" },
              ].map(({ key, placeholder }) => (
                <div key={key} className="border-b border-foreground/40 pb-3">
                  <input
                    type="text"
                    placeholder={placeholder}
                    value={profile[key as keyof Profile]}
                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                    disabled={profileStatus === "loading"}
                    className="w-full bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                  />
                </div>
              ))}

              {profileStatus === "error" && (
                <p className="text-xs text-red-500">Something went wrong. Try again.</p>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="submit"
                  disabled={profileStatus === "loading"}
                  className="eyebrow text-sm hover:opacity-60 disabled:opacity-40 transition-opacity"
                >
                  {profileStatus === "loading" ? "..." : profileStatus === "saved" ? "Saved ✓" : "Save Details →"}
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="eyebrow text-xs text-muted-foreground hover:opacity-60 transition-opacity"
                >
                  Sign Out
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
