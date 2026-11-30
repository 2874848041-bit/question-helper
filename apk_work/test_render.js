#!/usr/bin/env node
// 从 index.html 提取纯函数做渲染单元测试，验证 FB 占位符不再泄漏
const fs = require("fs");
const html = fs.readFileSync("/Users/funyard/WorkBuddy/2026-11-24-14-07-37/apk_work/extracted/assets/index.html", "utf8");

// 提取需要的函数源码（从函数定义行到配对的结束大括号）
function extractFn(name) {
  const start = html.indexOf("function " + name + "(");
  if (start < 0) throw new Error("fn not found: " + name);
  let i = html.indexOf("{", start), depth = 0, end = -1;
  for (; i < html.length; i++) {
    if (html[i] === "{") depth++;
    else if (html[i] === "}") { depth--; if (depth === 0) { end = i; break; } }
  }
  return html.slice(start, end + 1);
}
const fns = ["escapeHtml", "inlineFormat", "stripDollars", "latexToText", "katexRender", "formulaViews", "renderFormulaBox", "renderMarkdown"]
  .map(extractFn).join("\n");
// katex 未定义时 katexRender 走 <code> 兜底，正好测试纯文本路径
eval(fns + "\nglobal.renderMarkdown = renderMarkdown; global.latexToText = latexToText;");

const NUL = String.fromCharCode(0);
let failed = 0;
function check(name, cond) {
  console.log((cond ? "PASS" : "FAIL") + " - " + name);
  if (!cond) failed++;
}

// 1. 正常闭合的公式块（单独成行）
const out1 = renderMarkdown("**详细解析**：\n【公式】\nLaTeX：$f'(x)=x^2-2x$\n文字：f'(x) = x² - 2x\n【/公式】\n结论。");
check("闭合公式块渲染为 formula-box", out1.includes('formula-box') && out1.includes("f&#39;(x)"));
check("闭合公式块无 FB 泄漏", !/FB\d/.test(out1) && !out1.includes(NUL));

// 2. \r\n 行尾（模拟部分模型流式输出）
const out2 = renderMarkdown("解析：\r\n【公式】\r\nLaTeX：$x^2$\r\n文字：x²\r\n【/公式】\r\n完");
check("\\r\\n 输入无泄漏", !/FB\d/.test(out2) && !out2.includes(NUL) && out2.includes("formula-box"));

// 3. 公式块前后有同行文字（token 落在行内）
const out3 = renderMarkdown("由上可得【公式】\nLaTeX：$a+b$\n文字：a+b\n【/公式】，代入即得。");
check("行内公式块无泄漏", !/FB\d/.test(out3) && !out3.includes(NUL) && out3.includes("formula-box"));

// 4. 流式输出：公式块未闭合
const out4 = renderMarkdown("正在推导：\n【公式】\nLaTeX：$\\frac{1}{2}$\n文字：1/2");
check("未闭合公式块也渲染、无泄漏", !/FB\d/.test(out4) && !out4.includes(NUL) && out4.includes("formula-box"));

// 5. $$ / $ 行内公式混排 + 代码块
const out5 = renderMarkdown("已知 $x_0=0$，且\n$$\\int_0^1 x\\,dx$$\n代码：`y=2`");
check("行内/独立公式与代码块", out5.includes("imath") && out5.includes("<code>y=2</code>") && !out5.includes(NUL));

// 6. 【公式】 标记带空格变体 + 标签带 ** 加粗
const out6 = renderMarkdown("【 公式 】\n**LaTeX**: $c^2$\n**文字**: c²\n【 /公式 】");
check("容错空白/加粗标签", !/FB\d/.test(out6) && out6.includes("formula-box") && !out6.includes(NUL));

// 7. 无公式的普通 Markdown
const out7 = renderMarkdown("### 第 1 题\n- 条目一\n- 条目二\n> 引用");
check("普通 Markdown 不受影响", out7.includes("<h3>") && out7.includes("<ul>") && out7.includes("<blockquote>"));

// 8. latexToText 增强
check("latexToText 处理 \\left( \\right)", latexToText("\\left(a+b\\right)^2").includes("(a+b)") && !latexToText("\\left(a+b\\right)^2").includes("left"));
check("latexToText 处理 \\frac 加括号", latexToText("\\frac{a+b}{c}") === "(a+b)/(c)");
check("latexToText 处理 \\text{}", latexToText("\\text{且}") === "且");

// 9. 极端：整个回答只有公式块
const out9 = renderMarkdown("【公式】\nLaTeX：$1$\n文字：1\n【/公式】");
check("纯公式块回答", out9.includes("formula-box") && !/FB\d/.test(out9));

console.log(failed ? ("\n" + failed + " 项失败") : "\n全部通过");
process.exit(failed ? 1 : 0);
