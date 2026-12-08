// Only accept same-origin absolute paths to prevent open-redirects.
export function safeRedirect(raw: string | null, fallback = "/"): string {
  if (!raw) {
    return fallback;
  }
  if (!raw.startsWith("/") || raw.startsWith("//")) {
    return fallback;
  }
  return raw;
}
