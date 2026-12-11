"use client";
export type Theme = "light" | "dark";
export function getTheme(): Theme {
  return (document.documentElement.dataset.theme as Theme) || "dark";
}
export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch {}
  window.dispatchEvent(new CustomEvent("themechange", { detail: t }));
}
export function toggleTheme() { setTheme(getTheme() === "dark" ? "light" : "dark"); }
export function openPalette(query = "") { window.dispatchEvent(new CustomEvent("open-palette", { detail: query })); }
export function selectProduct(id: string) { window.dispatchEvent(new CustomEvent("select-product", { detail: id })); }
export function selectArch(id: string) { window.dispatchEvent(new CustomEvent("select-arch", { detail: id })); }
export function prefersReducedMotion() { return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
