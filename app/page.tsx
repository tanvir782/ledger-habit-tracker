"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.push("/dashboard");
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setNotice("Check your email to confirm your account, then sign in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setError(error.message);
      else router.push("/dashboard");
    }
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-inkFaint">
            Vol. I — No. 1
          </p>
          <h1 className="font-display text-5xl italic text-ink">Ledger</h1>
          <p className="mt-3 text-sm text-inkFaint">
            A daily record of the habits you're keeping.
          </p>
        </div>

        <div className="rounded-sm border border-line bg-paperDark/60 p-8 shadow-sm">
          <div className="mb-6 flex justify-center gap-6 font-mono text-xs uppercase tracking-widest">
            <button
              className={mode === "signin" ? "text-rust underline underline-offset-4" : "text-inkFaint"}
              onClick={() => setMode("signin")}
              type="button"
            >
              Sign in
            </button>
            <button
              className={mode === "signup" ? "text-rust underline underline-offset-4" : "text-inkFaint"}
              onClick={() => setMode("signup")}
              type="button"
            >
              New entry
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block font-mono text-xs uppercase tracking-widest text-inkFaint">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-b-2 border-line bg-transparent px-1 py-2 text-ink outline-none focus:border-rust"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs uppercase tracking-widest text-inkFaint">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-b-2 border-line bg-transparent px-1 py-2 text-ink outline-none focus:border-rust"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-sm text-rust">{error}</p>}
            {notice && <p className="text-sm text-moss">{notice}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-sm bg-ink py-3 font-mono text-xs uppercase tracking-widest text-paper transition hover:bg-rust disabled:opacity-50"
            >
              {loading ? "Working..." : mode === "signin" ? "Open ledger" : "Create account"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center font-mono text-xs text-inkFaint">
          Your entries are private. Only you can see your ledger.
        </p>
      </div>
    </main>
  );
}
