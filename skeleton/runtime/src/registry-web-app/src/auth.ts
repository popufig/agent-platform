import { BOOT_TOKEN } from "./contracts.ts";

const TOKEN_STORAGE_KEY = "agent-platform.registry-web.preview-token";

function storedToken(): string | null {
  try {
    const value = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    return value !== null && BOOT_TOKEN.test(value) ? value : null;
  } catch {
    return null;
  }
}

export function consumeBootToken(): string | null {
  const fragment = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  let token: string | null = null;

  if (fragment !== "") {
    const parameters = new URLSearchParams(fragment);
    const candidate = parameters.get("token");
    if (candidate !== null && BOOT_TOKEN.test(candidate)) {
      token = candidate;
      try {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, candidate);
      } catch {
        // The in-memory token remains valid for this document.
      }
    }

    try {
      window.history.replaceState(
        null,
        document.title,
        `${window.location.pathname}${window.location.search}`,
      );
    } catch {
      // Keeping the token only in memory is safer than navigating and losing it.
    }
  }

  return token ?? storedToken();
}

export function clearBootToken(): void {
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // The caller still drops its in-memory token and fails closed.
  }
}
