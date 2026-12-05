"use client";
import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiBarChart2, FiUser, FiFileText, FiFolder, FiCpu, FiBriefcase, FiBookOpen, FiAward,
  FiMessageSquare, FiMail, FiSettings, FiLogOut, FiMenu, FiX, FiExternalLink, FiUsers, FiLink,
} from "react-icons/fi";
import { api, auth, AdminUser, WEBSITE_URL } from "@/lib/api";
import { Avatar, cx } from "@/components/ui";

type NavItem = { href: string; label: string; icon: React.ElementType; badge?: "messages" };

const groups: { title: string; items: NavItem[] }[] = [
  {
    title: "Insights",
    items: [
      { href: "/dashboard", label: "Overview", icon: FiBarChart2 },
      { href: "/dashboard/visitors", label: "Visitors & companies", icon: FiUsers },
      { href: "/dashboard/links", label: "Tracking links", icon: FiLink },
    ],
  },
  {
    title: "Website content",
    items: [
      { href: "/dashboard/profile", label: "Profile & About", icon: FiUser },
      { href: "/dashboard/blogs", label: "Blogs", icon: FiFileText },
      { href: "/dashboard/projects", label: "Projects", icon: FiFolder },
      { href: "/dashboard/skills", label: "Skills", icon: FiCpu },
      { href: "/dashboard/experience", label: "Experience", icon: FiBriefcase },
      { href: "/dashboard/education", label: "Education", icon: FiBookOpen },
      { href: "/dashboard/activities", label: "Activities", icon: FiAward },
    ],
  },
  {
    title: "Engagement",
    items: [
      { href: "/dashboard/messages", label: "Messages", icon: FiMail, badge: "messages" },
      { href: "/dashboard/comments", label: "Comments", icon: FiMessageSquare },
    ],
  },
  {
    title: "Account",
    items: [{ href: "/dashboard/settings", label: "Settings", icon: FiSettings }],
  },
];

const allItems = groups.flatMap((g) => g.items);

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!auth.getToken()) {
      router.replace("/");
      return;
    }
    setUser(auth.getUser());
    setReady(true);
    api<AdminUser>("/auth/me").then((u) => { setUser(u); auth.setUser(u); }).catch(() => {});
  }, [router]);

  // unread message badge (refreshes on navigation)
  useEffect(() => {
    if (!ready) return;
    api<{ read: boolean }[]>("/messages").then((m) => setUnread(m.filter((x) => !x.read).length)).catch(() => {});
  }, [ready, pathname]);

  useEffect(() => setOpen(false), [pathname]);

  const logout = () => {
    auth.clear();
    router.replace("/");
  };

  if (!ready) return null;

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
  const current = allItems.find((i) => isActive(i.href));

  return (
    <div className="min-h-screen lg:flex">
      {open && <div className="fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={cx(
        "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-ink-950 text-slate-300 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top_left,rgba(0,212,255,0.18),transparent_60%)]" />

        <div className="relative flex items-center justify-between px-5 pb-4 pt-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-white shadow-lg shadow-cyan-500/20">
              {(user?.name || "P").charAt(0).toUpperCase()}
            </span>
            <span>
              <span className="block text-sm font-semibold text-white">Portfolio</span>
              <span className="block text-[11px] text-slate-500">Control center</span>
            </span>
          </Link>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 lg:hidden" aria-label="Close menu"><FiX /></button>
        </div>

        <nav className="scrollbar-thin relative flex-1 space-y-6 overflow-y-auto px-3 py-2">
          {groups.map((g) => (
            <div key={g.title}>
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">{g.title}</p>
              <div className="space-y-0.5">
                {g.items.map(({ href, label, icon: Icon, badge }) => {
                  const active = isActive(href);
                  return (
                    <Link key={href} href={href} className={cx(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
                      active ? "bg-white/[0.08] font-medium text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                    )}>
                      {active && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-cyan-400" />}
                      <Icon size={16} className={active ? "text-cyan-300" : "text-slate-500 group-hover:text-slate-300"} />
                      <span className="flex-1">{label}</span>
                      {badge === "messages" && unread > 0 && (
                        <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[11px] font-semibold text-cyan-300">{unread}</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="relative m-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name || "Admin"} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user?.name || "Admin"}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            <button onClick={logout} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Log out" title="Log out">
              <FiLogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-[#f5f6fb]/80 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-8">
            <button onClick={() => setOpen(true)} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/60 lg:hidden" aria-label="Open menu"><FiMenu size={20} /></button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">Dashboard</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <span className="truncate font-medium text-slate-800">{current?.label || "Dashboard"}</span>
            </div>
            <div className="flex-1" />
            <a href={WEBSITE_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-card hover:border-slate-300">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
              <span className="hidden sm:inline">Live website</span>
              <FiExternalLink size={13} className="text-slate-400" />
            </a>
          </div>
        </header>
        <main className="px-4 py-7 sm:px-8 sm:py-9">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
