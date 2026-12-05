"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiSave, FiUser } from "react-icons/fi";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { Button, Card, cleanValues, ErrorBox, FieldDef, FormGrid, PageHeader, Spinner } from "@/components/ui";

const TECH_ICON_OPTIONS = [
  ["", "— Choose —"], ["aws", "AWS"], ["docker", "Docker"], ["cicd", "CI/CD (GitHub Actions)"], ["jenkins", "Jenkins"],
  ["kubernetes", "Kubernetes"], ["gcp", "Google Cloud"], ["azure", "Azure"], ["vercel", "Vercel"], ["linux", "Linux"],
  ["nginx", "Nginx"], ["git", "Git"], ["nextjs", "Next.js"], ["react", "React"], ["typescript", "TypeScript"],
  ["nodejs", "Node.js"], ["express", "Express"], ["mongodb", "MongoDB"], ["postgresql", "PostgreSQL"], ["redis", "Redis"],
  ["graphql", "GraphQL"], ["prisma", "Prisma"], ["firebase", "Firebase"], ["tailwind", "Tailwind CSS"], ["jest", "Jest"], ["figma", "Figma"],
].map(([value, label]) => ({ value, label }));

// keep in sync with portfolio-website/src/lib/theme.ts
const PRIMARY_OPTIONS = [
  { value: "teal", label: "Teal (recommended)", colors: ["#2dd4bf", "#0d9488"] },
  { value: "cyan", label: "Electric cyan", colors: ["#00d4ff", "#0891b2"] },
  { value: "emerald", label: "Emerald", colors: ["#34d399", "#059669"] },
  { value: "sky", label: "Sky blue", colors: ["#38bdf8", "#0284c7"] },
  { value: "violet", label: "Violet", colors: ["#a78bfa", "#7c3aed"] },
  { value: "amber", label: "Amber", colors: ["#fbbf24", "#d97706"] },
  { value: "rose", label: "Rose", colors: ["#fb7185", "#e11d48"] },
];
const BACKGROUND_OPTIONS = [
  { value: "midnight", label: "Midnight navy (recommended)", colors: ["#0b1120", "#121a2e"] },
  { value: "slate", label: "Deep slate", colors: ["#0f141c", "#18202c"] },
  { value: "plum", label: "Dark plum", colors: ["#0f0b1a", "#1a1329"] },
  { value: "black", label: "Pure black", colors: ["#05060b", "#10121b"] },
];

const sections:{ title: string; fields: FieldDef[] }[] = [
  {
    title: "Hero",
    fields: [
      { name: "name", label: "Full name", required: true },
      { name: "title", label: "Main title", placeholder: "Full Stack Developer" },
      { name: "subtitle", label: "Subtitle", placeholder: "MERN Stack Engineer" },
      { name: "experienceBadge", label: "Floating badge", placeholder: "1+ yr exp" },
      { name: "tagline", label: "Tagline", full: true },
      { name: "heroTitles", label: "Typing animation titles", type: "list", help: "One title per line" },
      { name: "availableForWork", label: "Show “available” badge", type: "toggle" },
      { name: "availabilityText", label: "Availability text", placeholder: "Available for opportunities" },
      { name: "heroImage", label: "Hero photo", type: "image" },
      {
        name: "heroSkills",
        label: "Tech logos under your headline",
        type: "objectList",
        help: "Shown as logo + name chips under “I build web apps using”. Pick a logo, or upload your own.",
        fields: [
          { name: "name", label: "Name (shown on hover)", placeholder: "e.g. AWS" },
          { name: "icon", label: "Logo", type: "select", options: TECH_ICON_OPTIONS },
          { name: "image", label: "Custom logo (optional)", type: "image", full: true },
        ],
      },
    ],
  },
  {
    title: "Website colours",
    fields: [
      { name: "themePrimary", label: "Primary colour", type: "swatch", options: PRIMARY_OPTIONS, help: "Used for headings, buttons, links and highlights." },
      { name: "themeBackground", label: "Background", type: "swatch", options: BACKGROUND_OPTIONS, help: "All backgrounds keep text at a comfortable reading contrast." },
    ],
  },
  {
    title: "Resume / CV",
    fields: [
      { name: "resumeUrl", label: "CV link", type: "url", full: true, help: "Google Drive / Dropbox / PDF link. Every click on “Download CV” / “Resume” is counted in Analytics." },
    ],
  },
  {
    title: "About",
    fields: [
      { name: "bio", label: "Bio", type: "textarea" },
      { name: "bioExtended", label: "Second paragraph", type: "textarea" },
      { name: "aboutImage", label: "About photo", type: "image" },
      {
        name: "stats", label: "Stats", type: "objectList",
        fields: [{ name: "value", label: "Value", placeholder: "10+" }, { name: "label", label: "Label", placeholder: "Projects Built" }],
      },
      {
        name: "languages", label: "Languages", type: "objectList",
        fields: [{ name: "name", label: "Language" }, { name: "level", label: "Level", placeholder: "Fluent" }],
      },
      {
        name: "certifications", label: "Certifications", type: "objectList",
        fields: [
          { name: "title", label: "Title" },
          { name: "issuer", label: "Issuer" },
          { name: "year", label: "Year" },
          { name: "link", label: "Certificate link", type: "url" },
          { name: "description", label: "Description", full: true },
        ],
      },
    ],
  },
  {
    title: "Contact & social",
    fields: [
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone" },
      { name: "whatsapp", label: "WhatsApp number", placeholder: "+8801XXXXXXXXX" },
      { name: "location", label: "Location" },
      { name: "github", label: "GitHub", type: "url" },
      { name: "linkedin", label: "LinkedIn", type: "url" },
      { name: "facebook", label: "Facebook", type: "url" },
      { name: "twitter", label: "X / Twitter", type: "url" },
    ],
  },
  {
    title: "SEO (Google & link previews)",
    fields: [
      { name: "seoTitle", label: "Page title", full: true },
      { name: "seoDescription", label: "Description", type: "textarea", rows: 3 },
    ],
  },
];

const allFields = sections.flatMap((s) => s.fields);

export default function ProfilePage() {
  const { data, loading, error, reload } = useApi<Record<string, unknown> | null>("/profile");
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (data !== null || !loading) setValues({ themePrimary: "teal", themeBackground: "midnight", ...(data || { availableForWork: true }) });
  }, [data, loading]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onChange = (name: string, v: unknown) => {
    setValues((s) => ({ ...s, [name]: v }));
    setDirty(true);
  };

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const saved = await api<Record<string, unknown>>("/profile", { method: "PUT", body: cleanValues(allFields, values) });
      setValues(saved);
      setDirty(false);
      toast.success("Profile saved — the website updates within ~30 seconds");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <form onSubmit={save}>
      <PageHeader
        icon={FiUser}
        title="Profile & About"
        description="Everything in the hero, about and contact sections of your website."
        actions={<Button type="submit" loading={saving} disabled={!dirty}><FiSave /> Save changes</Button>}
      />
      {!data && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          No profile saved yet — the website is currently showing its built-in default content. Fill this in and save, or import the defaults from Settings.
        </p>
      )}
      <div className="space-y-6">
        {sections.map((s) => (
          <Card key={s.title} title={s.title}>
            <FormGrid fields={s.fields} values={values} onChange={onChange} />
          </Card>
        ))}
      </div>
      <div className="sticky bottom-4 mt-6 flex justify-end">
        <Button type="submit" loading={saving} disabled={!dirty} className="shadow-lg"><FiSave /> Save changes</Button>
      </div>
    </form>
  );
}
