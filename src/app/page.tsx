"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiMail, FiLock, FiLoader, FiBarChart2, FiUsers, FiEdit3, FiArrowRight } from "react-icons/fi";
import { api, auth, AdminUser } from "@/lib/api";

const features = [
  { icon: FiBarChart2, title: "Live analytics", text: "Visitors, blog reads and CV downloads in one place." },
  { icon: FiUsers, title: "Recruiter radar", text: "See which companies opened your portfolio." },
  { icon: FiEdit3, title: "Edit everything", text: "Every section of your website, no code needed." },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth.getToken()) router.replace("/dashboard");
    if (new URLSearchParams(window.location.search).get("expired")) {
      setError("Your session expired. Please sign in again.");
    }
  }, [router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api<{ token: string; user: AdminUser }>("/auth/login", { method: "POST", body: { email, password } });
      auth.save(data.token, data.user);
      router.replace("/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  const input = "block w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-3 text-sm shadow-card placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10";

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* brand panel */}
      <section className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-brand-600/25 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />

        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient font-bold">P</span>
          <span className="font-semibold">Portfolio Control Center</span>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Your portfolio, <span className="text-gradient">fully in your hands.</span>
          </h2>
          <ul className="mt-10 space-y-6">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-cyan-300"><Icon /></span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">Private area · only the site owner can sign in</p>
      </section>

      {/* form */}
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-8">
            <span className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient font-bold text-white lg:hidden">P</span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back 👋</h1>
            <p className="mt-2 text-sm text-slate-500">Sign in to manage your portfolio.</p>
          </div>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={input} />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={input} />
              </div>
            </div>
            {error && <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-sm text-red-700" role="alert">{error}</p>}
            <button type="submit" disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-ink-950 py-3 text-sm font-semibold text-white shadow-lift transition hover:bg-ink-800 disabled:opacity-60">
              {loading ? <FiLoader className="animate-spin" /> : null}
              Sign in
              {!loading && <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
