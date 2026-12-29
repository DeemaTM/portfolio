"use strict";
// Anonymous visit counter. No cookies, no identifiers in the browser, no names, no
// typed text. It says which part was seen or opened; the database does the rest.
(() => {
  const OFF = "stats-off", off = () => { try { return localStorage.getItem(OFF) === "1"; } catch { return false; } };
  const box = document.getElementById("privacy"), sw = document.getElementById("privacy-count"), asked = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  document.querySelectorAll("[data-cloud]").forEach((n) => { n.hidden = !window.cloud.ready; });
  // The notice folds out inside the footer, and only when asked. It never covers the page.
  const tab = document.getElementById("privacy-open"); tab.addEventListener("click", () => { box.hidden = !box.hidden; tab.setAttribute("aria-expanded", !box.hidden); if (!box.hidden) box.scrollIntoView({ block: "center", behavior: window.ascii.reduce.matches ? "auto" : "smooth" }); });
  sw.checked = !off() && !asked; sw.disabled = asked; sw.addEventListener("change", () => { try { sw.checked ? localStorage.removeItem(OFF) : localStorage.setItem(OFF, "1"); } catch {} });
  const live = () => window.cloud.ready && !asked && !off() && (window.cloud.local || !/^(localhost|127\.|\[)/.test(location.host));
  let ref = ""; try { const u = new URL(document.referrer); if (u.host !== location.host) ref = u.hostname || u.host; } catch {} // the site's name only, never the full address
  const tag = new URLSearchParams(location.search).get("utm_source"); if (tag && /^[a-z]{2,20}$/i.test(tag)) ref = ({ linkedin: "linkedin.com", google: "google.com", github: "github.com", instagram: "instagram.com", whatsapp: "whatsapp.com", x: "x.com" })[tag.toLowerCase()] || ref;
  let zone = ""; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  let chain = Promise.resolve();
  const send = (kind, label = "", leaving = false) => { if (!live()) return; const go = () => window.cloud.rpc("track", { p_kind: kind, p_label: label, p_ref: ref, p_zone: zone, p_width: screen.width, p_touch: navigator.maxTouchPoints > 1, p_lang: window.i18n.lang }, { keepalive: true, ms: 8000 }).catch(() => {}); if (leaving) go(); else chain = chain.then(go); };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  const names = new Map(); for (const k of ["projects", "archive"]) window.portfolio[k].forEach((e, i) => names.set(e, slug(window.portfolioEn[k][i].name)));
  const once = new Set(), first = (kind, label) => { const k = kind + label; if (once.has(k)) return; once.add(k); send(kind, label); };
  send("view");
  // A section counts once the visitor has stayed in it for a moment.
  let timer = 0, project = ""; const enter = (id) => { clearTimeout(timer); timer = setTimeout(() => first("section", id === "top" ? "hero" : id), 1200); };
  addEventListener("sectionchange", (e) => enter(e.detail)); enter(document.documentElement.dataset.place || "top");
  addEventListener("projectview", (e) => { project = names.get(e.detail) || ""; if (project) send("project", project); });
  addEventListener("guestbookopen", () => first("guest-open", "")); addEventListener("guestbooksent", () => send("guest-sent"));
  document.addEventListener("play", (e) => { if (e.target.closest?.("#detail")) first("media", project); }, true);
  document.getElementById("studio").addEventListener("pointerdown", () => first("studio", ""));
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]"); if (!a) return; const u = new URL(a.href, location.href), h = u.hostname.replace(/^www\./, "");
    if (u.protocol === "mailto:") send("contact", "email"); else if (u.protocol === "tel:") send("contact", "phone"); else if (u.pathname.endsWith(".pdf")) a.closest("#detail") ? send("link", "report") : send("cv", window.i18n.lang); else if (/^https?:$/.test(u.protocol) && u.host !== location.host) a.closest("#detail") ? send("link", h.slice(0, 48)) : send("contact", h.split(".").slice(-2)[0]);
  }, true);
  // How long a visit lasted, and who is here now.
  let lastMove = Date.now(); for (const t of ["scroll", "pointerdown", "keydown", "pointermove"]) addEventListener(t, () => { lastMove = Date.now(); }, { passive: true });
  setInterval(() => { if (!document.hidden && Date.now() - lastMove < 90000) send("ping"); }, 60000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) send("ping", "", true); });
})();
