"use strict";
// One small door to the database, shared by the guestbook, the visit counter and the owner's page.
(() => {
  const { url = "", key = "", local = false } = window.cloudConfig || {}, base = url.replace(/\/+$/, "");
  const secret = key.startsWith("sb_secret_") || (key.startsWith("eyJ") && (() => { try { return JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role !== "anon"; } catch { return true; } })());
  if (secret) console.error("cloud-config.js holds a secret key. Remove it and replace the key in Supabase now.");
  const ready = !secret && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base) && key.length > 10;
  async function call(path, { method = "POST", body, token, keepalive = false, prefer, ms = 12000 } = {}) {
    if (!ready) throw Object.assign(new Error("not connected"), { status: 0 });
    const headers = { apikey: key }; if (body !== undefined) headers["Content-Type"] = "application/json"; if (token) headers.Authorization = "Bearer " + token; else if (key.startsWith("eyJ")) headers.Authorization = "Bearer " + key; if (prefer) headers.Prefer = prefer;
    const r = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), keepalive, credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(ms) });
    const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch {}
    if (!r.ok) throw Object.assign(new Error(data?.msg || data?.message || "HTTP " + r.status), { status: r.status, code: data?.error_code || data?.code });
    return data;
  }
  window.cloud = { ready, local, call, rpc: (name, body = {}, o = {}) => call("/rest/v1/rpc/" + name, { ...o, body }) };
})();
