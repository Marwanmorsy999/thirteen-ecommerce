import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function EmailPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  useEffect(() => {
    const dismissed = localStorage.getItem("popup_dismissed");
    if (dismissed) return;

    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem("popup_dismissed", "true");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");

    const { error } = await supabase.from("emails").insert({ email });

    if (error) {
      if (error.code === "23505") {
        setStatus("success");
      } else {
        setStatus("error");
        return;
      }
    } else {
      setStatus("success");
    }

    localStorage.setItem("popup_dismissed", "true");
    setTimeout(() => setVisible(false), 2000);
  };

  if (!visible) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-[70]"
        onClick={dismiss}
      />

      {/* Popup */}
      <div className="fixed z-[80] bottom-0 left-0 right-0 md:bottom-auto md:left-auto md:right-8 md:top-1/2 md:-translate-y-1/2 md:w-[420px] bg-background border border-border p-8 md:p-10">
        {/* Close */}
        <button
          onClick={dismiss}
          className="absolute top-4 right-4 p-1 hover:opacity-60 transition-opacity"
          aria-label="Close"
        >
          <X className="w-4 h-4" strokeWidth={1.4} />
        </button>

        {/* Content */}
        <p className="eyebrow text-muted-foreground">Early Access</p>
        <h2 className="display text-3xl md:text-4xl mt-3 leading-tight">
          Be first to the drop.
        </h2>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          Join the list. Get notified before anyone else when new pieces drop.
        </p>

        {status === "success" ? (
          <p className="mt-8 eyebrow text-sm">You're on the list ✓</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8">
            <div className="flex items-center border-b border-foreground/40 pb-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                disabled={status === "loading"}
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="eyebrow hover:opacity-60 disabled:opacity-40 ml-3"
              >
                {status === "loading" ? "..." : "Join →"}
              </button>
            </div>
            {status === "error" && (
              <p className="mt-2 text-xs text-red-500">Something went wrong. Try again.</p>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              One email per drop. No spam. Unsubscribe anytime.
            </p>
          </form>
        )}
      </div>
    </>
  );
}
