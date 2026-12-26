"use strict";

const data = window.portfolio;
const ui = (window.i18n && window.i18n.t) || {};
const $ = (id) => document.getElementById(id);
const dialog = $("detail");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const hoverable = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function artwork(entry) {
  if (!entry.image && !entry.art) return null;
  const art = element("div", entry.art ? "artwork art-" + entry.art : "artwork");
  if (entry.image) {
    const img = element("img");
    img.src = entry.image;
    img.alt = entry.alt || "";
    img.loading = "lazy";
    if (entry.imageFit) img.style.objectFit = entry.imageFit;
    if (entry.imageBg) art.style.background = entry.imageBg;
    art.append(img);
  } else {
    art.setAttribute("aria-hidden", "true");
    const symbols = { snsd: "SNSD", design: "✳", translation: "Aa / أ" };
    if (symbols[entry.art]) art.append(element("span", "art-type", symbols[entry.art]));
  }
  return art;
}

function openInNewTab(anchor) {
  anchor.target = "_blank";
  anchor.rel = "noopener";
}

function appendLinks(container, links, variant = "button secondary") {
  for (const link of links) {
    if (!link.url || !link.label) continue;
    const destination = new URL(link.url, location.href);
    if (!["https:", "http:", "mailto:", "file:"].includes(destination.protocol)) continue;
    const anchor = element("a", variant, link.label + " " + ui.arrow);
    anchor.href = link.url;
    if (destination.protocol.startsWith("http")) openInNewTab(anchor);
    container.append(anchor);
  }
}

function projectShot(item) {
  const figure = element("figure", "project-shot");
  figure.append(artwork(item), element("figcaption", "", item.caption));
  return figure;
}

function showDetail(entry, from) {
  const links = element("div", "contact-actions");
  appendLinks(links, entry.links);
  const art = artwork(entry);
  const sections = (entry.sections || []).map((item) => {
    const section = element("section", "case-section");
    section.append(element("h3", "", item.title), element("p", "", item.text));
    if (item.arabicExample) {
      const example = element("p", "subtitle-example", ui.sampleCue);
      const subtitle = element("q", "", item.arabicExample);
      subtitle.lang = "ar";
      subtitle.dir = "rtl";
      example.append(subtitle);
      section.append(example);
    }
    section.append(...(item.shots || []).map(projectShot));
    if (item.links?.length) {
      const sectionLinks = element("div", "contact-actions");
      appendLinks(sectionLinks, item.links);
      section.append(sectionLinks);
    }
    return section;
  });
  const skills = element("ul", "project-skills");
  skills.append(...(entry.skills || []).map((skill) => element("li", "", skill)));
  const gameplay = element("figure", "gameplay-video");
  if (entry.video) {
    const player = element("video");
    player.controls = true;
    player.playsInline = true;
    player.preload = "none";
    player.poster = entry.videoPoster || entry.image || "";
    if (entry.videoSize) player.style.aspectRatio = entry.videoSize.join(" / ");
    player.src = entry.video;
    player.setAttribute("aria-label", entry.videoLabel || entry.name + " · " + ui.gameplay);
    const caption = element("figcaption", "", entry.videoCaption);
    if (entry.videoCredit) caption.append(element("strong", "video-credit", entry.videoCredit));
    gameplay.append(player, caption);
  }
  const behind = element("section", "case-section behind-scenes");
  if (entry.behindText || entry.behindScenes?.length) {
    behind.append(element("h3", "", ui.behind));
    if (entry.behindText) behind.append(element("p", "", entry.behindText));
    behind.append(...(entry.behindScenes || []).map(projectShot));
  }
  if (entry.report) {
    const report = element("a", "button secondary", (entry.reportLabel || ui.report) + " " + ui.arrow);
    report.href = entry.report;
    openInNewTab(report);
    links.append(report);
  }
  const showCover = art && !entry.sections?.some((section) => section.shots?.length);
  $("detail-body").replaceChildren(
    element("p", "eyebrow", entry.category),
    Object.assign(element("h2", "", entry.name), { id: "detail-title" }),
    element("p", "detail-copy", entry.description),
    ...(skills.children.length ? [skills] : []),
    ...(entry.video ? [gameplay] : showCover ? [art] : []),
    ...sections,
    ...(entry.gallery || []).map(projectShot),
    ...(behind.children.length ? [behind] : []),
    links
  );
  const place = data.projects.indexOf(entry);
  if (place >= 0) {
    const upcoming = data.projects[(place + 1) % data.projects.length];
    const next = element("button", "next-project");
    next.type = "button";
    next.append(element("span", "", ui.next), element("strong", "", upcoming.name));
    next.addEventListener("click", () => { dialog.querySelector("video")?.pause(); showDetail(upcoming); });
    $("detail-body").append(next);
  }
  if (!dialog.open) {
    dialog.showModal();
    window.flow.hold("detail");
    // The room opens outwards from the curtain that was just drawn aside.
    if (from && !calm.matches) {
      const r = from.getBoundingClientRect(), box = [r.top, innerWidth - r.right, innerHeight - r.bottom, r.left].map((v) => Math.max(0, v) + "px").join(" ");
      dialog.animate([{ clipPath: "inset(" + box + ")", opacity: .4 }, { clipPath: "inset(" + box + ")", opacity: 1, offset: .22 }, { clipPath: "inset(0px 0px 0px 0px)", opacity: 1 }], { duration: 820, easing: "cubic-bezier(.65,0,.2,1)" });
    }
  }
  dialog.scrollTop = 0;
}

// ---------- the corridor of curtains ----------
const DYES = ["amber", "dusk", "tide", "amber", "bloom", "tide", "amber"];
const view = $("journey-view"), journey = $("journey"), archiveStop = $("archive-stop");
const stopsList = []; // everything the visitor passes, in order
let opened = null;

function curtainStop(entry, index, dye) {
  const stop = element("article", "stop card" + (index % 2 ? " flip" : ""));
  const host = element("button", "curtain"); host.type = "button"; host.setAttribute("aria-label", ui.open + ": " + entry.name);
  const behind = element("span", "curtain-view"); host.append(behind);
  const text = element("div", "stop-text"), tags = element("ul", "card-tags"), go = element("button", "button secondary card-open", ui.open + " " + ui.arrow);
  go.type = "button"; tags.append(...(entry.skills || []).map((skill) => element("li", "", skill)));
  text.append(element("p", "eyebrow", entry.category), element("h3", "card-title", entry.name), element("p", "card-summary", entry.summary), tags, go);
  stop.append(host, text);
  let image = null;
  if (entry.image) {
    image = element("img"); image.alt = entry.alt || ""; image.decoding = "async"; image.src = entry.image;
    if (entry.imageFit) image.style.objectFit = entry.imageFit; if (entry.imageBg) behind.style.background = entry.imageBg; behind.append(image);
  } else { const c = element("canvas", "cover-scene"); behind.append(c); window.ascii.mountScene(c, "rings", { ramp: " .·oO0@", cell: 8 }); }
  const curtain = new window.Curtain(host, { image, scene: image ? null : "rings", fit: entry.imageFit, bg: entry.imageBg, dye });
  image?.addEventListener("load", () => { if (curtain.ready) curtain.build(); });
  let busy = false;
  const enter = async () => {
    if (busy) return; busy = true; opened = curtain; dispatchEvent(new CustomEvent("projectopen", { detail: stop }));
    const b = host.getBoundingClientRect(); window.flow.burst(b.left + b.width / 2, b.top + b.height / 2, 520, b.width * .5); window.sound?.sweep();
    await curtain.open(); if (opened === curtain) showDetail(entry, host); busy = false;
  };
  stop.addEventListener("click", (event) => { if (event.target.closest("a")) return; enter(); });
  Object.assign(stop, { curtain, entry, host, enter });
  return stop;
}

view.querySelector(".stop.title").after(...data.projects.map((entry, i) => curtainStop(entry, i, DYES[i % DYES.length])));
function renderArchive(category) {
  view.querySelectorAll(".stop.from-archive").forEach((n) => { n.curtain.stop(); n.remove(); });
  archiveStop.after(...data.archive.filter((e) => category === null || e.category === category).map((e, i) => { const n = curtainStop(e, i + 1, "bloom"); n.classList.add("from-archive"); return n; }));
  listStops();
}
function listStops() { stopsList.splice(0, 99, ...view.querySelectorAll(".stop")); journey.style.setProperty("--n", stopsList.length); $("archive").style.setProperty("--i", stopsList.indexOf(archiveStop)); }

const categories = [...new Set(data.archive.map((entry) => entry.category))];
$("filters").hidden = categories.length < 2;
for (const category of [null, ...categories]) {
  const button = element("button", "filter", category ?? ui.all); button.type = "button"; button.setAttribute("aria-pressed", category === null);
  button.addEventListener("click", () => { for (const f of $("filters").children) f.setAttribute("aria-pressed", f === button); renderArchive(category); });
  $("filters").append(button);
}
renderArchive(null);
const hint = element("p", "curtain-hint", matchMedia("(hover: hover)").matches ? ui.hintMouse : ui.hintTouch);
stopsList[1].host.after(hint);

const flat = () => calm.matches; // no travelling for people who asked for less motion
const stepSize = () => journey.offsetHeight > innerHeight ? (journey.offsetHeight - view.offsetHeight) / (stopsList.length - 1) : 1;
const stopScroll = (i) => flat() ? stopsList[i].getBoundingClientRect().top + scrollY - 90 : journey.getBoundingClientRect().top + scrollY + i * stepSize();
const goStop = (i) => scrollTo({ top: stopScroll(i) + (i ? 2 : 0), behavior: calm.matches ? "auto" : "smooth" });
stopsList.forEach((stop, i) => {
  if (!stop.entry) return;
  const b = element("button"); b.type = "button"; b.append(element("span", "", stop.entry.name)); b.addEventListener("click", () => goStop(i)); stop.dot = b; $("journey-index").append(b);
});

$("hero-computer").src = data.heroImage;
$("hero-intro").textContent = data.intro;
$("bio").append(element("span", "sr", data.profile.bio));
$("id-role").textContent = data.profile.role;
if (data.profile.portrait) {
  const portrait = element("img");
  portrait.src = data.profile.portrait;
  portrait.alt = ui.portraitAlt;
  $("portrait").removeAttribute("aria-hidden");
  $("portrait").replaceChildren(portrait);
}

$("lab-intro").textContent = data.lab.intro;
const labArt = artwork(data.lab);
if (labArt) $("lab-art").replaceWith(Object.assign(labArt, { id: "lab-art" }));
else $("lab-art").remove();

$("contact-copy").textContent = data.contact.message;
if (data.contact.phone) {
  const phone = element("a", "contact-method");
  phone.href = "tel:" + data.contact.phone.replace(/[^+\d]/g, "");
  phone.append(element("span", "", ui.phone), Object.assign(element("strong", "", data.contact.phone), { dir: "ltr" }), element("span", "contact-arrow", ui.arrow));
  phone.lastChild.setAttribute("aria-hidden", "true");
  $("contact-methods").append(phone);
}
if (data.contact.email) {
  const email = element("a", "contact-method");
  email.href = "mailto:" + data.contact.email;
  email.append(element("span", "", ui.email), Object.assign(element("strong", "", data.contact.email), { dir: "ltr" }), element("span", "contact-arrow", ui.arrow));
  email.lastChild.setAttribute("aria-hidden", "true");
  $("contact-methods").append(email);
}
if (data.profile.cv) {
  const cv = element("a", "button", ui.cv + " " + ui.arrow);
  cv.href = data.profile.cv;
  openInNewTab(cv);
  $("contact-actions").append(cv);
}
appendLinks($("contact-actions"), data.contact.links, "button");
$("year").textContent = new Date().getFullYear();

dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  dialog.querySelector("video")?.pause();
  window.flow.hold(null);
  opened?.close(); opened = null;
});

function tilt(surface, target) {
  surface.addEventListener("pointermove", (event) => {
    const box = surface.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    target.style.setProperty("--rx", (-y * 15) + "deg");
    target.style.setProperty("--ry", (x * 18) + "deg");
  });
  surface.addEventListener("pointerleave", () => {
    target.style.removeProperty("--rx");
    target.style.removeProperty("--ry");
  });
}
if (hoverable) tilt($("id-desk"), $("id-card"));
window.openProject = (index) => { const stop = stopsList.filter((s) => s.entry)[index]; if (!stop) return false; showDetail(stop.entry); return true; };

// ---------- the index: everything, one step away ----------
const contents = $("contents");
{
  const block = (title, items) => { const s = element("section"), ul = element("ul"); s.append(element("h2", "", title), ul); for (const it of items) { const li = element("li"); li.append(it); ul.append(li); } $("contents-body").append(s); };
  const leave = (n) => { n.addEventListener("click", () => contents.close()); return n; };
  block(ui.pages, [...$("site-nav").querySelectorAll("a")].map((a) => { const n = element("a", "", a.textContent); n.href = a.getAttribute("href"); return leave(n); }));
  block(ui.projects, stopsList.filter((s) => s.entry).map((s) => { const n = element("button", "", s.entry.name); n.type = "button"; n.addEventListener("click", () => { contents.close(); showDetail(s.entry); }); return n; }));
  const link = (label, href) => { const n = element("a", "", label); n.href = href; if (!/^(mailto|tel):/.test(href)) openInNewTab(n); return n; };
  block(ui.reach, [link(ui.cv, data.profile.cv), link(data.contact.email, "mailto:" + data.contact.email), Object.assign(link(data.contact.phone, "tel:" + data.contact.phone.replace(/[^+\d]/g, "")), { dir: "ltr" }), ...data.contact.links.map((l) => link(l.label, l.url))]);
}
$("index-button").addEventListener("click", () => contents.showModal());
contents.addEventListener("click", (e) => { if (e.target === contents) contents.close(); });

// ---------- where we are ----------
const places = [["top", $("top")], ["work", $("work")], ["studio", $("studio")], ["about", $("about")], ["lab", $("lab")], ["contact", $("contact")]];
const navLinks = [...$("site-nav").querySelectorAll("a")];
let here = "", at = -1, queued = false, lastY = scrollY;
const smooth = (v) => { const p = Math.min(1, Math.max(0, v)); return p * p * (3 - 2 * p); };
const ltr = document.documentElement.dir === "rtl" ? -1 : 1;

function travel() {
  if (flat()) { stopsList.forEach((s) => { s.removeAttribute("style"); s.dataset.on = "1"; if (s.curtain && !s.curtain.ready) s.curtain.build(); }); return 0; }
  const q = -journey.getBoundingClientRect().top / stepSize(), dy = Math.max(-60, Math.min(60, scrollY - lastY));
  const near = q > -1.3 && q < stopsList.length + .3;
  stopsList.forEach((stop, i) => {
    let p = q - i; if (i === 0 && p < 0) p = 0; if (i === stopsList.length - 1 && p > 0) p = 0;
    const seen = near && Math.abs(p) < .84; stop.style.visibility = seen ? "visible" : "hidden";
    if (!seen) { if (stop.dataset.on) { stop.dataset.on = ""; stop.curtain?.stop(); } return; }
    // Hold still around the middle, then move through depth: each curtain comes
    // out of the distance, and passes by on either side as you walk on.
    const e = Math.sign(p) * smooth((Math.abs(p) - .2) / .62), far = e < 0 ? -e : 0, past = e > 0 ? e : 0, side = (stop.classList.contains("flip") ? -1 : 1) * ltr;
    stop.style.transform = "translate3d(" + (past * side * -9 - far * side * 5) + "vw," + (far * 7 - past * 3) + "vh,0) scale(" + (1 - far * .56 + past * .85) + ") rotateY(" + (past * side * 16) + "deg)";
    stop.style.opacity = 1 - Math.pow(Math.abs(e), 1.25); stop.style.zIndex = 50 - Math.round(Math.abs(p) * 20); stop.style.pointerEvents = Math.abs(p) < .45 ? "auto" : "none";
    if (stop.curtain) { if (!stop.dataset.on) { stop.curtain.start(); stop.curtain.shake(1.1 * side); if (!stop.met && Math.abs(p) < .84) stop.met = setTimeout(() => stop.curtain.invite(), 900); } if (Math.abs(dy) > 3) stop.curtain.shake(dy * .012 * side); }
    stop.dataset.on = "1";
  });
  return Math.max(0, Math.min(stopsList.length - 1, Math.round(q)));
}

function onScroll() {
  queued = false;
  const stop = travel(), mid = innerHeight * .5; let place = "top";
  for (const [id, n] of places) if (n.getBoundingClientRect().top < mid) place = id;
  if (place === "work" && !flat() && stop >= stopsList.indexOf(archiveStop)) place = "archive";
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 8) place = "contact";
  if (stop !== at) { at = stop; stopsList.forEach((s, i) => s.dot?.setAttribute("aria-current", i === at)); $("journey-index").classList.toggle("on", !!stopsList[at]?.entry); }
  if (place !== here) {
    here = place; window.flow.set(here); document.documentElement.dataset.place = here;
    let label = "";
    for (const a of navLinks) { const on = a.getAttribute("href") === "#" + here; if (on) { a.setAttribute("aria-current", "true"); label = a.textContent; if (hoverable) window.ascii.scramble(a); } else a.removeAttribute("aria-current"); }
    $("index-label").textContent = label && matchMedia("(max-width: 860px)").matches ? label : ui.index;
    dispatchEvent(new CustomEvent("sectionchange", { detail: here }));
  }
  // Each scene arrives in its own way; CSS turns these numbers into movement.
  for (const n of arriving) { const b = n.getBoundingClientRect(); if (b.top < innerHeight * 1.3 && b.bottom > -200) n.style.setProperty("--in", calm.matches ? 1 : smooth((innerHeight - b.top) / (innerHeight * (n.closest(".contact") ? .36 : .72))).toFixed(3)); }
  const hero = $("top"); hero.style.setProperty("--away", calm.matches ? 0 : Math.min(1, Math.max(0, scrollY / (innerHeight * .8))).toFixed(3));
  lastY = scrollY;
}
const arriving = [$("studio"), $("id-desk"), ...document.querySelectorAll(".bench-item,.crt,.contact-links,.contact .scene")];
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); calm.addEventListener("change", () => location.reload());
new ResizeObserver(queue).observe(document.body);
Object.assign(window, { journeyInfo: { stops: stopsList, scrollOf: stopScroll, flat } });
onScroll();
if (location.hash === "#archive") setTimeout(() => $("archive").scrollIntoView(), 60);

document.querySelectorAll("canvas.scene").forEach((canvas) => window.ascii.mountScene(canvas, canvas.dataset.scene));

// The studio is heavy, so it is fetched only when the visitor gets close.
new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); import("./studio.js?v=49").catch((err) => { console.error(err); window.studioFallback?.(); }); } }, { rootMargin: "900px" }).observe($("studio"));

// ---------- pointer ring ----------
if (hoverable && matchMedia("(pointer: fine)").matches) {
  const ring = $("cursor-ring"); let x = -99, y = -99, tx = x, ty = y, id = 0;
  const move = () => { x += (tx - x) * .22; y += (ty - y) * .22; ring.style.transform = "translate3d(" + x + "px," + y + "px,0)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(move) : 0; };
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return; if (x < 0) { x = event.clientX; y = event.clientY; }
    tx = event.clientX; ty = event.clientY; ring.classList.add("on"); ring.classList.toggle("big", !!event.target.closest?.("a,button,summary,input,canvas,.hit")); if (!id) id = requestAnimationFrame(move);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));
}
