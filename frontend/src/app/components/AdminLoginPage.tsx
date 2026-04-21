import { FormEvent, useMemo, useState } from "react";
import { Lock, ShieldCheck, UserCircle2 } from "lucide-react";
import { AdminPanel } from "./AdminPanel";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const SESSION_KEY = "admin-authenticated";

export function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(
    sessionStorage.getItem(SESSION_KEY) === "true"
  );

  const isFormValid = useMemo(
    () => username.trim().length > 0 && password.length > 0,
    [password, username]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("http://localhost:3690/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Login failed. Please try again.");
        return;
      }

      sessionStorage.setItem(SESSION_KEY, "true");
      setIsAuthenticated(true);
      setError("");
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthenticated) {
    return (
      <AdminPanel
        onLogout={() => {
          sessionStorage.removeItem(SESSION_KEY);
          setIsAuthenticated(false);
          setPassword("");
          setError("");
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f4f6fb] px-4 py-10 md:px-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_45%)]" />
      <div className="absolute -left-20 top-6 h-72 w-72 rounded-full bg-indigo-200/45 blur-3xl" />
      <div className="absolute right-0 top-6 h-64 w-64 rounded-full bg-sky-200/35 blur-3xl" />
      <div className="absolute left-1/3 bottom-8 h-60 w-60 rounded-full bg-violet-200/35 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-[82vh] max-w-5xl items-center justify-center">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/70 bg-white/82 shadow-[0_36px_80px_-52px_rgba(79,70,229,0.62)] backdrop-blur-xl md:grid-cols-2">
          <section className="flex flex-col justify-center bg-white/90 px-8 py-10 md:px-10 md:py-12">
            <div className="mx-auto w-full max-w-sm">
              <h1 className="text-center text-3xl font-bold text-slate-900">Admin Login</h1>
              <p className="mt-2 text-center text-sm text-slate-500">
                Sign in to access the admin panel.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                    Username
                  </label>
                  <div className="relative">
                    <UserCircle2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="Enter username"
                      autoComplete="username"
                      className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 pl-10 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.08em] text-slate-500">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      type="password"
                      placeholder="Enter password"
                      autoComplete="current-password"
                      className="h-11 rounded-lg border-indigo-100 bg-indigo-50/40 pl-10 focus:bg-white focus:border-indigo-200 focus-visible:ring-1 focus-visible:ring-indigo-300/60 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                {error ? <p className="text-sm text-red-600">{error}</p> : null}

                <Button
                  type="submit"
                  className="h-11 w-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_18px_36px_-22px_rgba(79,70,229,0.85)] hover:from-indigo-700 hover:to-violet-700"
                  disabled={!isFormValid || isSubmitting}
                >
                  {isSubmitting ? "Signing in..." : "Login"}
                </Button>
              </form>
            </div>
          </section>

          <section className="relative flex flex-col items-center justify-center bg-gradient-to-b from-white via-white to-indigo-50/45 px-8 py-10 md:px-10">
            <div className="absolute right-10 top-9 h-10 w-10 rounded-xl bg-indigo-400/15" />
            <div className="absolute left-10 top-14 h-7 w-7 rounded-full bg-cyan-300/35" />

            <div className="relative mb-6 flex h-44 w-44 items-center justify-center rounded-3xl border border-white/70 bg-white shadow-[0_24px_55px_-32px_rgba(79,70,229,0.55)]">
              <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 p-5 text-white shadow-[0_20px_40px_-28px_rgba(79,70,229,0.9)]">
                <ShieldCheck className="h-10 w-10" />
              </div>
            </div>

            <h2 className="text-center text-2xl font-semibold text-slate-900">
              Secure access for administrators
            </h2>
            <p className="mt-3 max-w-xs text-center text-sm leading-6 text-slate-500">
              Manage platform controls, credentials, and enterprise settings from one secure panel.
            </p>
            <div className="mt-7 flex gap-2">
              <span className="h-1.5 w-10 rounded-full bg-indigo-600" />
              <span className="h-1.5 w-6 rounded-full bg-indigo-200" />
              <span className="h-1.5 w-6 rounded-full bg-indigo-200" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
