"use client";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiExternalLink, FiFileText } from "react-icons/fi";
import { api, WEBSITE_URL } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { Badge, Button, Empty, ErrorBox, PageHeader, Spinner, useConfirm } from "@/components/ui";

interface Blog {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  featured: boolean;
  publishedAt: string;
  viewCount: number;
  uniqueViewCount: number;
  likeCount: number;
  commentCount: number;
  shareCount: number;
}

export default function BlogsPage() {
  const { data, setData, loading, error, reload } = useApi<Blog[]>("/blog");
  const { confirm, dialog } = useConfirm();
  const blogs = data || [];

  const remove = async (b: Blog) => {
    if (!(await confirm(`Delete “${b.title}”? Its comments and likes are deleted too.`))) return;
    try {
      await api(`/blog/${b.id}`, { method: "DELETE" });
      setData(blogs.filter((x) => x.id !== b.id));
      toast.success("Blog deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const totals = blogs.reduce(
    (t, b) => ({ views: t.views + (b.viewCount || 0), unique: t.unique + (b.uniqueViewCount || 0), likes: t.likes + (b.likeCount || 0), comments: t.comments + (b.commentCount || 0) }),
    { views: 0, unique: 0, likes: 0, comments: 0 }
  );

  return (
    <div>
      <PageHeader
        icon={FiFileText}
        title="Blogs"
        description={`${blogs.length} posts · ${totals.views.toLocaleString()} total views · ${totals.unique.toLocaleString()} unique readers · ${totals.likes} likes · ${totals.comments} comments`}
        actions={<Link href="/dashboard/blogs/new"><Button><FiPlus /> New blog</Button></Link>}
      />
      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : blogs.length === 0 ? (
        <Empty title="No blogs yet">Write your first post with “New blog”.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-3 py-3 text-right font-medium">Views</th>
                <th className="px-3 py-3 text-right font-medium">Unique</th>
                <th className="px-3 py-3 text-right font-medium">Likes</th>
                <th className="px-3 py-3 text-right font-medium">Comments</th>
                <th className="px-3 py-3 text-right font-medium">Shares</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blogs.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="max-w-md px-4 py-3">
                    <Link href={`/dashboard/blogs/${b.id}`} className="font-medium text-slate-900 hover:text-brand-600">{b.title}</Link>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      {b.published === false ? <Badge color="amber">Draft</Badge> : <Badge color="green">Published</Badge>}
                      {b.featured && <Badge color="indigo">Featured</Badge>}
                      {b.publishedAt && <span>{new Date(b.publishedAt).toLocaleDateString()}</span>}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{(b.viewCount || 0).toLocaleString()}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{(b.uniqueViewCount || 0).toLocaleString()}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{b.likeCount || 0}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{b.commentCount || 0}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{b.shareCount || 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {b.published !== false && (
                        <a href={`${WEBSITE_URL}/blog/${b.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Open on website"><FiExternalLink /></a>
                      )}
                      <Link href={`/dashboard/blogs/${b.id}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Edit"><FiEdit2 /></Link>
                      <button onClick={() => remove(b)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Delete"><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {dialog}
    </div>
  );
}
