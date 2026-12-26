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
      facts: [["Studying", "Artificial Intelligence, Princess Nourah bint Abdulrahman University"], ["Building", "Interactive experiences in Unity"], ["Wiring", "Hardware that connects physical controls to digital environments"], ["Also", "UI and web design, photo and video editing, translation"]],
      playTitle: "Playground", playSub: "Four small experiments, drawn live in your browser.",
      play: {
        forms: { tab: "Forms", note: "Solid objects drawn with nothing but characters. Drag to turn them, or move to catch their eye.", eye: "Eye", headset: "Headset", robot: "Robot", torus: "Torus" },
        signal: { tab: "Signal", note: "An image broken down into text. Move across it to tune the picture back in.", size: "Character size", computer: "Computer", rhythm: "Rhythm stage", truck: "Fire truck" },
        flow: { tab: "Flow", note: "Particles following an invisible current. Drag to stir it.", clear: "Clear", calm: "Calm", wild: "Wild" },
        type: { tab: "Type", note: "Write something and it becomes a wave of characters.", label: "Your text", value: "DEEMA" }
      },
      crtTitle: "This one still boots.", crtText: "Click the computer, or type help anywhere on the page.",
      termTitle: "Terminal", termOpen: "Open terminal", termClose: "Close terminal", termInput: "Command",
      term: {
        hello: "Welcome. Type help to see what works here.",
        help: [["about", "who I am"], ["projects", "list the work"], ["open 1", "open a project by number"], ["archive", "go to the archive"], ["lab", "go to the lab"], ["contact", "ways to reach me"], ["cv", "open my CV"], ["lang", "switch to Arabic"], ["clear", "empty the screen"], ["exit", "close the terminal"]],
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
      facts: [["أدرس", "الذكاء الاصطناعي، جامعة الأميرة نورة بنت عبدالرحمن"], ["أبني", "تجارب تفاعلية في Unity"], ["أوصّل", "عتادًا يربط أدوات التحكم الحقيقية بالبيئات الرقمية"], ["وأيضًا", "تصميم الواجهات والمواقع، وتحرير الصور والفيديو، والترجمة"]],
      playTitle: "ساحة التجارب", playSub: "أربع تجارب صغيرة تُرسم مباشرة في متصفحك.",
      play: {
        forms: { tab: "أشكال", note: "مجسّمات مرسومة بالحروف والرموز فقط. اسحب لتديرها، أو حرّك المؤشر لتلفت نظرها.", eye: "عين", headset: "نظارة", robot: "روبوت", torus: "حلقة" },
        signal: { tab: "إشارة", note: "صورة مفكّكة إلى نص. مرّر فوقها لتعود الصورة.", size: "حجم الحروف", computer: "الحاسوب", rhythm: "مرحلة الإيقاع", truck: "شاحنة الإطفاء" },
        flow: { tab: "تيّار", note: "جسيمات تتبع تيّارًا غير مرئي. اسحب لتحرّكه.", clear: "مسح", calm: "هادئ", wild: "صاخب" },
        type: { tab: "كتابة", note: "اكتب أي شيء ليتحوّل إلى موجة من الرموز.", label: "نصّك", value: "ديما" }
      },
      crtTitle: "هذا الحاسوب ما زال يعمل.", crtText: "اضغط على الحاسوب، أو اكتب help في أي مكان من الصفحة.",
      termTitle: "الطرفية", termOpen: "افتح الطرفية", termClose: "أغلق الطرفية", termInput: "أمر",
      term: {
        hello: "أهلًا بك. اكتب help لعرض الأوامر المتاحة.",
        help: [["about", "من أنا"], ["projects", "قائمة المشاريع"], ["open 1", "افتح مشروعًا برقمه"], ["archive", "انتقل إلى الأرشيف"], ["lab", "انتقل إلى المختبر"], ["contact", "طرق التواصل معي"], ["cv", "افتح سيرتي الذاتية"], ["lang", "بدّل إلى الإنجليزية"], ["clear", "امسح الشاشة"], ["exit", "أغلق الطرفية"]],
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
