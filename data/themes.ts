import type { ThemeId } from "@/types";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  note: string;
  tagline: string;
  bestFor: string;
  accent: string;
  paper: string;
  ink: string;
}

export const THEMES: ThemeMeta[] = [
  { id: "maang", name: "MAANG", note: "Google/Meta · dense", tagline: "Dense, plain, ATS-first", bestFor: "Google, Amazon, Meta, Apple, Netflix", accent: "#000000", paper: "#ffffff", ink: "#000000" },
  { id: "onyx", name: "Onyx", note: "Premium · serif", tagline: "Premium serif", bestFor: "Senior ICs, managers, consulting", accent: "#8a6a3f", paper: "#fffdf9", ink: "#1c1a17" },
  { id: "classic", name: "Classic", note: "Serif · timeless", tagline: "Timeless serif", bestFor: "Finance, law, academia", accent: "#22201d", paper: "#ffffff", ink: "#22201d" },
  { id: "minimal", name: "Minimal", note: "Airy · editorial", tagline: "Quiet and airy", bestFor: "Design, research, any industry", accent: "#334155", paper: "#ffffff", ink: "#111827" },
  { id: "modern", name: "Modern", note: "Dark sidebar", tagline: "Dark sidebar", bestFor: "Startups, engineering, marketing", accent: "#8fb6d9", paper: "#1d2733", ink: "#ffffff" },
  { id: "executive", name: "Executive", note: "Bold · senior", tagline: "Senior authority", bestFor: "Directors, VPs, C-suite", accent: "#c8a96a", paper: "#12161c", ink: "#ffffff" },
  { id: "atlas", name: "Atlas", note: "Swiss · precise", tagline: "Swiss precision", bestFor: "Tech, product, consulting", accent: "#1e4ed8", paper: "#ffffff", ink: "#101828" },
  { id: "editorial", name: "Editorial", note: "Magazine · warm", tagline: "Warm magazine", bestFor: "Design, writing, creative leads", accent: "#8f3a22", paper: "#fffefb", ink: "#1a1714" },
  { id: "navy", name: "Navy", note: "Navy · gold", tagline: "Navy + gold", bestFor: "Finance, consulting, management", accent: "#e5b96f", paper: "#0e2138", ink: "#ffffff" },
  { id: "creative", name: "Creative", note: "Violet · timeline", tagline: "Violet timeline", bestFor: "Brand, media, art direction", accent: "#5b3df5", paper: "#ffffff", ink: "#16151c" },
  { id: "enhancv", name: "Enhancv", note: "Blue · two column", tagline: "Blue, two column", bestFor: "Product, engineering, growth", accent: "#0b72e7", paper: "#ffffff", ink: "#0f172a" },
  { id: "terra", name: "Terra", note: "Warm · serif", tagline: "Warm serif", bestFor: "Education, hospitality, publishing", accent: "#9a4a24", paper: "#fffdf8", ink: "#2f241c" },
  { id: "sharp", name: "Sharp", note: "Mono · stark", tagline: "Mono, high contrast", bestFor: "Engineering, data, architecture", accent: "#0a0a0a", paper: "#ffffff", ink: "#0a0a0a" },
  { id: "resumeio", name: "Resume.io", note: "Soft · friendly", tagline: "Soft and friendly", bestFor: "General, early career", accent: "#2563eb", paper: "#ffffff", ink: "#0f172a" },
  { id: "zety", name: "Zety", note: "Slate sidebar", tagline: "Slate sidebar", bestFor: "Operations, sales, project leads", accent: "#93b4d1", paper: "#22303f", ink: "#ffffff" },
  { id: "fotoram", name: "Fotoram", note: "Photo · gradient", tagline: "Photo header", bestFor: "Creative roles where photos are customary", accent: "#3a6ea5", paper: "#22303f", ink: "#ffffff" },
  { id: "europass", name: "Europass", note: "EU · languages", tagline: "EU format", bestFor: "European public sector and academia", accent: "#1c3f66", paper: "#ffffff", ink: "#0f172a" },
  { id: "germany", name: "Lebenslauf", note: "Germany · tabular", tagline: "German tabular CV", bestFor: "Germany, Austria, Switzerland", accent: "#1f2937", paper: "#ffffff", ink: "#111827" },
  { id: "canadian", name: "Canadian", note: "Clean · no photo", tagline: "Clean, no photo", bestFor: "Canada, US, conservative fields", accent: "#b3202c", paper: "#ffffff", ink: "#111827" },
];

export function themeName(id: ThemeId): string {
  return THEMES.find((theme) => theme.id === id)?.name ?? "Classic";
}
