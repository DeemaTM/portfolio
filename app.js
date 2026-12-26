"use strict";

const data = window.portfolio;
const ui = (window.i18n && window.i18n.t) || {};
const $ = (id) => document.getElementById(id);
const dialog = $("detail");
const roomy = matchMedia("(hover: hover) and (min-width: 861px)");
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

function showDetail(entry) {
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
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

// Every project cover is drawn in characters that belong to that project,
// then resolves into the real image. Order follows content.js.
const COVERS = [" .'^*<>▲#", " .·♩♪♫✦◆", " .:-=/|\\▚", " .،؛ـ؟«»!", " ._-[]|P▣", " .·oO0◎@", " .·-+=✚▓"];

function card(entry, index, ramp) {
  const button = element("button", "card");
  button.type = "button";
  const art = artwork(entry) || element("div", "artwork art-rings");
  const caption = element("span", "card-caption");
  const tags = element("span", "card-tags");
  tags.append(...(entry.skills || []).map((skill) => element("span", "", skill)));
  const arrow = element("span", "card-open", ui.open + " " + ui.arrow);
  arrow.setAttribute("aria-hidden", "true");
  caption.append(element("span", "eyebrow", entry.category), element("span", "card-title", entry.name), element("span", "card-summary", entry.summary), arrow);
  const frame = element("span", "card-frame");
  frame.append(art);
  button.append(frame, caption);
  // Over the picture on hover; where there is no hover, plainly under the text.
  const place = () => { if (roomy.matches) frame.append(tags); else caption.insertBefore(tags, arrow); };
  place(); roomy.addEventListener("change", place);
  button.addEventListener("click", () => showDetail(entry));

  const img = art.querySelector("img");
  if (img) {
    window.ascii.cover(art, img, ramp, () => {
      const seen = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        // Hold the text version for a moment before the picture comes through.
        setTimeout(() => {
          art.classList.add("decoding");
          setTimeout(() => { art.classList.remove("decoding"); art.classList.add("lens"); }, 1450);
        }, 700);
      }, { threshold: .5 });
      seen.observe(art);
    });
  } else {
    const canvas = element("canvas", "cover-scene");
    art.setAttribute("aria-hidden", "true"); art.append(canvas);
    window.ascii.mountScene(canvas, "rings", { ramp, cell: 7 });
  }
  if (hoverable) button.addEventListener("pointermove", (event) => {
    const box = frame.getBoundingClientRect(), x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    frame.style.setProperty("--mx", x * 100 + "%"); frame.style.setProperty("--my", y * 100 + "%");
    frame.style.setProperty("--rx", (.5 - y) * 5 + "deg"); frame.style.setProperty("--ry", (x - .5) * 6 + "deg");
  });
  return button;
}

function renderArchive(category) {
  const entries = data.archive.filter((entry) => category === null || entry.category === category);
  $("archive-grid").replaceChildren(...entries.map((entry, i) => card(entry, i, " .·:♡SNSD")));
}

const categories = [...new Set(data.archive.map((entry) => entry.category))];
$("filters").hidden = categories.length < 2;
for (const category of [null, ...categories]) {
  const button = element("button", "filter", category ?? ui.all);
  button.type = "button";
  button.setAttribute("aria-pressed", category === null);
  button.addEventListener("click", () => {
    for (const filter of $("filters").children) filter.setAttribute("aria-pressed", filter === button);
    renderArchive(category);
  });
  $("filters").append(button);
}
renderArchive(null);
$("project-grid").append(...data.projects.map((entry, i) => card(entry, i, COVERS[i % COVERS.length])));

$("hero-computer").src = data.heroImage;
$("hero-intro").textContent = data.intro;
for (const word of data.profile.bio.split(" ")) $("bio").append(element("span", "word", word), " ");
for (const [term, text] of ui.facts) $("facts").append(element("dt", "", term), element("dd", "", text));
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
if (labArt) $("lab-art").replaceWith(labArt);
else $("lab-art").remove();
for (const topic of data.lab.topics) {
  const detail = element("details", "lab-topic");
  detail.append(element("summary", "", topic.title), element("p", "", topic.text));
  $("lab-topics").append(detail);
}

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
window.openProject = (index) => { if (!data.projects[index]) return false; showDetail(data.projects[index]); return true; };

// ---------- navigation, scroll progress, track ----------
const header = $("site-header"), menuButton = $("menu-button"), menuLabel = $("menu-label");
const navLinks = [...$("site-nav").querySelectorAll("a")];
const stops = navLinks.map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }));
const rail = $("rail");
for (const stop of stops) { stop.tick = element("i"); rail.append(stop.tick); }

function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", open);
  document.documentElement.classList.toggle("no-scroll", open);
  menuLabel.textContent = open ? ui.closeMenu : header.dataset.here || ui.menu;
}
menuButton.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
addEventListener("keydown", (event) => { if (event.key === "Escape" && header.classList.contains("menu-open")) { setMenu(false); menuButton.focus(); } });
for (const link of navLinks) link.addEventListener("click", () => setMenu(false));
matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));

const words = [...$("bio").querySelectorAll(".word")];
let here = null, queued = false;
function onScroll() {
  queued = false;
  const max = document.documentElement.scrollHeight - innerHeight, progress = max > 0 ? Math.min(1, scrollY / max) : 0;
  header.style.setProperty("--progress", progress);
  header.classList.toggle("is-scrolled", scrollY > 30);
  let active = null;
  for (const stop of stops) {
    const top = stop.section.getBoundingClientRect().top;
    if (top < innerHeight * .45) active = stop;
    stop.tick.style.setProperty("--at", max > 0 ? Math.min(1, Math.max(0, (top + scrollY - innerHeight * .2) / max)) : 0);
  }
  if (progress > .995) active = stops[stops.length - 1];
  if (active !== here) {
    here = active;
    for (const stop of stops) {
      if (stop === here) stop.link.setAttribute("aria-current", "true"); else stop.link.removeAttribute("aria-current");
      stop.tick.classList.toggle("on", stop === here);
    }
    header.dataset.here = here ? here.link.textContent : "";
    if (!header.classList.contains("menu-open")) menuLabel.textContent = header.dataset.here || ui.menu;
    if (here && hoverable) window.ascii.scramble(here.link);
    dispatchEvent(new CustomEvent("sectionchange", { detail: here ? here.section.id : "top" }));
  }
  const bio = $("bio").getBoundingClientRect(), lit = (innerHeight * .86 - bio.top) / (bio.height + innerHeight * .28) * words.length;
  if (bio.bottom > 0 && bio.top < innerHeight) words.forEach((word, i) => word.classList.toggle("lit", i < lit));
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
new ResizeObserver(queue).observe(document.body);
onScroll();

// ---------- reveals, cover art, background ----------
const revealer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    revealer.unobserve(entry.target); entry.target.classList.add("in");
    entry.target.querySelectorAll(".eyebrow").forEach(window.ascii.scramble);
  }
}, { rootMargin: "0px 0px -12% 0px" });
for (const node of document.querySelectorAll(".section-head,.card,.about-title,.id-desk,.about-side,.lab-grid > *,.playground,.crt,.contact-grid > div")) { node.classList.add("reveal"); revealer.observe(node); }
document.querySelectorAll("canvas.scene").forEach((canvas) => window.ascii.mountScene(canvas, canvas.dataset.scene));
document.querySelectorAll("canvas.dissolve").forEach(window.ascii.dissolve);
window.ascii.field($("field"));
{
  const art = document.querySelector(".lab-grid .artwork"), img = art && art.querySelector("img");
  if (img) window.ascii.cover(art, img, " .:01+*#", () => art.classList.add("lens"));
  if (art && hoverable) art.addEventListener("pointermove", (event) => {
    const box = art.getBoundingClientRect();
    art.style.setProperty("--mx", (event.clientX - box.left) / box.width * 100 + "%"); art.style.setProperty("--my", (event.clientY - box.top) / box.height * 100 + "%");
  });
}

// ---------- pointer ring ----------
if (hoverable && matchMedia("(pointer: fine)").matches) {
  const ring = $("cursor-ring"); let x = -99, y = -99, tx = x, ty = y, id = 0;
  const move = () => {
    x += (tx - x) * .22; y += (ty - y) * .22; ring.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    id = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(move) : 0;
  };
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    if (x < 0) { x = event.clientX; y = event.clientY; }
    tx = event.clientX; ty = event.clientY; ring.classList.add("on");
    ring.classList.toggle("big", !!event.target.closest?.("a,button,summary,input,.play-stage,.hit"));
    if (!id) id = requestAnimationFrame(move);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));
}
