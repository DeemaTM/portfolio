"use strict";
// Interface text in English and Arabic. The Arabic version opens with ?lang=ar.
// Project text lives in content.js (English) and content.ar.js (Arabic).
(() => {
  const strings = {
    en: {
      title: "Deema Almanea — Portfolio",
      skip: "Skip to work", brand: "Deema Almanea home", nav: "Main navigation",
      navWork: "Work", navArchive: "Archive", navAbout: "About", navLab: "Lab",
      heroTop1: "PERSONAL PORTFOLIO", heroTop2: "AI / XR / CREATIVE TECH",
      heroFirst: "DEEMA", heroLast: "ALMANEA",
      heroAlt: "Lilac retro CRT computer with an acid-green pixel star on its screen",
      explore: "Explore work",
      workEyebrow: "PORTFOLIO / TECHNICAL PROJECTS", workTitle: "Selected work<span>.</span>",
      workSub: "XR games, Arabic NLP, and software projects.",
      archiveEyebrow: "WEB / LOCALIZATION", archiveTitle: "Creative archive<span>.</span>", filters: "Filter the creative archive",
      aboutEyebrow: "ABOUT", aboutTitle: "Hi, I’m<br>Deema<span>.</span>", profile: "PROFILE", portraitAlt: "Portrait of Deema Almanea",
      labEyebrow: "ELECTRONICS / AI", labTitle: "Hardware lab<span>.</span>",
      contactEyebrow: "CONTACT", contactTitle: "Let’s connect<span>.</span>",
      cv: "View CV (PDF)", phone: "Phone", email: "Email",
      footerName: "Deema Almanea", backTop: "Back to top ↑",
      detailBar: "PORTFOLIO / PROJECT DETAIL", close: "Close project",
      all: "All", behind: "Behind the scenes", report: "View full report (PDF)",
      sampleCue: "Sample Arabic cue", gameplay: "gameplay", arrow: "↗",
      navContact: "Contact", menu: "Menu", closeMenu: "Close",
      role1: "AI STUDENT", role2: "XR DEVELOPER", role3: "CREATIVE TECHNOLOGIST",
      open: "Open project", next: "Next project",
      navStudio: "3D Studio", index: "Index", indexClose: "Close index", projects: "Projects", pages: "Places", reach: "Contact",
      hintMouse: "Move through the beads. Click to open.", hintTouch: "Drag across the beads. Tap to open.",
      studioTitle: "3D Studio<span>.</span>", studioSub: "Where my 3D models will live.",
      studioAlt: "Decorative sculpture. Drag or use the arrow keys to turn it.",
      studioNote: "This sculpture is decoration made for this page, not one of my projects. Drag it to turn it, click it to open it.",
      studioFail: "3D needs WebGL, which is not available here. This is the version drawn in characters.",
      studio: { form: "Open", light: "Light", solid: "Solid", clay: "Clay", wire: "Wireframe", look: "Surface", sculpture: "Studio sculpture" },
      alarmOn: "Trigger the alarm", alarmOff: "Reset the alarm", wheel: "Steering wheel. Turn it to bend the current behind the page.",
      music: "Music", volume: "Volume", play: "Play music", pause: "Pause music", mute: "Mute", unmute: "Unmute", nextTrack: "Next track", sfx: "Sound effects", openPlayer: "Music controls",
      musicMissing: "This track could not be loaded.",
      crtTitle: "This one still boots.", crtText: "Click the computer, or type help anywhere on the page.",
      termTitle: "Terminal", termOpen: "Open terminal", termClose: "Close terminal", termInput: "Command",
      term: {
        hello: "Welcome. Type help to see what works here.",
        help: [["about", "who I am"], ["projects", "list the work"], ["open 1", "open a project by number"], ["archive", "go to the archive"], ["lab", "go to the lab"], ["studio", "go to the 3D studio"], ["say hello", "write it with the characters"], ["music", "play or pause the music"], ["contact", "ways to reach me"], ["cv", "open my CV"], ["lang", "switch to Arabic"], ["clear", "empty the screen"], ["exit", "close the terminal"]],
        hint: "There is one more command. It needs permission.",
        unknown: "command not found: ", tryHelp: "Try help.", noProject: "No project with that number. Try projects.",
        going: "Going there now.", denied: "Permission denied. Did you mean sudo deema?",
        sudo: ["Permission granted.", "You found the hidden part. Thank you for looking closely.", "She is happy you are here."]
      },
      toggleLabel: "عربي", toggleLang: "ar",
      chatter: { hover: ":3", idle: ["nya~", ":3"], tap: ["nya~", "hi!", ":3", "♡", "✦"] }
    },
    ar: {
      title: "ديما المانع — معرض الأعمال",
      skip: "انتقل إلى الأعمال", brand: "الصفحة الرئيسية لديما المانع", nav: "التنقل الرئيسي",
      navWork: "الأعمال", navArchive: "الأرشيف", navAbout: "نبذة", navLab: "المختبر",
      heroTop1: "معرض أعمال شخصي", heroTop2: "ذكاء اصطناعي / واقع ممتد / تقنية إبداعية",
      heroFirst: "ديما", heroLast: "المانع",
      heroAlt: "حاسوب CRT كلاسيكي بلون الليلك، وعلى شاشته نجمة بكسل خضراء فسفورية",
      explore: "استكشف أعمالي",
      workEyebrow: "معرض الأعمال / مشاريع تقنية", workTitle: "أعمال مختارة<span>.</span>",
      workSub: "ألعاب واقع ممتد، ومعالجة اللغة العربية، ومشاريع برمجية.",
      archiveEyebrow: "الويب / التعريب", archiveTitle: "الأرشيف الإبداعي<span>.</span>", filters: "تصفية الأرشيف الإبداعي",
      aboutEyebrow: "نبذة", aboutTitle: "أهلًا، أنا<br>ديما<span>.</span>", profile: "الملف الشخصي", portraitAlt: "صورة ديما المانع",
      labEyebrow: "إلكترونيات / ذكاء اصطناعي", labTitle: "مختبر العتاد<span>.</span>",
      contactEyebrow: "تواصل", contactTitle: "لنتواصل<span>.</span>",
      cv: "عرض السيرة الذاتية (PDF)", phone: "الجوال", email: "البريد",
      footerName: "ديما المانع", backTop: "العودة للأعلى ↑",
      detailBar: "معرض الأعمال / تفاصيل المشروع", close: "إغلاق المشروع",
      all: "الكل", behind: "خلف الكواليس", report: "عرض التقرير كاملًا (PDF)",
      sampleCue: "مثال على سطر ترجمة", gameplay: "لقطات اللعب", arrow: "↖",
      navContact: "تواصل", menu: "القائمة", closeMenu: "إغلاق",
      role1: "طالبة ذكاء اصطناعي", role2: "مطوّرة واقع ممتد", role3: "مطوّرة تقنيات إبداعية",
      open: "افتح المشروع", next: "المشروع التالي",
      navStudio: "استوديو 3D", index: "الفهرس", indexClose: "إغلاق الفهرس", projects: "المشاريع", pages: "الأماكن", reach: "التواصل",
      hintMouse: "حرّك المؤشر بين الخرز، واضغط لتفتح.", hintTouch: "اسحب إصبعك على الخرز، واضغط لتفتح.",
      studioTitle: "استوديو 3D<span>.</span>", studioSub: "هنا ستعيش مجسّماتي ثلاثية الأبعاد.",
      studioAlt: "منحوتة زخرفية. اسحبها أو استخدم الأسهم لتديرها.",
      studioNote: "هذه المنحوتة زخرفة صُنعت لهذه الصفحة، وليست من مشاريعي. اسحبها لتديرها، واضغط عليها لتتفتّح.",
      studioFail: "العرض ثلاثي الأبعاد يحتاج إلى WebGL، وهو غير متاح هنا. هذه نسخة مرسومة بالرموز.",
      studio: { form: "التفتّح", light: "الإضاءة", solid: "مصمت", clay: "طين", wire: "شبكي", look: "السطح", sculpture: "منحوتة الاستوديو" },
      alarmOn: "شغّل الإنذار", alarmOff: "أوقف الإنذار", wheel: "مقود. أدِره لتغيّر اتجاه التيار خلف الصفحة.",
      music: "الموسيقى", volume: "مستوى الصوت", play: "شغّل الموسيقى", pause: "أوقف الموسيقى مؤقتًا", mute: "كتم الصوت", unmute: "إلغاء الكتم", nextTrack: "المقطع التالي", sfx: "المؤثرات الصوتية", openPlayer: "عناصر الموسيقى",
      musicMissing: "تعذّر تحميل هذا المقطع.",
      crtTitle: "هذا الحاسوب ما زال يعمل.", crtText: "اضغط على الحاسوب، أو اكتب help في أي مكان من الصفحة.",
      termTitle: "الطرفية", termOpen: "افتح الطرفية", termClose: "أغلق الطرفية", termInput: "أمر",
      term: {
        hello: "أهلًا بك. اكتب help لعرض الأوامر المتاحة.",
        help: [["about", "من أنا"], ["projects", "قائمة المشاريع"], ["open 1", "افتح مشروعًا برقمه"], ["archive", "انتقل إلى الأرشيف"], ["lab", "انتقل إلى المختبر"], ["studio", "انتقل إلى الاستوديو"], ["say hello", "اكتبها بالرموز"], ["music", "شغّل الموسيقى أو أوقفها"], ["contact", "طرق التواصل معي"], ["cv", "افتح سيرتي الذاتية"], ["lang", "بدّل إلى الإنجليزية"], ["clear", "امسح الشاشة"], ["exit", "أغلق الطرفية"]],
        hint: "يوجد أمر إضافي، لكنه يحتاج إلى صلاحية.",
        unknown: "أمر غير معروف: ", tryHelp: "جرّب help.", noProject: "لا يوجد مشروع بهذا الرقم. جرّب projects.",
        going: "ننتقل إلى هناك الآن.", denied: "لا تملك الصلاحية. هل تقصد sudo deema؟",
        sudo: ["تم منح الصلاحية.", "وجدت الجزء المخفي. شكرًا لأنك دقّقت النظر.", "هي سعيدة بوجودك هنا."]
      },
      toggleLabel: "English", toggleLang: "en",
      chatter: { hover: ":3", idle: ["مياو~", ":3"], tap: ["مياو~", "هلا!", ":3", "♡", "✦"] }
    }
  };

  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const t = strings[lang];
  window.i18n = { lang, t };
  if (lang === "ar" && window.portfolioAr) window.portfolio = window.portfolioAr;

  document.title = t.title;
  for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = t[node.dataset.i18n];
  for (const node of document.querySelectorAll("[data-i18n-html]")) node.innerHTML = t[node.dataset.i18nHtml];
  for (const node of document.querySelectorAll("[data-i18n-aria]")) node.setAttribute("aria-label", t[node.dataset.i18nAria]);
  for (const node of document.querySelectorAll("[data-i18n-alt]")) node.alt = t[node.dataset.i18nAlt];

  const toggle = document.getElementById("lang-toggle");
  if (toggle) {
    toggle.textContent = t.toggleLabel;
    toggle.lang = t.toggleLang;
    toggle.hreflang = t.toggleLang;
    toggle.href = t.toggleLang === "ar" ? "?lang=ar" : location.pathname;
  }
  document.documentElement.classList.add("i18n-ready");
})();
