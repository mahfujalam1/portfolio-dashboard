"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiMail, FiTrash2, FiCheck, FiInbox } from "react-icons/fi";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { Badge, Button, Empty, ErrorBox, PageHeader, Spinner, useConfirm, cx } from "@/components/ui";

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function MessagesPage() {
  const { data, setData, loading, error, reload } = useApi<Message[]>("/messages");
  const [openId, setOpenId] = useState<string | null>(null);
  const { confirm, dialog } = useConfirm();
  const list = data || [];
  const unread = list.filter((m) => !m.read).length;

  const setRead = async (m: Message, read: boolean) => {
    setData(list.map((x) => (x.id === m.id ? { ...x, read } : x)));
    try {
      await api(`/messages/${m.id}`, { method: "PATCH", body: { read } });
    } catch (e) {
      toast.error((e as Error).message);
      reload();
    }
  };

  const open = (m: Message) => {
    setOpenId(openId === m.id ? null : m.id);
    if (!m.read) setRead(m, true);
  };

  const remove = async (m: Message) => {
    if (!(await confirm(`Delete the message from ${m.name}?`))) return;
    try {
      await api(`/messages/${m.id}`, { method: "DELETE" });
      setData(list.filter((x) => x.id !== m.id));
      toast.success("Message deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div>
      <PageHeader icon={FiInbox} title="Messages" description={`Sent from the contact form on your website${unread ? ` · ${unread} unread` : ""}.`} />
      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : list.length === 0 ? (
        <Empty title="No messages yet">When someone uses the contact form, it shows up here.</Empty>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {list.map((m) => (
            <li key={m.id}>
              <button onClick={() => open(m)} className={cx("flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50", !m.read && "bg-brand-50/50")}>
                <span className={cx("mt-1.5 h-2 w-2 flex-shrink-0 rounded-full", m.read ? "bg-transparent" : "bg-brand-600")} aria-hidden />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className={cx("truncate text-sm", m.read ? "text-slate-700" : "font-semibold text-slate-900")}>{m.name} <span className="font-normal text-slate-500">&lt;{m.email}&gt;</span></span>
                    <span className="flex-shrink-0 text-xs text-slate-500">{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="truncate text-sm text-slate-600">{m.subject || <em>No subject</em>} — {m.message}</p>
                </div>
              </button>
              {openId === m.id && (
                <div className="border-t border-slate-100 bg-slate-50 px-9 py-4">
                  {m.subject && <p className="mb-2 font-medium text-slate-900">{m.subject}</p>}
                  <p className="whitespace-pre-line text-sm text-slate-700">{m.message}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message"}`)}`}>
                      <Button><FiMail /> Reply by email</Button>
                    </a>
                    <Button variant="secondary" onClick={() => setRead(m, !m.read)}><FiCheck /> Mark as {m.read ? "unread" : "read"}</Button>
                    <Button variant="ghost" className="text-red-600" onClick={() => remove(m)}><FiTrash2 /> Delete</Button>
                    {!m.read && <Badge color="indigo">New</Badge>}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {dialog}
    </div>
  );
}
