
  /* ==================== v2.0.1 · 全量外观自定义 ==================== */
  var APPEAR_KEY = "tjxf_v_appearance";
  var APP_FONTS = {
    system: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
    sans: '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif',
    serif: '"Songti SC", "SimSun", "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif',
    kai: '"Kaiti SC", "STKaiti", "KaiTi", "Noto Serif CJK SC", serif',
    mono: '"SF Mono", Consolas, "Noto Sans Mono CJK SC", "Courier New", monospace',
    round: '"Yuanti SC", "YouYuan", "PingFang SC", "Microsoft YaHei", sans-serif'
  };
  var PRIMARY_PRESETS = ["#0ea5e9", "#6366f1", "#8b5cf6", "#14b8a6", "#22c55e", "#f97316", "#f43f5e", "#475569", "#0f766e", "#b45309"];
  var CARD_PRESETS = ["#ffffff", "#faf8f3", "#f1f3f7", "#eef4fb", "#eef6ef", "#fdf2e3", "#2b3442", "#1a2230", "#12161d", "#3b2f3a"];
  var appCfg = { primary: "", card: "", alpha: 100, font: "system", lh: 1.6 };
  try {
    var savedApp = JSON.parse(safeGet(APPEAR_KEY, "null"));
    if (savedApp && typeof savedApp === "object") {
      if (typeof savedApp.primary === "string") appCfg.primary = savedApp.primary;
      if (typeof savedApp.card === "string") appCfg.card = savedApp.card;
      if (savedApp.alpha != null) appCfg.alpha = Math.max(30, Math.min(100, parseInt(savedApp.alpha, 10) || 100));
      if (APP_FONTS[savedApp.font]) appCfg.font = savedApp.font;
      if (savedApp.lh) appCfg.lh = parseFloat(savedApp.lh) || 1.6;
    }
  } catch (e) {}

  function hexRgb(h) {
    var s = String(h || "").replace(/^#/, "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
    return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16) };
  }
  function clamp255(n) { return Math.max(0, Math.min(255, Math.round(n))); }
  function blend(a, b, ratio) {
    return { r: clamp255(a.r + (b.r - a.r) * ratio), g: clamp255(a.g + (b.g - a.g) * ratio), b: clamp255(a.b + (b.b - a.b) * ratio) };
  }
  function shade(c, f) { return { r: clamp255(c.r * f), g: clamp255(c.g * f), b: clamp255(c.b * f) }; }
  function cssRgb(c, a) { return "rgba(" + c.r + "," + c.g + "," + c.b + "," + (a == null ? 1 : a) + ")"; }
  function cssHex(c) {
    return "#" + [c.r, c.g, c.b].map(function (v) { return ("0" + clamp255(v).toString(16)).slice(-2); }).join("");
  }
  function lum(c) { return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255; }
  function saveApp() { safeSet(APPEAR_KEY, JSON.stringify(appCfg)); }

  var APPEAR_VARS = ["--primary", "--primary-hover", "--primary-soft", "--chip-border", "--chip-active",
    "--formula-text", "--on-primary", "--card", "--btn-bg", "--surface-2", "--formula-bg",
    "--code-bg", "--bg", "--border", "--text", "--muted", "--error-bg", "--error-border"];
  function clearAppVars() {
    APPEAR_VARS.forEach(function (v) { document.body.style.removeProperty(v); });
  }
  function applyAppearance() {
    var st = document.body.style;
    clearAppVars();
    var cardRgb = hexRgb(appCfg.card);
    var themeDark = resolvedTheme() === "dark";
    var isDark = themeDark || (cardRgb ? lum(cardRgb) < 0.5 : false);
    var baseCard = cardRgb;
    if (themeDark && cardRgb && lum(cardRgb) >= 0.5) {
      baseCard = blend(cardRgb, { r: 26, g: 34, b: 48 }, 0.82);
    }
    var tint = isDark ? { r: 255, g: 255, b: 255 } : { r: 0, g: 0, b: 0 };
    var softTarget = isDark ? { r: 20, g: 32, b: 45 } : { r: 255, g: 255, b: 255 };

    var pr = hexRgb(appCfg.primary);
    if (pr) {
      st.setProperty("--primary", cssHex(pr));
      st.setProperty("--primary-hover", cssHex(shade(pr, 0.82)));
      st.setProperty("--primary-soft", cssHex(blend(pr, softTarget, 0.86)));
      st.setProperty("--chip-border", cssHex(blend(pr, softTarget, 0.6)));
      st.setProperty("--chip-active", cssHex(blend(pr, softTarget, 0.75)));
      st.setProperty("--formula-text", cssHex(isDark ? blend(pr, { r: 255, g: 255, b: 255 }, 0.35) : shade(pr, 0.72)));
      st.setProperty("--on-primary", lum(pr) > 0.62 ? "#1f2937" : "#ffffff");
    }

    if (cardRgb) {
      var a = appCfg.alpha / 100;
      st.setProperty("--card", cssRgb(baseCard, a));
      st.setProperty("--btn-bg", cssRgb(baseCard, a));
      st.setProperty("--surface-2", cssRgb(blend(baseCard, tint, isDark ? 0.08 : 0.04), a));
      st.setProperty("--formula-bg", cssRgb(blend(baseCard, tint, isDark ? 0.12 : 0.06), a));
      st.setProperty("--code-bg", cssRgb(blend(baseCard, tint, isDark ? 0.14 : 0.07), a));
      st.setProperty("--bg", cssHex(blend(baseCard, isDark ? { r: 8, g: 12, b: 18 } : { r: 238, g: 242, b: 248 }, 0.5)));
      st.setProperty("--border", isDark ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.10)");
      st.setProperty("--text", isDark ? "#e6edf6" : "#1f2937");
      st.setProperty("--muted", isDark ? "#93a1b5" : "#6b7280");
      st.setProperty("--error-bg", isDark ? "rgba(220,38,38,.16)" : "#fef2f2");
      st.setProperty("--error-border", isDark ? "rgba(248,113,113,.35)" : "#fecaca");
    }

    st.setProperty("--app-font", APP_FONTS[appCfg.font] || APP_FONTS.system);
    st.setProperty("--app-lh", String(appCfg.lh));
    syncAppearUI();
  }
  function syncAppearUI() {
    var pc = $("primaryColor"), cc = $("cardColor"), al = $("cardAlpha"), av = $("cardAlphaVal");
    if (pc) pc.value = /^#[0-9a-fA-F]{6}$/.test(appCfg.primary) ? appCfg.primary : "#0ea5e9";
    if (cc) cc.value = /^#[0-9a-fA-F]{6}$/.test(appCfg.card) ? appCfg.card : "#ffffff";
    if (al) al.value = appCfg.alpha;
    if (av) av.textContent = appCfg.alpha + "%";
    Array.prototype.forEach.call(document.querySelectorAll("#primaryPresets .swatch"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-c") === appCfg.primary);
    });
    Array.prototype.forEach.call(document.querySelectorAll("#cardPresets .swatch"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-c") === appCfg.card);
    });
    Array.prototype.forEach.call(document.querySelectorAll("#fontFamilySeg .seg-opt"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-v") === appCfg.font);
    });
    Array.prototype.forEach.call(document.querySelectorAll("#lineSeg .seg-opt"), function (b) {
      b.classList.toggle("on", parseFloat(b.getAttribute("data-v")) === parseFloat(appCfg.lh));
    });
  }
  function makeSwatches(wrapId, colors, key) {
    var wrap = $(wrapId);
    if (!wrap) return;
    colors.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "swatch"; b.setAttribute("data-c", c); b.style.background = c; b.title = c;
      b.addEventListener("click", function () { appCfg[key] = c; saveApp(); applyAppearance(); });
      wrap.appendChild(b);
    });
  }
  makeSwatches("primaryPresets", PRIMARY_PRESETS, "primary");
  makeSwatches("cardPresets", CARD_PRESETS, "card");

  var primaryColorEl = $("primaryColor");
  if (primaryColorEl) primaryColorEl.addEventListener("input", function () {
    appCfg.primary = primaryColorEl.value; saveApp(); applyAppearance();
  });
  var cardColorEl = $("cardColor");
  if (cardColorEl) cardColorEl.addEventListener("input", function () {
    appCfg.card = cardColorEl.value; saveApp(); applyAppearance();
  });
  var cardAlphaEl = $("cardAlpha");
  if (cardAlphaEl) cardAlphaEl.addEventListener("input", function () {
    appCfg.alpha = parseInt(cardAlphaEl.value, 10) || 100; saveApp(); applyAppearance();
  });
  var primaryResetEl = $("primaryReset");
  if (primaryResetEl) primaryResetEl.addEventListener("click", function () {
    appCfg.primary = ""; saveApp(); applyAppearance(); toast("强调色已恢复默认");
  });
  var cardResetEl = $("cardReset");
  if (cardResetEl) cardResetEl.addEventListener("click", function () {
    appCfg.card = ""; appCfg.alpha = 100; saveApp(); applyAppearance(); toast("面板色与透明度已恢复默认");
  });
  var resetAppearanceEl = $("resetAppearance");
  if (resetAppearanceEl) resetAppearanceEl.addEventListener("click", function () {
    appCfg.primary = ""; appCfg.card = ""; appCfg.alpha = 100;
    saveApp(); applyAppearance(); toast("配色已重置（字体设置保留）");
  });
  Array.prototype.forEach.call(document.querySelectorAll("#fontFamilySeg .seg-opt"), function (b) {
    b.addEventListener("click", function () { appCfg.font = b.getAttribute("data-v"); saveApp(); applyAppearance(); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("#lineSeg .seg-opt"), function (b) {
    b.addEventListener("click", function () { appCfg.lh = parseFloat(b.getAttribute("data-v")); saveApp(); applyAppearance(); });
  });
  // 主题切换后，配色派生色需按新的明暗重算（追加监听，不覆盖原有逻辑）
  Array.prototype.forEach.call(document.querySelectorAll("#themeSeg .seg-opt"), function (b) {
    b.addEventListener("click", function () { applyAppearance(); });
  });
  if (themeBtnEl) themeBtnEl.addEventListener("click", function () { applyAppearance(); });
  applyAppearance();
