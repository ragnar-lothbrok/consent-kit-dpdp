/*! consent-kit-dpdp v0.2.0 | MIT | https://github.com/ragnar-lothbrok/consent-kit-dpdp */
(() => {
  // locales/en.json
  var en_default = {
    code: "en",
    name: "English",
    dir: "ltr",
    reviewed: true,
    title: "Your privacy choices",
    intro: "We ask for your consent before using your personal data for the purposes below. Optional purposes stay off unless you turn them on.",
    introGdpr: "We would like to use cookies and similar technologies for the purposes below. Optional purposes stay off unless you consent to them.",
    acceptAll: "Accept all",
    rejectAll: "Reject all",
    withdrawAll: "Withdraw all",
    save: "Save my choices",
    choose: "Choose purposes",
    close: "Close without changes",
    language: "Language",
    purposes: "Purposes",
    alwaysOn: "Always on",
    data: "Personal data",
    recipients: "Shared with",
    retention: "Kept for",
    withdrawInfo: "You can change your mind at any time. Open “{reopen}” on this site to withdraw your consent.",
    rights: "How to use your data rights",
    complaint: "How to complain to the Data Protection Board of India",
    complaintGdpr: "How to complain to your data protection authority",
    contact: "Questions about your data",
    privacy: "Privacy policy",
    reopen: "Privacy choices",
    download: "Download my consent record",
    announce: "This site is asking for your privacy choices.",
    reloadTitle: "Your choice is saved",
    reloadText: "Some scripts were already running on this page. Reload the page to stop them.",
    reloadNow: "Reload page",
    reloadLater: "Not now",
    embedText: "This content comes from another site. It stays off until you allow: {purposes}.",
    embedAllow: "Allow and show"
  };

  // locales/hi.json
  var hi_default = {
    code: "hi",
    name: "हिन्दी",
    dir: "ltr",
    reviewed: false,
    title: "आपकी गोपनीयता के विकल्प",
    intro: "नीचे दिए गए उद्देश्यों के लिए आपके व्यक्तिगत डेटा का उपयोग करने से पहले हम आपकी सहमति माँगते हैं। वैकल्पिक उद्देश्य तब तक बंद रहते हैं जब तक आप उन्हें चालू नहीं करते।",
    introGdpr: "हम नीचे दिए गए उद्देश्यों के लिए कुकीज़ और ऐसी ही अन्य तकनीकों का उपयोग करना चाहते हैं। आपकी सहमति के बिना वैकल्पिक उद्देश्य बंद रहते हैं।",
    acceptAll: "सभी स्वीकार करें",
    rejectAll: "सभी अस्वीकार करें",
    withdrawAll: "सभी सहमतियाँ वापस लें",
    save: "मेरे विकल्प सहेजें",
    choose: "उद्देश्य चुनें",
    close: "बिना बदलाव के बंद करें",
    language: "भाषा",
    purposes: "उद्देश्य",
    alwaysOn: "हमेशा चालू",
    data: "व्यक्तिगत डेटा",
    recipients: "किनके साथ साझा किया जाता है",
    retention: "कितने समय तक रखा जाता है",
    withdrawInfo: "आप कभी भी अपना निर्णय बदल सकते हैं। सहमति वापस लेने के लिए इस साइट पर “{reopen}” खोलें।",
    rights: "अपने डेटा अधिकारों का उपयोग कैसे करें",
    complaint: "भारतीय डेटा संरक्षण बोर्ड से शिकायत कैसे करें",
    complaintGdpr: "अपने डेटा संरक्षण प्राधिकरण से शिकायत कैसे करें",
    contact: "आपके डेटा के बारे में प्रश्न",
    privacy: "गोपनीयता नीति",
    reopen: "गोपनीयता विकल्प",
    download: "मेरा सहमति रिकॉर्ड डाउनलोड करें",
    announce: "यह साइट आपकी गोपनीयता के विकल्प पूछ रही है।",
    reloadTitle: "आपका विकल्प सहेज लिया गया है",
    reloadText: "इस पेज पर कुछ स्क्रिप्ट पहले से चल रही थीं। उन्हें रोकने के लिए पेज फिर से लोड करें।",
    reloadNow: "पेज फिर से लोड करें",
    reloadLater: "अभी नहीं",
    embedText: "यह सामग्री किसी दूसरी साइट से आती है। जब तक आप इनकी अनुमति नहीं देते, यह बंद रहेगी: {purposes}।",
    embedAllow: "अनुमति दें और दिखाएँ"
  };

  // src/styles.js
  var styles_default = `
:host{all:initial}
:host([data-consent-placeholder]){display:block}
*{box-sizing:border-box}
.root{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari",sans-serif;color:var(--ck-text)}
[hidden]{display:none!important}
dialog{position:fixed;inset:auto;margin:0;padding:0;border:1px solid var(--ck-line);border-radius:var(--ck-radius);background:var(--ck-bg);color:var(--ck-text);box-shadow:0 8px 40px rgba(0,0,0,.28);z-index:2147483647;width:min(460px,calc(100vw - 24px));max-width:none;max-height:min(85vh,760px);max-height:min(85dvh,760px)}
dialog[open]{display:flex;flex-direction:column}
dialog::backdrop{background:rgba(0,0,0,.55)}
.bottom{left:12px;right:12px;bottom:12px;width:auto;max-height:min(70vh,560px)}
.bottom-left{left:12px;bottom:12px}
.bottom-right{right:12px;bottom:12px}
.center,.settings{inset:0;margin:auto;width:min(560px,calc(100vw - 24px));height:fit-content}
.body{overflow:auto;padding:18px 20px 6px;min-height:0}
.head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
h2{font-size:19px;line-height:1.3;margin:0;flex:1 1 180px}
h2:focus{outline:none}
p{margin:8px 0}
.lang{font-size:13px;display:flex;gap:6px;align-items:center}
select{font:inherit;color:inherit;background:var(--ck-bg);border:1px solid var(--ck-control);border-radius:6px;padding:4px 6px;min-height:32px}
ul{list-style:none;margin:12px 0;padding:0}
li.purpose{border-top:1px solid var(--ck-line);padding:10px 0}
.row{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
.row.fixed{cursor:default}
.name{flex:1;font-weight:600}
input{width:22px;height:22px;margin:0;accent-color:var(--ck-accent);flex:none}
.tag{font-size:13px;flex:none}
.detail{margin:4px 0 0;font-size:14px}
dl{margin:6px 0 0;font-size:13.5px}
dl div{margin:2px 0}
dt,dd{display:inline;margin:0}
dt{font-weight:600}
dt::after{content:": "}
.links{font-size:13.5px;border-top:1px solid var(--ck-line);padding-top:8px}
.links li{margin:3px 0}
a{color:inherit;text-underline-offset:2px}
.actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 20px 16px;border-top:1px solid var(--ck-line);flex:none}
button{font:inherit;font-weight:600;min-height:44px;padding:8px 14px;border-radius:calc(var(--ck-radius)*.7);cursor:pointer;border:2px solid var(--ck-accent)}
.main{background:var(--ck-accent);color:var(--ck-accent-text)}
.plain{background:var(--ck-bg);color:var(--ck-text);border-color:var(--ck-control)}
.wide{grid-column:1/-1}
.small{min-height:36px;font-size:13.5px;font-weight:400;margin:0 0 10px}
.reopen{position:fixed;bottom:12px;left:12px;z-index:2147483646;min-height:40px;font-size:14px;box-shadow:0 2px 10px rgba(0,0,0,.2)}
.reopen.right{left:auto;right:12px}
:focus-visible{outline:3px solid var(--ck-text);outline-offset:2px;box-shadow:0 0 0 2px var(--ck-bg)}
.embed{display:flex;flex-direction:column;gap:10px;align-items:flex-start;justify-content:center;padding:18px 20px;border:1px solid var(--ck-control);border-radius:var(--ck-radius);background:var(--ck-bg)}
.embed p{margin:0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(min-width:820px){.bottom .actions{grid-template-columns:1fr 1fr 1fr}.bottom .wide{grid-column:auto}}
@media(prefers-reduced-motion:no-preference){dialog[open].enter{animation:ck .22s ease-out}@keyframes ck{from{transform:translateY(16px)}}}
@media(forced-colors:active){button{border-color:ButtonText}}
`;

  // src/consent-kit.js
  var doc = document;
  var BUILT_IN = { en: en_default, hi: hi_default };
  var GCM_KEYS = ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage", "functionality_storage", "personalization_storage"];
  var SELECTOR = "[data-consent]";
  var DEFAULTS = {
    mode: "dpdp",
    noticeVersion: "1",
    repromptOn: "purposes",
    storageKey: "consent-kit",
    expiresDays: 365,
    language: "auto",
    languages: {},
    position: "bottom",
    layout: "",
    reopenButton: true,
    reopenPosition: "left",
    reload: "ask",
    googleConsentMode: false,
    placeholders: false,
    theme: {},
    links: {},
    contact: {},
    text: {},
    purposes: []
  };
  var cfg = null;
  var record = null;
  var history = [];
  var lang = "en";
  var host;
  var shadow;
  var root;
  var dialog;
  var reopenBtn;
  var statusEl;
  var observer;
  var sheet;
  var holders = /* @__PURE__ */ new Map();
  var view = null;
  var opener = null;
  var ran = /* @__PURE__ */ new Set();
  var queue = Promise.resolve();
  var generation = 0;
  var listeners = {};
  var warn = (...a) => console.warn("[consent-kit]", ...a);
  var optional = () => cfg.purposes.filter((p) => !p.required);
  var locale = (code) => ({ ...en_default, ...BUILT_IN[code] || {}, ...cfg.languages[code] || {} });
  var pick = (v) => {
    var _a, _b, _c;
    return (_c = v && typeof v === "object" && !Array.isArray(v) ? (_b = (_a = v[lang]) != null ? _a : v.en) != null ? _b : Object.values(v)[0] : v) != null ? _c : "";
  };
  var list = (v) => [].concat(pick(v) || []).join(", ");
  function t(key) {
    const own = cfg.text[key] !== void 0 && pick(cfg.text[key]);
    return String(own || locale(lang)[key] || "").replace("{reopen}", () => t2("reopen"));
  }
  function t2(key) {
    return cfg.text[key] !== void 0 && pick(cfg.text[key]) || locale(lang)[key];
  }
  function el(tag, props, ...kids) {
    const node = doc.createElement(tag);
    for (const k in props) {
      if (k === "class") node.className = props[k];
      else if (k in node && k !== "list") node[k] = props[k];
      else node.setAttribute(k, props[k]);
    }
    node.append(...kids.filter((k) => k !== null && k !== void 0 && k !== false));
    return node;
  }
  function safeUrl(url) {
    try {
      return /^(https?|mailto|tel):$/.test(new URL(url, location.href).protocol) ? url : "";
    } catch (e) {
      return "";
    }
  }
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return (h >>> 0).toString(16).padStart(8, "0");
  }
  function signalsOf(p) {
    return cfg.googleConsentMode ? GCM_KEYS.filter((k) => [].concat(p.google || []).includes(k)) : [];
  }
  function fingerprint() {
    const strict = cfg.repromptOn !== "version";
    const what = cfg.purposes.map((p) => strict ? [p.id, !!p.required, p.name, p.description, p.data, p.recipients, p.retention] : [p.id, !!p.required]);
    const parts = [cfg.mode, String(cfg.noticeVersion), what];
    const google = cfg.purposes.map(signalsOf);
    if (google.some((g) => g.length)) parts.push(google);
    return hash(JSON.stringify(parts));
  }
  function emit(name, detail) {
    (listeners[name] || []).slice().forEach((fn) => {
      try {
        fn(detail);
      } catch (e) {
        console.error(e);
      }
    });
    doc.dispatchEvent(new CustomEvent("consentkit:" + name, { detail }));
  }
  function load() {
    record = null;
    history = [];
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(cfg.storageKey));
    } catch (e) {
      return;
    }
    if (!saved || typeof saved !== "object" || !saved.purposes) return;
    history = Array.isArray(saved.history) ? saved.history : [];
    const age = Date.now() - Date.parse(saved.timestamp);
    const fresh = age >= -864e5 && (!cfg.expiresDays || age < cfg.expiresDays * 864e5);
    if (saved.fingerprint === fingerprint() && fresh) record = saved;
    else history = history.concat(summary(saved));
  }
  function summary(r) {
    const { history: _, ...rest } = r;
    return rest;
  }
  function granted(id) {
    const p = cfg && cfg.purposes.find((x) => x.id === id);
    if (!p) return false;
    return !!p.required || !!(record && record.purposes[id] === true);
  }
  function state() {
    const out = {};
    cfg.purposes.forEach((p) => {
      out[p.id] = granted(p.id);
    });
    return out;
  }
  function newId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function save(choices, action) {
    const before = state();
    const purposes = {};
    cfg.purposes.forEach((p) => {
      purposes[p.id] = !!p.required || choices[p.id] === true;
    });
    const withdrawn = optional().filter((p) => before[p.id] && !purposes[p.id]).map((p) => p.id);
    if (record) history = history.concat(summary(record));
    history = history.slice(-20);
    record = {
      schema: 1,
      id: newId(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      action,
      purposes,
      withdrawn,
      mode: cfg.mode,
      noticeVersion: String(cfg.noticeVersion),
      fingerprint: fingerprint(),
      language: lang,
      kit: "0.2.0"
    };
    try {
      localStorage.setItem(cfg.storageKey, JSON.stringify({ ...record, history }));
    } catch (e) {
      warn("The choice could not be stored. It applies to this page only.", e);
    }
    return apply(withdrawn);
  }
  function apply(withdrawn) {
    updateGoogle("update");
    clearDenied();
    unloadEmbeds();
    activate();
    syncPlaceholders(true);
    const detail = { purposes: state(), withdrawn, record: getRecord() };
    emit("change", detail);
    if (withdrawn.length) emit("withdraw", detail);
    return withdrawn.some((id) => ran.has(id));
  }
  function getRecord() {
    return record ? JSON.parse(JSON.stringify({ ...summary(record), history })) : null;
  }
  function exportData() {
    return {
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      site: location.origin,
      record: getRecord(),
      notice: {
        mode: cfg.mode,
        noticeVersion: String(cfg.noticeVersion),
        fingerprint: fingerprint(),
        language: lang,
        intro: t(cfg.mode === "gdpr" ? "introGdpr" : "intro"),
        purposes: cfg.purposes.map((p) => ({
          id: p.id,
          required: !!p.required,
          name: pick(p.name),
          description: pick(p.description),
          data: list(p.data),
          recipients: list(p.recipients),
          retention: pick(p.retention)
        }))
      }
    };
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(exportData(), null, 2)], { type: "application/json" }));
    const a = el("a", { href: url, download: "consent-record.json" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  var needs = (node) => (node.getAttribute("data-consent") || "").split(/[\s,]+/).filter(Boolean);
  var allowed = (node) => {
    const n = needs(node);
    return n.length > 0 && n.every(granted);
  };
  function checkKnown(node) {
    needs(node).forEach((id) => {
      if (!cfg.purposes.some((p) => p.id === id)) warn(`"${id}" is not a purpose in the config, so this element stays blocked:`, node);
    });
  }
  function activate() {
    const mine = generation;
    queue = queue.then(async () => {
      for (const node of doc.querySelectorAll(SELECTOR)) {
        if (mine !== generation) return;
        if (!node.isConnected || !allowed(node)) continue;
        if (node.tagName === "SCRIPT") {
          if (node.type === "text/plain") await runScript(node);
        } else if (node.hasAttribute("data-src") && !node.hasAttribute("src")) {
          node.setAttribute("src", node.getAttribute("data-src"));
        }
      }
    }).catch((e) => console.error(e));
  }
  function runScript(old) {
    const s = doc.createElement("script");
    for (const { name, value } of old.attributes) {
      if (!["type", "src", "data-src", "data-type", "data-consent"].includes(name)) s.setAttribute(name, value);
    }
    if (old.nonce) s.nonce = old.nonce;
    if (old.dataset.type) s.type = old.dataset.type;
    s.setAttribute("data-consent-ran", old.getAttribute("data-consent"));
    needs(old).forEach((id) => ran.add(id));
    const src = old.getAttribute("data-src") || old.getAttribute("src");
    if (!src) {
      s.text = old.text;
      old.replaceWith(s);
      return null;
    }
    const wait = !old.hasAttribute("async");
    s.async = !wait;
    s.src = src;
    const done = wait && new Promise((resolve) => {
      s.onload = s.onerror = resolve;
    });
    old.replaceWith(s);
    return done;
  }
  function unloadEmbeds() {
    doc.querySelectorAll(SELECTOR + "[data-src][src]").forEach((node) => {
      if (node.tagName !== "SCRIPT" && !allowed(node)) node.removeAttribute("src");
    });
  }
  function dropPlaceholder(frame) {
    holders.get(frame).remove();
    holders.delete(frame);
    if (frame.hasAttribute("data-consent-hidden")) {
      frame.removeAttribute("data-consent-hidden");
      frame.hidden = false;
    }
  }
  function syncPlaceholders(redraw) {
    for (const frame of [...holders.keys()]) {
      if (redraw || !cfg.placeholders || !frame.isConnected || allowed(frame)) dropPlaceholder(frame);
    }
    if (!cfg.placeholders || !root) return;
    doc.querySelectorAll("iframe" + SELECTOR + "[data-src]").forEach((frame) => {
      const ids = needs(frame);
      const known = ids.length && ids.every((id) => cfg.purposes.some((p) => p.id === id));
      if (known && !holders.has(frame) && !allowed(frame)) holders.set(frame, placeholder(frame, ids));
    });
  }
  function placeholder(frame, ids) {
    const names = ids.filter((id) => !granted(id)).map((id) => pick(cfg.purposes.find((p) => p.id === id).name) || id);
    const title = frame.getAttribute("title");
    const box = el("div", { "data-consent-placeholder": ids.join(" ") });
    const inside = box.attachShadow({ mode: "open" });
    if (sheet) inside.adoptedStyleSheets = [sheet];
    else inside.append(el("style", { textContent: styles_default }));
    const panel = el(
      "div",
      { class: "root embed", role: "group", lang, dir: root.dir, "aria-label": title || t("embedAllow") },
      title && el("strong", {}, title),
      el("p", {}, t("embedText").replace("{purposes}", () => names.join(", "))),
      el("button", {
        type: "button",
        class: "main",
        "data-action": "embedAllow",
        onclick: () => {
          const choices = state();
          ids.forEach((id) => {
            choices[id] = true;
          });
          finish(save(choices, "embed"));
          frame.focus();
        }
      }, t("embedAllow"))
    );
    panel.style.cssText = root.style.cssText;
    inside.append(panel);
    const size = (name) => /^\d+$/.test(frame.getAttribute(name) || "") ? frame.getAttribute(name) + "px" : "";
    if (size("width")) box.style.maxWidth = size("width");
    if (size("height")) panel.style.minHeight = "min(" + size("height") + ", 60vh)";
    frame.before(box);
    if (!frame.hidden) {
      frame.hidden = true;
      frame.setAttribute("data-consent-hidden", "");
    }
    return box;
  }
  function clearDenied() {
    const off = cfg.purposes.filter((p) => !granted(p.id));
    const matcher = (names) => {
      const all2 = [].concat(names || []);
      return (n) => all2.some((x) => x.endsWith("*") ? n.startsWith(x.slice(0, -1)) : n === x);
    };
    const keep = matcher(cfg.purposes.filter((p) => granted(p.id)).flatMap((p) => p.cookies || []));
    const drop = matcher(off.flatMap((p) => p.cookies || []));
    const parts = location.hostname.split(".");
    const domains = [""].concat(parts.map((_, i) => "; domain=" + parts.slice(i).join(".")));
    const dirs = location.pathname.split("/");
    const paths = /* @__PURE__ */ new Set(["/", location.pathname]);
    dirs.forEach((_, i) => {
      const p = dirs.slice(0, i + 1).join("/");
      if (p) {
        paths.add(p);
        paths.add(p + "/");
      }
    });
    doc.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => n && drop(n) && !keep(n)).forEach((name) => {
      paths.forEach((path) => domains.forEach((d) => {
        doc.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}${d}`;
      }));
    });
    const dropKey = matcher(off.flatMap((p) => p.storage || []));
    const keepKey = matcher(cfg.purposes.filter((p) => granted(p.id)).flatMap((p) => p.storage || []));
    for (const area of ["localStorage", "sessionStorage"]) {
      try {
        Object.keys(window[area]).forEach((k) => {
          if (k !== cfg.storageKey && dropKey(k) && !keepKey(k)) window[area].removeItem(k);
        });
      } catch (e) {
      }
    }
  }
  function updateGoogle(command) {
    if (!cfg.googleConsentMode) return;
    window.dataLayer = window.dataLayer || [];
    const gtag = function() {
      window.dataLayer.push(arguments);
    };
    const signals = {};
    GCM_KEYS.forEach((k) => {
      signals[k] = command === "update" && cfg.purposes.some((p) => signalsOf(p).includes(k) && granted(p.id)) ? "granted" : "denied";
    });
    if (command === "default") {
      signals.security_storage = "granted";
      signals.wait_for_update = 500;
    }
    gtag("consent", command, signals);
  }
  function bestText(hex) {
    const m = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(hex || "");
    if (!m) return "#ffffff";
    const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
    const [r, g, b] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#ffffff";
  }
  function mount() {
    var _a;
    host = el("div", { id: "consent-kit-root" });
    shadow = host.attachShadow({ mode: "open" });
    try {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(styles_default);
      shadow.adoptedStyleSheets = [sheet];
    } catch (e) {
      sheet = null;
      shadow.append(el("style", { textContent: styles_default }));
    }
    root = el("div", { class: "root" });
    const th = cfg.theme;
    const accent = th.accent || "#1d4ed8";
    const text = th.text || "#1a1a1a";
    const vars = {
      bg: th.background || "#ffffff",
      text,
      accent,
      "accent-text": th.accentText || bestText(accent),
      radius: ((_a = th.radius) != null ? _a : 12) + "px",
      line: "color-mix(in srgb, " + text + " 22%, transparent)",
      control: "color-mix(in srgb, " + text + " 65%, transparent)"
    };
    for (const k in vars) root.style.setProperty("--ck-" + k, vars[k]);
    statusEl = el("div", { class: "sr", role: "status" });
    reopenBtn = el("button", { class: "plain reopen " + (cfg.reopenPosition === "right" ? "right" : ""), type: "button", hidden: true, onclick: () => open() });
    root.append(statusEl, reopenBtn);
    shadow.append(root);
    doc.body.prepend(host);
    label();
  }
  function label() {
    const l = locale(lang);
    root.lang = lang;
    root.dir = l.dir || "ltr";
    reopenBtn.textContent = t("reopen");
  }
  function closeDialog() {
    if (view === "settings" && !record) {
      show("banner", {});
      return;
    }
    const had = dialog && shadow.activeElement;
    if (dialog) {
      const d = dialog;
      dialog = null;
      if (d.open) d.close();
      d.remove();
    }
    view = null;
    if (reopenBtn) reopenBtn.hidden = !cfg.reopenButton;
    if (had) {
      const back = opener && opener.isConnected ? opener : reopenBtn;
      if (!back.hidden) back.focus();
    }
    opener = null;
  }
  function show(next, choices, focusOn) {
    const first = view !== next;
    const modal = next !== "banner" || cfg.position === "center";
    const refocus = dialog && shadow.activeElement;
    if (dialog) {
      const d2 = dialog;
      dialog = null;
      if (d2.open) d2.close();
      d2.remove();
    }
    view = next;
    const d = el("dialog", {
      class: (next === "banner" ? cfg.position : "settings") + (first ? " enter" : ""),
      "aria-labelledby": "ck-title"
    });
    dialog = d;
    if (next === "reload") reloadView(d);
    else noticeView(d, choices || state());
    d.addEventListener("close", () => {
      if (dialog === d) closeDialog();
    });
    root.append(d);
    reopenBtn.hidden = next === "banner" || !cfg.reopenButton;
    if (modal) d.showModal();
    else d.setAttribute("open", "");
    if (focusOn) {
      const f = d.querySelector(focusOn);
      if (f) f.focus();
    } else if (modal || refocus) d.querySelector("h2").focus();
  }
  function heading(key) {
    return el("h2", { id: "ck-title", tabIndex: -1 }, t(key));
  }
  function button(key, cls, onclick) {
    return el("button", { type: "button", class: cls, onclick, "data-action": key }, t(key));
  }
  function noticeView(d, choices) {
    const settings = view === "settings";
    const withdrawing = settings && optional().some((p) => granted(p.id));
    const compact = !settings && !choices.$open && (cfg.layout || (cfg.mode === "gdpr" ? "compact" : "full")) === "compact";
    const inputs = {};
    const current = () => {
      const out = { $open: !compact };
      for (const id in inputs) out[id] = inputs[id].checked;
      return out;
    };
    const codes = [.../* @__PURE__ */ new Set([...Object.keys(BUILT_IN), ...Object.keys(cfg.languages)])].filter((c2) => !cfg.showLanguages || cfg.showLanguages.includes(c2));
    const select = el("select", {
      onchange: (e) => {
        setLanguage(e.target.value, current());
      }
    }, ...codes.map((c2) => el("option", { value: c2, lang: c2, selected: c2 === lang }, locale(c2).name)));
    const picker = codes.length > 1 && el("label", { class: "lang" }, t("language"), select);
    const items = cfg.purposes.map((p, i) => {
      const input = el("input", {
        type: "checkbox",
        id: "ck-p" + i,
        name: p.id,
        checked: !!p.required || choices[p.id] === true,
        disabled: !!p.required,
        "aria-describedby": "ck-d" + i
      });
      inputs[p.id] = input;
      const facts = [["data", list(p.data)], ["recipients", list(p.recipients)], ["retention", pick(p.retention)]].filter((f) => f[1]);
      return el(
        "li",
        { class: "purpose" },
        el(
          "label",
          { class: "row" + (p.required ? " fixed" : ""), htmlFor: "ck-p" + i },
          input,
          el("span", { class: "name" }, pick(p.name) || p.id),
          p.required && el("span", { class: "tag" }, t("alwaysOn"))
        ),
        el(
          "div",
          { id: "ck-d" + i },
          el("p", { class: "detail" }, pick(p.description)),
          facts.length && el("dl", {}, ...facts.map(([k, v]) => el("div", {}, el("dt", {}, t(k)), el("dd", {}, v))))
        )
      );
    });
    const link = (key, url, extra) => {
      const href = url && safeUrl(pick(url));
      return href && el("li", {}, el("a", { href, target: "_blank", rel: "noopener" }, t(key)), extra || "");
    };
    const c = cfg.contact;
    const gdpr = cfg.mode === "gdpr";
    const links = [
      link("rights", cfg.links.rights),
      link(gdpr ? "complaintGdpr" : "complaint", cfg.links.complaint),
      link("privacy", cfg.links.privacy),
      (c.name || c.email) && el("li", {}, t("contact") + ": " + pick(c.name) + " ", c.email && el("a", { href: "mailto:" + c.email }, c.email))
    ];
    d.append(
      el(
        "div",
        { class: "body" },
        el("div", { class: "head" }, heading("title"), picker),
        el("p", {}, t(gdpr ? "introGdpr" : "intro")),
        !compact && el("ul", { "aria-label": t("purposes") }, ...items),
        el("p", { class: "detail" }, t("withdrawInfo")),
        links.some(Boolean) && el("ul", { class: "links" }, ...links.filter(Boolean)),
        settings && record && button("download", "plain small", download)
      ),
      el(
        "div",
        { class: "actions" },
        // Same style and size, so neither answer is pushed.
        button(withdrawing ? "withdrawAll" : "rejectAll", "main", () => decide({}, withdrawing ? "withdraw" : "reject_all")),
        button("acceptAll", "main", () => decide(all(true), "accept_all")),
        compact ? button("choose", "plain wide", () => show("banner", { ...choices, $open: true })) : button("save", "plain wide", () => decide(current(), "custom")),
        settings && button("close", "plain wide", closeDialog)
      )
    );
  }
  function reloadView(d) {
    d.append(
      el("div", { class: "body" }, heading("reloadTitle"), el("p", {}, t("reloadText"))),
      el(
        "div",
        { class: "actions" },
        button("reloadNow", "main", () => location.reload()),
        button("reloadLater", "main", closeDialog)
      )
    );
  }
  var all = (v) => Object.fromEntries(cfg.purposes.map((p) => [p.id, v]));
  function decide(choices, action) {
    const reload = save(choices, action);
    finish(reload);
  }
  function finish(reload) {
    if (reload && cfg.reload === "auto") return location.reload();
    if (!root) return void 0;
    if (reload && cfg.reload === "ask") return show("reload");
    return closeDialog();
  }
  function open() {
    if (!cfg || !root) return;
    const active = doc.activeElement === host ? shadow.activeElement : doc.activeElement;
    if (view !== "settings") opener = active && active !== doc.body && !(dialog && dialog.contains(active)) ? active : null;
    show("settings");
    emit("open");
  }
  function setLanguage(code, choices) {
    if (!cfg) return;
    if (!BUILT_IN[code] && !cfg.languages[code]) {
      warn(`No text for language "${code}".`);
      return;
    }
    lang = code;
    if (!root) return;
    label();
    syncPlaceholders(true);
    if (view) show(view, choices, choices && "select");
  }
  function chooseLanguage() {
    const known = (c) => (BUILT_IN[c] || cfg.languages[c]) && c;
    const wanted = cfg.language === "auto" ? doc.documentElement.lang || "" : cfg.language;
    return record && known(record.language) || known(wanted) || known(wanted.split("-")[0]) || "en";
  }
  function check(config) {
    const c = { ...DEFAULTS, ...config };
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    if (!c.purposes.length) out.push("Add at least one purpose.");
    c.purposes.forEach((p, i) => {
      const n = p.id || `Purpose ${i + 1}`;
      if (!/^[\w-]+$/.test(p.id || "")) out.push(`${n}: the id may only use letters, numbers, - and _.`);
      if (seen.has(p.id)) out.push(`${n}: this id is used twice.`);
      seen.add(p.id);
      const empty = (v) => !v || !JSON.stringify(v).replace(/"\w*":|["[\]{},\s]/g, "");
      if (empty(p.description)) out.push(`${n}: say what the data is used for.`);
      if (empty(p.data)) out.push(`${n}: list the personal data it uses.`);
    });
    const l = c.links || {};
    if (!l.rights) out.push("Add a link that explains how people use their data rights.");
    if (!l.complaint) out.push("Add a link that explains how to complain to the authority.");
    if (!(c.contact || {}).email) out.push("Add a contact who answers questions about personal data.");
    return out;
  }
  function onClick(e) {
    const target = e.target.closest && e.target.closest("[data-consent-open]");
    if (target) {
      e.preventDefault();
      open();
    }
  }
  function onStorage(e) {
    if (e.key !== cfg.storageKey && e.key !== null) return;
    const before = state();
    load();
    const withdrawn = optional().filter((p) => before[p.id] && !granted(p.id)).map((p) => p.id);
    const reload = apply(withdrawn);
    if (record || reload) finish(reload);
    else if (root) show("banner", {});
  }
  function start() {
    if (!cfg || root) return;
    mount();
    doc.querySelectorAll(SELECTOR).forEach(checkKnown);
    activate();
    syncPlaceholders();
    observer = new MutationObserver((changes) => {
      const found = changes.some((c) => [...c.addedNodes].some((n) => n.nodeType === 1 && (n.matches(SELECTOR) || n.querySelector(SELECTOR))));
      if (found) activate();
      if (found || holders.size && changes.some((c) => c.removedNodes.length)) syncPlaceholders();
    });
    observer.observe(doc.documentElement, { childList: true, subtree: true });
    if (record) reopenBtn.hidden = !cfg.reopenButton;
    else {
      show("banner", {});
      setTimeout(() => {
        if (statusEl) statusEl.textContent = t("announce");
      }, 100);
      emit("prompt");
    }
    emit("ready", { purposes: state(), record: getRecord() });
  }
  function destroy() {
    if (!cfg) return;
    generation++;
    if (observer) observer.disconnect();
    [...holders.keys()].forEach(dropPlaceholder);
    if (host) host.remove();
    doc.removeEventListener("click", onClick);
    window.removeEventListener("storage", onStorage);
    doc.removeEventListener("DOMContentLoaded", start);
    cfg = record = host = shadow = root = dialog = reopenBtn = statusEl = observer = view = opener = null;
    ran = /* @__PURE__ */ new Set();
  }
  function init(config) {
    destroy();
    cfg = { ...DEFAULTS, ...config };
    if (cfg.mode !== "gdpr") cfg.mode = "dpdp";
    if (!["bottom", "bottom-left", "bottom-right", "center"].includes(cfg.position)) cfg.position = "bottom";
    check(cfg).forEach((m) => warn(m));
    load();
    lang = chooseLanguage();
    updateGoogle("default");
    if (record) updateGoogle("update");
    clearDenied();
    doc.addEventListener("click", onClick);
    window.addEventListener("storage", onStorage);
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
    else start();
  }
  var api = {
    version: "0.2.0",
    init,
    destroy,
    open,
    setLanguage: (code) => setLanguage(code),
    check,
    hasConsent: granted,
    getRecord: () => cfg ? getRecord() : null,
    exportData: () => cfg ? exportData() : null,
    downloadRecord: () => {
      if (cfg) download();
    },
    acceptAll: () => {
      if (cfg) decide(all(true), "accept_all");
    },
    rejectAll: () => {
      if (cfg) decide({}, "reject_all");
    },
    // withdraw() turns everything off; withdraw(['ads']) only the ids given.
    withdraw(ids) {
      if (!cfg) return;
      const choices = state();
      (ids ? [].concat(ids) : optional().map((p) => p.id)).forEach((id) => {
        choices[id] = false;
      });
      decide(choices, "withdraw");
    },
    on(name, fn) {
      (listeners[name] = listeners[name] || []).push(fn);
      return () => {
        listeners[name] = listeners[name].filter((x) => x !== fn);
      };
    }
  };
  if (window.ConsentKit) warn("The script is loaded twice. The first copy stays in use.");
  else {
    window.ConsentKit = api;
    if (window.consentKitConfig) init(window.consentKitConfig);
  }
})();
