function trimSlash(value: string) {
  return value.replace(/\/$/, "");
}

export function apiBase() {
  if (import.meta.env.PROD) return "";
  return trimSlash(String(import.meta.env.VITE_API_URL || ""));
}

export function apiUrl(path: string) {
  const base = apiBase();
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}
