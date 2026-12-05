"use client";
import { FiBookOpen } from "react-icons/fi";
import ResourceManager, { ResourceConfig } from "@/components/ResourceManager";

const config: ResourceConfig = {
  icon: FiBookOpen,
  endpoint: "/education",
  title: "Education",
  singular: "Education",
  description: "The “Academic Background” section.",
  defaults: { color: "#00d4ff" },
  fields: [
    { name: "degree", label: "Degree", required: true, placeholder: "e.g. Bachelor of Science" },
    { name: "field", label: "Field / department", placeholder: "e.g. Computer Science & Engineering" },
    { name: "institution", label: "Institution" },
    { name: "type", label: "Type", placeholder: "e.g. University" },
    { name: "period", label: "Period", placeholder: "e.g. 2021 — 2025" },
    { name: "color", label: "Accent color", type: "color" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "visible", label: "Show on website", type: "toggle" },
  ],
  summary: (e) => ({
    title: String(e.degree || ""),
    subtitle: [e.field, e.institution].filter(Boolean).join(" · "),
    color: String(e.color || ""),
  }),
};

export default function EducationPage() {
  return <ResourceManager config={config} />;
}
