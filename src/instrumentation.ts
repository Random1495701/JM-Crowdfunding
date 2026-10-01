/**
 * Next.js instrumentation — runs once when the server boots.
 *
 * The image optimizer fetches remote images via Node's global fetch, which
 * sends NO User-Agent header. Wikimedia's CDN rejects UA-less requests with
 * 403. We wrap global fetch to ensure a descriptive UA is always present
 * (following Wikimedia's User-Agent policy for automated clients).
 */

const ARCHIVE_UA =
  "TheJohnMartinArchive/1.0 (museum open-access research; contact: research@nerses.xyz)";

let patched = false;

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (patched) return;
  patched = true;

  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const headers = new Headers(init?.headers ?? undefined);
      if (!headers.has("User-Agent")) headers.set("User-Agent", ARCHIVE_UA);
      return origFetch(input, { ...init, headers });
    } catch {
      return origFetch(input, init);
    }
  }) as typeof globalThis.fetch;
}
