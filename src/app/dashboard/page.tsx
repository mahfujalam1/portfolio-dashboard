"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiUsers, FiEye, FiFileText, FiDownload, FiRefreshCw, FiMail, FiHeart, FiShare2, FiMessageSquare,
  FiMousePointer, FiBarChart2, FiGlobe, FiMonitor, FiActivity, FiBriefcase, FiLink, FiArrowRight, FiMapPin,
} from "react-icons/fi";
import { useApi } from "@/lib/useApi";
import { auth } from "@/lib/api";
import { ago, EVENT_LABEL, flag } from "@/lib/format";
import { Avatar, Badge, Button, Card, cx, ErrorBox, IconChip, Segmented, Spinner, Tone } from "@/components/ui";
import { BarList, TimeSeriesChart } from "@/components/charts";

type Row = { name: string; count: number };
interface Summary {
  days: number;
  totals: {
    visitors: number; pageViews: number; cvDownloads: number; blogViews: number; blogUniqueViews: number;
    blogLikes: number; blogShares: number; blogComments: number; blogPosts: number; messages: number; unreadMessages: number;
  };
  range: { visitors: number; newVisitors: number; pageViews: number; cvDownloads: number; blogViews: number; projectClicks: number };
  today: { visitors: number; pageViews: number; cvDownloads: number };
  daily: { date: string; visitors: number; pageViews: number; blogViews: number; cvDownloads: number; projectClicks: number }[];
  topBlogs: { id: string; title: string; slug: string; views: number; uniqueViews: number; likes: number; shares: number; comments: number; viewsInRange: number }[];
  topPages: Row[]; referrers: Row[]; devices: Row[]; browsers: Row[]; countries: Row[]; projectClicks: Row[]; socialClicks: Row[];
  cities: Row[];
  companies: { org: string; orgType: string; visitors: number; cvDownloads: number; city: string; country: string; lastSeen: string }[];
  trackingLinks: { ref: string; name: string; visitors: number; cvDownloads: number; lastSeen: string }[];
  recent: { id: string; type: string; path: string; label: string; blog: { title: string } | null; device: string; browser: string; country: string; city: string; org: string; ref: string; referrer: string; visitor: string; createdAt: string }[];
}

const RANGES = [7, 30, 90, 365] as const;
const METRICS = [
  { key: "visitors", label: "Visitors" },
  { key: "pageViews", label: "Page views" },
  { key: "blogViews", label: "Blog views" },
  { key: "cvDownloads", label: "CV downloads" },
  { key: "projectClicks", label: "Project clicks" },
] as const;

const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "Asia/Dhaka";

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

function Stat({ icon, tone, label, value, sub }: { icon: React.ElementType; tone: Tone; label: string; value: number; sub?: string }) {
  return (
    <div className="animate-fade-up rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-slate-900">{value.toLocaleString()}</p>
        </div>
        <IconChip icon={icon} tone={tone} />
      </div>
      {sub && <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

export default function OverviewPage() {
  const [days, setDays] = useState<number>(30);
  const [metric, setMetric] = useState<(typeof METRICS)[number]["key"]>("visitors");
  const [showTable, setShowTable] = useState(false);
  const [name, setName] = useState("");
  const { data, loading, error, reload } = useApi<Summary>(`/analytics/summary?days=${days}&tz=${encodeURIComponent(tz)}`);

  useEffect(() => setName((auth.getUser()?.name || "").split(" ")[0]), []);

  const metricLabel = METRICS.find((m) => m.key === metric)!.label;
  const rangeLabel = days === 365 ? "last 12 months" : `last ${days} days`;

  return (
    <div className="space-y-6">
      {/* hero */}
      <section className="relative overflow-hidden rounded-3xl bg-ink-950 p-6 text-white shadow-lift sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-60 w-60 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm text-slate-400">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{greeting()}{name ? `, ${name}` : ""} 👋</h1>
            <p className="mt-2 max-w-lg text-sm text-slate-400">Here&apos;s how your portfolio is doing — who visited, what they read and who grabbed your CV.</p>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: "Visitors today", v: data?.today.visitors },
              { label: "Views today", v: data?.today.pageViews },
              { label: "CV today", v: data?.today.cvDownloads },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur">
                <p className="text-2xl font-bold tabular-nums">{s.v ?? "–"}</p>
                <p className="text-[11px] text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Date range" value={days} onChange={setDays} options={RANGES.map((d) => ({ value: d, label: d === 365 ? "12 months" : `${d} days` }))} />
        <Button variant="secondary" onClick={reload} loading={loading}><FiRefreshCw /> Refresh</Button>
      </div>

      {error ? <ErrorBox message={error} onRetry={reload} /> : !data ? <Spinner /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat icon={FiUsers} tone="brand" label="Visitors" value={data.range.visitors} sub={`${data.range.newVisitors} new · ${data.totals.visitors.toLocaleString()} all time`} />
            <Stat icon={FiEye} tone="cyan" label="Page views" value={data.range.pageViews} sub={`${data.totals.pageViews.toLocaleString()} all time`} />
            <Stat icon={FiFileText} tone="emerald" label="Blog views" value={data.range.blogViews} sub={`${data.totals.blogViews.toLocaleString()} total · ${data.totals.blogUniqueViews.toLocaleString()} unique readers`} />
            <Stat icon={FiDownload} tone="amber" label="CV downloads" value={data.range.cvDownloads} sub={`${data.totals.cvDownloads.toLocaleString()} all time`} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {[
              { icon: FiHeart, tone: "rose" as Tone, label: "Blog likes", v: data.totals.blogLikes },
              { icon: FiMessageSquare, tone: "cyan" as Tone, label: "Comments", v: data.totals.blogComments },
              { icon: FiShare2, tone: "brand" as Tone, label: "Shares", v: data.totals.blogShares },
              { icon: FiMousePointer, tone: "emerald" as Tone, label: "Project clicks", v: data.range.projectClicks },
              { icon: FiMail, tone: "amber" as Tone, label: data.totals.unreadMessages ? `Messages · ${data.totals.unreadMessages} new` : "Messages", v: data.totals.messages, href: "/dashboard/messages" },
            ].map((s) => {
              const inner = (
                <>
                  <IconChip icon={s.icon} tone={s.tone} size="sm" />
                  <div>
                    <p className="text-lg font-semibold tabular-nums text-slate-900">{s.v.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">{s.label}</p>
                  </div>
                </>
              );
              return s.href ? (
                <Link key={s.label} href={s.href} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-card transition hover:shadow-lift">{inner}</Link>
              ) : (
                <div key={s.label} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-card">{inner}</div>
              );
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
            <Card
              icon={FiBarChart2}
              title={`${metricLabel} per day`}
              subtitle={rangeLabel}
              actions={
                <div className="flex flex-wrap items-center gap-1">
                  {METRICS.map((m) => (
                    <button key={m.key} onClick={() => setMetric(m.key)} className={cx("rounded-lg px-2.5 py-1 text-xs font-medium transition-colors", metric === m.key ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>{m.label}</button>
                  ))}
                  <button onClick={() => setShowTable((v) => !v)} className="ml-1 rounded-lg px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">{showTable ? "Chart" : "Table"}</button>
                </div>
              }
            >
              {showTable ? (
                <div className="scrollbar-thin max-h-72 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
                      <tr><th className="py-1.5">Date</th>{METRICS.map((m) => <th key={m.key} className="py-1.5 text-right">{m.label}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[...data.daily].reverse().map((d) => (
                        <tr key={d.date}><td className="py-1.5">{d.date}</td>{METRICS.map((m) => <td key={m.key} className="py-1.5 text-right tabular-nums">{d[m.key]}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <TimeSeriesChart label={metricLabel} data={data.daily.map((d) => ({ date: d.date, value: d[metric] }))} height={260} />
              )}
            </Card>

            {/* recruiter radar */}
            <Card icon={FiBriefcase} title="Recruiter radar" subtitle="Companies & tracking links that opened your site"
              actions={<Link href="/dashboard/visitors?filter=companies" className="flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline">All <FiArrowRight /></Link>}>
              {data.companies.length === 0 && data.trackingLinks.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-slate-500">No companies detected yet.</p>
                  <Link href="/dashboard/links" className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-100">
                    <FiLink /> Create a tracking link
                  </Link>
                </div>
              ) : (
                <ul className="scrollbar-thin -mx-1 max-h-[17rem] space-y-1 overflow-y-auto px-1">
                  {data.trackingLinks.map((l) => (
                    <li key={`ref-${l.ref}`}>
                      <Link href={`/dashboard/visitors?ref=${encodeURIComponent(l.ref)}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50">
                        <Avatar name={l.name} size={34} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900">{l.name}</p>
                          <p className="text-xs text-slate-500">🔗 tracking link · {l.visitors} visitor{l.visitors === 1 ? "" : "s"}</p>
                        </div>
                        <div className="text-right">
                          {l.cvDownloads > 0 && <Badge color="amber"><FiDownload className="mr-1" size={11} />CV</Badge>}
                          <p className="mt-0.5 text-[11px] text-slate-400">{ago(l.lastSeen)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                  {data.companies.map((c) => (
                    <li key={`org-${c.org}`}>
                      <Link href={`/dashboard/visitors?filter=companies`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50">
                        <Avatar name={c.org} size={34} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900">{c.org}</p>
                          <p className="truncate text-xs text-slate-500">{flag(c.country)} {[c.city, c.country].filter(Boolean).join(", ") || "—"} · {c.visitors} visitor{c.visitors === 1 ? "" : "s"}</p>
                        </div>
                        <div className="text-right">
                          {c.cvDownloads > 0 && <Badge color="amber"><FiDownload className="mr-1" size={11} />CV</Badge>}
                          <p className="mt-0.5 text-[11px] text-slate-400">{ago(c.lastSeen)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card icon={FiFileText} title="Blog performance" subtitle="Sorted by total views"
            actions={<Link href="/dashboard/blogs" className="text-xs font-medium text-brand-700 hover:underline">Manage blogs</Link>} flush>
            {data.topBlogs.length === 0 ? <p className="px-5 py-8 text-center text-sm text-slate-400">No blog posts yet</p> : (
              <div className="overflow-x-auto px-5 pb-4">
                <table className="min-w-full text-sm">
                  <thead className="text-left text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Post</th>
                      <th className="px-2 py-2 text-right font-medium">{days}d views</th>
                      <th className="px-2 py-2 text-right font-medium">Total</th>
                      <th className="px-2 py-2 text-right font-medium">Unique</th>
                      <th className="px-2 py-2 text-right font-medium">Likes</th>
                      <th className="px-2 py-2 text-right font-medium">Comments</th>
                      <th className="px-2 py-2 text-right font-medium">Shares</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.topBlogs.map((b) => {
                      const max = Math.max(1, ...data.topBlogs.map((x) => x.views));
                      return (
                        <tr key={b.id} className="hover:bg-slate-50/60">
                          <td className="max-w-xs py-2.5 pr-4">
                            <Link href={`/dashboard/blogs/${b.id}`} className="block truncate font-medium text-slate-800 hover:text-brand-700">{b.title}</Link>
                            <div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-[#2a78d6]" style={{ width: `${Math.max(2, (b.views / max) * 100)}%` }} /></div>
                          </td>
                          <td className="px-2 py-2.5 text-right tabular-nums">{b.viewsInRange}</td>
                          <td className="px-2 py-2.5 text-right font-semibold tabular-nums">{b.views.toLocaleString()}</td>
                          <td className="px-2 py-2.5 text-right tabular-nums">{b.uniqueViews.toLocaleString()}</td>
                          <td className="px-2 py-2.5 text-right tabular-nums">{b.likes}</td>
                          <td className="px-2 py-2.5 text-right tabular-nums">{b.comments}</td>
                          <td className="px-2 py-2.5 text-right tabular-nums">{b.shares}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <Card icon={FiGlobe} title="Traffic sources"><BarList rows={data.referrers} empty="Mostly direct visits so far" /></Card>
            <Card icon={FiMapPin} title="Top cities"><BarList rows={data.cities.length ? data.cities : data.countries} empty="Location appears once the site runs on Vercel" /></Card>
            <Card icon={FiEye} title="Most visited pages"><BarList rows={data.topPages} /></Card>
            <Card icon={FiMonitor} title="Devices"><BarList rows={data.devices} format={(n) => n.charAt(0).toUpperCase() + n.slice(1)} /></Card>
            <Card icon={FiMonitor} title="Browsers"><BarList rows={data.browsers} /></Card>
            <Card icon={FiMousePointer} title="Project & social clicks">
              <BarList rows={[...data.projectClicks, ...data.socialClicks.map((s) => ({ ...s, name: `Social · ${s.name}` }))].sort((a, b) => b.count - a.count).slice(0, 10)} empty="No clicks yet" />
            </Card>
          </div>

          <Card icon={FiActivity} title="Live activity" subtitle="Latest 30 events" flush>
            {data.recent.length === 0 ? <p className="px-5 py-8 text-center text-sm text-slate-400">Nothing yet — share your portfolio link!</p> : (
              <ul className="divide-y divide-slate-100 px-5 pb-2">
                {data.recent.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                    <span className={cx("h-2 w-2 flex-shrink-0 rounded-full",
                      e.type === "cv_download" ? "bg-amber-500" : e.type === "blog_view" ? "bg-cyan-500" : e.type === "pageview" ? "bg-slate-300" : "bg-brand-500")} />
                    <span className="min-w-0 flex-1 text-slate-700">
                      <span className="font-medium text-slate-900">{e.org ? e.org : e.visitor ? `#${e.visitor}` : "Someone"}</span>{" "}
                      {(EVENT_LABEL[e.type] || e.type).toLowerCase()}
                      {e.blog ? ` “${e.blog.title}”` : e.label ? ` · ${e.label}` : e.type === "pageview" ? ` ${e.path}` : ""}
                      {e.ref && <Badge color="indigo">🔗 {e.ref}</Badge>}
                    </span>
                    <span className="text-xs text-slate-400">
                      {[flag(e.country) + " " + (e.city || e.country || ""), e.device].filter((x) => x.trim()).join(" · ")} · {ago(e.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
