// ==UserScript==
// @name         题目解析助手（学习辅助）
// @namespace    https://local.study-helper/
// @version      1.2
// @description  自动识别网页上的题目（整页扫描或框选区域），逐题输出参考答案与详细解析供学习核对。不自动填写答案。兼容 Safari（网络请求失败时自动降级为 fetch）。
// @author       local
// @match        *://*/*
// @connect      api.deepseek.com
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  var API_URL = "https://api.deepseek.com/chat/completions";
  var SKIP_TAGS = ["SCRIPT", "STYLE", "NOSCRIPT", "NAV", "FOOTER", "HEADER", "ASIDE", "IFRAME", "SVG", "FORM", "BUTTON", "SELECT", "OPTION", "TEXTAREA", "VIDEO", "AUDIO"];

  // ---------- 样式 ----------
  GM_addStyle([
    ".tjxf-panel{position:fixed;top:80px;right:24px;width:420px;max-width:92vw;max-height:80vh;",
    "background:#fff;color:#1f2937;border:1px solid #e5e7eb;border-radius:14px;",
    "box-shadow:0 12px 40px rgba(0,0,0,.18);z-index:2147483647;display:none;",
    "flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC',sans-serif;font-size:14px;line-height:1.6;",
    "transition:opacity .15s;}",
    ".tjxf-panel *{box-sizing:border-box;}",
    ".tjxf-head{padding:12px 14px;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;gap:8px;cursor:move;user-select:none;}",
    ".tjxf-head b{font-size:15px;flex:1;}",
    ".tjxf-head button{border:none;background:none;cursor:pointer;font-size:18px;color:#6b7280;padding:0 4px;line-height:1;}",
    ".tjxf-head button:hover{color:#4f46e5;}",
    ".tjxf-body{overflow-y:auto;padding:14px;}",
    ".tjxf-note{font-size:12px;background:#eef2ff;color:#4f46e5;border-radius:8px;padding:6px 10px;margin-bottom:12px;}",
    ".tjxf-label{display:block;font-size:12px;color:#6b7280;margin:10px 0 4px;}",
    ".tjxf-input,.tjxf-sel{width:100%;border:1px solid #e5e7eb;border-radius:8px;padding:8px 10px;font-size:14px;",
    "font-family:inherit;color:#1f2937;background:#fff;outline:none;}",
    ".tjxf-input:focus,.tjxf-sel:focus{border-color:#4f46e5;box-shadow:0 0 0 3px rgba(79,70,229,.12);}",
    "textarea.tjxf-input{resize:vertical;min-height:80px;}",
    ".tjxf-row{display:flex;gap:8px;}",
    ".tjxf-row>*{flex:1;min-width:0;}",
    ".tjxf-btns{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center;}",
    ".tjxf-btns.tight{margin-top:6px;}",
    ".tjxf-btn{border:none;border-radius:8px;padding:8px 14px;font-size:13px;cursor:pointer;font-family:inherit;font-weight:600;}",
    ".tjxf-btn-primary{background:#4f46e5;color:#fff;}.tjxf-btn-primary:hover{background:#4338ca;}",
    ".tjxf-btn:disabled{opacity:.5;cursor:not-allowed;}",
    ".tjxf-btn-ghost{background:#fff;color:#1f2937;border:1px solid #e5e7eb;}",
    ".tjxf-btn-ghost:hover{border-color:#4f46e5;color:#4f46e5;}",
    ".tjxf-btn-accent{background:#eef2ff;color:#4f46e5;border:1px solid #c7d2fe;}",
    ".tjxf-btn-accent:hover{background:#e0e7ff;}",
    ".tjxf-sm{padding:5px 10px;font-size:12px;font-weight:500;}",
    ".tjxf-ans{margin-top:14px;border-top:1px dashed #e5e7eb;padding-top:14px;font-size:14px;}",
    ".tjxf-ans h1,.tjxf-ans h2,.tjxf-ans h3,.tjxf-ans h4{margin:14px 0 6px;line-height:1.4;}",
    ".tjxf-ans h1{font-size:18px;}.tjxf-ans h2{font-size:16px;}.tjxf-ans h3{font-size:15px;}.tjxf-ans h4{font-size:14px;}",
    ".tjxf-ans p{margin:6px 0;}.tjxf-ans ul,.tjxf-ans ol{margin:6px 0;padding-left:22px;}.tjxf-ans li{margin:3px 0;}",
    ".tjxf-ans code{background:#f3f4f6;padding:2px 5px;border-radius:5px;font-size:12px;",
    "font-family:'SF Mono',Consolas,monospace;}",
    ".tjxf-ans pre{background:#f3f4f6;padding:10px;border-radius:8px;overflow-x:auto;}",
    ".tjxf-ans pre code{background:transparent;padding:0;}",
    ".tjxf-ans blockquote{border-left:3px solid #4f46e5;padding:2px 12px;color:#6b7280;margin:8px 0;}",
    ".tjxf-think{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:12px;color:#92400e;}",
    ".tjxf-think summary{cursor:pointer;font-weight:600;}",
    ".tjxf-think .tjxf-thinkbody{margin-top:6px;white-space:pre-wrap;word-break:break-word;}",
    ".tjxf-err{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:8px 10px;border-radius:8px;font-size:12px;margin-top:10px;}",
    ".tjxf-selbtn{position:absolute;z-index:2147483644;background:#4f46e5;color:#fff;border-radius:7px;",
    "padding:5px 10px;font-size:12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2);display:none;",
    "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC',sans-serif;}",
    ".tjxf-loading{color:#4f46e5;font-size:13px;padding:8px 0;}",
    ".tjxf-layer{position:fixed;inset:0;z-index:2147483645;cursor:crosshair;background:rgba(79,70,229,.03);}",
    ".tjxf-box{position:fixed;z-index:2147483646;border:2px solid #4f46e5;background:rgba(79,70,229,.12);pointer-events:none;display:none;}",
    ".tjxf-tip{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483646;",
    "background:#1f2937;color:#fff;padding:8px 16px;border-radius:999px;font-size:13px;",
    "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC',sans-serif;}",
    ".tjxf-segs{font-size:12px;color:#6b7280;margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;}"
  ].join(""));

  // ---------- DOM ----------
  var panel = document.createElement("div");
  panel.className = "tjxf-panel";
  panel.innerHTML = [
    '<div class="tjxf-head">',
    '  <b>题目解析助手</b>',
    '  <button class="tjxf-set" title="设置">&#9881;</button>',
    '  <button class="tjxf-close" title="关闭">&times;</button>',
    "</div>",
    '<div class="tjxf-body">',
    '  <div class="tjxf-note">自动识别题目 → 输出参考答案与详细解析，供学习核对。不自动填写/提交答题框。</div>',
    '  <div class="tjxf-settings" style="display:none">',
    '    <label class="tjxf-label">DeepSeek API Key（仅存本机）</label>',
    '    <input id="tjxf-key" class="tjxf-input" type="password" placeholder="sk-xxxxxxxx">',
    '    <div class="tjxf-row">',
    '      <div><label class="tjxf-label">模型</label>',
    '        <select id="tjxf-model" class="tjxf-sel">',
    '          <option value="deepseek-chat">deepseek-chat（快）</option>',
    '          <option value="deepseek-reasoner">deepseek-reasoner（深度推理）</option>',
    "        </select></div>",
    '      <div><label class="tjxf-label">学段</label>',
    '        <select id="tjxf-stage" class="tjxf-sel">',
    '          <option>小学</option><option>初中</option><option selected>高中</option><option>大学</option><option>其他</option>',
    "        </select></div>",
    '      <div><label class="tjxf-label">学科</label>',
    '        <select id="tjxf-subject" class="tjxf-sel">',
    '          <option>数学</option><option>语文</option><option>英语</option><option>物理</option>',
    '          <option>化学</option><option>生物</option><option>其他</option>',
    "        </select></div>",
    "    </div>",
    '    <div style="font-size:11px;color:#6b7280;margin-top:6px">Key 只保存在本机，直接发往 DeepSeek 官方接口。',
    '      <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener">获取 Key</a></div>',
    "  </div>",
    '  <label class="tjxf-label">识别网页</label>',
    '  <div class="tjxf-btns tight">',
    '    <button class="tjxf-btn tjxf-btn-accent tjxf-sm tjxf-scan">识别本页题目</button>',
    '    <button class="tjxf-btn tjxf-btn-accent tjxf-sm tjxf-boxsel">框选区域识别</button>',
    "  </div>",
    '  <label class="tjxf-label">题目文字（可手动修改后再解析）</label>',
    '  <textarea id="tjxf-q" class="tjxf-input" placeholder="点上面按钮自动抓取，或手动粘贴题目"></textarea>',
    '  <div class="tjxf-btns">',
    '    <button class="tjxf-btn tjxf-btn-primary tjxf-ask">输出答案 + 解析</button>',
    '    <button class="tjxf-btn tjxf-btn-ghost tjxf-fav">错题本</button>',
    "  </div>",
    '  <div class="tjxf-out"></div>',
    '  <div class="tjxf-follow" style="display:none;margin-top:12px;border-top:1px solid #e5e7eb;padding-top:12px">',
    '    <textarea class="tjxf-input tjxf-fq" placeholder="继续追问，例如：第 2 题这一步为什么这样变形？"></textarea>',
    '    <div class="tjxf-btns"><button class="tjxf-btn tjxf-btn-primary tjxf-sm tjxf-fsend">发送追问</button></div>',
    "  </div>",
    "</div>"
  ].join("");
  document.body.appendChild(panel);

  var selBtn = document.createElement("div");
  selBtn.className = "tjxf-selbtn";
  selBtn.textContent = "解析此题";
  document.body.appendChild(selBtn);

  var layer = document.createElement("div");
  layer.className = "tjxf-layer";
  layer.style.display = "none";
  document.body.appendChild(layer);
  var box = document.createElement("div");
  box.className = "tjxf-box";
  document.body.appendChild(box);
  var tip = document.createElement("div");
  tip.className = "tjxf-tip";
  tip.textContent = "拖动鼠标框选题目区域，按 Esc 取消";
  tip.style.display = "none";
  document.body.appendChild(tip);

  function $(sel) { return panel.querySelector(sel); }
  var qEl = $("#tjxf-q"), outEl = $(".tjxf-out"), followEl = $(".tjxf-follow"), fqEl = $(".tjxf-fq");

  // ---------- 配置 ----------
  function get(key, def) { var v = GM_getValue(key, null); return v === null ? def : v; }
  $("#tjxf-key").value = get("tjxf_key", "");
  $("#tjxf-model").value = get("tjxf_model", "deepseek-chat");
  $("#tjxf-stage").value = get("tjxf_stage", "高中");
  $("#tjxf-subject").value = get("tjxf_subject", "数学");
  function saveConfig() {
    GM_setValue("tjxf_key", $("#tjxf-key").value.trim());
    GM_setValue("tjxf_model", $("#tjxf-model").value);
    GM_setValue("tjxf_stage", $("#tjxf-stage").value);
    GM_setValue("tjxf_subject", $("#tjxf-subject").value);
  }

  $(".tjxf-close").addEventListener("click", function () { panel.style.display = "none"; });
  $(".tjxf-set").addEventListener("click", function () {
    var s = $(".tjxf-settings");
    s.style.display = s.style.display === "none" ? "block" : "none";
  });
  ["#tjxf-key", "#tjxf-model", "#tjxf-stage", "#tjxf-subject"].forEach(function (sel) {
    $(sel).addEventListener("change", saveConfig);
  });
  (function makeDraggable() {
    var head = $(".tjxf-head"), dragging = false, ox = 0, oy = 0;
    head.addEventListener("mousedown", function (e) {
      if (e.target.tagName === "BUTTON") return;
      dragging = true;
      var r = panel.getBoundingClientRect();
      ox = e.clientX - r.left; oy = e.clientY - r.top;
      e.preventDefault();
    });
    document.addEventListener("mousemove", function (e) {
      if (!dragging) return;
      panel.style.left = (e.clientX - ox) + "px";
      panel.style.top = (e.clientY - oy) + "px";
      panel.style.right = "auto";
    });
    document.addEventListener("mouseup", function () { dragging = false; });
  })();

  // ---------- 选中文字快捷按钮 ----------
  function showSelBtn(text, x, y) {
    selBtn.style.display = "block";
    selBtn.style.left = x + "px";
    selBtn.style.top = y + "px";
    selBtn.dataset.text = text;
  }
  document.addEventListener("mouseup", function (e) {
    if (layer.style.display !== "none") return;
    if (e.target.closest && e.target.closest(".tjxf-panel, .tjxf-selbtn")) return;
    var sel = window.getSelection();
    var text = sel ? sel.toString().trim() : "";
    if (text.length > 1) {
      try {
        var rect = sel.getRangeAt(0).getBoundingClientRect();
        showSelBtn(text, rect.left + window.scrollX, rect.top + window.scrollY - 32);
      } catch (err) { selBtn.style.display = "none"; }
    } else {
      selBtn.style.display = "none";
    }
  });
  selBtn.addEventListener("mousedown", function (e) { e.preventDefault(); });
  selBtn.addEventListener("click", function () {
    openPanel();
    qEl.value = selBtn.dataset.text || "";
    selBtn.style.display = "none";
    qEl.focus();
  });
  function openPanel() {
    panel.style.display = "flex";
    if (!panel.style.left && !panel.style.top) { panel.style.right = "24px"; panel.style.top = "80px"; }
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && layer.style.display !== "none") { cancelBox(); return; }
    if (e.altKey && (e.key === "q" || e.key === "Q") && layer.style.display === "none") {
      e.preventDefault();
      openPanel();
      var sel = window.getSelection();
      var text = sel ? sel.toString().trim() : "";
      if (text) qEl.value = text;
      qEl.focus();
    }
  });

  // ---------- 网页文字提取 ----------
  function skippable(el) {
    if (SKIP_TAGS.indexOf(el.tagName) >= 0) return true;
    return !!el.closest("script,style,noscript,nav,footer,header,aside,iframe,svg,form");
  }
  function cleanText(s) { return s.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim(); }

  function collectBlocks(root, inRect) {
    var candidates = "p,li,h1,h2,h3,h4,h5,h6,blockquote,pre,td,th,div,span,dt,dd,figcaption";
    var nodes = (root || document.body).querySelectorAll(candidates);
    var raw = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (skippable(el)) continue;
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (inRect) {
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        if (cx < inRect.left || cx > inRect.right || cy < inRect.top || cy > inRect.bottom) continue;
      }
      var t = cleanText(el.innerText || "");
      if (t.length < 4 || t.length > 2500) continue;
      var childDup = false;
      var kids = el.children;
      for (var k = 0; k < kids.length; k++) {
        var kt = cleanText(kids[k].innerText || "");
        if (kt.length >= 4 && t.indexOf(kt) >= 0 && kt.length >= t.length * 0.85) { childDup = true; break; }
      }
      if (childDup) continue;
      raw.push(t);
    }
    var seen = {}, out = [];
    for (var j = 0; j < raw.length; j++) {
      var key = raw[j].slice(0, 120);
      if (seen[key]) continue;
      seen[key] = 1;
      out.push(raw[j]);
    }
    return out;
  }

  function scanPage() {
    var blocks = collectBlocks(document.body, null);
    if (!blocks.length) {
      showOut('<div class="tjxf-err">这个页面没抓到可用文字，可能是图片题或题目在 iframe 里。可以试试「框选区域识别」或手动粘贴。</div>');
      return;
    }
    var text = blocks.join("\n\n").slice(0, 15000);
    qEl.value = text;
    showOut('<div class="tjxf-loading">已抓取约 ' + text.length + ' 字，正在识别题目并输出答案与解析…</div>');
    openPanel();
    ask();
  }

  // ---------- 框选识别 ----------
  var boxStart = null;
  function startBox() {
    openPanel();
    panel.style.opacity = "0.25";
    panel.style.pointerEvents = "none";
    layer.style.display = "block";
    tip.style.display = "block";
    selBtn.style.display = "none";
    window.getSelection().removeAllRanges();
    boxStart = null;
  }
  function cancelBox() {
    boxStart = null;
    layer.style.display = "none";
    tip.style.display = "none";
    box.style.display = "none";
    panel.style.opacity = "1";
    panel.style.pointerEvents = "auto";
  }
  layer.addEventListener("mousedown", function (e) {
    boxStart = { x: e.clientX, y: e.clientY };
    box.style.display = "block";
    box.style.left = e.clientX + "px";
    box.style.top = e.clientY + "px";
    box.style.width = "0px";
    box.style.height = "0px";
    e.preventDefault();
  });
  document.addEventListener("mousemove", function (e) {
    if (!boxStart || layer.style.display === "none") return;
    var x = Math.min(boxStart.x, e.clientX), y = Math.min(boxStart.y, e.clientY);
    box.style.left = x + "px";
    box.style.top = y + "px";
    box.style.width = Math.abs(e.clientX - boxStart.x) + "px";
    box.style.height = Math.abs(e.clientY - boxStart.y) + "px";
  });
  document.addEventListener("mouseup", function (e) {
    if (!boxStart || layer.style.display === "none") return;
    var rect = {
      left: Math.min(boxStart.x, e.clientX), right: Math.max(boxStart.x, e.clientX),
      top: Math.min(boxStart.y, e.clientY), bottom: Math.max(boxStart.y, e.clientY)
    };
    boxStart = null;
    cancelBox();
    if (rect.right - rect.left < 20 || rect.bottom - rect.top < 20) return;
    var blocks = collectBlocks(document.body, rect);
    if (!blocks.length) {
      showOut('<div class="tjxf-err">框选区域里没抓到文字，换个范围试试。</div>');
      return;
    }
    qEl.value = blocks.join("\n\n").slice(0, 15000);
    showOut('<div class="tjxf-loading">已抓取框选区域文字，正在识别并输出答案与解析…</div>');
    qEl.focus();
    ask();
  });

  // ---------- Markdown ----------
  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function inlineFormat(s) {
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    return s;
  }
  function renderMarkdown(src) {
    if (!src) return "";
    var blocks = [];
    src = src.replace(/```([a-zA-Z0-9+#-]*)\n([\s\S]*?)```/g, function (m, lang, code) {
      var i = blocks.length;
      blocks.push('<pre><code class="lang-' + lang + '">' + escapeHtml(code) + "</code></pre>");
      return "\u0000CB" + i + "\u0000";
    });
    var lines = src.split("\n"), html = "", listType = null;
    function closeList() { if (listType) { html += "</" + listType + ">"; listType = null; } }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var cb = line.match(/^\u0000CB(\d+)\u0000$/);
      if (cb) { closeList(); html += blocks[parseInt(cb[1], 10)]; continue; }
      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) { closeList(); var lv = h[1].length; html += "<h" + lv + ">" + inlineFormat(escapeHtml(h[2])) + "</h" + lv + ">"; continue; }
      var ul = line.match(/^\s*[-*+]\s+(.*)$/);
      if (ul) { if (listType !== "ul") { closeList(); html += "<ul>"; listType = "ul"; } html += "<li>" + inlineFormat(escapeHtml(ul[1])) + "</li>"; continue; }
      var ol = line.match(/^\s*\d+\.\s+(.*)$/);
      if (ol) { if (listType !== "ol") { closeList(); html += "<ol>"; listType = "ol"; } html += "<li>" + inlineFormat(escapeHtml(ol[1])) + "</li>"; continue; }
      var bq = line.match(/^>\s?(.*)$/);
      if (bq) { closeList(); html += "<blockquote>" + inlineFormat(escapeHtml(bq[1])) + "</blockquote>"; continue; }
      if (line.trim() === "") { closeList(); continue; }
      closeList();
      html += "<p>" + inlineFormat(escapeHtml(line)) + "</p>";
    }
    closeList();
    return html.replace(/\u0000CB(\d+)\u0000/g, function (m, i) { return blocks[parseInt(i, 10)]; });
  }

  function systemPrompt(batch) {
    var who = "你是一位耐心、专业、表达清晰的" + $("#tjxf-stage").value + $("#tjxf-subject").value + "辅导老师。";
    if (batch) {
      return who + "用户给的是从网页自动抓取的文本，里面可能含一道或多道题目，也混有导航、广告、页脚等噪音。请：" +
        "1. 先识别并忽略无关内容，找出所有明确的题目；" +
        "2. 对每道题用 Markdown 按如下格式输出：\n### 第 N 题\n**题目**：简要重述\n**参考答案**：明确给出最终答案\n" +
        "**详细解析**：考查点 → 解题思路（一步步）→ 逐步解答 → 易错点 → 方法总结。\n" +
        "3. 若识别不到明确题目，就回答「未识别到明确题目」，并列出抓取到的主要文字要点请用户确认。" +
        "用中文作答；公式可用 LaTeX 或普通文本；不要编造题干中不存在的信息。";
    }
    return who + "对用户给出的题目输出：1. 题目类型与考查知识点；2. 参考答案（明确给出最终答案）；" +
      "3. 详细解析（解题思路、逐步解答、依据）；4. 易错点提醒；5. 方法总结。用清晰的中文和 Markdown 作答，" +
      "重在讲清思路；公式可用 LaTeX 或普通文本；题目信息不足时先指出缺什么。";
  }

  var conversation = [], busy = false, curAnswer = "", curQuestion = "", curSegs = [], batchMode = false;

  function setBusy(state) {
    busy = state;
    var btns = panel.querySelectorAll(".tjxf-ask, .tjxf-fsend, .tjxf-scan, .tjxf-boxsel");
    for (var i = 0; i < btns.length; i++) btns[i].disabled = state;
    $(".tjxf-ask").textContent = state ? "解析中…" : "输出答案 + 解析";
    $(".tjxf-fsend").textContent = state ? "发送中…" : "发送追问";
  }
  function showOut(html) { outEl.innerHTML = html; outEl.scrollTop = outEl.scrollHeight; }

  function ask() {
    if (busy) return;
    var key = $("#tjxf-key").value.trim();
    var q = qEl.value.trim();
    if (!key) { showOut('<div class="tjxf-err">请先点右上角设置图标，填写 DeepSeek API Key。</div>'); return; }
    if (!q) { showOut('<div class="tjxf-err">没有题目文字，先抓取或手动输入。</div>'); return; }
    batchMode = q.length > 350 || /\n\n/.test(q);
    conversation = [{ role: "user", content: q }];
    curQuestion = q; curAnswer = ""; curSegs = [];
    setBusy(true);
    showOut('<div class="tjxf-loading">正在识别题目并输出答案与解析，请稍候…</div>');
    callAPI();
  }
  function followup() {
    if (busy) return;
    var q = fqEl.value.trim();
    if (!q) return;
    if (!$("#tjxf-key").value.trim()) { showOut('<div class="tjxf-err">请先填写 API Key。</div>'); return; }
    conversation.push({ role: "user", content: q });
    fqEl.value = "";
    setBusy(true);
    showOut('<div class="tjxf-loading">正在回答追问…</div>');
    callAPI();
  }

  function renderResponse(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) {
      showOut('<div class="tjxf-err">返回结果解析失败。</div>'); setBusy(false); return;
    }
    var m = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message : {};
    var think = m.reasoning_content || "";
    var answer = m.content || "";
    curAnswer = think ? "【思考过程】\n" + think + "\n\n【答案与解析】\n" + answer : answer;
    conversation.push({ role: "assistant", content: answer });

    curSegs = answer.split(/(?=^#{1,4}\s*第\s*\d+\s*题)/m).filter(function (s) { return s.trim(); });
    var html = "";
    if (think) {
      html += '<details class="tjxf-think" open><summary>思考过程（深度推理）</summary>' +
        '<div class="tjxf-thinkbody">' + escapeHtml(think) + "</div></details>";
    }
    html += '<div class="tjxf-ans">' + renderMarkdown(answer) + "</div>";
    html += '<div class="tjxf-btns">' +
      '<button class="tjxf-btn tjxf-btn-ghost tjxf-sm tjxf-copy">复制全部</button>' +
      '<button class="tjxf-btn tjxf-btn-ghost tjxf-sm tjxf-save">收藏</button></div>';
    if (curSegs.length > 1) {
      html += '<div class="tjxf-segs"><span>分题复制：</span>';
      curSegs.forEach(function (s, i) {
        var mm = s.match(/^#{1,4}\s*(第\s*\d+\s*题[^\n]*)/m);
        var label = mm ? mm[1] : "第 " + (i + 1) + " 题";
        html += '<button class="tjxf-btn tjxf-btn-ghost tjxf-sm tjxf-seg" data-i="' + i + '">' + escapeHtml(label.slice(0, 14)) + "</button>";
      });
      html += "</div>";
    }
    showOut(html);
    followEl.style.display = "block";
    $(".tjxf-copy").addEventListener("click", function () { copyText(curAnswer); this.textContent = "已复制 ✓"; });
    $(".tjxf-save").addEventListener("click", function () {
      var favs = JSON.parse(GM_getValue("tjxf_favs", "[]"));
      favs.unshift({ q: curQuestion, a: curAnswer, t: Date.now() });
      GM_setValue("tjxf_favs", JSON.stringify(favs.slice(0, 200)));
      this.textContent = "已收藏 ✓";
    });
    var segBtns = panel.querySelectorAll(".tjxf-seg");
    for (var i = 0; i < segBtns.length; i++) {
      segBtns[i].addEventListener("click", function () {
        copyText(curSegs[parseInt(this.getAttribute("data-i"), 10)]);
        this.textContent = "已复制 ✓";
      });
    }
    setBusy(false);
  }

  function showApiError(msg) {
    showOut('<div class="tjxf-err">' + escapeHtml(msg) + "</div>");
    setBusy(false);
  }

  function callAPI() {
    var payload = {
      model: $("#tjxf-model").value,
      stream: false,
      messages: [{ role: "system", content: systemPrompt(batchMode) }].concat(conversation)
    };
    var headers = { "Content-Type": "application/json", "Authorization": "Bearer " + $("#tjxf-key").value.trim() };

    function fallbackFetch() {
      fetch(API_URL, { method: "POST", headers: headers, body: JSON.stringify(payload) })
        .then(function (resp) {
          if (!resp.ok) {
            return resp.text().then(function (t) {
              var msg = "请求失败（HTTP " + resp.status + "）";
              try { var j = JSON.parse(t); if (j.error && j.error.message) msg = j.error.message; } catch (e) {}
              throw new Error(msg);
            });
          }
          return resp.text();
        })
        .then(renderResponse)
        .catch(function (e) { showApiError(e.message || "网络出错，请检查网络与 Key 后重试。"); });
    }

    try {
      GM_xmlhttpRequest({
        method: "POST",
        url: API_URL,
        headers: headers,
        data: JSON.stringify(payload),
        timeout: 120000,
        onload: function (res) {
          if (res.status < 200 || res.status >= 300) {
            var msg = "请求失败（HTTP " + res.status + "）";
            try { var j = JSON.parse(res.responseText); if (j.error && j.error.message) msg = j.error.message; } catch (e) {}
            showApiError(msg);
            return;
          }
          renderResponse(res.responseText);
        },
        onerror: fallbackFetch,
        ontimeout: fallbackFetch
      });
    } catch (e) { fallbackFetch(); }
  }

  function copyText(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  $(".tjxf-scan").addEventListener("click", scanPage);
  $(".tjxf-boxsel").addEventListener("click", startBox);
  panel.querySelector(".tjxf-ask").addEventListener("click", ask);
  $(".tjxf-fsend").addEventListener("click", followup);
  $(".tjxf-fav").addEventListener("click", function () {
    var favs = JSON.parse(GM_getValue("tjxf_favs", "[]"));
    var lines = favs.slice(0, 10).map(function (f, i) {
      return (i + 1) + ". [" + new Date(f.t).toLocaleString("zh-CN") + "] " + f.q.slice(0, 60);
    });
    alert("错题本共 " + favs.length + " 题（最近 10 题）：\n\n" + (lines.join("\n") || "暂无收藏。"));
  });
})();
