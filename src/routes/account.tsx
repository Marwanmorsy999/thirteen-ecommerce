import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/account")({
  component: Account,
});

function Account() {
  useEffect(() => {
    document.title = "Account — 13";
  }, []);

  return (
    <div className="max-w-4xl px-5 md:px-10 py-16">
      <h1 className="display mb-6">Account</h1>
      <p className="text-muted-foreground mb-6">Manage your account details and orders.</p>
      <div className="space-y-4">
        <Link to="/" className="eyebrow underline hover:opacity-70">
          Back to home
        </Link>
      </div>
    </div>
  );
}
