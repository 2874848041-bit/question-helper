/* 深色模式背景不跟随变深 —— 回归测试
 * 运行：node test_theme_dark.js
 * 校验两件事：①三份源码的修复没被漏掉 ②实际跑一遍配色计算，深色主题下 --bg 必须是深色
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const BASE = __dirname;
const HTML = fs.readFileSync(path.join(BASE, "web/index.html"), "utf8");
const MODULE = fs.readFileSync(path.join(BASE, "v2_module.js"), "utf8");
const APPEAR = fs.readFileSync(path.join(BASE, "v2_appearance.js"), "utf8");

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name + (detail ? "  → " + detail : "")); }
}

/* ---------- 1. 静态断言：三份源码都包含修复 ---------- */
console.log("\n[1] 源码修复一致性");
for (const [name, src] of [["web/index.html", HTML], ["v2_module.js", MODULE], ["v2_appearance.js", APPEAR]]) {
  ok(name + " 主题优先判断", src.indexOf('var themeDark = resolvedTheme() === "dark";') >= 0);
  ok(name + " isDark 不再忽略主题", src.indexOf("var isDark = themeDark || (cardRgb ? lum(cardRgb) < 0.5 : false);") >= 0);
  ok(name + " 浅色面板压暗", src.indexOf("baseCard = blend(cardRgb, { r: 26, g: 34, b: 48 }, 0.82)") >= 0);
  ok(name + " --bg 使用 baseCard", src.indexOf('st.setProperty("--bg", cssHex(blend(baseCard,') >= 0);
  ok(name + " 旧判断已移除", src.indexOf('var isDark = cardRgb ? (lum(cardRgb) < 0.5) : (resolvedTheme() === "dark");') < 0);
}

console.log("\n[2] 自定义背景层 CSS 与 auto 模式联动");
ok("深色下 body 底色不再透明", HTML.indexOf('body[data-theme="dark"].has-custom-bg { background: #0f141b !important; }') >= 0);
ok("深色下 bgLayer 压暗", HTML.indexOf('body[data-theme="dark"] #bgLayer { filter: brightness(.5) saturate(.85); }') >= 0);
ok("深色主题 CSS 变量仍存在", HTML.indexOf('body[data-theme="dark"] {\n    --bg: #0f141b;') >= 0);
ok("auto 模式变化时重算外观 (index.html)", /var onScheme[\s\S]{0,320}applyAppearance\(\)/.test(HTML));
ok("auto 模式变化时重算外观 (v2_module.js)", /var onScheme[\s\S]{0,320}applyAppearance\(\)/.test(MODULE));

/* ---------- 2. 动态测试：抽出真实函数，在假 DOM 上跑 applyAppearance ---------- */
function extractFn(src, name) {
  const i = src.indexOf("function " + name + "(");
  if (i < 0) throw new Error("找不到函数 " + name);
  const start = src.indexOf("{", i);
  let depth = 0;
  for (let j = start; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}" && --depth === 0) return src.slice(i, j + 1);
  }
  throw new Error("花括号不平衡 " + name);
}

const NAMES = ["hexRgb", "clamp255", "blend", "shade", "cssRgb", "cssHex", "lum",
               "clearAppVars", "applyAppearance"];
const code = NAMES.map(n => extractFn(HTML, n)).join("\n");

const props = {};
const style = {
  setProperty(k, v) { props[k] = v; },
  removeProperty(k) { delete props[k]; }
};
let currentTheme = "light";
const sandbox = {
  document: { body: { style } },
  window: {},
  resolvedTheme: () => currentTheme,
  appCfg: {},
  APP_FONTS: { system: "sans-serif" },
  APPEAR_VARS: ["--primary", "--bg", "--card", "--text"],
  syncStatusBar() {},
  syncAppearUI() {},
  Math, parseInt, String, console
};
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

function run(theme, card, alpha) {
  currentTheme = theme;
  sandbox.appCfg = { primary: "", card: card, alpha: alpha == null ? 100 : alpha, font: "system", lh: 1.6 };
  Object.keys(props).forEach(k => delete props[k]);
  sandbox.applyAppearance();
  return Object.assign({}, props);
}
function lumHex(h) {
  const s = String(h).replace(/^#/, "");
  const r = parseInt(s.slice(0, 2), 16), g = parseInt(s.slice(2, 4), 16), b = parseInt(s.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
function lumRgba(s) {
  const m = /rgba\((\d+),(\d+),(\d+)/.exec(s || "");
  if (!m) return NaN;
  return (0.299 * (+m[1]) + 0.587 * (+m[2]) + 0.114 * (+m[3])) / 255;
}

console.log("\n[3] 配色计算实测（--bg 亮度 < 0.25 视为深色）");
let r;

r = run("dark", "");
ok("深色 + 无自定义面板：--bg 不被覆盖，交给 CSS 深色值", props["--bg"] === undefined,
   "--bg=" + props["--bg"]);

r = run("dark", "#ffffff");
ok("深色 + 白色面板：--bg 变深（原 bug 场景）", lumHex(r["--bg"]) < 0.25, "--bg=" + r["--bg"]);
ok("深色 + 白色面板：文字为浅色", r["--text"] === "#e6edf6", "--text=" + r["--text"]);
ok("深色 + 白色面板：卡片被压暗，不会白底浅字", lumRgba(r["--card"]) < 0.35, "--card=" + r["--card"]);

r = run("light", "#ffffff");
ok("浅色 + 白色面板：--bg 保持浅色（未误伤）", lumHex(r["--bg"]) > 0.7, "--bg=" + r["--bg"]);
ok("浅色 + 白色面板：文字为深色", r["--text"] === "#1f2937", "--text=" + r["--text"]);

r = run("light", "#1a2230");
ok("浅色主题 + 深色面板：仍按深色派生（保留原有行为）", lumHex(r["--bg"]) < 0.25, "--bg=" + r["--bg"]);

r = run("dark", "#12161d");
ok("深色 + 深色面板：--bg 保持深色", lumHex(r["--bg"]) < 0.25, "--bg=" + r["--bg"]);

r = run("dark", "#faf8f3", 55);
ok("深色 + 半透明浅色面板：--bg 仍为深色", lumHex(r["--bg"]) < 0.25, "--bg=" + r["--bg"]);
ok("深色 + 半透明浅色面板：alpha 被保留", /,\s*0\.55\)/.test(r["--card"]), "--card=" + r["--card"]);

for (const c of ["#ffffff", "#faf8f3", "#f1f3f7", "#eef4fb", "#fdf2e3"]) {
  r = run("dark", c);
  ok("深色主题下预设浅色面板 " + c + " 均变深", lumHex(r["--bg"]) < 0.25, "--bg=" + r["--bg"]);
}

console.log("\n结果：" + pass + " 通过 / " + fail + " 失败");
process.exit(fail ? 1 : 0);
