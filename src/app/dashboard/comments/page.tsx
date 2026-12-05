"use client";
import toast from "react-hot-toast";
import { FiEye, FiEyeOff, FiTrash2, FiMessageSquare } from "react-icons/fi";
import { api, WEBSITE_URL } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { Badge, Button, Empty, ErrorBox, PageHeader, Spinner, useConfirm } from "@/components/ui";

interface Comment {
  id: string;
  name: string;
  text: string;
  approved: boolean;
  createdAt: string;
  blog: { _id: string; title: string; slug: string } | null;
}

export default function CommentsPage() {
  const { data, setData, loading, error, reload } = useApi<Comment[]>("/comments");
  const { confirm, dialog } = useConfirm();
  const list = data || [];

  const toggle = async (c: Comment) => {
    try {
      await api(`/comments/${c.id}`, { method: "PATCH", body: { approved: !c.approved } });
      setData(list.map((x) => (x.id === c.id ? { ...x, approved: !c.approved } : x)));
      toast.success(c.approved ? "Comment hidden" : "Comment visible");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const remove = async (c: Comment) => {
    if (!(await confirm("Delete this comment permanently?"))) return;
    try {
      await api(`/comments/${c.id}`, { method: "DELETE" });
      setData(list.filter((x) => x.id !== c.id));
      toast.success("Comment deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div>
      <PageHeader icon={FiMessageSquare} title="Comments" description="Comments readers left on your blog posts. Hide spam or delete it." />
      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : list.length === 0 ? (
        <Empty title="No comments yet" />
      ) : (
        <ul className="space-y-3">
          {list.map((c) => (
            <li key={c.id} className={`rounded-xl border border-slate-200 bg-white p-4 ${c.approved ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">{c.name}</span>
                  {!c.approved && <Badge color="amber">Hidden</Badge>}
                  <span className="text-xs text-slate-500">{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" onClick={() => toggle(c)} title={c.approved ? "Hide" : "Show"}>{c.approved ? <FiEyeOff /> : <FiEye />}{c.approved ? "Hide" : "Show"}</Button>
                  <Button variant="ghost" className="text-red-600" onClick={() => remove(c)}><FiTrash2 /> Delete</Button>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{c.text}</p>
              {c.blog && (
                <a href={`${WEBSITE_URL}/blog/${c.blog.slug || c.blog._id}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-brand-600 hover:underline">
                  on “{c.blog.title}”
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {dialog}
    </div>
  );
}
