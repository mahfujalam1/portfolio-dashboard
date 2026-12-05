"use client";
import { FiCpu } from "react-icons/fi";
import ResourceManager, { ResourceConfig } from "@/components/ResourceManager";

const CATEGORIES = [
  { value: "Languages", label: "Languages" },
  { value: "Frontend", label: "Frontend" },
  { value: "Backend", label: "Backend" },
  { value: "Database", label: "Database" },
  { value: "Operating System", label: "Operating System" },
  { value: "Tools", label: "Tools" },
];

const LEVELS = [
  { value: "EXPERT", label: "EXPERT" },
  { value: "INTERMEDIATE", label: "INTERMEDIATE" },
  { value: "BEGINNER", label: "BEGINNER" },
  { value: "CURRENTLY USING", label: "CURRENTLY USING" },
  { value: "SYSTEM", label: "SYSTEM" },
];

const ROWS = [
  { value: 1, label: "Row 1 — Frontend" },
  { value: 2, label: "Row 2 — Backend" },
  { value: 3, label: "Row 3 — Tools" },
];

const config: ResourceConfig = {
  icon: FiCpu,
  endpoint: "/skills",
  title: "Skills / Stacks",
  singular: "Skill",
  description: "Manage technologies shown on the /stacks page by category and proficiency level.",
  defaults: { category: "Frontend", level: "EXPERT", row: 1, color: "#00d4ff", bg: "#0d1526" },
  groupBy: {
    key: "category",
    label: (v) => (v ? String(v) : "Auto-categorized (edit to assign section)"),
  },
  fields: [
    { name: "name", label: "Skill name", required: true, placeholder: "e.g. React.js" },
    { name: "category", label: "Section / Category", type: "select", options: CATEGORIES },
    { name: "level", label: "Proficiency / Badge", type: "select", options: LEVELS },
    { name: "abbr", label: "Short badge", placeholder: "e.g. Re (2 letters)" },
    { name: "row", label: "Legacy Row", type: "select", options: ROWS },
    { name: "color", label: "Text / border color", type: "color" },
    { name: "bg", label: "Card background", type: "color" },
    { name: "visible", label: "Show on website", type: "toggle" },
    { name: "image", label: "Icon (optional)", type: "image", help: "If set, the icon is shown instead of the short badge." },
  ],
  summary: (s) => ({
    title: String(s.name || ""),
    subtitle: [s.category, s.level].filter(Boolean).join(" · ") || String(s.abbr || ""),
    image: String(s.image || "") || undefined,
    color: String(s.color || ""),
  }),
};

export default function SkillsPage() {
  return <ResourceManager config={config} />;
}
