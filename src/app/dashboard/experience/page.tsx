"use client";
import { FiBriefcase } from "react-icons/fi";
import ResourceManager, { ResourceConfig } from "@/components/ResourceManager";

const config: ResourceConfig = {
  icon: FiBriefcase,
  endpoint: "/experience",
  title: "Experience",
  singular: "Experience",
  description: "Your work history (“Work Journey” section).",
  defaults: { highlights: [], tech: [] },
  fields: [
    { name: "role", label: "Role / designation", required: true, placeholder: "e.g. MERN Stack Developer" },
    { name: "company", label: "Company", required: true },
    { name: "type", label: "Type", placeholder: "e.g. Full-Time · Onsite" },
    { name: "location", label: "Location" },
    { name: "period", label: "Period", placeholder: "e.g. 2023 — Present" },
    { name: "duration", label: "Duration", placeholder: "e.g. 1+ Year" },
    { name: "highlights", label: "What you did", type: "list", rows: 6, help: "One point per line" },
    { name: "tech", label: "Technologies", type: "tags" },
    { name: "visible", label: "Show on website", type: "toggle" },
  ],
  summary: (e) => ({
    title: `${e.role || ""}${e.company ? ` @ ${e.company}` : ""}`,
    subtitle: [e.period, e.location].filter(Boolean).join(" · "),
  }),
};

export default function ExperiencePage() {
  return <ResourceManager config={config} />;
}
