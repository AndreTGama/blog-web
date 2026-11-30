import "server-only";

const API_BASE_URL = (
  process.env.BLOG_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export function getServerApiUrl(path: string) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
