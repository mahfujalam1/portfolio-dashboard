export const ago = (iso?: string | null) => {
  if (!iso) return "—";
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 45) return "just now";
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

export const dateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";

/** "BD" -> 🇧🇩 */
export const flag = (cc?: string) =>
  cc && /^[a-z]{2}$/i.test(cc)
    ? String.fromCodePoint(...cc.toUpperCase().split("").map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
    : "";

export const place = (v: { city?: string; region?: string; country?: string }) =>
  [v.city, v.country].filter(Boolean).join(", ");

export type OrgType = "company" | "isp" | "hosting" | "education" | "unknown";

export const ORG_META: Record<OrgType, { label: string; color: "green" | "slate" | "amber" | "indigo" }> = {
  company: { label: "Company", color: "green" },
  education: { label: "University", color: "indigo" },
  isp: { label: "Home / mobile ISP", color: "slate" },
  hosting: { label: "Cloud / VPN", color: "amber" },
  unknown: { label: "Unknown network", color: "slate" },
};

export const EVENT_LABEL: Record<string, string> = {
  pageview: "Visited",
  blog_view: "Read blog",
  cv_download: "Downloaded CV",
  project_click: "Opened project",
  blog_like: "Liked blog",
  blog_share: "Shared blog",
  blog_comment: "Commented",
  contact: "Sent a message",
  social_click: "Opened social link",
};
