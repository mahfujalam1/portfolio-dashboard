"use client";
import { ReactNode, useEffect, useRef, useState } from "react";
import { FiLoader, FiUploadCloud, FiX, FiPlus, FiTrash2, FiArrowUp, FiArrowDown } from "react-icons/fi";
import toast from "react-hot-toast";
import { uploadImage } from "@/lib/upload";

/* ------------------------------------------------------------------ basics */

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnVariant = "primary" | "secondary" | "danger" | "ghost";
const btnStyles: Record<BtnVariant, string> = {
  primary: "bg-brand-600 text-white shadow-sm shadow-brand-600/20 hover:bg-brand-700 disabled:bg-brand-300 disabled:shadow-none",
  secondary: "bg-white text-slate-700 border border-slate-200 shadow-card hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50",
  danger: "bg-red-600 text-white shadow-sm hover:bg-red-700 disabled:bg-red-300",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50",
};

export function Button({
  children, variant = "primary", loading, className, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all active:scale-[0.98] disabled:cursor-not-allowed",
        btnStyles[variant],
        className
      )}
    >
      {loading && <FiLoader className="animate-spin" />}
      {children}
    </button>
  );
}

export function Card({ children, className, title, subtitle, actions, icon: Icon, flush }: {
  children: ReactNode; className?: string; title?: ReactNode; subtitle?: ReactNode; actions?: ReactNode; icon?: React.ElementType; flush?: boolean;
}) {
  return (
    <section className={cx("animate-fade-up rounded-2xl border border-slate-200/80 bg-white shadow-card", className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-1 pt-4">
          <div className="flex items-center gap-2.5">
            {Icon && <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><Icon size={14} /></span>}
            <div>
              <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
              {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>
          {actions}
        </div>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, description, actions, icon: Icon }: { title: string; description?: ReactNode; actions?: ReactNode; icon?: React.ElementType }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="mt-0.5 hidden h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-md shadow-brand-500/25 sm:flex">
            <Icon size={18} />
          </span>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const TONES = {
  brand: "bg-brand-50 text-brand-600 ring-brand-100",
  cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  rose: "bg-rose-50 text-rose-600 ring-rose-100",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
} as const;
export type Tone = keyof typeof TONES;

export function IconChip({ icon: Icon, tone = "brand", size = "md" }: { icon: React.ElementType; tone?: Tone; size?: "sm" | "md" }) {
  return (
    <span className={cx("inline-flex flex-shrink-0 items-center justify-center rounded-xl ring-1", TONES[tone], size === "md" ? "h-10 w-10" : "h-8 w-8")}>
      <Icon size={size === "md" ? 18 : 15} />
    </span>
  );
}

/** Letter avatar with a stable colour per name. */
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const palette = ["#5b4ee9", "#0891b2", "#059669", "#d97706", "#e11d48", "#7c3aed", "#0284c7"];
  let h = 0;
  for (const c of name || "?") h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const initials = (name || "?").replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  return (
    <span className="inline-flex flex-shrink-0 items-center justify-center rounded-xl font-semibold text-white" style={{ width: size, height: size, background: palette[h % palette.length], fontSize: size * 0.38 }}>
      {initials}
    </span>
  );
}

export function Segmented<T extends string | number>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; label: string }) {
  return (
    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-card" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value}
          className={cx("rounded-lg px-3 py-1.5 text-sm font-medium transition-colors", value === o.value ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
      <FiLoader className="animate-spin" /> {label}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center justify-between gap-3">
      <span>{message}</span>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Retry</Button>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center">
      <div className="mx-auto mb-3 h-10 w-10 rounded-xl bg-brand-gradient opacity-80" aria-hidden />
      <p className="font-semibold text-slate-800">{title}</p>
      {children && <div className="mt-2 text-sm text-slate-500">{children}</div>}
    </div>
  );
}

export function Badge({ children, color = "slate" }: { children: ReactNode; color?: "slate" | "green" | "amber" | "red" | "indigo" }) {
  const map = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-green-100 text-green-800",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-red-100 text-red-700",
    indigo: "bg-brand-100 text-brand-700",
  };
  return <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", map[color])}>{children}</span>;
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-950/60 p-4 backdrop-blur-sm sm:p-8" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx("animate-fade-up relative w-full rounded-2xl bg-white shadow-2xl", wide ? "max-w-3xl" : "max-w-lg")}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close"><FiX /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/** Small confirm dialog: const confirm = useConfirm(); if (await confirm("Delete?")) ... */
export function useConfirm() {
  const [state, setState] = useState<{ message: string; resolve: (v: boolean) => void } | null>(null);
  const confirm = (message: string) => new Promise<boolean>((resolve) => setState({ message, resolve }));
  const close = (v: boolean) => { state?.resolve(v); setState(null); };
  const dialog = (
    <Modal open={!!state} onClose={() => close(false)} title="Please confirm">
      <p className="text-sm text-slate-600">{state?.message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={() => close(false)}>Cancel</Button>
        <Button variant="danger" onClick={() => close(true)}>Confirm</Button>
      </div>
    </Modal>
  );
  return { confirm, dialog };
}

/* ------------------------------------------------------------------ fields */

export type FieldType =
  | "text" | "textarea" | "markdown" | "url" | "email" | "number" | "color"
  | "image" | "images" | "list" | "tags" | "toggle" | "select" | "objectList" | "swatch";

export interface FieldDef {
  name: string;
  label: string;
  type?: FieldType;
  placeholder?: string;
  help?: string;
  required?: boolean;
  options?: { value: string | number; label: string; colors?: string[] }[];
  fields?: FieldDef[]; // for objectList
  full?: boolean; // span both columns
  rows?: number;
}

const inputCls = "block w-full rounded-xl border border-slate-200 bg-white shadow-card px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";

export function Label({ htmlFor, children, required }: { htmlFor?: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
      {children}{required && <span className="text-red-500"> *</span>}
    </label>
  );
}

export function ImageInput({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadImage(file));
      toast.success("Image uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div
      className="flex items-start gap-3"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}
    >
      <div className="relative flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <FiUploadCloud className="text-2xl text-slate-400" />
        )}
        {uploading && <div className="absolute inset-0 flex items-center justify-center bg-white/70"><FiLoader className="animate-spin" /></div>}
      </div>
      <div className="flex-1 space-y-2">
        <input id={id} type="url" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="Paste an image URL or upload →" className={inputCls} />
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()} loading={uploading}>
            <FiUploadCloud /> Upload
          </Button>
          {value && <Button type="button" variant="ghost" onClick={() => onChange("")}>Remove</Button>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
    </div>
  );
}

function ImagesInput({ value, onChange, id }: { value: string[]; onChange: (v: string[]) => void; id: string }) {
  const list = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-3">
      {list.map((url, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="flex-1"><ImageInput id={`${id}-${i}`} value={url} onChange={(v) => onChange(list.map((u, j) => (j === i ? v : u)))} /></div>
          <Button type="button" variant="ghost" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove image"><FiTrash2 /></Button>
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={() => onChange([...list, ""])}><FiPlus /> Add image</Button>
    </div>
  );
}

function ObjectListInput({ field, value, onChange }: { field: FieldDef; value: Record<string, unknown>[]; onChange: (v: Record<string, unknown>[]) => void }) {
  const list = Array.isArray(value) ? value : [];
  const sub = field.fields || [];
  const update = (i: number, key: string, v: unknown) => onChange(list.map((row, j) => (j === i ? { ...row, [key]: v } : row)));
  const move = (i: number, d: number) => {
    const next = [...list];
    const [row] = next.splice(i, 1);
    next.splice(i + d, 0, row);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {list.map((row, i) => (
        <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {sub.map((f) => (
              <div key={f.name} className={f.full ? "sm:col-span-2" : ""}>
                <Label htmlFor={`${field.name}-${i}-${f.name}`}>{f.label}</Label>
                <FieldInput id={`${field.name}-${i}-${f.name}`} field={f} value={row[f.name]} onChange={(v) => update(i, f.name, v)} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-end gap-1">
            <Button type="button" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><FiArrowUp /></Button>
            <Button type="button" variant="ghost" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><FiArrowDown /></Button>
            <Button type="button" variant="ghost" className="text-red-600" onClick={() => onChange(list.filter((_, j) => j !== i))}><FiTrash2 /> Remove</Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={() => onChange([...list, {}])}><FiPlus /> Add {field.label.toLowerCase().replace(/s$/, "")}</Button>
    </div>
  );
}

export function FieldInput({ field, value, onChange, id }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; id: string }) {
  const t = field.type || "text";
  const str = value == null ? "" : String(value);

  switch (t) {
    case "textarea":
    case "markdown":
      return (
        <textarea
          id={id}
          value={str}
          onChange={(e) => onChange(e.target.value)}
          rows={field.rows || (t === "markdown" ? 18 : 4)}
          placeholder={field.placeholder}
          required={field.required}
          className={cx(inputCls, t === "markdown" && "font-mono text-[13px] leading-relaxed")}
        />
      );
    case "number":
      return <input id={id} type="number" value={str} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} placeholder={field.placeholder} required={field.required} className={inputCls} />;
    case "color":
      return (
        <div className="flex items-center gap-2">
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(str) ? str : "#00d4ff"} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-0.5" aria-label={field.label} />
          <input id={id} type="text" value={str} onChange={(e) => onChange(e.target.value)} placeholder="#00d4ff" className={inputCls} />
        </div>
      );
    case "image":
      return <ImageInput id={id} value={str} onChange={onChange} />;
    case "images":
      return <ImagesInput id={id} value={value as string[]} onChange={onChange} />;
    case "list":
      return (
        <textarea
          id={id}
          value={Array.isArray(value) ? value.join("\n") : str}
          onChange={(e) => onChange(e.target.value.split("\n"))}
          rows={field.rows || 4}
          placeholder={field.placeholder || "One item per line"}
          className={inputCls}
        />
      );
    case "tags":
      return (
        <input
          id={id}
          type="text"
          value={Array.isArray(value) ? value.join(", ") : str}
          onChange={(e) => onChange(e.target.value.split(","))}
          placeholder={field.placeholder || "Comma separated, e.g. React, Node.js"}
          className={inputCls}
        />
      );
    case "toggle":
      return (
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={Boolean(value)}
          onClick={() => onChange(!value)}
          className={cx("relative inline-flex h-6 w-11 items-center rounded-full transition-colors", value ? "bg-brand-600" : "bg-slate-300")}
        >
          <span className={cx("inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform", value ? "translate-x-5" : "translate-x-0.5")} />
        </button>
      );
    case "swatch":
      return (
        <div id={id} role="radiogroup" aria-label={field.label} className="flex flex-wrap gap-2">
          {field.options?.map((o) => {
            const active = String(o.value) === str;
            return (
              <button key={String(o.value)} type="button" role="radio" aria-checked={active} onClick={() => onChange(o.value)}
                className={cx("flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition",
                  active ? "border-brand-500 bg-brand-50 font-medium text-brand-800 ring-4 ring-brand-500/10" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300")}>
                <span className="flex -space-x-1.5">
                  {(o.colors || []).map((c, i) => <span key={i} className="h-5 w-5 rounded-full border-2 border-white shadow-sm" style={{ background: c }} />)}
                </span>
                {o.label}
              </button>
            );
          })}
        </div>
      );
    case "select":
      return (
        <select id={id} value={str} onChange={(e) => {
          const opt = field.options?.find((o) => String(o.value) === e.target.value);
          onChange(opt ? opt.value : e.target.value);
        }} className={inputCls}>
          {field.options?.map((o) => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
        </select>
      );
    case "objectList":
      return <ObjectListInput field={field} value={value as Record<string, unknown>[]} onChange={onChange} />;
    default:
      return <input id={id} type={t === "url" ? "url" : t === "email" ? "email" : "text"} value={str} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} required={field.required} className={inputCls} />;
  }
}

/** Trims list/tags fields and drops empty entries before saving. */
export function cleanValues(fields: FieldDef[], values: Record<string, unknown>) {
  const out: Record<string, unknown> = { ...values };
  for (const f of fields) {
    const v = out[f.name];
    if ((f.type === "list" || f.type === "tags" || f.type === "images") && Array.isArray(v)) {
      out[f.name] = v.map((s) => String(s).trim()).filter(Boolean);
    }
    if (f.type === "objectList" && Array.isArray(v)) {
      out[f.name] = v.filter((row) => Object.values(row || {}).some((x) => String(x ?? "").trim()));
    }
  }
  return out;
}

export function FormGrid({ fields, values, onChange }: { fields: FieldDef[]; values: Record<string, unknown>; onChange: (name: string, v: unknown) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const full = f.full ?? ["textarea", "markdown", "list", "images", "objectList", "image", "swatch"].includes(f.type || "text");
        return (
          <div key={f.name} className={full ? "sm:col-span-2" : ""}>
            {f.type === "toggle" ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
                <div>
                  <span className="text-sm font-medium text-slate-700">{f.label}</span>
                  {f.help && <p className="text-xs text-slate-500">{f.help}</p>}
                </div>
                <FieldInput id={`f-${f.name}`} field={f} value={values[f.name]} onChange={(v) => onChange(f.name, v)} />
              </div>
            ) : (
              <>
                <Label htmlFor={`f-${f.name}`} required={f.required}>{f.label}</Label>
                <FieldInput id={`f-${f.name}`} field={f} value={values[f.name]} onChange={(v) => onChange(f.name, v)} />
                {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
