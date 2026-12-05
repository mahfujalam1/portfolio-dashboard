"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiUsers, FiSearch, FiDownload, FiFileText, FiEye, FiMonitor, FiSmartphone, FiTablet, FiChevronLeft, FiChevronRight, FiLink, FiX,
} from "react-icons/fi";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ago, dateTime, EVENT_LABEL, flag, ORG_META, OrgType, place } from "@/lib/format";
import { Avatar, Badge, Button, cx, Empty, ErrorBox, Modal, PageHeader, Segmented, Spinner } from "@/components/ui";

interface Visitor {
  id: string; short: string; org: string; orgType: OrgType; city: string; region: string; country: string; ip: string;
  ref: string; refs: string[]; referrer: string; device: string; browser: string; os: string; sessions: number;
  pageViews: number; blogViews: number; cvDownloads: number; blogsRead: string[]; note: string; firstSeen: string; lastSeen: string;
}
interface Page { page: number; pages: number; total: number; items: Visitor[] }
interface TimelineEvent { id: string; type: string; path: string; label: string; ref: string; referrer: string; blog: { title: string } | null; city: string; country: string; device: string; createdAt: string }

const FILTERS = [
  { value: "all", label: "All" },
  { value: "companies", label: "Companies" },
  { value: "links", label: "From my links" },
  { value: "cv", label: "Downloaded CV" },
  { value: "returning", label: "Returning" },
] as const;

const DeviceIcon = ({ d }: { d: string }) => (d === "mobile" ? <FiSmartphone /> : d === "tablet" ? <FiTablet /> : <FiMonitor />);

const displayName = (v: Visitor) =>
  v.orgType === "company" || v.orgType === "education" ? v.org : v.ref ? `Visitor via “${v.ref}”` : `Visitor #${v.short}`;

function VisitorsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const ref = params.get("ref") || "";
  const [filter, setFilter] = useState<string>(params.get("filter") || "all");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Visitor | null>(null);

  useEffect(() => { const t = setTimeout(() => { setQuery(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);

  const path = `/analytics/visitors?filter=${filter}&page=${page}&limit=25${query ? `&q=${encodeURIComponent(query)}` : ""}${ref ? `&ref=${encodeURIComponent(ref)}` : ""}`;
  const { data, setData, loading, error, reload } = useApi<Page>(path);

  const updateNote = (id: string, note: string) =>
    data && setData({ ...data, items: data.items.map((v) => (v.id === id ? { ...v, note } : v)) });

  return (
    <div>
      <PageHeader
        icon={FiUsers}
        title="Visitors & companies"
        description="Everyone who opened your portfolio — with their company network (when they visit from an office), location and what they looked at."
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Segmented label="Filter visitors" value={filter} onChange={(v) => { setFilter(v); setPage(1); }} options={FILTERS.map((f) => ({ value: f.value, label: f.label }))} />
        <div className="relative w-full lg:w-72">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search company, city, link…" aria-label="Search visitors"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm shadow-card focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10" />
        </div>
      </div>

      {ref && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm text-brand-800">
          <FiLink /> Showing visitors from tracking link <strong>{ref}</strong>
          <button className="ml-auto rounded-lg p-1 hover:bg-brand-100" onClick={() => router.push("/dashboard/visitors")} aria-label="Clear link filter"><FiX /></button>
        </div>
      )}

      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data || data.items.length === 0 ? (
        <Empty title="No visitors match this filter yet">
          {filter === "companies" ? "Company names appear when someone visits from an office network." : filter === "links" ? "Share a tracking link from the “Tracking links” page." : "Share your portfolio link and visitors will show up here."}
        </Empty>
      ) : (
        <>
          <ul className="space-y-2.5">
            {data.items.map((v) => {
              const meta = ORG_META[v.orgType] || ORG_META.unknown;
              const isCompany = v.orgType === "company" || v.orgType === "education";
              return (
                <li key={v.id}>
                  <button onClick={() => setSelected(v)}
                    className={cx("animate-fade-up group flex w-full flex-col gap-3 rounded-2xl border bg-white p-4 text-left shadow-card transition hover:-translate-y-px hover:shadow-lift sm:flex-row sm:items-center",
                      isCompany ? "border-emerald-200/70" : "border-slate-200/80")}>
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <Avatar name={isCompany ? v.org : v.ref || v.short} size={42} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-semibold text-slate-900">{displayName(v)}</span>
                          <Badge color={meta.color}>{meta.label}</Badge>
                          {v.refs.map((r) => <Badge key={r} color="indigo">🔗 {r}</Badge>)}
                          {v.cvDownloads > 0 && <Badge color="amber"><FiDownload className="mr-1" size={11} /> CV downloaded</Badge>}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {flag(v.country)} {place(v) || "Unknown location"}
                          {!isCompany && v.org && <> · {v.org}</>}
                          {v.referrer && <> · from {v.referrer}</>}
                          {v.note && <> · <span className="text-brand-700">📝 {v.note}</span></>}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-4 text-xs text-slate-500 sm:gap-5">
                      <span className="flex items-center gap-1" title="Page views"><FiEye /> {v.pageViews}</span>
                      <span className="flex items-center gap-1" title="Blogs read"><FiFileText /> {v.blogViews}</span>
                      <span className={cx("flex items-center gap-1", v.cvDownloads > 0 && "font-semibold text-amber-700")} title="CV downloads"><FiDownload /> {v.cvDownloads}</span>
                      <span className="flex items-center gap-1" title={`${v.device} · ${v.browser} · ${v.os}`}><DeviceIcon d={v.device} /> {v.sessions}×</span>
                      <span className="w-20 text-right text-slate-400">{ago(v.lastSeen)}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
            <span>{data.total.toLocaleString()} visitors</span>
            <div className="flex items-center gap-2">
              <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><FiChevronLeft /></Button>
              <span>Page {data.page} of {data.pages}</span>
              <Button variant="secondary" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><FiChevronRight /></Button>
            </div>
          </div>
        </>
      )}

      {selected && <VisitorModal visitor={selected} onClose={() => setSelected(null)} onNote={(n) => updateNote(selected.id, n)} />}
    </div>
  );
}

function VisitorModal({ visitor: v, onClose, onNote }: { visitor: Visitor; onClose: () => void; onNote: (n: string) => void }) {
  const { data: events, loading } = useApi<TimelineEvent[]>(`/analytics/visitors/${v.id}`);
  const [note, setNote] = useState(v.note);
  const [saving, setSaving] = useState(false);
  const meta = ORG_META[v.orgType] || ORG_META.unknown;

  const saveNote = async () => {
    setSaving(true);
    try {
      await api(`/analytics/visitors/${v.id}`, { method: "PATCH", body: { note } });
      onNote(note);
      toast.success("Note saved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const facts = [
    ["Network", v.org || "Unknown"],
    ["Type", meta.label],
    ["Location", [flag(v.country), place(v) || "Unknown"].join(" ")],
    ["IP (masked)", v.ip || "—"],
    ["Came from", v.refs.length ? `Tracking link: ${v.refs.join(", ")}` : v.referrer || "Direct / unknown"],
    ["Device", [v.device, v.browser, v.os].filter(Boolean).join(" · ")],
    ["Visits", `${v.sessions} session${v.sessions > 1 ? "s" : ""} · ${v.pageViews} page views`],
    ["First seen", dateTime(v.firstSeen)],
    ["Last seen", dateTime(v.lastSeen)],
  ];

  return (
    <Modal open onClose={onClose} title={displayName(v)} wide>
      <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {facts.map(([k, val]) => (
              <div key={k} className="flex justify-between gap-4 px-3 py-2 text-sm">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-medium text-slate-800">{val}</dd>
              </div>
            ))}
          </dl>
          {v.blogsRead.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">Blogs read</p>
              <ul className="space-y-1 text-sm text-slate-700">{v.blogsRead.map((t) => <li key={t}>📄 {t}</li>)}</ul>
            </div>
          )}
          <div>
            <label htmlFor="note" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">Your note</label>
            <div className="flex gap-2">
              <input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. HR at Pathao — interview on Monday"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm shadow-card focus:border-brand-500 focus:outline-none" />
              <Button onClick={saveNote} loading={saving} disabled={note === v.note}>Save</Button>
            </div>
          </div>
          {v.orgType === "isp" && (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              This person used home or mobile internet, so their company can&apos;t be detected. Send them a tracking link next time to know exactly who they are.
            </p>
          )}
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Activity timeline</p>
          {loading ? <Spinner /> : (
            <ol className="scrollbar-thin relative max-h-[26rem] space-y-3 overflow-y-auto border-l border-slate-200 pl-4">
              {(events || []).map((e) => (
                <li key={e.id} className="relative">
                  <span className={cx("absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white",
                    e.type === "cv_download" ? "bg-amber-500" : e.type === "blog_view" ? "bg-cyan-500" : e.type === "pageview" ? "bg-slate-300" : "bg-brand-500")} />
                  <p className="text-sm text-slate-800">
                    <span className="font-medium">{EVENT_LABEL[e.type] || e.type}</span>
                    {e.blog ? ` “${e.blog.title}”` : e.label ? ` · ${e.label}` : e.type === "pageview" ? ` ${e.path}` : ""}
                  </p>
                  <p className="text-xs text-slate-400">{dateTime(e.createdAt)}{e.ref && ` · via ${e.ref}`}{e.referrer && ` · from ${e.referrer}`}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default function VisitorsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <VisitorsInner />
    </Suspense>
  );
}
