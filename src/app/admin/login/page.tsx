"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      if (data.user?.role !== "ADMIN") {
        setError("Access denied. Administrator role is required.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error during sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-beige px-4 py-12">
      <div className="card-surface w-full max-w-md p-7 sm:p-9">
        <div className="flex items-center gap-3">
          <img
            src="/images/augmed-logo.svg"
            alt="AUGMED Logo"
            className="h-11 w-11 rounded-xl"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
              AUGMED Clinic &amp; Pharmacy
            </p>
            <h1 className="text-xl font-extrabold text-brand-charcoal">
              Admin Portal Login
            </h1>
          </div>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-xs text-brand-slate">
          <ShieldCheck className="h-4 w-4 text-orange-600" />
          Protected by server-side session &amp; role authorization.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-brand-charcoal">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@augmed.health"
              className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-brand-charcoal">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl border border-brand-sand px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Lock className="h-4 w-4" />
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 border-t border-brand-sand pt-4 text-center">
          <Link href="/" className="text-xs font-semibold text-orange-600 hover:underline">
            ← Return to Public Clinic Website
          </Link>
        </div>
      </div>
    </div>
  );
}
