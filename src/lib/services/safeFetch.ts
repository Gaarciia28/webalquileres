import dns from "node:dns/promises";
import net from "node:net";
import { request as undiciRequest } from "undici";

/**
 * Fetches a listing URL while guarding against SSRF: only http/https, only
 * public IPs (no loopback/private/link-local/multicast targets), a small
 * number of manually-validated redirect hops, a hard size cap, and a timeout.
 * Anything unexpected is treated as "couldn't import" rather than thrown to the caller.
 */

const MAX_REDIRECTS = 5;
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const TIMEOUT_MS = 10_000;
const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

export class SafeFetchError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "INVALID_URL"
      | "BLOCKED_HOST"
      | "TIMEOUT"
      | "TOO_LARGE"
      | "TOO_MANY_REDIRECTS"
      | "NETWORK_ERROR"
      | "NOT_HTML"
  ) {
    super(message);
    this.name = "SafeFetchError";
  }
}

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // loopback
    if (a === 169 && b === 254) return true; // link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
    if (a === 0) return true; // 0.0.0.0/8
    if (a >= 224) return true; // multicast/reserved
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::1") return true; // loopback
    if (lower.startsWith("fe80")) return true; // link-local
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // unique local
    if (lower.startsWith("::ffff:")) {
      // IPv4-mapped address, re-check the embedded IPv4
      const v4 = lower.split(":").pop();
      if (v4 && net.isIPv4(v4)) return isPrivateOrReservedIp(v4);
    }
    return false;
  }
  return true; // unknown format: treat as unsafe
}

async function assertPublicHost(hostname: string): Promise<void> {
  if (hostname === "localhost") {
    throw new SafeFetchError("Blocked host", "BLOCKED_HOST");
  }
  let addresses: string[];
  try {
    const results = await dns.lookup(hostname, { all: true });
    addresses = results.map((r) => r.address);
  } catch {
    throw new SafeFetchError("DNS resolution failed", "NETWORK_ERROR");
  }
  if (addresses.length === 0) {
    throw new SafeFetchError("DNS resolution failed", "NETWORK_ERROR");
  }
  for (const addr of addresses) {
    if (isPrivateOrReservedIp(addr)) {
      throw new SafeFetchError("Blocked host", "BLOCKED_HOST");
    }
  }
}

export function isValidHttpUrl(raw: string): URL | null {
  try {
    const url = new URL(raw);
    if (!ALLOWED_PROTOCOLS.has(url.protocol)) return null;
    if (!url.hostname) return null;
    return url;
  } catch {
    return null;
  }
}

export async function safeFetchHtml(rawUrl: string): Promise<{ html: string; finalUrl: string }> {
  let current = isValidHttpUrl(rawUrl);
  if (!current) throw new SafeFetchError("Invalid URL", "INVALID_URL");

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicHost(current.hostname);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let response;
    try {
      response = await undiciRequest(current.toString(), {
        method: "GET",
        maxRedirections: 0,
        signal: controller.signal,
        headers: {
          "user-agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
          accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "accept-language": "es-ES,es;q=0.9",
        },
      });
    } catch {
      clearTimeout(timeout);
      if (controller.signal.aborted) {
        throw new SafeFetchError("Request timed out", "TIMEOUT");
      }
      throw new SafeFetchError("Network error", "NETWORK_ERROR");
    }
    clearTimeout(timeout);

    if (response.statusCode >= 300 && response.statusCode < 400) {
      const location = response.headers.location;
      const locationStr = Array.isArray(location) ? location[0] : location;
      response.body.destroy();
      if (!locationStr) throw new SafeFetchError("Redirect with no location", "NETWORK_ERROR");
      const next = isValidHttpUrl(new URL(locationStr, current).toString());
      if (!next) throw new SafeFetchError("Invalid redirect target", "INVALID_URL");
      current = next;
      continue;
    }

    const contentType = response.headers["content-type"];
    const contentTypeStr = Array.isArray(contentType) ? contentType[0] : contentType;
    if (contentTypeStr && !contentTypeStr.includes("html")) {
      response.body.destroy();
      throw new SafeFetchError("Response is not HTML", "NOT_HTML");
    }

    const chunks: Buffer[] = [];
    let total = 0;
    for await (const chunk of response.body) {
      total += chunk.length;
      if (total > MAX_BYTES) {
        response.body.destroy();
        throw new SafeFetchError("Response too large", "TOO_LARGE");
      }
      chunks.push(chunk as Buffer);
    }

    return { html: Buffer.concat(chunks).toString("utf-8"), finalUrl: current.toString() };
  }

  throw new SafeFetchError("Too many redirects", "TOO_MANY_REDIRECTS");
}
