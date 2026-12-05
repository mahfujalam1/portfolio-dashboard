"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiArrowLeft, FiExternalLink, FiSave } from "react-icons/fi";
import { api, WEBSITE_URL } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { Badge, Button, Card, cleanValues, ErrorBox, FieldDef, FormGrid, PageHeader, Spinner } from "./ui";

const GRADIENTS = [
  { value: "from-cyan-900 via-blue-900 to-brand-900", label: "Cyan → Indigo" },
  { value: "from-purple-900 via-violet-900 to-brand-900", label: "Purple → Indigo" },
  { value: "from-green-900 via-emerald-900 to-teal-900", label: "Green → Teal" },
  { value: "from-orange-900 via-red-900 to-rose-900", label: "Orange → Rose" },
  { value: "from-sky-900 via-cyan-900 to-teal-900", label: "Sky → Teal" },
  { value: "from-pink-900 via-rose-900 to-red-900", label: "Pink → Red" },
  { value: "from-slate-800 via-slate-900 to-black", label: "Dark slate" },
];

const mainFields: FieldDef[] = [
  { name: "title", label: "Title", required: true, full: true },
  { name: "description", label: "Short description (excerpt)", type: "textarea", rows: 3, help: "Shown on the blog cards and in Google / link previews." },
  {
    name: "content", label: "Content (Markdown)", type: "markdown",
    help: "Supports # headings, **bold**, *italic*, `code`, ``` code blocks ```, - lists, > quotes, [links](https://…) and ![images](https://…).",
  },
];

const sideFields: FieldDef[] = [
  { name: "published", label: "Published", type: "toggle", help: "Drafts are hidden from the website" },
  { name: "featured", label: "Featured", type: "toggle", help: "Shown as the big card on top" },
  { name: "tags", label: "Tags", type: "tags", full: true },
  { name: "slug", label: "URL slug", full: true, help: "Leave empty to generate from the title" },
  { name: "author", label: "Author", full: true },
  { name: "readTime", label: "Read time", full: true, placeholder: "Auto, e.g. 6 min read" },
  { name: "publishedAt", label: "Publish date", full: true, placeholder: "YYYY-MM-DD" },
];

const coverFields: FieldDef[] = [
  { name: "coverImage", label: "Cover image", type: "image", help: "Optional — without an image the gradient + pattern below is used." },
  { name: "coverGradient", label: "Gradient", type: "select", options: GRADIENTS, full: true },
  { name: "coverPattern", label: "Pattern", type: "select", full: true, options: ["grid", "dots", "lines", "none"].map((v) => ({ value: v, label: v })) },
  { name: "accentColor", label: "Accent color", type: "color", full: true },
];

const allFields = [...mainFields, ...sideFields, ...coverFields];

type Blog = Record<string, unknown> & { id?: string; slug?: string; viewCount?: number; uniqueViewCount?: number; likeCount?: number; commentCount?: number; shareCount?: number };

const NEW_BLOG: Blog = {
  published: true,
  featured: false,
  tags: [],
  coverGradient: GRADIENTS[0].value,
  coverPattern: "grid",
  accentColor: "#00d4ff",
  author: "Mahfuj Alam",
};

export default function BlogEditor({ id }: { id?: string }) {
  const router = useRouter();
  const { data, loading, error, reload } = useApi<Blog>(id ? `/blog/${id}` : null);
  const [values, setValues] = useState<Blog>(NEW_BLOG);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setValues({
        ...data,
        publishedAt: data.publishedAt ? String(data.publishedAt).slice(0, 10) : "",
        slug: data.slug === data.id ? "" : data.slug,
      });
    }
  }, [data]);

  const onChange = (name: string, v: unknown) => setValues((s) => ({ ...s, [name]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = cleanValues(allFields, values) as Blog;
      if (!body.slug) delete body.slug;
      if (!body.publishedAt) delete body.publishedAt;
      if (!body.readTime) body.readTime = "";
      if (id) {
        const saved = await api<Blog>(`/blog/${id}`, { method: "PATCH", body });
        setValues({ ...saved, publishedAt: String(saved.publishedAt || "").slice(0, 10) });
        toast.success("Blog saved");
      } else {
        const created = await api<Blog>("/blog", { method: "POST", body });
        toast.success("Blog created");
        router.replace(`/dashboard/blogs/${created.id}`);
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (id && loading && !data) return <Spinner />;
  if (id && error) return <ErrorBox message={error} onRetry={reload} />;

  const slug = String(values.slug || data?.slug || "");

  return (
    <form onSubmit={save}>
      <Link href="/dashboard/blogs" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"><FiArrowLeft /> All blogs</Link>
      <PageHeader
        title={id ? "Edit blog" : "New blog"}
        actions={
          <>
            {id && slug && values.published !== false && (
              <a href={`${WEBSITE_URL}/blog/${slug}`} target="_blank" rel="noopener noreferrer">
                <Button type="button" variant="secondary"><FiExternalLink /> View</Button>
              </a>
            )}
            <Button type="submit" loading={saving}><FiSave /> {id ? "Save" : "Publish"}</Button>
          </>
        }
      />

      {id && data && (
        <div className="mb-6 flex flex-wrap gap-2">
          <Badge color="indigo">{data.viewCount || 0} views</Badge>
          <Badge color="indigo">{data.uniqueViewCount || 0} unique readers</Badge>
          <Badge>{data.likeCount || 0} likes</Badge>
          <Badge>{data.commentCount || 0} comments</Badge>
          <Badge>{data.shareCount || 0} shares</Badge>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card><FormGrid fields={mainFields} values={values} onChange={onChange} /></Card>
        </div>
        <div className="space-y-6">
          <Card title="Publishing"><FormGrid fields={sideFields} values={values} onChange={onChange} /></Card>
          <Card title="Cover"><FormGrid fields={coverFields} values={values} onChange={onChange} /></Card>
        </div>
      </div>
    </form>
  );
}
