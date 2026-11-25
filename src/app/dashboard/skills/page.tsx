"use client";
import { FiCpu } from "react-icons/fi";
import ResourceManager, { ResourceConfig } from "@/components/ResourceManager";

const ROWS = [
  { value: 1, label: "Row 1 — Frontend (scrolls right)" },
  { value: 2, label: "Row 2 — Backend (scrolls left)" },
  { value: 3, label: "Row 3 — Tools (scrolls right)" },
];

const config: ResourceConfig = {
  icon: FiCpu,
  endpoint: "/skills",
  title: "Skills",
  singular: "Skill",
  description: "The three scrolling rows in the “Tech Stack” section.",
  defaults: { row: 1, color: "#00d4ff", bg: "#0d1526" },
  groupBy: { key: "row", label: (v) => ROWS.find((r) => String(r.value) === String(v))?.label || "Row" },
  fields: [
    { name: "name", label: "Skill name", required: true, placeholder: "e.g. React.js" },
    { name: "abbr", label: "Short badge", placeholder: "e.g. Re (2 letters)" },
    { name: "row", label: "Row", type: "select", options: ROWS },
    { name: "color", label: "Text / border color", type: "color" },
    { name: "bg", label: "Card background", type: "color" },
    { name: "visible", label: "Show on website", type: "toggle" },
    { name: "image", label: "Icon (optional)", type: "image", help: "If set, the icon is shown instead of the short badge." },
  ],
  summary: (s) => ({
    title: String(s.name || ""),
    subtitle: String(s.abbr || ""),
    image: String(s.image || "") || undefined,
    color: String(s.color || ""),
  }),
};

export default function SkillsPage() {
  return <ResourceManager config={config} />;
}
