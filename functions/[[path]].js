// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
// Root-level KV shortlink resolver for drrkm.pages.dev
// Permanent links in _redirects bypass this Function via _routes.json (0 Worker quota).
// Only unmapped root routes (and case/slash variants of static routes) wake this Function.

const SYSTEM_PREFIXES = new Set([
  ".well-known",
  "cdn-cgi",
]);

const SKIP_EXTENSIONS_RE = /\.(ico|png|jpe?g|gif|svg|webp|css|js|mjs|json|webmanifest|map|txt|xml|php|env|asp|aspx|jsp|woff2?|ttf|eot|zip|gz|tar|bak|sql)$/i;

let staticIndex = null;

function redirectResponse(location) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function buildStaticIndex(data) {
  const exactMap = new Map();
  const dynamicRules = [];
  const routes = Array.isArray(data && data.routes) ? data.routes : [];

  for (const r of routes) {
    if (!r || typeof r.path !== "string" || typeof r.target !== "string") continue;
    const routePath = r.path.trim();
    const target = r.target.trim();
    if (!routePath || !target) continue;

    if (r.dynamic || routePath.endsWith("/*")) {
      const prefix = routePath.replace(/^\/+|\/?\*$/g, "").toLowerCase();
      if (prefix) {
        dynamicRules.push({
          prefix: prefix + "/",
          target,
        });
      }
    } else {
      const normPath = "/" + routePath.replace(/^\/+|\/+$/g, "").toLowerCase();
      exactMap.set(normPath, {
        path: routePath,
        target,
        isStaticPage: Boolean(r.isStaticPage),
      });
    }
  }

  dynamicRules.sort((a, b) => b.prefix.length - a.prefix.length);
  return { exactMap, dynamicRules };
}

async function getStaticIndex(request, env) {
  if (staticIndex) return staticIndex;
  if (!env || !env.ASSETS || typeof env.ASSETS.fetch !== "function") {
    return { exactMap: new Map(), dynamicRules: [] };
  }
  try {
    const routesUrl = new URL("/routes.json", request.url);
    const res = await env.ASSETS.fetch(new Request(routesUrl));
    if (!res.ok) throw new Error("routes.json fetch failed: " + res.status);
    const built = buildStaticIndex(await res.json());
    staticIndex = built;
    return built;
  } catch {
    return { exactMap: new Map(), dynamicRules: [] };
  }
}

export async function onRequest(context) {
  const { request, env } = context;

  // Only resolve redirects on GET or HEAD
  if (request.method !== "GET" && request.method !== "HEAD") {
    return context.next();
  }

  const url = new URL(request.url);
  const rawPath = url.pathname;
  const rawTrimmed = rawPath.replace(/^\/+|\/+$/g, "").replace(/\/{2,}/g, "/");
  const slug = rawTrimmed.toLowerCase();

  // Never waste a KV read on root, reserved prefixes, or common asset/scanner extensions
  if (!slug) {
    return context.next();
  }

  const firstSegment = slug.split("/")[0];
  if (
    firstSegment.startsWith("_") ||
    firstSegment.startsWith(".") ||
    SYSTEM_PREFIXES.has(firstSegment) ||
    SKIP_EXTENSIONS_RE.test(slug)
  ) {
    return context.next();
  }

  // Normalize uppercase /mail and /maker variants without touching exact lowercase hits
  if (firstSegment === "mail" || firstSegment === "maker") {
    if (
      rawPath === "/mail" ||
      rawPath.startsWith("/mail/") ||
      rawPath === "/maker" ||
      rawPath.startsWith("/maker/")
    ) {
      return context.next();
    }
    const targetPath = slug === "maker" ? "/maker/" : "/" + slug;
    return redirectResponse(targetPath + url.search);
  }

  // Check isolate-cached static routes first (handles trailing slashes & case with 0 KV reads)
  const { exactMap, dynamicRules } = await getStaticIndex(request, env);
  const exactMatch = exactMap.get("/" + slug);
  if (exactMatch) {
    if (exactMatch.isStaticPage) {
      if (rawPath !== exactMatch.path) {
        return redirectResponse(exactMatch.path + url.search);
      }
      return context.next();
    }
    if (/^https?:\/\/.+/i.test(exactMatch.target)) {
      return redirectResponse(exactMatch.target);
    }
  }

  for (let i = 0; i < dynamicRules.length; i++) {
    const rule = dynamicRules[i];
    if (slug.startsWith(rule.prefix)) {
      const splat = rawTrimmed.slice(rule.prefix.length);
      const dest = rule.target.replace(/:splat/g, () => splat);
      if (/^https?:\/\/.+/i.test(dest)) {
        return redirectResponse(dest);
      }
    }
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

    return redirectResponse(target);
  } catch {
    return context.next();
  }
}
