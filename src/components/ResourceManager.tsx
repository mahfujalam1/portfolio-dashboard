"use client";
import { ReactNode, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiArrowUp, FiArrowDown, FiEye, FiEyeOff } from "react-icons/fi";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { Badge, Button, cleanValues, Empty, ErrorBox, FieldDef, FormGrid, Modal, PageHeader, Spinner, useConfirm } from "./ui";

export type Item = Record<string, unknown> & { id: string; order?: number; visible?: boolean };

export interface ResourceConfig {
  endpoint: string; // e.g. "/project"
  title: string;
  singular: string;
  description?: string;
  icon?: React.ElementType;
  fields: FieldDef[];
  defaults?: Record<string, unknown>;
  summary: (item: Item) => { title: ReactNode; subtitle?: ReactNode; image?: string; color?: string; badge?: ReactNode };
  /** optional grouping (e.g. skills by row) */
  groupBy?: { key: string; label: (v: unknown) => string };
}

export default function ResourceManager({ config }: { config: ResourceConfig }) {
  const { data, setData, loading, error, reload } = useApi<Item[]>(config.endpoint);
  const [editing, setEditing] = useState<Item | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const { confirm, dialog } = useConfirm();

  const items = useMemo(() => data || [], [data]);

  const groups = useMemo(() => {
    if (!config.groupBy) return [{ key: "all", label: "", items }];
    const map = new Map<string, Item[]>();
    items.forEach((it) => {
      const k = String(it[config.groupBy!.key] ?? "");
      map.set(k, [...(map.get(k) || []), it]);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, list]) => ({ key: k, label: config.groupBy!.label(k), items: list }));
  }, [items, config.groupBy]);

  const openNew = () => {
    setEditing({ id: "" });
    setValues({ visible: true, ...(config.defaults || {}) });
  };
  const openEdit = (item: Item) => {
    setEditing(item);
    setValues({ ...item });
  };
  const close = () => { setEditing(null); setValues({}); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const body = cleanValues(config.fields, values);
      if (editing.id) {
        await api(`${config.endpoint}/${editing.id}`, { method: "PATCH", body });
        toast.success(`${config.singular} updated`);
      } else {
        await api(config.endpoint, { method: "POST", body });
        toast.success(`${config.singular} added`);
      }
      close();
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: Item) => {
    if (!(await confirm(`Delete this ${config.singular.toLowerCase()}? This cannot be undone.`))) return;
    try {
      await api(`${config.endpoint}/${item.id}`, { method: "DELETE" });
      setData(items.filter((i) => i.id !== item.id));
      toast.success("Deleted");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const toggleVisible = async (item: Item) => {
    const visible = item.visible === false;
    setData(items.map((i) => (i.id === item.id ? { ...i, visible } : i)));
    try {
      await api(`${config.endpoint}/${item.id}`, { method: "PATCH", body: { visible } });
    } catch (err) {
      toast.error((err as Error).message);
      reload();
    }
  };

  const move = async (list: Item[], index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const reordered = [...list];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    // full order = every group in display order, with this group replaced
    const all = groups.flatMap((g) => (g.items === list ? reordered : g.items));
    setData(all);
    try {
      await api(`${config.endpoint}/reorder`, { method: "PATCH", body: { ids: all.map((i) => i.id) } });
    } catch (err) {
      toast.error((err as Error).message);
      reload();
    }
  };

  return (
    <div>
      <PageHeader
        icon={config.icon}
        title={config.title}
        description={config.description}
        actions={<Button onClick={openNew}><FiPlus /> Add {config.singular.toLowerCase()}</Button>}
      />

      {loading && !data ? <Spinner /> : error ? <ErrorBox message={error} onRetry={reload} /> : items.length === 0 ? (
        <Empty title={`No ${config.title.toLowerCase()} yet`}>
          Click &ldquo;Add {config.singular.toLowerCase()}&rdquo; — or import the default content from Settings.
        </Empty>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <div key={g.key}>
              {g.label && <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{g.label}</h2>}
              <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
                {g.items.map((item, idx) => {
                  const s = config.summary(item);
                  const hidden = item.visible === false;
                  return (
                    <li key={item.id} className={`flex items-center gap-3 px-4 py-3 ${hidden ? "bg-slate-50" : ""}`}>
                      <div className="flex flex-col">
                        <button className="rounded p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30" disabled={idx === 0} onClick={() => move(g.items, idx, -1)} aria-label="Move up"><FiArrowUp size={14} /></button>
                        <button className="rounded p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30" disabled={idx === g.items.length - 1} onClick={() => move(g.items, idx, 1)} aria-label="Move down"><FiArrowDown size={14} /></button>
                      </div>
                      {s.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.image} alt="" className="h-10 w-10 flex-shrink-0 rounded-lg border border-slate-200 object-cover" />
                      ) : s.color ? (
                        <span className="h-10 w-10 flex-shrink-0 rounded-lg border border-slate-200" style={{ background: s.color }} />
                      ) : null}
                      <div className={`min-w-0 flex-1 ${hidden ? "opacity-50" : ""}`}>
                        <p className="truncate text-sm font-medium text-slate-900">{s.title || <em className="text-slate-400">Untitled</em>}</p>
                        {s.subtitle && <p className="truncate text-xs text-slate-500">{s.subtitle}</p>}
                      </div>
                      {hidden && <Badge>Hidden</Badge>}
                      {s.badge}
                      <div className="flex flex-shrink-0 items-center gap-1">
                        <Button variant="ghost" onClick={() => toggleVisible(item)} title={hidden ? "Show on website" : "Hide from website"} aria-label="Toggle visibility">
                          {hidden ? <FiEyeOff /> : <FiEye />}
                        </Button>
                        <Button variant="ghost" onClick={() => openEdit(item)} aria-label="Edit"><FiEdit2 /></Button>
                        <Button variant="ghost" className="text-red-600" onClick={() => remove(item)} aria-label="Delete"><FiTrash2 /></Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={close} title={editing?.id ? `Edit ${config.singular.toLowerCase()}` : `Add ${config.singular.toLowerCase()}`} wide>
        <form onSubmit={save}>
          <FormGrid fields={config.fields} values={values} onChange={(name, v) => setValues((s) => ({ ...s, [name]: v }))} />
          <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing?.id ? "Save changes" : `Add ${config.singular.toLowerCase()}`}</Button>
          </div>
        </form>
      </Modal>
      {dialog}
    </div>
  );
}
