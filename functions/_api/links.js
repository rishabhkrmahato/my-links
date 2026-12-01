// Password-protected KV API for drrkm.pages.dev Link Maker PWA
// Bindings required in Cloudflare Pages Settings:
//   - KV Namespace Binding: LINKS -> DRRKM_LINKS
//   - Secret Variable:      ADMIN_TOKEN

const BASE_URL = "https://drrkm.pages.dev";
const ALIAS_RE = /^[a-z0-9](?:[a-z0-9/_-]{0,78}[a-z0-9])?$/;
const RESERVED_FIRST_SEGMENTS = new Set([
  "_api",
  "maker",
  "mail",
  "404",
  "404.html",
  "index",
  "index.html",
  "routes.json",
  "robots.txt",
  "favicon.ico",
  "favicon.svg",
  "_redirects",
  "_headers",
  "_routes.json",
  ".well-known",
  "cdn-cgi",
]);

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Vary": "Authorization",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

async function constantTimeEqual(a, b) {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(a || ""))),
    crypto.subtle.digest("SHA-256", enc.encode(String(b || ""))),
  ]);
  const viewA = new Uint8Array(hashA);
  const viewB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < viewA.length; i++) {
    diff |= viewA[i] ^ viewB[i];
  }
  return diff === 0;
}

async function checkAuth(request, env) {
  if (!env || !env.ADMIN_TOKEN) {
    return jsonResponse(
      { ok: false, error: "ADMIN_TOKEN secret is not configured in Cloudflare Pages Settings." },
      500
    );
  }
  if (!env.LINKS) {
    return jsonResponse(
      { ok: false, error: "LINKS KV namespace binding is not configured in Cloudflare Pages Settings." },
      500
    );
  }

  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) {
    return jsonResponse({ ok: false, error: "Missing authorization token." }, 401);
  }

  const valid = await constantTimeEqual(token, env.ADMIN_TOKEN);
  if (!valid) {
    return jsonResponse({ ok: false, error: "Invalid password / token." }, 401);
  }
  return null;
}

function normalizeAlias(raw) {
  return String(raw || "")
    .trim()
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\/{2,}/g, "/")
    .toLowerCase();
}

function validateAlias(alias) {
  if (!alias) return "Alias cannot be empty.";
  if (alias.includes("..")) return "Alias cannot contain '..'.";
  if (!ALIAS_RE.test(alias)) {
    return "Use lowercase letters, numbers, '-', '_', or '/' (1–80 chars, cannot start/end with symbols).";
  }
  const first = alias.split("/")[0];
  if (RESERVED_FIRST_SEGMENTS.has(first)) {
    return `/${first} is a reserved path.`;
  }
  return null;
}

function generateRandomAlias(length = 5) {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

function extractCreatedAt(raw) {
  if (!raw || !raw.startsWith("{")) return null;
  try {
    return JSON.parse(raw).createdAt || null;
  } catch {
    return null;
  }
}

async function listAllLinks(kv) {
  const keys = [];
  let cursor = undefined;
  let guard = 0;

  while (guard < 20) {
    guard++;
    const res = await kv.list({ cursor, limit: 1000 });
    keys.push(...res.keys);
    if (res.list_complete || !res.cursor) break;
    cursor = res.cursor;
  }

  const links = [];
  for (const k of keys) {
    const meta = k.metadata && typeof k.metadata === "object" ? k.metadata : null;
    let url = meta && typeof meta.url === "string" ? meta.url : "";
    let note = meta && typeof meta.note === "string" ? meta.note : "";
    let createdAt = meta && typeof meta.createdAt === "string" ? meta.createdAt : "";
    let updatedAt = meta && typeof meta.updatedAt === "string" ? meta.updatedAt : createdAt;

    // Fallback for any key added manually in Cloudflare dashboard without metadata
    if (!url) {
      const raw = await kv.get(k.name);
      if (!raw) continue;
      if (raw.startsWith("{")) {
        try {
          const parsed = JSON.parse(raw);
          url = parsed.url || "";
          note = parsed.note || "";
          createdAt = parsed.createdAt || "";
          updatedAt = parsed.updatedAt || createdAt;
        } catch {
          url = "";
        }
      } else {
        url = raw.trim();
      }
    }

    const expiresAt = k.expiration ? new Date(k.expiration * 1000).toISOString() : null;
    links.push({
      alias: k.name,
      shortUrl: `${BASE_URL}/${k.name}`,
      url,
      note,
      createdAt,
      updatedAt,
      expiresAt,
    });
  }

  links.sort((a, b) => (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || ""));
  return links;
}

export async function onRequestGet({ request, env }) {
  const err = await checkAuth(request, env);
  if (err) return err;

  try {
    const links = await listAllLinks(env.LINKS);
    return jsonResponse({ ok: true, count: links.length, links });
  } catch (e) {
    return jsonResponse({ ok: false, error: `Failed to read KV: ${e.message}` }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const err = await checkAuth(request, env);
  if (err) return err;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
  }

  const rawUrl = String(body.url || "").trim();
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error("bad protocol");
    }
  } catch {
    return jsonResponse({ ok: false, error: "Please enter a valid http:// or https:// URL." }, 400);
  }
  const cleanUrl = parsedUrl.toString();

  let alias = normalizeAlias(body.alias);
  const previousAlias = normalizeAlias(body.previousAlias);
  const overwrite = Boolean(body.overwrite);
  const note = String(body.note || "").trim().slice(0, 140);
  const ttlSeconds = body.ttlSeconds ? Number(body.ttlSeconds) : 0;

  if (!alias) {
    // Generate a unique 5-char slug
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidate = generateRandomAlias(5);
      const existing = await env.LINKS.get(candidate);
      if (!existing) {
        alias = candidate;
        break;
      }
    }
    if (!alias) {
      alias = generateRandomAlias(7);
    }
  } else {
    const aliasErr = validateAlias(alias);
    if (aliasErr) {
      return jsonResponse({ ok: false, error: aliasErr }, 400);
    }
  }

  const isRenaming = Boolean(previousAlias && previousAlias !== alias);
  const canOverwriteTarget = overwrite && (!previousAlias || previousAlias === alias);

  let existingCreatedAt = null;
  const existingTargetRaw = await env.LINKS.get(alias);
  if (existingTargetRaw) {
    if (!canOverwriteTarget) {
      return jsonResponse(
        {
          ok: false,
          error: isRenaming
            ? `/${alias} already exists. Choose a different new alias.`
            : `/${alias} already exists. Click Edit on the existing link or choose another alias.`,
        },
        409
      );
    }
    existingCreatedAt = extractCreatedAt(existingTargetRaw);
  }

  if (isRenaming) {
    const prevRaw = await env.LINKS.get(previousAlias);
    existingCreatedAt = extractCreatedAt(prevRaw) || existingCreatedAt;
  }

  const nowIso = new Date().toISOString();
  const expiresAt =
    Number.isFinite(ttlSeconds) && ttlSeconds >= 60
      ? new Date(Date.now() + ttlSeconds * 1000).toISOString()
      : null;

  const record = {
    alias,
    url: cleanUrl,
    note,
    createdAt: existingCreatedAt || nowIso,
    updatedAt: nowIso,
    expiresAt,
  };

  // Keep KV metadata well within Cloudflare's 1024-byte limit
  const metaUrl = cleanUrl.length <= 650 ? cleanUrl : "";
  const putOptions = {
    metadata: {
      url: metaUrl,
      note: note.slice(0, 140),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    },
  };

  if (Number.isFinite(ttlSeconds) && ttlSeconds >= 60) {
    putOptions.expirationTtl = Math.floor(ttlSeconds);
  }

  try {
    // Write the new/updated key first so data is never lost if put() fails
    await env.LINKS.put(alias, JSON.stringify(record), putOptions);

    // If the alias was renamed during Edit, remove the old key
    if (isRenaming) {
      await env.LINKS.delete(previousAlias);
    }

    return jsonResponse({
      ok: true,
      renamedFrom: isRenaming ? previousAlias : null,
      link: {
        ...record,
        shortUrl: `${BASE_URL}/${alias}`,
      },
    });
  } catch (e) {
    return jsonResponse({ ok: false, error: `Failed to save link: ${e.message}` }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  const err = await checkAuth(request, env);
  if (err) return err;

  const url = new URL(request.url);
  const alias = normalizeAlias(url.searchParams.get("alias"));
  if (!alias) {
    return jsonResponse({ ok: false, error: "Missing alias query parameter." }, 400);
  }

  try {
    await env.LINKS.delete(alias);
    return jsonResponse({ ok: true, deleted: alias });
  } catch (e) {
    return jsonResponse({ ok: false, error: `Failed to delete link: ${e.message}` }, 500);
  }
}
