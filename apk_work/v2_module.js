  /* ==================== v2.0 · 从搜到答案，到真的学会 ==================== */
  function toast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function safeGet(k, def) { try { var v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return def; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  /* ---------- 主题 ---------- */
  var THEME_KEY = "tjxf_v_theme";
  var themeVal = safeGet(THEME_KEY, "light");
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function resolvedTheme() {
    if (themeVal === "auto") return (mqDark && mqDark.matches) ? "dark" : "light";
    return themeVal === "dark" ? "dark" : "light";
  }
  function applyTheme() {
    var r = resolvedTheme();
    document.body.setAttribute("data-theme", r === "dark" ? "dark" : "light");
    Array.prototype.forEach.call(document.querySelectorAll("#themeSeg .seg-opt"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-v") === themeVal);
    });
    var tb = $("themeBtn");
    if (tb) tb.innerHTML = r === "dark" ? "&#9728;" : "&#9790;";
  }
  Array.prototype.forEach.call(document.querySelectorAll("#themeSeg .seg-opt"), function (b) {
    b.addEventListener("click", function () { themeVal = b.getAttribute("data-v"); safeSet(THEME_KEY, themeVal); applyTheme(); });
  });
  var themeBtnEl = $("themeBtn");
  if (themeBtnEl) themeBtnEl.addEventListener("click", function () {
    themeVal = themeVal === "light" ? "dark" : (themeVal === "dark" ? "auto" : "light");
    safeSet(THEME_KEY, themeVal); applyTheme();
    toast(themeVal === "auto" ? "主题：跟随系统" : (themeVal === "dark" ? "已切换深色" : "已切换浅色"));
  });
  if (mqDark) {
    var onScheme = function () {
      if (themeVal === "auto") {
        applyTheme();
        if (typeof appCfg !== "undefined" && appCfg && typeof applyAppearance === "function") applyAppearance();
      }
    };
    if (mqDark.addEventListener) mqDark.addEventListener("change", onScheme);
    else if (mqDark.addListener) mqDark.addListener(onScheme);
  }
  applyTheme();

  /* ---------- 字号 ---------- */
  var FONT_KEY = "tjxf_v_answer_fs";
  function applyFont() {
    var v = parseInt(safeGet(FONT_KEY, "15"), 10);
    if (isNaN(v) || v < 12 || v > 22) v = 15;
    document.documentElement.style.setProperty("--answer-fs", v + "px");
    Array.prototype.forEach.call(document.querySelectorAll("#fontSeg .seg-opt"), function (b) {
      b.classList.toggle("on", parseInt(b.getAttribute("data-v"), 10) === v);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("#fontSeg .seg-opt"), function (b) {
    b.addEventListener("click", function () { safeSet(FONT_KEY, b.getAttribute("data-v")); applyFont(); });
  });
  applyFont();

  /* ---------- 自定义背景 ---------- */
  var BG_KEY = "tjxf_v_bg";
  var BG_PRESETS = ["#e8f2fb", "#eaf6ef", "#fdf2e3", "#f3eafa", "#fbeef0", "#e6f0f0", "#f5f5f0", "#dfe9f5"];
  var bgCfg;
  try { bgCfg = JSON.parse(safeGet(BG_KEY, "{}")) || {}; } catch (e) { bgCfg = {}; }
  if (!bgCfg.mode) bgCfg.mode = "none";
  if (!bgCfg.color) bgCfg.color = BG_PRESETS[0];
  if (bgCfg.opacity == null) bgCfg.opacity = 55;
  function applyBg() {
    var layer = $("bgLayer");
    if (!layer) return;
    var on = bgCfg.mode !== "none";
    document.body.classList.toggle("has-custom-bg", on);
    layer.style.display = on ? "block" : "none";
    layer.style.opacity = on ? (bgCfg.opacity / 100) : 0;
    if (bgCfg.mode === "image" && bgCfg.image) layer.style.backgroundImage = 'url("' + bgCfg.image + '")';
    else if (bgCfg.mode === "color") { layer.style.backgroundImage = "none"; layer.style.backgroundColor = bgCfg.color; }
    else layer.style.backgroundImage = "none";
    Array.prototype.forEach.call(document.querySelectorAll("#bgSwatches .swatch"), function (b) {
      b.classList.toggle("on", bgCfg.mode === "color" && b.getAttribute("data-c") === bgCfg.color);
    });
    var ni = $("bgNoneBtn");
    if (ni) ni.classList.toggle("on", bgCfg.mode === "none");
    var ci = $("bgColorInput"); if (ci) ci.value = /^#[0-9a-fA-F]{6}$/.test(bgCfg.color) ? bgCfg.color : "#e8f2fb";
    var op = $("bgOpacity"); if (op) op.value = bgCfg.opacity;
    var ov = $("bgOpacityVal"); if (ov) ov.textContent = bgCfg.opacity + "%";
  }
  function saveBg() { return safeSet(BG_KEY, JSON.stringify(bgCfg)); }
  var swWrap = $("bgSwatches");
  if (swWrap) {
    BG_PRESETS.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "swatch"; b.setAttribute("data-c", c); b.style.background = c; b.title = "纯色背景";
      b.addEventListener("click", function () { bgCfg.mode = "color"; bgCfg.color = c; delete bgCfg.image; saveBg(); applyBg(); });
      swWrap.appendChild(b);
    });
  }
  var bgNone = $("bgNoneBtn");
  if (bgNone) bgNone.addEventListener("click", function () { bgCfg.mode = "none"; delete bgCfg.image; saveBg(); applyBg(); });
  var bgClear = $("bgClearBtn");
  if (bgClear) bgClear.addEventListener("click", function () { bgCfg.mode = "none"; delete bgCfg.image; saveBg(); applyBg(); toast("背景已清除"); });
  var bgPick = $("bgPickBtn"), bgInput = $("bgImageInput");
  if (bgPick && bgInput) {
    bgPick.addEventListener("click", function () { bgInput.click(); });
    bgInput.addEventListener("change", function () {
      var f = bgInput.files && bgInput.files[0];
      bgInput.value = "";
      if (!f) return;
      compressImage(f, 1280, 0.68, function (dataUrl) {
        if (!dataUrl) { toast("图片读取失败"); return; }
        var prev = { mode: bgCfg.mode, color: bgCfg.color, image: bgCfg.image };
        bgCfg.mode = "image"; bgCfg.image = dataUrl;
        if (!saveBg()) {
          bgCfg.mode = prev.mode; bgCfg.color = prev.color; bgCfg.image = prev.image;
          toast("图片太大存不下，请换一张或改用纯色"); applyBg(); return;
        }
        applyBg(); toast("自定义背景已生效");
      });
    });
  }
  var bgColorInput = $("bgColorInput");
  if (bgColorInput) bgColorInput.addEventListener("input", function () {
    bgCfg.mode = "color"; bgCfg.color = bgColorInput.value; delete bgCfg.image;
    saveBg(); applyBg();
  });
  var bgOpacity = $("bgOpacity");
  if (bgOpacity) bgOpacity.addEventListener("input", function () {
    bgCfg.opacity = parseInt(bgOpacity.value, 10) || 55;
    var ov = $("bgOpacityVal"); if (ov) ov.textContent = bgCfg.opacity + "%";
    saveBg(); applyBg();
  });
  applyBg();

  /* ---------- 启动智能瘦身：只删历史图片，保留解析文字 ---------- */
  var TRIM_KEY = "tjxf_v_autotrim";
  var TRIM_INFO_KEY = "tjxf_v_trim_info";
  var QUOTA = 5 * 1024 * 1024;
  function storeBytes() {
    var n = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k) n += (k.length + (localStorage.getItem(k) || "").length) * 2;
      }
    } catch (e) {}
    return n;
  }
  function fmtBytes(n) { return n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(2) + " MB" : Math.round(n / 1024) + " KB"; }
  function countImgs(list) {
    var n = 0;
    (list || []).forEach(function (h) {
      (h.turns || []).forEach(function (t) { if (t.imgs && t.imgs.length) n += t.imgs.length; });
    });
    return n;
  }
  function trimHistoryImages(silent) {
    var before = storeBytes(), imgs = countImgs(histories);
    if (!imgs) {
      if (!silent) toast("历史里没有题目图片，无需清理");
      return 0;
    }
    histories = histories.map(function (h) {
      var c = {}; for (var k in h) c[k] = h[k];
      if (h.turns) c.turns = h.turns.map(function (t) {
        var t2 = {}; for (var k2 in t) t2[k2] = t[k2];
        t2.imgs = [];
        return t2;
      });
      return c;
    });
    favorites = favorites.map(function (f) {
      var c = {}; for (var k in f) c[k] = f[k];
      if (c.imgs) c.imgs = [];
      return c;
    });
    saveHistories(); saveFavorites();
    var freed = Math.max(0, before - storeBytes());
    safeSet(TRIM_INFO_KEY, JSON.stringify({ t: Date.now(), imgs: imgs, freed: freed }));
    if (!silent) toast("已清理 " + imgs + " 张题目图，解析文字全部保留 · 释放 " + fmtBytes(freed));
    updateStoreUI();
    return imgs;
  }
  function updateStoreUI() {
    var used = storeBytes();
    var fill = $("storeFill"), txt = $("storeText"), info = $("trimInfo");
    if (fill) fill.style.width = Math.min(100, Math.round(used / QUOTA * 100)) + "%";
    if (txt) txt.textContent = "占用 " + fmtBytes(used) + " / 约 " + fmtBytes(QUOTA) + "（含图片 " + countImgs(histories) + " 张）";
    if (info) {
      var d = null;
      try { d = JSON.parse(safeGet(TRIM_INFO_KEY, "null")); } catch (e) {}
      info.textContent = d ? ("上次清理 " + d.imgs + " 张 · 释放 " + fmtBytes(d.freed || 0)) : "尚未清理";
    }
  }
  var autoTrimOn = safeGet(TRIM_KEY, "1") !== "0";
  var trimSwitch = $("autoTrimSwitch");
  if (trimSwitch) {
    trimSwitch.checked = autoTrimOn;
    trimSwitch.addEventListener("change", function () { safeSet(TRIM_KEY, trimSwitch.checked ? "1" : "0"); });
  }
  var trimNow = $("trimNowBtn");
  if (trimNow) trimNow.addEventListener("click", function () { trimHistoryImages(false); });
  // 每次打开（脚本加载）自动执行：只删图片，保留全部解析文字与配置
  if (autoTrimOn) trimHistoryImages(true);
  updateStoreUI();

  /* ---------- 导出笔记 ---------- */
  function exportNotes() {
    if (!histories.length) { toast("还没有历史记录可导出"); return; }
    var out = ["# 搜题笔记 · 导出于 " + new Date().toLocaleString("zh-CN"), ""];
    histories.slice().reverse().forEach(function (h) {
      out.push("## " + (h.title || "无标题") + " · " + new Date(h.t || Date.now()).toLocaleString("zh-CN"));
      out.push("");
      (h.turns || []).forEach(function (t) {
        if (t.q) out.push("**题目**：" + t.q, "");
        if (t.a) out.push(t.a, "");
      });
      out.push("---", "");
    });
    copyText(out.join("\n"));
    toast("已复制为 Markdown 笔记，可粘贴到备忘录 / 文档");
  }
  var exportBtn = $("exportBtn");
  if (exportBtn) exportBtn.addEventListener("click", exportNotes);

  /* ---------- 掌握度 / 间隔复习 ---------- */
  var MASTERY_KEY = "tjxf_v_mastery";
  var mastery = [];
  try { mastery = JSON.parse(safeGet(MASTERY_KEY, "[]")) || []; } catch (e) { mastery = []; }
  function saveMastery() { if (!safeSet(MASTERY_KEY, JSON.stringify(mastery))) toast("学习档案已满，请清理旧记录"); }
  var LEVEL_DAYS = { hard: 1, fuzzy: 3, easy: 7 };
  function itemKey(q, a) {
    var s = (q || "") + "|" + (a || "").slice(0, 120);
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
    return "m" + (h >>> 0).toString(36) + "_" + (a || "").length;
  }
  var TOPIC_WORDS = ("导数 积分 极限 函数 方程 不等式 矩阵 行列式 向量 概率 统计 数列 三角函数 圆锥曲线 立体几何 复数 最值 极值 洛必达 泰勒 拉格朗日 微分方程 期望 方差 正态分布 集合 排列组合 二项式 数学归纳法 二次函数 因式分解 均值不等式 柯西不等式 勾股定理 相似三角形 圆 抛物线 椭圆 双曲线 动量 能量 电场 磁场 电磁感应 欧姆定律 受力分析 加速度 位移 氧化还原 摩尔 化学平衡 有机物 官能团 细胞 遗传 光合作用 文言文 修辞 阅读理解 虚拟语气 从句 时态 长难句 等差数列 等比数列 线性规划 特征值 卷积 傅里叶变换").split(" ");
  function extractTopics(text) {
    var s = String(text || "").slice(0, 4000), found = [];
    TOPIC_WORDS.forEach(function (w) {
      var c = s.split(w).length - 1;
      if (c > 0) found.push({ w: w, n: c });
    });
    found.sort(function (a, b) { return b.n - a.n; });
    return found.slice(0, 4).map(function (x) { return x.w; });
  }
  function markMastery(level, wrap) {
    var raw = wrap.answerRaw;
    if (!raw || !raw.trim()) { toast("请等解析完成后再标记"); return; }
    var qEl = wrap.querySelector(".turn-q");
    var q = qEl ? qEl.textContent : ("[图片题] " + (wrap.querySelectorAll(".turn-imgs img").length || 1) + " 张");
    var key = itemKey(q, raw);
    var rec = null;
    for (var i = 0; i < mastery.length; i++) { if (mastery[i].id === key) { rec = mastery[i]; break; } }
    if (!rec) {
      rec = { id: key, q: q, a: raw, t: Date.now(), reviews: 0, topics: [], subject: els.subject.value, stage: els.stage.value };
      mastery.unshift(rec);
    }
    rec.level = level; rec.a = raw; rec.t = Date.now(); rec.topics = extractTopics(raw);
    rec.subject = els.subject.value; rec.stage = els.stage.value;
    var days = LEVEL_DAYS[level] * Math.pow(2, Math.min(rec.reviews || 0, 3));
    rec.next = Date.now() + Math.min(days, 60) * 86400000;
    saveMastery();
    var bar = wrap.querySelector(".mastery-bar");
    if (bar) Array.prototype.forEach.call(bar.querySelectorAll(".m-btn"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-lv") === level);
    });
    var names = { easy: "懂了", fuzzy: "模糊", hard: "不会" };
    toast("已标记「" + names[level] + "」· " + Math.round(days) + " 天后提醒复习");
    updateCounters();
  }
  function dueList() { return mastery.filter(function (m) { return m.next && m.next <= Date.now() && m.level !== "mastered"; }); }
  function masteredList() { return mastery.filter(function (m) { return m.level === "easy" && (m.reviews || 0) >= 1; }); }
  function updateCounters() {
    var f = $("cntFav"), d = $("cntDue"), m = $("cntMastered");
    if (f) f.textContent = favorites.length;
    if (d) d.textContent = dueList().length;
    if (m) m.textContent = masteredList().length;
    els.favBtn.textContent = "错题本 (" + favorites.length + ")" + (dueList().length ? " · 待复习 " + dueList().length : "");
  }
  function extractFinalAnswer(raw) {
    var idx = raw.search(/参考答案|最终答案|答案[：:]/);
    if (idx < 0) return raw.slice(0, 400).trim() + (raw.length > 400 ? "\n\n…（点「完整解析」查看全部）" : "");
    var rest = raw.slice(idx);
    var cut = rest.search(/\n\s*#{1,4}\s|\n\s*\*\*(详细解析|解题思路|逐步解答|易错点|方法总结|知识点)/);
    return (cut > 0 ? rest.slice(0, cut) : rest.slice(0, 500)).trim();
  }
  function injectTurnTools(wrap) {
    var tools = wrap.querySelector(".turn-tools");
    if (!tools || wrap.querySelector(".mastery-bar")) return;
    var bar = document.createElement("div");
    bar.className = "mastery-bar";
    var lab = document.createElement("span"); lab.className = "ml"; lab.textContent = "掌握度：";
    bar.appendChild(lab);
    [["easy", "懂了"], ["fuzzy", "模糊"], ["hard", "不会"]].forEach(function (p) {
      var b = document.createElement("button");
      b.className = "m-btn"; b.setAttribute("data-lv", p[0]); b.textContent = p[1];
      b.addEventListener("click", function () { markMastery(p[0], wrap); });
      bar.appendChild(b);
    });
    wrap.insertBefore(bar, tools);
    var aEl = wrap.querySelector(".answer");
    var onlyBtn = document.createElement("button");
    onlyBtn.className = "btn btn-ghost btn-sm"; onlyBtn.textContent = "只看答案";
    onlyBtn.addEventListener("click", function () {
      if (!wrap.answerRaw) { toast("请等解析完成后再试"); return; }
      if (onlyBtn.getAttribute("data-on") === "1") {
        if (aEl) aEl.innerHTML = renderMarkdown(wrap.answerRaw);
        onlyBtn.textContent = "只看答案"; onlyBtn.setAttribute("data-on", "0");
      } else {
        if (aEl) aEl.innerHTML = renderMarkdown(extractFinalAnswer(wrap.answerRaw));
        onlyBtn.textContent = "完整解析"; onlyBtn.setAttribute("data-on", "1");
      }
    });
    var foldBtn = document.createElement("button");
    foldBtn.className = "btn btn-ghost btn-sm"; foldBtn.textContent = "折叠";
    foldBtn.addEventListener("click", function () {
      if (!aEl) return;
      var folded = foldBtn.getAttribute("data-on") === "1";
      aEl.style.maxHeight = folded ? "" : "220px";
      aEl.style.overflow = folded ? "" : "hidden";
      foldBtn.textContent = folded ? "折叠" : "展开";
      foldBtn.setAttribute("data-on", folded ? "0" : "1");
    });
    tools.appendChild(onlyBtn); tools.appendChild(foldBtn);
  }
  if (window.MutationObserver) {
    var turnObserver = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType === 1 && n.classList && n.classList.contains("turn")) injectTurnTools(n);
        });
      });
    });
    turnObserver.observe(els.turns, { childList: true });
  }
  Array.prototype.forEach.call(els.turns.querySelectorAll(".turn"), injectTurnTools);

  /* ---------- 学习本 tabs / 复习卡片 ---------- */
  var drawerTab = "fav";
  function renderReviewList() {
    var box = $("reviewList");
    if (!box) return;
    var list = drawerTab === "due" ? dueList().sort(function (a, b) { return a.next - b.next; }) : masteredList();
    if (!list.length) {
      box.innerHTML = '<div class="empty">' + (drawerTab === "due" ? "今天没有待复习的题目 🎉<br>给解析标记「模糊 / 不会」后会自动排期" : "还没有已掌握的题目<br>复习时点「我记住了」即可归档") + "</div>";
      return;
    }
    box.innerHTML = "";
    list.forEach(function (m) {
      var d = document.createElement("div"); d.className = "rev-card";
      var rq = document.createElement("div"); rq.className = "rq"; rq.textContent = m.q; d.appendChild(rq);
      var rm = document.createElement("div"); rm.className = "rm";
      var days = Math.ceil((m.next - Date.now()) / 86400000);
      rm.textContent = (m.subject || "未分类") + " · " + (m.stage || "") + " · 标记于 " + new Date(m.t).toLocaleDateString("zh-CN") + " · 复习 " + (m.reviews || 0) + " 次";
      d.appendChild(rm);
      var tags = document.createElement("div");
      (m.topics || []).forEach(function (t) { var s = document.createElement("span"); s.className = "tag"; s.textContent = t; tags.appendChild(s); });
      if (drawerTab === "due") {
        var pill = document.createElement("span");
        pill.className = "due-pill" + (days > 0 ? " later" : "");
        pill.textContent = days > 0 ? (days + " 天后到期") : "已到期";
        tags.appendChild(pill);
      }
      d.appendChild(tags);
      var ra = document.createElement("div"); ra.className = "ra";
      var peek = document.createElement("button");
      peek.className = "btn btn-ghost btn-sm"; peek.textContent = "👁 先自己想，再看解析";
      var ans = document.createElement("div"); ans.className = "answer"; ans.style.display = "none";
      peek.addEventListener("click", function () {
        var open = ans.style.display !== "none";
        ans.style.display = open ? "none" : "block";
        peek.textContent = open ? "👁 先自己想，再看解析" : "收起解析";
        if (!open) ans.innerHTML = renderMarkdown(m.a || "");
      });
      ra.appendChild(peek); ra.appendChild(ans); d.appendChild(ra);
      var bar = document.createElement("div"); bar.className = "fb"; bar.style.marginTop = "10px";
      if (drawerTab === "due") {
        var ok = document.createElement("button"); ok.className = "btn btn-ghost btn-sm"; ok.textContent = "我记住了 ✓";
        ok.addEventListener("click", function () {
          m.reviews = (m.reviews || 0) + 1; m.level = "easy"; m.t = Date.now();
          var dd = 7 * Math.pow(2, Math.min(m.reviews, 3));
          m.next = Date.now() + Math.min(dd, 60) * 86400000;
          saveMastery(); renderReviewList(); updateCounters(); toast("太棒了，下次复习安排在 " + Math.min(dd, 60) + " 天后");
        });
        var no = document.createElement("button"); no.className = "btn btn-ghost btn-sm"; no.textContent = "还是不会";
        no.addEventListener("click", function () {
          m.level = "hard"; m.reviews = 0; m.t = Date.now(); m.next = Date.now() + 86400000;
          saveMastery(); renderReviewList(); updateCounters(); toast("已排到明天再练一次");
        });
        bar.appendChild(ok); bar.appendChild(no);
      }
      var del = document.createElement("button"); del.className = "btn btn-ghost btn-sm"; del.textContent = "移除";
      del.addEventListener("click", function () {
        mastery = mastery.filter(function (x) { return x.id !== m.id; });
        saveMastery(); renderReviewList(); updateCounters();
      });
      bar.appendChild(del); d.appendChild(bar);
      box.appendChild(d);
    });
  }
  function setDrawerTab(tab) {
    drawerTab = tab;
    Array.prototype.forEach.call(document.querySelectorAll("#drawerTabs .dtab"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab") === tab);
    });
    $("favList").style.display = tab === "fav" ? "" : "none";
    $("reviewList").style.display = tab === "fav" ? "none" : "";
    if (tab === "fav") renderFavorites(); else renderReviewList();
    $("drawerTitle").textContent = tab === "fav" ? "收藏的题" : (tab === "due" ? "待复习" : "已掌握");
  }
  Array.prototype.forEach.call(document.querySelectorAll("#drawerTabs .dtab"), function (b) {
    b.addEventListener("click", function () { setDrawerTab(b.getAttribute("data-tab")); });
  });
  // 不能靠覆盖 openDrawer：原监听器持有的是旧函数引用，追加一个监听器即可
  els.favBtn.addEventListener("click", function () { updateCounters(); setDrawerTab(drawerTab); });
  updateCounters();

  /* ---------- 学习报告 ---------- */
  function buildReport() {
    var now = Date.now(), day = 86400000;
    var total = histories.length;
    var week = histories.filter(function (h) { return (h.t || 0) >= now - 7 * day; }).length;
    var daySet = {};
    histories.forEach(function (h) { if (h.t) daySet[new Date(h.t).toDateString()] = 1; });
    var streak = 0;
    for (var i = 0; i < 400; i++) {
      var d = new Date(now - i * day).toDateString();
      if (daySet[d]) streak++; else if (i > 0) break;
    }
    var lv = { easy: 0, fuzzy: 0, hard: 0 };
    mastery.forEach(function (m) { if (lv[m.level] != null) lv[m.level]++; });
    var topicCount = {};
    histories.forEach(function (h) {
      (h.turns || []).forEach(function (t) {
        extractTopics(t.a || "").forEach(function (w) { topicCount[w] = (topicCount[w] || 0) + 1; });
      });
    });
    var topicArr = [];
    for (var k in topicCount) topicArr.push({ w: k, n: topicCount[k] });
    topicArr.sort(function (a, b) { return b.n - a.n; });
    topicArr = topicArr.slice(0, 6);
    var maxTopic = topicArr.length ? topicArr[0].n : 1;
    var h = "";
    h += '<div class="stat-grid">';
    h += '<div class="stat-cell"><b>' + total + '</b><span>累计搜题</span></div>';
    h += '<div class="stat-cell"><b>' + week + '</b><span>近 7 天</span></div>';
    h += '<div class="stat-cell"><b>' + streak + '</b><span>连续天数</span></div>';
    h += '</div>';
    h += '<div class="rsec"><h3>掌握度分布</h3>';
    [["easy", "懂了", "#16a34a"], ["fuzzy", "模糊", "#d97706"], ["hard", "不会", "#dc2626"]].forEach(function (p) {
      var n = lv[p[0]], w = total ? Math.round(n / Math.max(1, mastery.length) * 100) : 0;
      h += '<div class="hbar"><span class="hl">' + p[1] + '</span><span class="ht"><i style="width:' + w + '%;background:' + p[2] + '"></i></span><span class="hv">' + n + '</span></div>';
    });
    if (!mastery.length) h += '<div class="hint">还没有标记掌握度。在解析下方点「懂了 / 模糊 / 不会」即可生成复习计划。</div>';
    h += '</div>';
    h += '<div class="rsec"><h3>高频知识点</h3>';
    if (!topicArr.length) h += '<div class="hint">解析内容越多，知识点统计越准确。</div>';
    topicArr.forEach(function (t) {
      h += '<div class="hbar"><span class="hl">' + escapeHtml(t.w) + '</span><span class="ht"><i style="width:' + Math.round(t.n / maxTopic * 100) + '%"></i></span><span class="hv">' + t.n + '</span></div>';
    });
    h += '</div>';
    h += '<div class="rsec"><h3>近 7 天活跃</h3><div class="heat">';
    for (var j = 6; j >= 0; j--) {
      var dk = new Date(now - j * day).toDateString();
      var cnt = histories.filter(function (x) { return x.t && new Date(x.t).toDateString() === dk; }).length;
      var alpha = cnt ? Math.min(1, 0.25 + cnt * 0.25) : 0;
      var lbl = (new Date(now - j * day).getMonth() + 1) + "/" + new Date(now - j * day).getDate();
      h += '<div><i style="background:' + (cnt ? "rgba(14,165,233," + alpha + ")" : "var(--code-bg)") + '"></i>' + lbl + '</div>';
    }
    h += '</div></div>';
    h += '<div class="rsec"><h3>本机存储</h3><div class="kv"><span>' + fmtBytes(storeBytes()) + '</span><span>历史图片 ' + countImgs(histories) + ' 张</span></div>';
    h += '<div class="hint">启动瘦身只清除图片，解析文字与配置永久保留。</div></div>';
    return h;
  }
  function openReport() { $("reportBody").innerHTML = buildReport(); $("reportOverlay").classList.add("show"); }
  function closeReport() { $("reportOverlay").classList.remove("show"); }
  var reportBtn = $("reportBtn"); if (reportBtn) reportBtn.addEventListener("click", openReport);
  var smReportBtn = $("smReportBtn"); if (smReportBtn) smReportBtn.addEventListener("click", function () { closeSide(); openReport(); });
  var reportClose = $("reportCloseBtn"); if (reportClose) reportClose.addEventListener("click", closeReport);
  $("reportOverlay").addEventListener("click", function (e) { if (e.target === $("reportOverlay")) closeReport(); });

  /* ---------- 历史搜索 ---------- */
  var searchKey = "";
  renderSideHistory = function () {
    els.smBody.innerHTML = "";
    var kw = searchKey.trim().toLowerCase();
    var list = histories.filter(function (h) {
      if (!kw) return true;
      if ((h.title || "").toLowerCase().indexOf(kw) >= 0) return true;
      return (h.turns || []).some(function (t) {
        return ((t.q || "") + " " + (t.a || "")).toLowerCase().indexOf(kw) >= 0;
      });
    });
    if (!list.length) {
      els.smBody.innerHTML = '<div class="empty" style="padding:24px 10px">' + (kw ? "没有匹配的记录。" : "还没有历史对话。<br>拍一道题开始吧。") + "</div>";
      return;
    }
    var lastGroup = "";
    list.forEach(function (h) {
      var g = dayGroup(h.t);
      if (g !== lastGroup) {
        var cur = document.createElement("div"); cur.className = "sm-group"; cur.textContent = g;
        els.smBody.appendChild(cur); lastGroup = g;
      }
      var item = document.createElement("div");
      item.className = "sm-item" + (h.id === activeHistoryId ? " active" : "");
      var t = document.createElement("div"); t.className = "smt"; t.textContent = h.title || "无标题对话";
      var d = document.createElement("div"); d.className = "smd";
      d.textContent = new Date(h.t).toLocaleString("zh-CN", { hour: "2-digit", minute: "2-digit" }) + " · " + (h.turns ? h.turns.length : 0) + " 轮问答";
      item.appendChild(t); item.appendChild(d);
      item.addEventListener("click", function () { openHistory(h.id); });
      els.smBody.appendChild(item);
    });
  };
  var smSearch = $("smSearch");
  if (smSearch) smSearch.addEventListener("input", function () { searchKey = smSearch.value; renderSideHistory(); });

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
