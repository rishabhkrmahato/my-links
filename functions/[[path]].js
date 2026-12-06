// Root-level KV shortlink resolver for drrkm.pages.dev
// Permanent links in _redirects bypass this Function via _routes.json (0 Worker quota).
// Only unmapped root routes wake this Function to check the LINKS KV namespace.

const RESERVED_PREFIXES = new Set([
  "_api",
  "maker",
  "mail",
  ".well-known",
  "cdn-cgi",
]);

const SKIP_EXTENSIONS_RE = /\.(ico|png|jpe?g|gif|svg|webp|css|js|mjs|json|webmanifest|map|txt|xml|php|env|asp|aspx|jsp|woff2?|ttf|eot|zip|gz|tar|bak|sql)$/i;

export async function onRequest(context) {
  const { request, env } = context;

  // Only resolve redirects on GET or HEAD
  if (request.method !== "GET" && request.method !== "HEAD") {
    return context.next();
  }

  const url = new URL(request.url);
  const rawPath = url.pathname;
  const slug = rawPath.replace(/^\/+|\/+$/g, "").toLowerCase();

  // Never waste a KV read on root, reserved prefixes, or common asset/scanner extensions
  if (!slug) {
    return context.next();
  }

  const firstSegment = slug.split("/")[0];
  if (
    firstSegment.startsWith("_") ||
    firstSegment.startsWith(".") ||
    RESERVED_PREFIXES.has(firstSegment) ||
    SKIP_EXTENSIONS_RE.test(slug)
  ) {
    return context.next();
  }

  // If KV binding isn't attached yet, cleanly fall back to static assets / 404.html
  if (!env || !env.LINKS) {
    return context.next();
  }

  try {
    const raw = await env.LINKS.get(slug);
    if (!raw) {
      // Not in KV -> fall back to static _redirects (if >99 rules) or 404.html
      return context.next();
    }

    let target = "";
    if (raw.startsWith("{")) {
      try {
        const parsed = JSON.parse(raw);
        target = typeof parsed.url === "string" ? parsed.url.trim() : "";
      } catch {
        target = "";
      }
    } else {
      // Also supports plain URL values added manually in Cloudflare KV dashboard
      target = raw.trim();
    }

    if (!/^https?:\/\/.+/i.test(target)) {
      return context.next();
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: target,
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch {
    return context.next();
  }
}
