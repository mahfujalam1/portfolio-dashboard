"use client";
import { FiAward } from "react-icons/fi";
import ResourceManager, { ResourceConfig } from "@/components/ResourceManager";

const config: ResourceConfig = {
  icon: FiAward,
  endpoint: "/extracurricular",
  title: "Activities",
  singular: "Activity",
  description: "Extra-curricular activities (“Beyond Code” section).",
  defaults: { color: "#00d4ff", icon: "⭐", highlights: [] },
  fields: [
    { name: "role", label: "Role", required: true, placeholder: "e.g. Scout Commander" },
    { name: "organization", label: "Organization" },
    { name: "period", label: "Period", placeholder: "e.g. 2019 — 2020" },
    { name: "icon", label: "Icon (emoji)", placeholder: "e.g. 🏕️" },
    { name: "color", label: "Accent color", type: "color" },
    { name: "visible", label: "Show on website", type: "toggle" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "highlights", label: "Highlights", type: "list", help: "One per line (shown as chips)" },
  ],
  summary: (a) => ({
    title: `${a.icon || ""} ${a.role || ""}`.trim(),
    subtitle: [a.organization, a.period].filter(Boolean).join(" · "),
  }),
};

export default function ActivitiesPage() {
  return <ResourceManager config={config} />;
}
