"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, auth, AdminUser, WEBSITE_URL } from "@/lib/api";
import { Button, Card, Label, PageHeader, useConfirm } from "@/components/ui";
import { FiSettings } from "react-icons/fi";

const input = "block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";

const SECTIONS = [
  { key: "profile", label: "Profile & About" },
  { key: "skills", label: "Skills" },
  { key: "projects", label: "Projects" },
  { key: "experience", label: "Experience" },
  { key: "education", label: "Education" },
  { key: "extracurricular", label: "Activities" },
  { key: "blogs", label: "Blogs (only adds missing ones)" },
];

export default function SettingsPage() {
  const { confirm, dialog } = useConfirm();

  // account
  const [account, setAccount] = useState<AdminUser>({ id: "", name: "", email: "" });
  const [savingAccount, setSavingAccount] = useState(false);
  useEffect(() => { const u = auth.getUser(); if (u) setAccount(u); }, []);

  const saveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const u = await api<AdminUser>("/auth/account", { method: "PATCH", body: { name: account.name, email: account.email } });
      auth.setUser(u);
      toast.success("Account updated");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSavingAccount(false);
    }
  };

  // password
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [savingPw, setSavingPw] = useState(false);
  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return toast.error("New passwords do not match");
    if (pw.newPassword.length < 8) return toast.error("Use at least 8 characters");
    setSavingPw(true);
    try {
      await api("/auth/change-password", { method: "PATCH", body: { currentPassword: pw.currentPassword, newPassword: pw.newPassword } });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      toast.success("Password changed");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSavingPw(false);
    }
  };

  // seed
  const [sections, setSections] = useState<string[]>(SECTIONS.map((s) => s.key));
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<Record<string, string> | null>(null);
  const seed = async (overwrite: boolean) => {
    if (overwrite && !(await confirm("Replace the selected sections with the default content? Your current entries in those sections will be deleted (blogs are never deleted)."))) return;
    setSeeding(true);
    try {
      const r = await api<Record<string, string>>("/admin/seed", { method: "POST", body: { overwrite, sections } });
      setSeedResult(r);
      toast.success("Import finished");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSeeding(false);
    }
  };

  // analytics reset
  const resetAnalytics = async () => {
    if (!(await confirm("Delete all visitor / page view / CV download history? Blog view, like and share counters are kept."))) return;
    try {
      await api("/analytics/reset", { method: "DELETE" });
      toast.success("Analytics history cleared");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader icon={FiSettings} title="Settings" description="Your account, default content and analytics options." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Account">
          <form onSubmit={saveAccount} className="space-y-4">
            <div><Label htmlFor="name">Name</Label><input id="name" className={input} value={account.name} onChange={(e) => setAccount({ ...account, name: e.target.value })} /></div>
            <div><Label htmlFor="email">Login email</Label><input id="email" type="email" className={input} value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} /></div>
            <Button type="submit" loading={savingAccount}>Save account</Button>
          </form>
        </Card>

        <Card title="Change password">
          <form onSubmit={changePassword} className="space-y-4">
            <div><Label htmlFor="cur">Current password</Label><input id="cur" type="password" autoComplete="current-password" className={input} value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
            <div><Label htmlFor="new">New password</Label><input id="new" type="password" autoComplete="new-password" className={input} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required minLength={8} /></div>
            <div><Label htmlFor="conf">Repeat new password</Label><input id="conf" type="password" autoComplete="new-password" className={input} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></div>
            <Button type="submit" loading={savingPw}>Change password</Button>
          </form>
        </Card>
      </div>

      <Card title="Default website content">
        <p className="mb-4 text-sm text-slate-600">
          Imports the content your website shipped with (profile, skills, projects, experience, education, activities and the 6 blog posts) into the database so you can edit it here.
          <strong> Do this once after the first deploy.</strong>
        </p>
        <div className="mb-4 grid gap-2 sm:grid-cols-2">
          {SECTIONS.map((s) => (
            <label key={s.key} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={sections.includes(s.key)}
                onChange={(e) => setSections(e.target.checked ? [...sections, s.key] : sections.filter((k) => k !== s.key))} />
              {s.label}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => seed(false)} loading={seeding} disabled={!sections.length}>Import into empty sections</Button>
          <Button variant="danger" onClick={() => seed(true)} loading={seeding} disabled={!sections.length}>Replace selected sections</Button>
        </div>
        {seedResult && (
          <ul className="mt-4 space-y-1 rounded-lg bg-slate-50 p-3 text-sm">
            {Object.entries(seedResult).map(([k, v]) => <li key={k}><span className="font-medium">{k}</span>: {v}</li>)}
          </ul>
        )}
      </Card>

      <Card title="Analytics">
        <div className="space-y-3 text-sm text-slate-600">
          <p>
            <strong>Don&apos;t count your own visits:</strong> open{" "}
            <a className="text-brand-600 underline" href={`${WEBSITE_URL}/?notrack=1`} target="_blank" rel="noopener noreferrer">{WEBSITE_URL}/?notrack=1</a>{" "}
            once on each browser / phone you use. (Open <code>?notrack=0</code> to undo.)
          </p>
          <p>Bots and crawlers are ignored automatically. A blog refresh within 30 minutes by the same reader is not counted twice.</p>
          <p>
            <strong>Company detection:</strong> the backend looks up each visitor&apos;s network with ipinfo.io. It works without setup, but for
            more lookups create a free token at ipinfo.io and set <code>IPINFO_TOKEN</code> in the backend&apos;s environment. Full IP addresses are
            deleted automatically after 90 days (<code>IP_RETENTION_DAYS</code>).
          </p>
          <Button variant="danger" onClick={resetAnalytics}>Clear visitor history</Button>
        </div>
      </Card>
      {dialog}
    </div>
  );
}
