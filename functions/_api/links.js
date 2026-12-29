// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
// Password-protected KV API for drrkm.pages.dev Link Maker PWA
// Bindings required in Cloudflare Pages Settings:
//   - KV Namespace Binding: LINKS -> DRRKM_LINKS
//   - Secret Variable:      ADMIN_TOKEN

const BASE_URL = "https://drrkm.pages.dev";
const ALIAS_RE = /^[a-z0-9](?:[a-z0-9/_-]{0,78}[a-z0-9])?$/;
const RESERVED_FIRST_SEGMENTS = new Set([
  "_api",
  "assets",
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
  const first = alias.split("/")[0];
  if (
    first.startsWith("_") ||
    first.startsWith(".") ||
    RESERVED_FIRST_SEGMENTS.has(first)
  ) {
    return `/${first} is a reserved path.`;
  }
  if (!ALIAS_RE.test(alias)) {
    return "Use lowercase letters, numbers, '-', '_', or '/' (1–80 chars, cannot start/end with symbols).";
  }
  return null;
}

async function findStaticConflict(alias, request, env) {
  if (!env || !env.ASSETS || typeof env.ASSETS.fetch !== "function") {
    return null;
  }
  try {
    const res = await env.ASSETS.fetch(new Request(new URL("/routes.json", request.url)));
    if (!res || !res.ok) return null;
    const data = await res.json();
    const routes = Array.isArray(data && data.routes) ? data.routes : [];
    for (const r of routes) {
      const rawPath = typeof r.path === "string" ? r.path : "";
      const p = rawPath.replace(/^\/+|\/+$/g, "").toLowerCase();
      if (!p) continue;
      if (p.endsWith("/*")) {
        const prefix = p.slice(0, -1);
        if (alias.startsWith(prefix)) return rawPath;
      } else if (p === alias) {
        return rawPath;
      }
    }
  } catch {
    return null;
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

function parseRecordFields(raw) {
  if (!raw || !raw.startsWith("{")) return { createdAt: null, expiresAt: null };
  try {
    const parsed = JSON.parse(raw);
    return {
      createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : null,
      expiresAt: typeof parsed.expiresAt === "string" ? parsed.expiresAt : null,
    };
  } catch {
    return { createdAt: null, expiresAt: null };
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
  const missingKeys = [];

  for (const k of keys) {
    const meta = k.metadata && typeof k.metadata === "object" ? k.metadata : null;
    const url = meta && typeof meta.url === "string" ? meta.url : "";
    if (url) {
      const createdAt = typeof meta.createdAt === "string" ? meta.createdAt : "";
      links.push({
        alias: k.name,
        shortUrl: `${BASE_URL}/${k.name}`,
        url,
        note: typeof meta.note === "string" ? meta.note : "",
        createdAt,
        updatedAt: typeof meta.updatedAt === "string" ? meta.updatedAt : createdAt,
        expiresAt: k.expiration ? new Date(k.expiration * 1000).toISOString() : null,
      });
    } else {
      missingKeys.push(k);
    }
  }

  // Fallback for any key added manually in Cloudflare dashboard without metadata (batched in chunks of 25)
  for (let i = 0; i < missingKeys.length; i += 25) {
    const chunk = missingKeys.slice(i, i + 25);
    const values = await Promise.all(chunk.map((k) => kv.get(k.name)));
    for (let j = 0; j < chunk.length; j++) {
      const k = chunk[j];
      const raw = values[j];
      if (!raw) continue;
      let url = "";
      let note = "";
      let createdAt = "";
      let updatedAt = "";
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
      links.push({
        alias: k.name,
        shortUrl: `${BASE_URL}/${k.name}`,
        url,
        note,
        createdAt,
        updatedAt,
        expiresAt: k.expiration ? new Date(k.expiration * 1000).toISOString() : null,
      });
    }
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
  const selfHost = new URL(BASE_URL).hostname.toLowerCase();
  const destHost = parsedUrl.hostname.toLowerCase().replace(/\.+$/, "");
  if (destHost === selfHost || destHost.endsWith("." + selfHost)) {
    return jsonResponse(
      { ok: false, error: `Cannot shorten links pointing to ${selfHost} (prevents redirect loops and reserved routes).` },
      400
    );
  }
  const cleanUrl = parsedUrl.toString();

  let alias = normalizeAlias(body.alias);
  const previousAlias = normalizeAlias(body.previousAlias);
  const overwrite = Boolean(body.overwrite);
  const preserveExpiry = Boolean(body.preserveExpiry);
  const bodyExistingExpiresAt = typeof body.existingExpiresAt === "string" ? body.existingExpiresAt.trim() : "";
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

  const staticConflict = await findStaticConflict(alias, request, env);
  if (staticConflict) {
    return jsonResponse(
      {
        ok: false,
        error: `/${alias} is a permanent route in _redirects and cannot be created in KV.`,
      },
      409
    );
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
    existingCreatedAt = parseRecordFields(existingTargetRaw).createdAt;
  }

  let prevRaw = null;
  if (isRenaming) {
    prevRaw = await env.LINKS.get(previousAlias);
    existingCreatedAt = parseRecordFields(prevRaw).createdAt || existingCreatedAt;
  }

  const nowIso = new Date().toISOString();
  let resolvedTtl = Number.isFinite(ttlSeconds) && ttlSeconds >= 60 ? Math.floor(ttlSeconds) : 0;
  let expiresAt = resolvedTtl
    ? new Date(Date.now() + resolvedTtl * 1000).toISOString()
    : null;

  if (preserveExpiry && !(Number.isFinite(ttlSeconds) && ttlSeconds > 0)) {
    const sourceRaw = isRenaming ? prevRaw : existingTargetRaw;
    const storedExpiresAt = parseRecordFields(sourceRaw).expiresAt;
    let existingExpMs = NaN;
    for (const candidateIso of [storedExpiresAt, bodyExistingExpiresAt]) {
      if (typeof candidateIso === "string" && candidateIso.trim()) {
        const parsedMs = Date.parse(candidateIso.trim());
        if (Number.isFinite(parsedMs)) {
          existingExpMs = parsedMs;
          break;
        }
      }
    }
    if (Number.isFinite(existingExpMs)) {
      const remainingSeconds = Math.floor((existingExpMs - Date.now()) / 1000);
      if (Number.isFinite(remainingSeconds) && remainingSeconds > 0) {
        resolvedTtl = Math.max(60, remainingSeconds);
        expiresAt = new Date(Date.now() + resolvedTtl * 1000).toISOString();
      }
    }
  }

  const record = {
    alias,
    url: cleanUrl,
    note,
    createdAt: existingCreatedAt || nowIso,
    updatedAt: nowIso,
    expiresAt,
  };

  // Enforce Cloudflare KV's strict 1024-byte UTF-8 metadata limit
  const enc = new TextEncoder();
  const buildMeta = (u, n) => ({
    url: u,
    note: n,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  });
  let meta = buildMeta(cleanUrl, note);
  if (enc.encode(JSON.stringify(meta)).length > 1024) {
    meta = buildMeta("", note);
  }
  while (enc.encode(JSON.stringify(meta)).length > 1024 && meta.note.length > 0) {
    const chars = Array.from(meta.note);
    chars.pop();
    meta.note = chars.join("");
  }

  const putOptions = { metadata: meta };
  if (resolvedTtl >= 60) {
    putOptions.expirationTtl = resolvedTtl;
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
