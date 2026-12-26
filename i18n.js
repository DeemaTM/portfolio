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
      heroFirst: "DeemA", heroLast: "Almanea",
      heroAlt: "Translucent lilac retro computer lit in teal",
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
      hintMouse: "Run your hand slowly through the beads. Click to open.", hintTouch: "Draw a finger through the beads. Tap to open.",
      studioTitle: "3D Studio<span>.</span>", studioSub: "Where my 3D models will live.",
      studioAlt: "Decorative sculpture. Drag or use the arrow keys to turn it.",
      studioFail: "3D needs WebGL, which is not available here. This is the version drawn in characters.",
      studio: { solid: "Solid", clay: "Clay", wire: "Wireframe", look: "Surface", sculpture: "Studio sculpture" },
      alarmOn: "Trigger the alarm", alarmOff: "Reset the alarm", wheel: "Steering wheel. Turn it to bend the current behind the page.",
      music: "Music", volume: "Volume", play: "Play music", pause: "Pause music", mute: "Mute", unmute: "Unmute", nextTrack: "Next track", openPlayer: "Music controls",
      musicMissing: "This track could not be loaded.",
      beadSound: "Beads", keySound: "Keys", soundsLabel: "Interaction sounds",
      guest: {
        topics: { deema: "About Deema", site: "About the website", projects: "About my projects", general: "General message" },
        empty: "Write a few words first.", thanks: "Thank you.", thanksName: "Thank you, {name}.", subject: "Guestbook",
        sent: "Your note reached me. It appears on the page once I approve it.", down: "The guestbook can't be reached right now. Your note is safe in this browser: try again, or send it by email.",
        refused: { empty: "Write a few words first.", long: "That note is a little too long.", fast: "That was quick. Wait a moment, then send it again.", links: "Please keep it to one link.", busy: "Too many notes at once. Please try again in a few minutes.", duplicate: "This note was already sent.", spam: "This note couldn't be accepted.", invalid: "This note couldn't be accepted." },
        kept: "Your note is saved in this browser only. It has not reached me yet: send it by email if you want me to read it.", notKept: "This browser could not save your note. Send it by email so it reaches me.", delivered: "Your note has reached me.", remove: "Remove this note"
      },
      guestRetry: "Try again", guestRule: "I read every note before it appears here.", wallTitle: "Notes from visitors", wallDown: "The shared notes can't be loaded right now.", wallMore: "Show more",
      privacy: "Privacy", privacyClose: "Close", privacyCount: "Count my visits",
      privacyStats: "This site counts visits anonymously so I can see which parts people enjoy. It records the time, the sections and projects opened, the type of device, browser and system, the country, the time zone and the website you came from.",
      privacyNever: "It uses no cookies and no fingerprinting, and it never stores your IP address, exact location, name or email. Visits are told apart by a scrambled code, made from your IP address and browser type, that changes every day and can't be traced back. Records are deleted after 24 months.",
      privacyNotes: "Guestbook notes are stored separately: the name you choose, your message, its topic, language and date. Only notes I approve are public. To have yours removed, email me.",
      guestTitle: "Guestbook<span>.</span>", guestSub: "Tell me what you think of the work, the site, or just say hello.", guestOpen: "Write a note", guestClose: "Close the guestbook", guestIdle: "Leave a note",
      guestName: "Name (optional)", guestTopic: "About", guestMessage: "Message", guestSend: "Leave the note", guestMail: "Send by email", guestAgain: "Write another", guestPages: "Saved in this browser",
      topicDeema: "About Deema", topicSite: "About the website", topicProjects: "About my projects", topicGeneral: "General message",
      toggleLabel: "عربي", toggleLang: "ar",
      chatter: { hover: ":3", idle: ["nya~", ":3"], tap: ["nya~", "hi!", ":3", "♡", "✦"] }
    },
    ar: {
      title: "ديما المانع — معرض الأعمال",
      skip: "انتقل إلى الأعمال", brand: "الصفحة الرئيسية لديما المانع", nav: "التنقل الرئيسي",
      navWork: "الأعمال", navArchive: "الأرشيف", navAbout: "نبذة", navLab: "المختبر",
      heroTop1: "معرض أعمال شخصي", heroTop2: "ذكاء اصطناعي / واقع ممتد / تقنية إبداعية",
      heroFirst: "ديما", heroLast: "المانع",
      heroAlt: "حاسوب كلاسيكي شفّاف بلون الليلك بإضاءة تركوازية",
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
      hintMouse: "مرّر المؤشر ببطء بين الخرز، واضغط لتفتح.", hintTouch: "مرّر إصبعك بين الخرز، واضغط لتفتح.",
      studioTitle: "استوديو 3D<span>.</span>", studioSub: "هنا ستعيش مجسّماتي ثلاثية الأبعاد.",
      studioAlt: "منحوتة زخرفية. اسحبها أو استخدم الأسهم لتديرها.",
      studioFail: "العرض ثلاثي الأبعاد يحتاج إلى WebGL، وهو غير متاح هنا. هذه نسخة مرسومة بالرموز.",
      studio: { solid: "مصمت", clay: "طين", wire: "شبكي", look: "السطح", sculpture: "منحوتة الاستوديو" },
      alarmOn: "شغّل الإنذار", alarmOff: "أوقف الإنذار", wheel: "مقود. أدِره لتغيّر اتجاه التيار خلف الصفحة.",
      music: "الموسيقى", volume: "مستوى الصوت", play: "شغّل الموسيقى", pause: "أوقف الموسيقى مؤقتًا", mute: "كتم الصوت", unmute: "إلغاء الكتم", nextTrack: "المقطع التالي", openPlayer: "عناصر الموسيقى",
      musicMissing: "تعذّر تحميل هذا المقطع.",
      beadSound: "الخرز", keySound: "المفاتيح", soundsLabel: "أصوات التفاعل",
      guest: {
        topics: { deema: "عن ديما", site: "عن الموقع", projects: "عن مشاريعي", general: "رسالة عامة" },
        empty: "اكتب بضع كلمات أولًا.", thanks: "شكرًا لك.", thanksName: "شكرًا لك، {name}.", subject: "سجل الزوّار",
        sent: "وصلتني رسالتك، وستظهر في الصفحة بعد أن أوافق عليها.", down: "تعذّر الوصول إلى سجل الزوّار الآن. رسالتك محفوظة في هذا المتصفح: أعد المحاولة أو أرسلها بالبريد.",
        refused: { empty: "اكتب بضع كلمات أولًا.", long: "الرسالة أطول من اللازم.", fast: "كان هذا سريعًا. انتظر لحظة ثم أرسلها مجددًا.", links: "يُسمح برابط واحد فقط.", busy: "وصلت رسائل كثيرة دفعة واحدة. حاول بعد بضع دقائق.", duplicate: "أُرسلت هذه الرسالة من قبل.", spam: "تعذّر قبول هذه الرسالة.", invalid: "تعذّر قبول هذه الرسالة." },
        kept: "رسالتك محفوظة في هذا المتصفح فقط ولم تصلني بعد. أرسلها بالبريد إذا أردت أن أقرأها.", notKept: "تعذّر حفظ رسالتك في هذا المتصفح. أرسلها بالبريد لتصلني.", delivered: "وصلتني رسالتك.", remove: "احذف هذه الرسالة"
      },
      guestRetry: "إعادة المحاولة", guestRule: "أقرأ كل رسالة قبل أن تظهر هنا.", wallTitle: "رسائل الزوّار", wallDown: "تعذّر تحميل رسائل الزوّار الآن.", wallMore: "عرض المزيد",
      privacy: "الخصوصية", privacyClose: "إغلاق", privacyCount: "احتساب زياراتي",
      privacyStats: "يحسب هذا الموقع الزيارات دون معرفة هوية الزائر، لأعرف ما الذي يعجب الناس فيه. يسجّل الوقت، والأقسام والمشاريع المفتوحة، ونوع الجهاز والمتصفح والنظام، والدولة، والمنطقة الزمنية، والموقع الذي أتيت منه.",
      privacyNever: "لا يستخدم ملفات تعريف الارتباط ولا بصمة الجهاز، ولا يحفظ عنوان IP أو موقعك الدقيق أو اسمك أو بريدك. تُميَّز الزيارات برمز مشفّر مشتق من عنوان IP ونوع المتصفح، يتغيّر كل يوم ولا يمكن تتبّعه، وتُحذف السجلات بعد 24 شهرًا.",
      privacyNotes: "تُحفظ رسائل سجل الزوّار بشكل منفصل: الاسم الذي تختاره، والرسالة، وموضوعها ولغتها وتاريخها. لا يظهر للعامة إلا ما أوافق عليه. لحذف رسالتك راسلني بالبريد.",
      guestTitle: "سجل الزوّار<span>.</span>", guestSub: "شاركني رأيك في أعمالي أو في الموقع، أو اترك تحية.", guestOpen: "اكتب رسالة", guestClose: "إغلاق سجل الزوّار", guestIdle: "اترك رسالة",
      guestName: "الاسم (اختياري)", guestTopic: "الموضوع", guestMessage: "الرسالة", guestSend: "اترك الرسالة", guestMail: "أرسلها بالبريد", guestAgain: "اكتب رسالة أخرى", guestPages: "محفوظة في هذا المتصفح",
      topicDeema: "عن ديما", topicSite: "عن الموقع", topicProjects: "عن مشاريعي", topicGeneral: "رسالة عامة",
      toggleLabel: "English", toggleLang: "en",
      chatter: { hover: ":3", idle: ["مياو~", ":3"], tap: ["مياو~", "هلا!", ":3", "♡", "✦"] }
    }
  };

  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const t = strings[lang];
  window.i18n = { lang, t };
  window.portfolioEn = window.portfolio;
  if (lang === "ar" && window.portfolioAr) window.portfolio = window.portfolioAr;

  document.title = t.title;
  for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = t[node.dataset.i18n];
  for (const node of document.querySelectorAll("[data-i18n-html]")) node.innerHTML = t[node.dataset.i18nHtml];
  for (const node of document.querySelectorAll("[data-i18n-aria]")) node.setAttribute("aria-label", t[node.dataset.i18nAria]);
  for (const node of document.querySelectorAll("[data-i18n-alt]")) node.alt = t[node.dataset.i18nAlt];

  for (const [id, key] of [["guest-name", "guestName"], ["guest-message", "guestMessage"]]) { const n = document.getElementById(id); n.placeholder = t[key]; n.setAttribute("aria-label", t[key]); }

  const toggle = document.getElementById("lang-toggle");
  if (toggle) {
    toggle.textContent = t.toggleLabel;
    toggle.lang = t.toggleLang;
    toggle.hreflang = t.toggleLang;
    toggle.href = t.toggleLang === "ar" ? "?lang=ar" : location.pathname;
  }
  for (const n of document.querySelectorAll(".lang-mark")) n.textContent = lang === "ar" ? "ع" : "E";
  document.documentElement.classList.add("i18n-ready");
})();
