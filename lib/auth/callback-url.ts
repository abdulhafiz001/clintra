import { getRoleRedirectPath } from "@/lib/auth/roles";

/**
 * Resolve a post-login destination without allowing an open redirect.
 * Only same-origin paths are accepted; anything else falls back to the
 * role's dashboard. Safe to call on the client (derives origin from
 * window) or on the server (pass an explicit origin).
 */
export function resolveSafeCallbackUrl(
  callbackUrl: string | null | undefined,
  role: string | undefined,
  origin?: string,
) {
  const fallback = getRoleRedirectPath(role);

  if (!callbackUrl || !callbackUrl.startsWith("/")) {
    return fallback;
  }

  // Protocol-relative URLs (//evil.com) and backslash variants are the
  // classic bypasses for a naive startsWith("/") check.
  if (callbackUrl.startsWith("//") || callbackUrl.includes("\\")) {
    return fallback;
  }

  const base = origin ?? (typeof window !== "undefined" ? window.location.origin : undefined);
  if (!base) {
    return fallback;
  }

  try {
    const baseUrl = new URL(base);
    const target = new URL(callbackUrl, baseUrl);
    if (target.origin !== baseUrl.origin) {
      return fallback;
    }
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}
