"use strict";
// The owner's page. Everything shown here comes from the database after signing in;
// the database itself checks that the account is the owner's on every request.
(() => {
  const $ = (id) => document.getElementById(id), KEY = "owner-session", cloud = window.cloud, zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const make = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in n && k !== "list" ? n[k] = v : n.setAttribute(k, v); n.append(...kids.filter((k) => k != null)); return n; };
  const num = (n) => Number(n || 0).toLocaleString("en"), nice = (s) => s ? s.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) : "";
  const length = (s) => s < 60 ? Math.round(s) + " s" : s < 3600 ? Math.floor(s / 60) + " min " + Math.round(s % 60) + " s" : Math.floor(s / 3600) + " h " + Math.round(s % 3600 / 60) + " min";
  const regions = new Intl.DisplayNames(["en"], { type: "region" }), country = (c) => { try { return c && c !== "Unknown" ? regions.of(c) : "Unknown"; } catch { return c; } }, city = (z) => z ? z.split("/").pop().replace(/_/g, " ") : "";
  const PROJECT = { "firefighters-vr": "Firefighters VR", "musical-vr": "Musical VR", "ar-racing": "AR Racing", satar: "SATAR", "smart-parking-system": "Smart Parking System", "sonic-ar": "Sonic AR", "ro-medic-smart-first-aid-kit-concept": "RO-MEDIC", "only-snsd": "Only SNSD" }, project = (l) => PROJECT[l] || nice(l);
  const SECTION = { hero: "Hero", work: "Work", archive: "Archive", studio: "3D Studio", about: "About", lab: "Lab", guestbook: "Guestbook", contact: "Contact" }, TOPIC = { deema: "About Deema", site: "About the website", projects: "About my projects", general: "General message" };
  const act = (e) => ({ view: "Opened the site", section: "Viewed " + (SECTION[e.label] || nice(e.label)), project: "Opened " + project(e.label), media: "Played the " + project(e.label) + " video", studio: "Used the 3D Studio", "guest-open": "Opened the guestbook", "guest-sent": "Sent a guestbook note", cv: "Opened the CV (" + (e.label === "ar" ? "Arabic" : "English") + ")", contact: "Contact link: " + nice(e.label), link: "Project link: " + e.label })[e.kind] || e.kind;

  // ---------- session: kept for this tab only ----------
  let session = null; try { session = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  const keep = (s) => { session = s && { access: s.access_token, refresh: s.refresh_token, until: Date.now() + (s.expires_in - 60) * 1000 }; try { session ? sessionStorage.setItem(KEY, JSON.stringify(session)) : sessionStorage.removeItem(KEY); } catch {} };
  let renewing = null; const renew = () => renewing ??= cloud.call("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: session.refresh } }).then(keep).finally(() => { renewing = null; });
  async function ask(path, o = {}) {
    if (!session) throw Object.assign(new Error("signed out"), { status: 401 }); if (Date.now() > session.until) await renew();
    try { return await cloud.call(path, { ...o, token: session.access }); } catch (e) { if (e.status !== 401) throw e; await renew(); return cloud.call(path, { ...o, token: session.access }); }
  }
  const rpc = (name, body = {}) => ask("/rest/v1/rpc/" + name, { body });
  function gate(text = "") { clearInterval(beat); keep(null); $("view").replaceChildren(); $("desk").hidden = true; $("gate").hidden = false; $("gate-error").textContent = text; }
  async function enter() { if (await rpc("is_owner") !== true) { await signOut(); gate("This account is not the owner of this dashboard."); return; } $("gate").hidden = true; $("desk").hidden = false; go(view); beat = setInterval(pulse, 30000); }
  async function signOut() { if (session) await cloud.call("/auth/v1/logout", { token: session.access, body: {} }).catch(() => {}); gate(); }
  $("login").addEventListener("submit", async (e) => {
    e.preventDefault(); const email = $("email").value.trim(), password = $("password").value; $("gate-error").textContent = ""; if (!email || !password) { $("gate-error").textContent = "Enter your email and password."; return; } $("enter").disabled = true;
    try { keep(await cloud.call("/auth/v1/token?grant_type=password", { body: { email, password } })); $("password").value = ""; await enter(); }
    catch (x) { keep(null); $("gate-error").textContent = x.status === 429 ? "Too many attempts. Wait a few minutes and try again." : x.status === 400 ? "That email and password don't match." : x.status === 403 || x.status === 404 ? "The database isn't set up yet, or is missing the setup script." : "The database can't be reached right now. Try again in a moment."; }
    $("enter").disabled = false;
  });
  $("enter").disabled = false;
  $("leave").addEventListener("click", signOut);

  // ---------- views ----------
  const VIEWS = { overview: "Overview", visitors: "Visitor activity", devices: "Devices", places: "Places", sources: "Traffic sources", projects: "Popular projects", guestbook: "Guestbook" }, RANGES = { today: "Today", week: "Last 7 days", month: "Last 30 days", all: "All time" };
  let view = "overview", range = "week", state = "pending", stats = null, beat = 0, turn = 0;
  const since = () => { const d = new Date(); d.setHours(0, 0, 0, 0); if (range === "all") return null; if (range !== "today") d.setDate(d.getDate() - (range === "week" ? 6 : 29)); return d.toISOString(); };
  for (const [id, name] of Object.entries(VIEWS)) $("views").append(make("button", { type: "button", id: "go-" + id, onclick: () => go(id) }, name));
  for (const [id, name] of Object.entries(RANGES)) $("filters").append(make("button", { type: "button", id: "range-" + id, onclick: () => { range = id; go(view); } }, name));
  $("zone").textContent = "Times are shown in your time zone, " + zone.replace(/_/g, " ") + "."; const skip = $("skip-me"); skip.checked = localStorage.getItem("stats-off") === "1"; skip.addEventListener("change", () => skip.checked ? localStorage.setItem("stats-off", "1") : localStorage.removeItem("stats-off"));

  function head(s) { $("live").textContent = num(s.online) + " here now"; const b = $("go-guestbook"); b.replaceChildren("Guestbook"); if (s.pending) b.append(make("b", { title: "Waiting for you" }, num(s.pending))); }
  async function pulse() { if (document.hidden) return; try { head(await rpc("owner_stats", { p_from: new Date(Date.now() - 6e4).toISOString(), p_zone: zone })); } catch {} }
  async function go(id) {
    const mine = ++turn; view = id; tip.hidden = true; $("title").textContent = VIEWS[id]; $("filters").hidden = id === "guestbook"; $("trouble").hidden = true; $("view").classList.add("wait");
    for (const n of $("views").children) n.id === "go-" + id ? n.setAttribute("aria-current", "page") : n.removeAttribute("aria-current"); for (const n of $("filters").children) n.setAttribute("aria-pressed", n.id === "range-" + range);
    try { stats = await rpc("owner_stats", { p_from: since(), p_zone: zone }); const nodes = await SHOW[id](stats); if (mine !== turn) return; head(stats); $("view").replaceChildren(...nodes); }
    catch (e) { if (mine !== turn) return; if (e.status === 401 || e.status === 400 && /refresh/i.test(e.code || e.message)) { gate("Please sign in again."); return; } $("view").replaceChildren(); $("trouble").hidden = false; $("trouble").replaceChildren("The database can't be reached right now. ", make("button", { className: "more", type: "button", onclick: () => go(id) }, "Try again")); }
    $("view").classList.remove("wait");
  }
  const tip = $("tip"), hint = (e, title, text) => { tip.hidden = false; tip.replaceChildren(make("b", {}, title), text); const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, e.clientX + 14)) + "px"; tip.style.top = Math.max(8, e.clientY - 56) + "px"; }, unhint = () => { tip.hidden = true; };
  const panel = (title, text, ...kids) => make("section", { className: "panel" }, make("h2", {}, title), text ? make("p", {}, text) : null, ...kids);
  function bars(rows, label = (x) => x, unit = "visits") { // rows: [{ name, n }]
    if (!rows.length) return make("p", { className: "note" }, "Nothing recorded in this period."); const top = Math.max(...rows.map((r) => r.n)), all = rows.reduce((a, r) => a + r.n, 0);
    return make("ul", { className: "bars" }, ...rows.slice(0, 12).map((r) => { const bar = make("i"); bar.style.width = r.n / top * 100 + "%"; const li = make("li", {}, make("span", {}, label(r.name)), make("b", {}, num(r.n)), bar); li.addEventListener("pointermove", (e) => hint(e, label(r.name), num(r.n) + " " + unit + (unit === "visits" ? ", " + Math.round(r.n / all * 100) + "% of the total" : ""))); li.addEventListener("pointerleave", unhint); return li; }));
  }
  const when = (t, unit) => new Date(t + ":00Z").toLocaleString("en", { timeZone: "UTC", ...(unit === "hour" ? { hour: "numeric" } : unit === "day" ? { day: "numeric", month: "short" } : { month: "short", year: "numeric" }) });
  function curve(s) {
    const W = 1000, H = 240, L = 38, B = 26, T = 12, d = s.series, step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4].find((x) => Math.max(...d.map((p) => p.n), 1) / x <= 4) || 2e4, top = Math.ceil(Math.max(...d.map((p) => p.n), 1) / step) * step, NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"), wrap = make("div", { className: "plot" }), add = (t, a, x) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); if (x != null) n.textContent = x; svg.append(n); return n; }; svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Visits per " + s.unit); wrap.append(svg);
    const draw = () => {
      const w = svg.clientWidth || W, X = (i) => L + (d.length > 1 ? i / (d.length - 1) : .5) * (w - L - 14), Y = (n) => T + (1 - n / top) * (H - T - B); svg.replaceChildren(); svg.setAttribute("viewBox", "0 0 " + w + " " + H);
      for (let v = 0; v <= top; v += step) { add("line", { class: "gridline", x1: L, x2: w - 14, y1: Y(v), y2: Y(v) }); add("text", { x: L - 8, y: Y(v) + 4, "text-anchor": "end" }, num(v)); }
      const every = Math.max(1, Math.ceil(d.length / Math.max(2, Math.floor(w / 95)))); d.forEach((p, i) => { if (i % every === 0) add("text", { x: X(i), y: H - 6, "text-anchor": i === 0 && d.length > 1 ? "start" : X(i) > w - 45 ? "end" : "middle" }, when(p.t, s.unit)); });
      const path = d.map((p, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p.n).toFixed(1)).join(""); if (d.length > 1) { add("path", { class: "area", d: path + "L" + X(d.length - 1) + " " + Y(0) + "L" + X(0) + " " + Y(0) + "Z" }); add("path", { class: "line", d: path }); } else if (d.length) add("circle", { class: "dot", cx: X(0), cy: Y(d[0].n), r: 5 });
      const cross = add("line", { class: "cross", y1: T, y2: H - B, visibility: "hidden" }), dot = add("circle", { class: "dot", r: 5, visibility: "hidden" });
      svg.onpointermove = (e) => { if (!d.length) return; const x = e.clientX - svg.getBoundingClientRect().left, i = Math.max(0, Math.min(d.length - 1, Math.round((x - L) / (w - L - 14) * (d.length - 1)))); for (const n of [cross, dot]) n.setAttribute("visibility", "visible"); cross.setAttribute("x1", X(i)); cross.setAttribute("x2", X(i)); dot.setAttribute("cx", X(i)); dot.setAttribute("cy", Y(d[i].n)); hint(e, when(d[i].t, s.unit), num(d[i].n) + " visits"); };
      svg.onpointerleave = () => { unhint(); cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); };
    }; new ResizeObserver(draw).observe(wrap);
    wrap.append(make("details", { className: "table" }, make("summary", {}, "Show as a table"), make("table", {}, make("tr", {}, make("th", {}, nice(s.unit)), make("th", {}, "Visits")), ...d.map((p) => make("tr", {}, make("td", {}, when(p.t, s.unit)), make("td", {}, num(p.n)))))));
    return wrap;
  }
  const pick = (s, kind) => s.actions.filter((a) => a.kind === kind).map((a) => ({ name: a.label, n: a.visits, times: a.n }));
  const tile = (name, value, small) => make("div", {}, make("dt", {}, name), make("dd", {}, value), small ? make("small", {}, small) : null);
  const clock = (t, o = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) => new Date(t).toLocaleString("en", o);

  const SHOW = {
    overview: (s) => [
      make("dl", { className: "tiles" }, tile("Visits", num(s.visits), "Browsing sessions"), tile("Unique visitors", num(s.unique), range === "today" ? "" : "Counted per day"), tile("Page views", num(s.views)), tile("Average visit", length(s.seconds)), tile("Came back", num(s.returned), "Again on the same day")),
      panel("Visits per " + s.unit, "", curve(s)),
      make("div", { className: "grid" }, panel("Sections people reached", "Visits that stayed in each part", bars(pick(s, "section"), (x) => SECTION[x] || nice(x))), panel("What people did", "How many times each thing happened", bars([["guest-open", "Opened the guestbook"], ["guest-sent", "Sent a guestbook note"], ["cv", "Opened the CV"], ["contact", "Clicked a contact link"], ["studio", "Used the 3D Studio"], ["media", "Played a project video"], ["link", "Followed a project link"]].map(([k, name]) => ({ name, n: pick(s, k).reduce((a, r) => a + r.times, 0) })).filter((r) => r.n).sort((a, b) => b.n - a.n), undefined, "times")))
    ],
    visitors: async () => {
      const list = make("ol", { className: "sessions" }), more = make("button", { className: "more", type: "button", hidden: true }, "Show earlier visits"); let last = null;
      const load = async () => { const rows = await rpc("owner_sessions", { p_from: since(), p_before: last, p_limit: 25 }); last = rows.at(-1)?.started_at || last; more.hidden = rows.length < 25; list.append(...rows.map(visit)); return rows.length; };
      more.addEventListener("click", () => load().catch(() => { more.textContent = "Couldn't load. Try again"; })); const n = await load();
      return [make("p", { className: "note" }, "Each row is one anonymous browsing session. It shows a type of device and a rough place, never who the person is."), n ? list : make("p", { className: "empty" }, "No visits in this period."), more];
    },
    devices: (s) => [make("div", { className: "grid" }, panel("Device", "", bars(s.device)), panel("Browser", "", bars(s.browser)), panel("Operating system", "", bars(s.os)), panel("Screen width", "", bars(s.screen)), panel("Site language", "", bars(s.lang, (x) => x === "ar" ? "Arabic" : "English")))],
    places: (s) => [make("div", { className: "grid" }, panel("Country", "From the network connection. A VPN can change it.", bars(s.country, country)), panel("Region", "From the device's time zone, so it names the zone's main city, not the visitor's.", bars(s.zone, (z) => z === "Unknown" ? z : city(z) + " time")))],
    sources: (s) => [make("div", { className: "grid" }, panel("Where visits come from", "Direct also includes apps that hide the source, such as WhatsApp.", bars(s.source)), panel("Referring websites", "", bars(s.referrer.filter((r) => r.name !== "Unknown"))))],
    projects: (s) => [make("div", { className: "grid" }, panel("Projects opened", "Visits that opened each project", bars(pick(s, "project"), project)), panel("Videos played", "Visits that played each video", bars(pick(s, "media"), project)), panel("Project links followed", "", bars(pick(s, "link"), nice)))],
    guestbook: async () => {
      const tabs = make("div", { className: "filters", role: "group", "aria-label": "Note status" }, ...["pending", "approved", "rejected", "all"].map((x) => { const b = make("button", { type: "button", onclick: () => { state = x; go("guestbook"); } }, nice(x)); b.setAttribute("aria-pressed", x === state); return b; }));
      const rows = await ask("/rest/v1/notes?select=*&order=created_at.desc&limit=200" + (state === "all" ? "" : "&status=eq." + state), { method: "GET" }); const gap = make("p", { className: "note" }, "Only approved notes appear on your portfolio.");
      return [tabs, gap, rows.length ? make("ul", { className: "notes" }, ...rows.map(card)) : make("p", { className: "empty" }, state === "pending" ? "Nothing is waiting for you." : "No notes here yet.")];
    }
  };
  function visit(v) {
    const place = [city(v.zone) && city(v.zone) + " time", v.country && country(v.country)].filter(Boolean).join(", "); let theirs = ""; try { if (v.zone && v.zone !== zone) theirs = " (" + clock(v.started_at, { hour: "numeric", minute: "2-digit", timeZone: v.zone }) + " for them)"; } catch {}
    return make("li", {}, make("details", {}, make("summary", {}, make("time", {}, clock(v.started_at)), make("span", {}, [v.os === "iOS" ? "iPhone" : v.os === "iPadOS" ? "iPad" : v.device + ", " + v.os, v.browser, v.source === "Direct" ? "came directly" : "from " + (v.source === "Other websites" ? v.referrer : v.source)].join(" · "), make("br"), make("em", {}, [place, v.came_back ? "came back the same day" : ""].filter(Boolean).join(" · ") + theirs)), make("em", {}, length((new Date(v.last_seen) - new Date(v.started_at)) / 1000))),
      make("ol", { className: "steps" }, ...v.steps.map((e) => make("li", {}, make("time", {}, clock(e.at, { hour: "numeric", minute: "2-digit" })), act(e))))));
  }
  function card(n) {
    const say = make("span", { className: "error", role: "alert" }), acts = make("div", { className: "acts" }, make("span", { className: "state " + n.status }, { pending: "● Pending", approved: "✓ Approved", rejected: "✕ Rejected" }[n.status])), li = make("li", {}, make("p", { dir: "auto" }, n.message), make("small", {}, make("bdi", {}, n.name || "No name"), " · " + TOPIC[n.topic] + " · " + clock(n.created_at)), acts, say);
    const run = async (o) => { for (const b of acts.querySelectorAll("button")) b.disabled = true; try { const r = await ask("/rest/v1/notes?id=eq." + n.id, { prefer: "return=representation", ...o }); if (!r?.length) throw 0; await go("guestbook"); } catch { say.textContent = "That didn't go through. Nothing was changed."; for (const b of acts.querySelectorAll("button")) b.disabled = false; } };
    const b = (text, cls, f) => { const x = make("button", { type: "button", className: cls }, text); x.addEventListener("click", f); return x; };
    if (n.status !== "approved") acts.append(b("Approve", "yes", () => run({ method: "PATCH", body: { status: "approved" } }))); if (n.status !== "rejected") acts.append(b("Reject", "", () => run({ method: "PATCH", body: { status: "rejected" } })));
    const del = b("Delete", "del", () => { if (del.dataset.sure) run({ method: "DELETE" }); else { del.dataset.sure = 1; del.textContent = "Delete for good?"; setTimeout(() => { delete del.dataset.sure; del.textContent = "Delete"; }, 4000); } }); acts.append(del); return li;
  }

  if (!cloud.ready) { $("gate-text").textContent = "The dashboard isn't connected to a database yet."; for (const n of document.querySelectorAll("#login label,#enter")) n.hidden = true; }
  else if (session) enter().catch((e) => gate(e.status === 401 || e.status === 400 ? "Please sign in again." : "The database can't be reached right now. Try again in a moment."));
})();
