"use client";
import { FiFolder } from "react-icons/fi";
import ResourceManager, { ResourceConfig } from "@/components/ResourceManager";

const config: ResourceConfig = {
  icon: FiFolder,
  endpoint: "/project",
  title: "Projects",
  singular: "Project",
  description: "Shown in the “Featured Work” section. Use the arrows to change the order.",
  defaults: { accent: "#00d4ff", highlights: [], tech: [], images: [] },
  fields: [
    { name: "name", label: "Project name", required: true },
    { name: "tagline", label: "Tagline", placeholder: "e.g. Gardening Tips & Advice Platform" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "highlights", label: "Key features", type: "list", help: "One feature per line" },
    { name: "tech", label: "Tech stack", type: "tags" },
    { name: "liveLink", label: "Live link", type: "url" },
    { name: "period", label: "Period", placeholder: "e.g. Oct 2024" },
    { name: "clientRepo", label: "Client / GitHub repo", type: "url" },
    { name: "serverRepo", label: "Server repo", type: "url" },
    { name: "accent", label: "Accent color", type: "color" },
    { name: "visible", label: "Show on website", type: "toggle" },
    { name: "images", label: "Screenshots", type: "images", help: "Up to 3 are shown. Leave empty to show the decorative mock-up." },
  ],
  summary: (p) => ({
    title: String(p.name || ""),
    subtitle: [p.tagline, p.period].filter(Boolean).join(" · "),
    image: (p.images as string[])?.[0],
    color: String(p.accent || ""),
  }),
};

export default function ProjectsPage() {
  return <ResourceManager config={config} />;
}
