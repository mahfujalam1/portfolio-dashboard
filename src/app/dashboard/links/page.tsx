"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiLink, FiCopy, FiTrash2, FiPlus, FiUsers, FiDownload, FiEye, FiCheck } from "react-icons/fi";
import { api, WEBSITE_URL } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ago } from "@/lib/format";
import { Avatar, Badge, Button, Card, Empty, ErrorBox, PageHeader, Spinner, useConfirm } from "@/components/ui";

interface TLink {
  id: string; name: string; slug: string; note: string; untracked?: boolean; createdAt?: string;
  visitors: number; cvDownloads: number; pageViews: number; blogViews: number; lastSeen: string | null; orgs: string[]; cities: string[];
}

const toSlug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const linkFor = (slug: string) => `${WEBSITE_URL}/?ref=${slug}`;

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Link copied");
  } catch {
    toast.error("Could not copy — select the link and copy it manually");
  }
}

export default function LinksPage() {
  const { data, setData, loading, error, reload } = useApi<TLink[]>("/analytics/links");
  const { confirm, dialog } = useConfirm();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [justCreated, setJustCreated] = useState("");

  const links = useMemo(() => data || [], [data]);
  const totals = links.reduce((t, l) => ({ v: t.v + l.visitors, cv: t.cv + l.cvDownloads }), { v: 0, cv: 0 });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const l = await api<TLink>("/analytics/links", { method: "POST", body: { name, note } });
      setData([{ ...l, visitors: 0, cvDownloads: 0, pageViews: 0, blogViews: 0, lastSeen: null, orgs: [], cities: [] }, ...links]);
      setJustCreated(l.slug);
      copy(linkFor(l.slug));
      setName("");
      setNote("");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  const remove = async (l: TLink) => {
    if (!(await confirm(`Delete the link for “${l.name}”? Visits already recorded are kept.`))) return;
    try {
      await api(`/analytics/links/${l.id}`, { method: "DELETE" });
      setData(links.filter((x) => x.id !== l.id));
      toast.success("Link deleted");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div>
      <PageHeader
        icon={FiLink}
        title="Tracking links"
        description="Make a personal link for every company you apply to. When someone opens it you'll know exactly which company it was — even from home or mobile."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6">
          <Card title="Create a link" icon={FiPlus}>
            <form onSubmit={create} className="space-y-3">
              <div>
                <label htmlFor="ln" className="mb-1 block text-sm font-medium text-slate-700">Company / where you&apos;ll share it</label>
                <input id="ln" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. BRAC Bank, LinkedIn post, Pathao" required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm shadow-card focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10" />
              </div>
              <div>
                <label htmlFor="lnote" className="mb-1 block text-sm font-medium text-slate-700">Note (optional)</label>
                <input id="lnote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Applied for Frontend Developer, 21 Nov"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm shadow-card focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10" />
              </div>
              {name && (
                <p className="truncate rounded-xl bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600">{linkFor(toSlug(name) || "…")}</p>
              )}
              <Button type="submit" loading={creating} className="w-full"><FiLink /> Create &amp; copy link</Button>
            </form>
          </Card>

          <div className="rounded-2xl bg-ink-950 p-5 text-sm text-slate-300 shadow-lift">
            <p className="mb-3 font-semibold text-white">How to use it</p>
            <ol className="list-decimal space-y-2 pl-4">
              <li>Create a link for the company before you apply.</li>
              <li>Use it in your CV, cover letter, email or LinkedIn message instead of the normal link.</li>
              <li>When they open it you&apos;ll see them here and in <Link className="text-cyan-300 underline" href="/dashboard/visitors?filter=links">Visitors</Link> — with whether they downloaded your CV.</li>
            </ol>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Your links</h2>
            <span className="text-xs text-slate-500">{totals.v} visitors · {totals.cv} CV downloads</span>
          </div>
          {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : links.length === 0 ? (
            <Empty title="No tracking links yet">Create your first one on the left.</Empty>
          ) : (
            <ul className="space-y-3">
              {links.map((l) => {
                const url = linkFor(l.slug);
                return (
                  <li key={l.slug} className={`animate-fade-up rounded-2xl border bg-white p-4 shadow-card ${justCreated === l.slug ? "border-brand-300 ring-4 ring-brand-500/10" : "border-slate-200/80"}`}>
                    <div className="flex items-start gap-3">
                      <Avatar name={l.name} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900">{l.name}</span>
                          {l.untracked && <Badge color="amber">Not created here</Badge>}
                          {l.visitors > 0 ? <Badge color="green">Opened</Badge> : <Badge>Not opened yet</Badge>}
                          {l.cvDownloads > 0 && <Badge color="amber"><FiDownload className="mr-1" size={11} /> CV downloaded</Badge>}
                        </div>
                        {l.note && <p className="mt-0.5 text-xs text-slate-500">{l.note}</p>}
                        <div className="mt-2 flex items-center gap-2">
                          <code className="min-w-0 flex-1 truncate rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-600">{url}</code>
                          <Button variant="secondary" onClick={() => copy(url)} aria-label="Copy link">{justCreated === l.slug ? <FiCheck /> : <FiCopy />}</Button>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><FiUsers /> {l.visitors} visitor{l.visitors === 1 ? "" : "s"}</span>
                          <span className="flex items-center gap-1"><FiEye /> {l.pageViews} views</span>
                          <span className="flex items-center gap-1"><FiDownload /> {l.cvDownloads} CV</span>
                          {l.lastSeen && <span>Last opened {ago(l.lastSeen)}</span>}
                          {l.cities.length > 0 && <span>📍 {l.cities.join(", ")}</span>}
                          {l.orgs.length > 0 && <span>🏢 {l.orgs.join(", ")}</span>}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        {l.visitors > 0 && (
                          <Link href={`/dashboard/visitors?ref=${encodeURIComponent(l.slug)}`} className="rounded-lg px-2 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50">View</Link>
                        )}
                        {l.id && (
                          <button onClick={() => remove(l)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete link"><FiTrash2 /></button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      {dialog}
    </div>
  );
}
