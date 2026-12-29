/* ============================================================
   校园学习助手 · 动态交互逻辑
   纯前端实现，可在 GitHub Pages 直接运行，无需后端
   ============================================================ */
(function () {
  "use strict";

  const D = window.REPORT_DATA;
  const R = window.RUBRIC_DATA || {};
  const root = document.getElementById("view-root");
  const toastEl = document.getElementById("toast");

  const KEYS = {
    theme: "cla-theme",
    chat: "cla-chat",
    userDocs: "cla-user-docs",
    testStatus: "cla-test-status",
    plan: "cla-study-plan",
    todos: "cla-todos",
    font: "cla-report-font",
    view: "cla-last-view"
  };

  const store = {
    get(k, fallback) {
      try {
        const raw = localStorage.getItem(k);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 隐私模式忽略 */ }
    }
  };

  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(okMsg || "已复制到剪贴板"))
        .catch(() => fallbackCopy(text, okMsg));
    } else fallbackCopy(text, okMsg);
  }
  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast(okMsg || "已复制到剪贴板"); }
    catch (e) { toast("复制失败，请手动选择文本"); }
    document.body.removeChild(ta);
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("文件已导出：" + name);
  }

  /* ---------------- 主题与导航 ---------------- */
  const VIEWS = ["home", "demo", "report", "architecture", "testing", "ai", "rubric", "refs", "about"];
  let currentView = "home";
  let demoTab = "qa";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    store.set(KEYS.theme, theme);
  }
  applyTheme(store.get(KEYS.theme, "light"));

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    toast(next === "dark" ? "已切换深色模式" : "已切换浅色模式");
  });

  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");
  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  mainNav.addEventListener("click", (e) => {
    if (e.target.closest("a")) { mainNav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); }
  });

  function navigate(view, updateHash) {
    if (!VIEWS.includes(view)) view = "home";
    currentView = view;
    store.set(KEYS.view, view);
    if (updateHash !== false && location.hash !== "#" + view) {
      location.hash = view;
      return;
    }
    document.querySelectorAll(".main-nav a").forEach(a => {
      a.classList.toggle("active", a.getAttribute("data-nav") === view);
    });
    root.innerHTML = "";
    const section = document.createElement("section");
    section.className = "view";
    root.appendChild(section);
    renderView(section, view);
    window.scrollTo({ top: 0, behavior: "instant" });
    updateProgress();
  }

  function renderView(el, view) {
    switch (view) {
      case "home": renderHome(el); break;
      case "demo": renderDemo(el); break;
      case "report": renderReport(el); break;
      case "architecture": renderArchitecture(el); break;
      case "testing": renderTesting(el); break;
      case "ai": renderAI(el); break;
      case "rubric": renderRubric(el); break;
      case "refs": renderRefs(el); break;
      case "about": renderAbout(el); break;
    }
  }

  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav && !nav.closest(".main-nav")) {
      e.preventDefault();
      navigate(nav.getAttribute("data-nav"));
    }
  });
  window.addEventListener("hashchange", () => {
    const v = location.hash.replace(/^#/, "");
    if (VIEWS.includes(v) && v !== currentView) navigate(v, false);
  });
  window.addEventListener("scroll", updateProgress, { passive: true });
  function updateProgress() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    document.getElementById("scroll-progress").style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
  }

  /* ---------------- 首页 ---------------- */
  function renderHome(el) {
    const m = D.meta;
    el.innerHTML = `
      <div class="hero">
        <div class="hero-content">
          <div class="hero-kicker"><span class="pulse"></span>${esc(m.courseLabel)} · 动态展示与交互原型</div>
          <h1>${esc(m.title).replace("校园学习助手", '<span class="hl">校园学习助手</span>')}</h1>
          <p class="hero-lead">面向课程资料可信问答与个性化学习支持，围绕检索增强生成（RAG）、提示词工程与引用溯源，构建分层架构与可交互的 Web 演示。</p>
          <div class="typed-line" id="typed-line"></div>
          <div class="hero-actions">
            <button class="btn primary" data-nav="demo">进入交互演示 →</button>
            <button class="btn" data-nav="report">阅读报告全文</button>
            <button class="btn" data-nav="rubric">考核标准自查</button>
            <button class="btn ghost" data-nav="about">查看待填事项</button>
          </div>
        </div>
        <div class="hero-meta">
          <span>作者 <b>${esc(m.author)}</b></span>
          <span>班级 <b>${esc(m.className)}</b></span>
          <span>学号 <b>${esc(m.studentId)}</b></span>
          <span>学院 <b>${esc(m.college)}</b></span>
          <span>任课老师 <b>${esc(m.teacher)}</b></span>
          <span>日期 <b>${esc(m.date)}</b></span>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card"><div class="stat-num">8</div><div class="stat-label">报告章节 · 完整正文</div></div>
        <div class="stat-card"><div class="stat-num">5</div><div class="stat-label">系统功能模块</div></div>
        <div class="stat-card"><div class="stat-num">8</div><div class="stat-label">核心功能测试用例</div></div>
        <div class="stat-card"><div class="stat-num">10</div><div class="stat-label">参考文献</div></div>
      </div>

      <div class="notice" style="margin-bottom:22px">
        <span class="icon">ⓘ</span>
        <div><strong>初稿提示：</strong>${esc(m.draftNote)}。本网站中的「交互演示」为基于报告内容构建的<strong>浏览器本地检索式原型</strong>，用于展示 RAG 流程与引用溯源设计，不调用真实大模型 API，也不代表已完成系统实测。</div>
      </div>

      <div class="card" style="margin-bottom:22px;border-color:color-mix(in srgb,var(--accent) 35%,transparent)">
        <div class="card-title"><span class="dot accent"></span><h3>已按《人工智能导论》考核评分标准自查</h3>
          <span class="badge accent">7 维度 · 100 分</span><span class="spacer"></span>
          <button class="btn sm" data-nav="rubric">查看逐项对照 →</button>
        </div>
        <p class="small muted" style="margin:0">已补齐 AI 辅助开发全过程真实记录、关键提示词清单、核心代码与配置、300dpi 运行截图、三线表、自动化验证结果与明确的 AI 工具使用声明；需本人据实补充的项已列在「资料与声明」与「考核自查」页。</p>
      </div>

      <div class="section-head">
        <div><div class="eyebrow">Abstract</div><h2>摘要与关键词</h2></div>
      </div>
      <div class="card">
        <p style="margin:0;line-height:1.9;font-size:14px">${esc(D.abstractZh)}</p>
        <div class="divider"></div>
        <div class="flex flex-wrap"><strong class="small muted">关键词</strong>${D.keywordsZh.map(k => `<span class="badge primary">${esc(k)}</span>`).join("")}</div>
      </div>

      <div class="section-head" style="margin-top:28px">
        <div><div class="eyebrow">Interactive Modules</div><h2>动态功能一览</h2><p class="subtitle">所有交互状态保存在本机浏览器，可直接部署到 GitHub Pages 运行</p></div>
      </div>
      <div class="grid grid-4">
        <button class="feature-card" data-nav="demo">
          <span class="feature-icon">💬</span><h3>RAG 问答演示</h3>
          <p>按报告 4.4 的流程实现问题改写、文本块检索、相似度阈值判断与编号引用；资料不足时明确拒答。</p>
          <span class="feature-link">开始问答 →</span>
        </button>
        <button class="feature-card" data-nav="demo">
          <span class="feature-icon">📚</span><h3>知识库与分块</h3>
          <p>导入课程文本并实时解析、分块、建立索引，查看每个文本块的来源与元数据。</p>
          <span class="feature-link">管理知识库 →</span>
        </button>
        <button class="feature-card" data-nav="demo">
          <span class="feature-icon">🗓️</span><h3>学习计划生成</h3>
          <p>按目标、期限、每日时长与薄弱知识点生成结构化任务，支持勾选进度与导出。</p>
          <span class="feature-link">制定计划 →</span>
        </button>
        <button class="feature-card" data-nav="testing">
          <span class="feature-icon">📊</span><h3>测试看板</h3>
          <p>对应表2 T01–T08 用例，可动态记录待测/通过/失败/阻塞状态并实时统计。</p>
          <span class="feature-link">打开看板 →</span>
        </button>
      </div>

      <div class="card" style="margin-top:24px">
        <div class="card-title"><span class="dot accent"></span><h3>English Abstract</h3></div>
        <p class="small muted" style="margin:0 0 8px"><b>Objective</b> — ${esc(D.abstractEn.objective)}</p>
        <p class="small muted" style="margin:0 0 8px"><b>Method</b> — ${esc(D.abstractEn.method)}</p>
        <p class="small muted" style="margin:0 0 8px"><b>Result</b> — ${esc(D.abstractEn.result)}</p>
        <p class="small muted" style="margin:0 0 8px"><b>Conclusion</b> — ${esc(D.abstractEn.conclusion)}</p>
        <p class="small faint" style="margin:0"><b>Key words</b>: ${esc(D.abstractEn.keywords)}</p>
      </div>
    `;
    startTypewriter();
  }

  function startTypewriter() {
    const line = document.getElementById("typed-line");
    if (!line) return;
    const phrases = [
      "> RAG pipeline: parse → chunk → embed → retrieve → cite",
      "> 课程资料可信问答 · 引用溯源 · 资料不足时拒答",
      "> Built with HTML / CSS / JavaScript · GitHub Pages Ready"
    ];
    let p = 0, i = 0, del = false;
    function tick() {
      if (currentView !== "home") return;
      const s = phrases[p];
      if (!del) {
        line.textContent = s.slice(0, ++i);
        if (i >= s.length) { del = true; setTimeout(tick, 1900); return; }
      } else {
        line.textContent = s.slice(0, --i);
        if (i <= 0) { del = false; p = (p + 1) % phrases.length; setTimeout(tick, 320); return; }
      }
      setTimeout(tick, del ? 22 : 42);
    }
    tick();
  }

  /* ---------------- 本地检索（RAG 演示引擎） ---------------- */
  const STOPWORDS = new Set(["的", "了", "和", "与", "在", "是", "对", "为", "中", "有", "及", "或", "等", "并", "将", "把", "从", "以", "其", "这", "那", "什么", "如何", "怎么", "哪些", "请问", "一下", "可以", "是否", "需要", "能够", "一个", "进行", "通过", "the", "a", "an", "of", "to", "is", "and", "in", "for"]);

  function tokenize(text) {
    const clean = String(text).toLowerCase().replace(/[^\u4e00-\u9fa5a-z0-9]+/g, " ");
    const tokens = [];
    clean.split(/\s+/).forEach(seg => {
      if (!seg) return;
      if (/[\u4e00-\u9fa5]/.test(seg)) {
        for (let i = 0; i < seg.length - 1; i++) {
          const bg = seg.slice(i, i + 2);
          if (!STOPWORDS.has(bg)) tokens.push(bg);
        }
        for (const ch of seg) if (!STOPWORDS.has(ch)) tokens.push(ch);
      } else if (seg.length >= 2 && !STOPWORDS.has(seg)) {
        tokens.push(seg);
      }
    });
    return tokens;
  }

  function buildDefaultChunks() {
    const chunks = [];
    D.chapters.forEach(ch => {
      ch.sections.forEach(sec => {
        sec.paragraphs.forEach((para, pi) => {
          const sentences = para.match(/[^。！？；]+[。！？；]?/g) || [para];
          let buf = "";
          sentences.forEach(sent => {
            if ((buf + sent).length > 190 && buf) {
              chunks.push({
                id: "def-" + chunks.length,
                doc: "课程设计报告",
                source: "第" + ch.num + "章 " + ch.title + " · " + sec.id + " " + sec.title,
                text: buf.trim()
              });
              buf = sent;
            } else buf += sent;
          });
          if (buf.trim()) chunks.push({
            id: "def-" + chunks.length,
            doc: "课程设计报告",
            source: "第" + ch.num + "章 " + ch.title + " · " + sec.id + " " + sec.title,
            text: buf.trim()
          });
          void pi;
        });
      });
    });
    // 补充摘要与声明，便于问答覆盖
    chunks.push({ id: "def-abs", doc: "课程设计报告", source: "摘要", text: D.abstractZh });
    chunks.push({ id: "def-ai", doc: "课程设计报告", source: "AI工具使用声明", text: D.aiStatement.join(" ") });
    return chunks;
  }
  const DEFAULT_CHUNKS = buildDefaultChunks();
  function getUserDocs() { return store.get(KEYS.userDocs, []); }
  function allChunks() {
    const list = DEFAULT_CHUNKS.slice();
    getUserDocs().forEach(doc => doc.chunks.forEach(c => list.push({ id: c.id, doc: doc.name, source: doc.name + " · 块 " + c.index, text: c.text })));
    return list;
  }

  function retrieval(query, topK) {
    const chunks = allChunks();
    const qTokens = tokenize(query);
    if (!qTokens.length) return [];
    const qFreq = new Map();
    qTokens.forEach(t => qFreq.set(t, (qFreq.get(t) || 0) + 1));

    const df = new Map();
    const docs = chunks.map(c => {
      const toks = tokenize(c.text);
      const freq = new Map();
      toks.forEach(t => freq.set(t, (freq.get(t) || 0) + 1));
      new Set(toks).forEach(t => df.set(t, (df.get(t) || 0) + 1));
      return { chunk: c, freq, len: toks.length || 1 };
    });
    const N = docs.length || 1;
    const idf = t => Math.log((N + 1) / ((df.get(t) || 0) + 1)) + 1;

    return docs.map(d => {
      let dot = 0, qNorm = 0, dNorm = 0;
      qFreq.forEach((qf, t) => {
        const wq = qf * idf(t);
        qNorm += wq * wq;
        if (d.freq.has(t)) dot += wq * (d.freq.get(t) * idf(t));
      });
      d.freq.forEach((dfreq, t) => {
        const wd = dfreq * idf(t);
        dNorm += wd * wd;
      });
      const cos = dot / (Math.sqrt(qNorm) * Math.sqrt(dNorm) || 1);
      const qSet = new Set(qTokens), dSet = new Set(d.freq.keys());
      let overlap = 0;
      qSet.forEach(t => { if (dSet.has(t)) overlap++; });
      const coverage = overlap / qSet.size;
      const score = cos * 0.7 + coverage * 0.3;
      return { chunk: d.chunk, score: Math.round(score * 1000) / 1000, overlap };
    }).sort((a, b) => b.score - a.score).slice(0, topK || 3);
  }

  function bestSentences(text, qTokens, max) {
    const sents = text.match(/[^。！？；]+[。！？；]?/g) || [text];
    const scored = sents.map(s => {
      const toks = new Set(tokenize(s));
      let n = 0;
      qTokens.forEach(t => { if (toks.has(t)) n++; });
      return { s: s.trim(), n };
    }).sort((a, b) => b.n - a.n);
    return scored.slice(0, max).map(x => x.s).filter(Boolean);
  }

  function generateAnswer(question, history) {
    const t0 = performance.now();
    const followUp = /^(它|这个|那|其|继续|为什么|怎么|如何|还有|能再|具体|上述)/.test(question.trim());
    const lastQ = history.filter(m => m.role === "user").slice(-1)[0];
    const expanded = (followUp && lastQ) ? question + " " + lastQ.content : question;
    const qTokens = tokenize(expanded);
    const hits = retrieval(expanded, 3);
    const THRESHOLD = 0.135;
    const top = hits[0];
    const latency = Math.max(1, Math.round(performance.now() - t0));

    const pipe = [
      { label: "范围判断", state: "已限定当前知识库", cls: "done" },
      { label: "问题改写", state: followUp ? "结合上一轮上下文" : "无需改写", cls: "done" },
      { label: "文本块检索", state: allChunks().length + " 个文本块", cls: "done" }
    ];

    if (!top || top.score < THRESHOLD) {
      pipe.push({ label: "相似度阈值", state: "低于阈值 · 触发拒答", cls: "refuse" });
      pipe.push({ label: "引用生成", state: "不生成无依据内容", cls: "refuse" });
      return {
        role: "bot",
        refused: true,
        content: `<p class="answer-lead">资料不足，按约束拒绝编造答案</p>
          <p>当前知识库中未检索到与「${esc(question)}」足够相关的课程资料（最高相似度 ${top ? top.score : 0}，阈值 ${THRESHOLD}）。依据报告 4.4 的核心提示词约束，系统应明确说明资料不足，不编造来源。</p>
          <p class="small muted">建议：在「知识库」标签页导入相关课程文本，或提问与本报告内容相关的问题（如 RAG 流程、功能需求、测试用例等）。</p>`,
        citations: [],
        score: top ? top.score : 0,
        latency, pipe, expanded
      };
    }

    pipe.push({ label: "相似度阈值", state: "最高 " + top.score + " ≥ " + THRESHOLD, cls: "done" });
    pipe.push({ label: "引用生成", state: "标注 " + hits.filter(h => h.score >= THRESHOLD * 0.7).length + " 条来源", cls: "done" });

    const used = hits.filter(h => h.score >= THRESHOLD * 0.65);
    const citations = used.map((h, i) => ({ num: i + 1, source: h.chunk.source, doc: h.chunk.doc, text: h.chunk.text, score: h.score }));
    const points = used.slice(0, 3).map((h, i) => {
      const sents = bestSentences(h.chunk.text, qTokens, 2);
      return `<p>• ${esc(sents.join(" "))}<span class="ref-tag" data-cite="${i + 1}">[${i + 1}]</span></p>`;
    }).join("");
    const content = `<p class="answer-lead">依据当前知识库检索结果整理（本地抽取式演示，非真实大模型生成）</p>${points}`;

    return {
      role: "bot", refused: false, content, citations,
      score: top.score, latency, pipe, expanded
    };
  }

  function getChat() { return store.get(KEYS.chat, []); }
  function pushChat(entry) {
    const list = getChat();
    list.push(entry);
    store.set(KEYS.chat, list.slice(-100));
  }

  /* ---------------- 交互演示 ---------------- */
  const SUGGESTIONS = [
    "RAG 的基本流程是什么？",
    "系统有哪些核心功能？",
    "资料不足时系统如何处理？",
    "总体架构分为哪几层？",
    "测试用例 T05 验证什么？",
    "提示词工程如何约束模型？"
  ];

  function renderDemo(el) {
    const tabs = [
      ["qa", "💬 多轮问答"], ["kb", "📚 知识库"], ["plan", "🗓️ 学习计划"], ["history", "🕘 历史记录"]
    ];
    el.innerHTML = `
      <div class="section-head">
        <div><div class="eyebrow">Live Prototype</div><h2>校园学习助手 · 交互演示</h2>
        <p class="subtitle">依据报告第 3、4、6 章设计实现的纯前端动态原型，所有数据保存在本机浏览器</p></div>
        <span class="badge warn">本地检索演示 · 非真实模型 API</span>
      </div>
      <div class="tabs" id="demo-tabs">
        ${tabs.map(([id, label]) => `<button class="tab ${demoTab === id ? "active" : ""}" data-tab="${id}">${label}</button>`).join("")}
      </div>
      <div id="demo-body"></div>
    `;
    el.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => {
      demoTab = b.getAttribute("data-tab");
      el.querySelectorAll("[data-tab]").forEach(x => x.classList.toggle("active", x === b));
      renderDemoBody();
    }));
    renderDemoBody();
  }

  function renderDemoBody() {
    const body = document.getElementById("demo-body");
    if (!body) return;
    if (demoTab === "qa") renderQATab(body);
    else if (demoTab === "kb") renderKBTab(body);
    else if (demoTab === "plan") renderPlanTab(body);
    else renderHistoryTab(body);
  }

  function renderQATab(el) {
    el.innerHTML = `
      <div class="demo-layout">
        <div class="card chat-panel">
          <div class="chat-head">
            <div><h3>课程知识库问答</h3><span class="small faint">支持多轮追问 · 编号引用 · 低相似度拒答</span></div>
            <div class="flex"><button class="btn sm ghost" id="clear-chat">清空当前对话</button></div>
          </div>
          <div class="chat-messages" id="chat-messages"></div>
          <div class="chat-input-row">
            <input class="input" id="chat-input" placeholder="输入与课程资料相关的问题，例如：RAG 的基本流程是什么？" autocomplete="off">
            <button class="btn primary" id="send-btn">发送</button>
          </div>
          <div class="suggestions">
            ${SUGGESTIONS.map(q => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join("")}
          </div>
        </div>
        <div class="card">
          <div class="card-title"><span class="dot accent"></span><h3>RAG 流程可视化</h3></div>
          <div class="pipeline" id="pipeline">
            ${["范围判断", "问题改写", "文本块检索", "相似度阈值", "引用生成"].map((s, i) =>
              `<div class="pipe-step" id="pipe-${i}"><span class="idx">${i + 1}</span><span>${s}</span><span class="state">待触发</span></div>`
            ).join("")}
          </div>
          <div class="divider"></div>
          <div class="flex flex-wrap small muted" style="justify-content:space-between">
            <span>知识库文本块</span><strong id="chunk-count">${allChunks().length}</strong>
          </div>
          <div class="flex flex-wrap small muted" style="justify-content:space-between;margin-top:6px">
            <span>拒答阈值</span><strong class="mono">0.135</strong>
          </div>
          <div class="flex flex-wrap small muted" style="justify-content:space-between;margin-top:6px">
            <span>最近检索得分 / 耗时</span><strong id="last-metric" class="mono">—</strong>
          </div>
          <div class="divider"></div>
          <p class="small faint" style="margin:0">说明：本演示使用浏览器内的 TF-IDF 相似度与抽取式回答模拟报告 4.4 的 RAG 流程，回答不调用外部大模型，也不产生未依据文本的结论。</p>
        </div>
      </div>
    `;
    const box = document.getElementById("chat-messages");
    const greeting = {
      role: "bot",
      content: `<p class="answer-lead">你好，我是课程设计报告的可信问答演示</p><p>我可以依据当前知识库中的报告文本回答相关问题，并标注引用来源；当检索相似度低于阈值时会明确拒答。你可以点击下方示例问题开始体验。</p>`
    };
    renderMessages(box, [greeting]);

    function ask(q) {
      q = (q || "").trim();
      if (!q) return;
      const historic = getChat();
      const userEntry = { role: "user", content: esc(q), at: Date.now() };
      const botEntry = generateAnswer(q, historic);
      pushChat(userEntry); pushChat({
        role: "bot", refused: botEntry.refused, content: botEntry.content,
        citations: botEntry.citations, score: botEntry.score, latency: botEntry.latency, at: Date.now()
      });
      renderMessages(box, [greeting, ...getChat()]);
      document.getElementById("last-metric").textContent = botEntry.score + " / " + botEntry.latency + "ms";
      animatePipe(botEntry.pipe);
      document.getElementById("chat-input").value = "";
      box.scrollTop = box.scrollHeight;
    }
    const autoQ = new URLSearchParams(location.search || "").get("ask");
    if (autoQ) { document.getElementById("chat-input").value = autoQ; ask(autoQ); }
    document.getElementById("send-btn").addEventListener("click", () => ask(document.getElementById("chat-input").value));
    document.getElementById("chat-input").addEventListener("keydown", e => { if (e.key === "Enter") ask(e.target.value); });
    el.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => ask(b.getAttribute("data-q"))));
    document.getElementById("clear-chat").addEventListener("click", () => {
      store.set(KEYS.chat, []);
      renderMessages(box, [greeting]);
      toast("对话已清空");
    });
    box.addEventListener("click", (e) => {
      const tag = e.target.closest("[data-cite]");
      if (tag) {
        const n = tag.getAttribute("data-cite");
        const item = box.querySelector(`.citation-item[data-num="${n}"]`);
        if (item) { item.scrollIntoView({ behavior: "smooth", block: "nearest" }); item.style.borderColor = "var(--accent)"; setTimeout(() => item.style.borderColor = "", 1400); }
      }
    });
  }

  function renderMessages(box, list) {
    box.innerHTML = list.map(m => `
      <div class="msg ${m.role}">
        <div class="msg-avatar">${m.role === "user" ? "我" : "AI"}</div>
        <div class="msg-bubble">
          ${m.content}
          ${m.citations && m.citations.length ? `<div class="citation-list">
            ${m.citations.map(c => `<div class="citation-item" data-num="${c.num}" title="点击查看来源"><b>[${c.num}]</b> ${esc(c.source)} · 相似度 ${c.score}</div>`).join("")}
          </div>` : ""}
        </div>
      </div>
    `).join("");
    box.scrollTop = box.scrollHeight;
  }

  function animatePipe(pipe) {
    for (let i = 0; i < 5; i++) {
      const node = document.getElementById("pipe-" + i);
      if (!node) return;
      node.className = "pipe-step";
      node.querySelector(".state").textContent = "待触发";
    }
    pipe.forEach((p, i) => {
      setTimeout(() => {
        const node = document.getElementById("pipe-" + i);
        if (!node) return;
        node.className = "pipe-step " + p.cls;
        node.querySelector(".state").textContent = p.state;
      }, i * 130);
    });
  }

  /* ---------- 知识库标签页 ---------- */
  function chunkText(text, maxLen) {
    const segs = String(text).split(/\n+|(?<=[。！？])/).map(s => s.trim()).filter(Boolean);
    const out = [];
    let buf = "";
    segs.forEach(s => {
      if ((buf + s).length > maxLen && buf) { out.push(buf); buf = s; }
      else buf += (buf ? " " : "") + s;
    });
    if (buf) out.push(buf);
    // 过长段落硬切
    const final = [];
    out.forEach(c => {
      for (let i = 0; i < c.length; i += maxLen) final.push(c.slice(i, i + maxLen));
    });
    return final;
  }

  function renderKBTab(el) {
    const userDocs = getUserDocs();
    el.innerHTML = `
      <div class="demo-layout">
        <div class="card">
          <div class="card-title"><span class="dot"></span><h3>课程知识库</h3>
            <span class="badge">默认 ${DEFAULT_CHUNKS.length} 块</span>
            <span class="badge accent">自定义 ${userDocs.length} 篇</span>
          </div>
          <div class="field" style="margin-bottom:14px">
            <input class="input" id="kb-search" placeholder="搜索文档名或文本块内容…">
          </div>
          <div id="kb-list"></div>
        </div>
        <div class="card">
          <div class="card-title"><span class="dot accent"></span><h3>导入课程资料</h3></div>
          <p class="small muted" style="margin:0 0 12px">对应报告 3.2 / 4.4：校验类型与大小 → 按段落分块 → 写入索引。导入后即可在问答中使用。</p>
          <div class="field" style="margin-bottom:10px">
            <label for="doc-name">资料名称</label>
            <input class="input" id="doc-name" placeholder="例如：第3章 需求分析课件">
          </div>
          <div class="field" style="margin-bottom:10px">
            <label for="doc-file">上传本地文本（.txt / .md，≤ 200KB）</label>
            <input class="input" id="doc-file" type="file" accept=".txt,.md,text/plain,text/markdown">
          </div>
          <div class="field" style="margin-bottom:12px">
            <label for="doc-text">或直接粘贴文本</label>
            <textarea class="textarea" id="doc-text" placeholder="粘贴课程资料内容…"></textarea>
          </div>
          <button class="btn primary" id="import-btn" style="width:100%">解析并加入知识库</button>
          <div id="import-progress" style="margin-top:12px;display:none">
            <div class="flex small" style="justify-content:space-between"><span id="import-status">校验中…</span><span id="import-pct">0%</span></div>
            <div class="progress-track" style="margin-top:6px"><div class="progress-fill" id="import-fill" style="width:0%"></div></div>
          </div>
        </div>
      </div>
    `;
    const groups = [
      { name: "课程设计报告（内置）", chunks: DEFAULT_CHUNKS, removable: false },
      ...userDocs.map(d => ({ name: d.name, chunks: d.chunks.map((c, i) => ({ id: c.id, text: c.text, source: d.name + " · 块 " + (i + 1) })), removable: true, id: d.id }))
    ];
    function drawList(keyword) {
      const kw = (keyword || "").trim().toLowerCase();
      const list = document.getElementById("kb-list");
      let html = "";
      groups.forEach(g => {
        const matched = g.chunks.filter(c => !kw || (c.text + c.source + g.name).toLowerCase().includes(kw));
        if (!matched.length) return;
        html += `<div class="kb-item">
          <div class="kb-item-head"><strong>${esc(g.name)}</strong><span class="badge">${matched.length} 块</span>
          ${g.removable ? `<button class="btn sm ghost" data-del="${esc(g.id)}">删除</button>` : `<span class="badge accent">只读</span>`}</div>
          <div class="kb-chunks">
            ${matched.slice(0, kw ? 20 : 3).map(c => `<div class="kb-chunk"><b>${esc(c.source)}</b><br>${highlight(c.text, kw)}</div>`).join("")}
            ${matched.length > (kw ? 20 : 3) ? `<div class="small faint">… 其余 ${matched.length - (kw ? 20 : 3)} 个文本块已省略</div>` : ""}
          </div>
        </div>`;
      });
      list.innerHTML = html || `<p class="small muted">未找到匹配的文本块。</p>`;
      list.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
        const id = b.getAttribute("data-del");
        store.set(KEYS.userDocs, getUserDocs().filter(d => d.id !== id));
        toast("已从知识库移除该资料");
        renderKBTab(el);
      }));
    }
    drawList("");
    document.getElementById("kb-search").addEventListener("input", e => drawList(e.target.value));

    document.getElementById("doc-file").addEventListener("change", e => {
      const f = e.target.files[0];
      if (!f) return;
      if (!/\.(txt|md)$/i.test(f.name)) { toast("仅支持 .txt / .md 文本文件"); e.target.value = ""; return; }
      if (f.size > 200 * 1024) { toast("文件超过 200KB 限制"); e.target.value = ""; return; }
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById("doc-text").value = String(reader.result || "");
        if (!document.getElementById("doc-name").value) document.getElementById("doc-name").value = f.name.replace(/\.(txt|md)$/i, "");
      };
      reader.readAsText(f, "utf-8");
    });

    document.getElementById("import-btn").addEventListener("click", () => {
      const name = document.getElementById("doc-name").value.trim();
      const text = document.getElementById("doc-text").value.trim();
      const box = document.getElementById("import-progress");
      if (!name) { toast("请填写资料名称"); return; }
      if (!text) { toast("请上传文件或粘贴文本内容"); return; }
      if (text.length > 200 * 1024) { toast("文本超过 200KB 限制"); return; }
      box.style.display = "block";
      const steps = [
        ["校验文件类型与大小…", 22], ["解析文本内容…", 52], ["按章节与段落边界分块…", 78], ["写入索引完成", 100]
      ];
      steps.forEach(([label, pct], i) => {
        setTimeout(() => {
          document.getElementById("import-status").textContent = label;
          document.getElementById("import-pct").textContent = pct + "%";
          document.getElementById("import-fill").style.width = pct + "%";
          if (i === steps.length - 1) {
            const chunks = chunkText(text, 210);
            const docs = getUserDocs();
            docs.unshift({ id: "doc-" + Date.now(), name, chunks: chunks.map((t, idx) => ({ id: "u-" + Date.now() + "-" + idx, index: idx + 1, text: t })), addedAt: Date.now() });
            store.set(KEYS.userDocs, docs);
            toast("已导入「" + name + "」，共 " + chunks.length + " 个文本块");
            setTimeout(() => renderKBTab(el), 420);
          }
        }, i * 230);
      });
    });
  }

  function highlight(text, kw) {
    const safe = esc(text);
    if (!kw) return safe;
    const re = new RegExp("(" + kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
    return safe.replace(re, "<mark>$1</mark>");
  }

  /* ---------- 学习计划标签页 ---------- */
  function renderPlanTab(el) {
    const saved = store.get(KEYS.plan, null);
    el.innerHTML = `
      <div class="demo-layout">
        <div class="card">
          <div class="card-title"><span class="dot"></span><h3>学习计划生成</h3></div>
          <p class="small muted" style="margin:0 0 14px">对应报告 3.2 功能需求（4）与测试用例 T06：根据目标、期限、每日时长与薄弱知识点生成结构化任务。</p>
          <div class="grid grid-2" style="margin-bottom:12px">
            <div class="field"><label for="plan-goal">学习目标</label><input class="input" id="plan-goal" value="${esc(saved ? saved.goal : "完成校园学习助手原型设计与功能测试")}"></div>
            <div class="field"><label for="plan-days">期限（天，1–14）</label><input class="input" id="plan-days" type="number" min="1" max="14" value="${saved ? saved.days : 7}"></div>
            <div class="field"><label for="plan-hours">每日学习时长（小时，0.5–8）</label><input class="input" id="plan-hours" type="number" min="0.5" max="8" step="0.5" value="${saved ? saved.hours : 2}"></div>
            <div class="field"><label for="plan-start">开始日期</label><input class="input" id="plan-start" type="date" value="${saved ? saved.start : new Date().toISOString().slice(0, 10)}"></div>
          </div>
          <div class="field" style="margin-bottom:14px">
            <label for="plan-topics">薄弱知识点（用逗号分隔）</label>
            <input class="input" id="plan-topics" value="${esc(saved ? saved.topics.join("，") : "向量检索，提示词工程，引用溯源，测试用例设计")}">
          </div>
          <div class="flex flex-wrap">
            <button class="btn primary" id="gen-plan">生成 / 重新生成计划</button>
            <button class="btn" id="export-plan" ${saved ? "" : "disabled"}>导出 Markdown</button>
          </div>
          <div id="plan-progress-wrap" style="margin-top:16px">
            <div class="flex small muted" style="justify-content:space-between"><span>任务完成进度</span><strong id="plan-progress-text">0 / 0</strong></div>
            <div class="progress-track" style="margin-top:6px"><div class="progress-fill" id="plan-progress-fill" style="width:0%"></div></div>
          </div>
        </div>
        <div class="card"><div class="card-title"><span class="dot accent"></span><h3>每日任务清单</h3></div>
          <div id="plan-days"></div>
        </div>
      </div>
    `;
    function drawPlan() {
      const p = store.get(KEYS.plan, null);
      const wrap = document.getElementById("plan-days");
      if (!p) { wrap.innerHTML = `<p class="small muted">填写左侧参数后点击「生成 / 重新生成计划」。</p>`; return; }
      let total = 0, done = 0;
      wrap.innerHTML = p.items.map(item => {
        const tasks = item.tasks.map((t, ti) => {
          total++; if (t.done) done++;
          return `<label class="plan-task ${t.done ? "checked" : ""}"><input type="checkbox" data-day="${item.day}" data-task="${ti}" ${t.done ? "checked" : ""}><span>${esc(t.text)}</span></label>`;
        }).join("");
        return `<div class="plan-day ${item.tasks.every(t => t.done) ? "done" : ""}">
          <div class="plan-day-head"><strong>Day ${item.day} · ${esc(item.date)}</strong><span class="badge primary">${esc(item.theme)}</span><span class="badge">${p.hours} 小时</span></div>
          <div class="plan-tasks">${tasks}</div>
        </div>`;
      }).join("");
      document.getElementById("plan-progress-text").textContent = done + " / " + total;
      document.getElementById("plan-progress-fill").style.width = (total ? (done / total * 100) : 0) + "%";
      document.getElementById("export-plan").disabled = false;
      wrap.querySelectorAll("input[type=checkbox]").forEach(cb => cb.addEventListener("change", () => {
        const cur = store.get(KEYS.plan, null);
        if (!cur) return;
        cur.items[Number(cb.dataset.day) - 1].tasks[Number(cb.dataset.task)].done = cb.checked;
        store.set(KEYS.plan, cur);
        drawPlan();
      }));
    }
    drawPlan();

    document.getElementById("gen-plan").addEventListener("click", () => {
      const goal = document.getElementById("plan-goal").value.trim() || "课程学习";
      const days = Math.min(14, Math.max(1, parseInt(document.getElementById("plan-days").value, 10) || 7));
      const hours = Math.min(8, Math.max(0.5, parseFloat(document.getElementById("plan-hours").value) || 2));
      const start = document.getElementById("plan-start").value || new Date().toISOString().slice(0, 10);
      const topics = document.getElementById("plan-topics").value.split(/[,，、;；\s]+/).map(s => s.trim()).filter(Boolean);
      if (!topics.length) topics.push("课程资料整理", "核心概念复习");

      const items = [];
      const base = new Date(start + "T00:00:00");
      for (let d = 1; d <= days; d++) {
        const date = new Date(base.getTime() + (d - 1) * 86400000).toISOString().slice(0, 10);
        const topic = topics[(d - 1) % topics.length];
        let theme, tasks;
        if (d === 1) {
          theme = "目标拆解与资料梳理";
          tasks = [
            `明确目标「${goal}」，列出本次 ${days} 天计划的验收标准`,
            `导入或整理相关课程资料，按章节建立知识库目录`,
            `针对「${topic}」梳理概念清单与待解决疑问`
          ];
        } else if (d === days) {
          theme = "综合复盘与自测";
          tasks = [
            `用知识库问答进行 5 道自测题，核对引用来源是否准确`,
            `复盘「${topics.join("、")}」的掌握情况并记录薄弱点`,
            `输出学习总结与后续迭代清单`
          ];
        } else if (d % 3 === 0) {
          theme = "阶段复习与测验";
          tasks = [
            `回顾前两天关于「${topic}」的笔记与问答记录`,
            `按 ${hours} 小时预算完成一次限时练习并标注错题`,
            `检查回答是否存在无依据内容，练习资料不足时的拒答判断`
          ];
        } else {
          theme = topic;
          tasks = [
            `围绕「${topic}」精读对应章节，整理 3–5 条关键结论`,
            `向学习助手提出 ${Math.max(2, Math.round(hours))} 个相关问题并核对编号引用`,
            `用 ${Math.max(20, Math.round(hours * 30))} 分钟完成该知识点的复习卡片`
          ];
        }
        items.push({ day: d, date, theme, tasks: tasks.map(text => ({ text, done: false })) });
      }
      store.set(KEYS.plan, { goal, days, hours, start, topics, items });
      drawPlan();
      toast("已生成 " + days + " 天学习计划");
    });

    document.getElementById("export-plan").addEventListener("click", () => {
      const p = store.get(KEYS.plan, null);
      if (!p) return;
      const md = [
        "# 学习计划：" + p.goal, "",
        `- 期限：${p.days} 天（自 ${p.start} 起）`,
        `- 每日时长：${p.hours} 小时`,
        `- 薄弱知识点：${p.topics.join("、")}`, "",
        ...p.items.flatMap(i => [`## Day ${i.day} · ${i.date} · ${i.theme}`, ...i.tasks.map(t => `- [${t.done ? "x" : " "}] ${t.text}`), ""])
      ].join("\n");
      downloadFile("学习计划.md", md, "text/markdown;charset=utf-8");
    });
  }

  /* ---------- 历史记录标签页 ---------- */
  function renderHistoryTab(el) {
    const chat = getChat();
    el.innerHTML = `
      <div class="card">
        <div class="card-title"><span class="dot accent"></span><h3>对话历史</h3><span class="badge">${chat.length} 条记录</span>
          <span class="spacer"></span>
          <button class="btn sm" id="export-chat" ${chat.length ? "" : "disabled"}>导出 Markdown</button>
          <button class="btn sm ghost" id="clear-history" ${chat.length ? "" : "disabled"}>清空历史</button>
        </div>
        <p class="small muted" style="margin:0 0 14px">对应报告功能需求（5）与测试用例 T08：本地保存对话及引用信息，支持导出且引用不丢失。</p>
        <div id="history-list"></div>
      </div>
    `;
    const list = document.getElementById("history-list");
    if (!chat.length) { list.innerHTML = `<p class="small muted">暂无对话记录，请先在「多轮问答」中提问。</p>`; }
    else {
      list.innerHTML = chat.map((m, i) => `
        <div class="kb-item">
          <div class="flex small faint" style="justify-content:space-between">
            <span>${m.role === "user" ? "👤 提问" : (m.refused ? "🛡️ 拒答" : "🤖 回答")} · #${i + 1}</span>
            <span>${new Date(m.at || Date.now()).toLocaleString("zh-CN")}</span>
          </div>
          <div class="small" style="margin-top:6px;line-height:1.7">${m.role === "user" ? esc(m.content) : m.content.replace(/<[^>]+>/g, "").slice(0, 320)}</div>
          ${m.citations && m.citations.length ? `<div class="small faint" style="margin-top:6px">引用：${m.citations.map(c => "[" + c.num + "] " + esc(c.source)).join("；")}</div>` : ""}
        </div>
      `).join("");
    }
    document.getElementById("export-chat").addEventListener("click", () => {
      const md = ["# 对话历史导出", "",
        ...chat.map(m => `### ${m.role === "user" ? "提问" : "回答"}\n\n${m.role === "user" ? m.content : m.content.replace(/<[^>]+>/g, "")}\n${m.citations && m.citations.length ? "\n引用：\n" + m.citations.map(c => `- [${c.num}] ${c.source}（相似度 ${c.score}）`).join("\n") : ""}\n`)
      ].join("\n");
      downloadFile("对话历史.md", md, "text/markdown;charset=utf-8");
    });
    document.getElementById("clear-history").addEventListener("click", () => {
      store.set(KEYS.chat, []);
      toast("历史记录已清空");
      renderHistoryTab(el);
    });
  }

  /* ---------------- 报告全文阅读器 ---------------- */
  function renderReport(el) {
    const font = store.get(KEYS.font, 15);
    const toc = [];
    let bodyHtml = `
      <div class="abstract-box" id="abstract">
        <h3>摘  要</h3>
        <p>${esc(D.abstractZh)}</p>
        <div class="keyword-list"><strong class="small muted">关键词</strong>${D.keywordsZh.map(k => `<span class="badge primary">${esc(k)}</span>`).join("")}</div>
      </div>
    `;
    toc.push(["abstract", "摘要与关键词", false]);

    function tableHtml(key) {
      const t = D.tables[key];
      return `<div class="table-caption">${esc(t.caption)}</div>
        <div class="table-wrap"><table class="data-table"><thead><tr>${t.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }

    D.chapters.forEach(ch => {
      const cid = ch.id;
      toc.push([cid, ch.num + "  " + ch.title, false]);
      bodyHtml += `<div class="chapter-block" id="${cid}"><h2 class="chapter-title"><span class="chapter-num">${esc(ch.num)}</span>${esc(ch.title)}</h2>`;
      if (ch.intro) bodyHtml += `<p>${esc(ch.intro)}</p>`;
      ch.sections.forEach(sec => {
        toc.push([sec.id, sec.title, true]);
        bodyHtml += `<div class="section-block" id="${sec.id}"><h3 class="section-title">${esc(sec.id)}  ${esc(sec.title)}</h3>`;
        sec.paragraphs.forEach(p => { bodyHtml += `<p>${esc(p)}</p>`; });
        if (sec.tableCaption && sec.tableKey) bodyHtml += tableHtml(sec.tableKey);
        bodyHtml += `</div>`;
      });
      if (ch.tableKey) bodyHtml += tableHtml(ch.tableKey);
      if (ch.afterBlocks) ch.afterBlocks.forEach(p => { bodyHtml += `<p>${esc(p)}</p>`; });
      bodyHtml += `</div>`;
    });

    toc.push(["ai-statement", "AI工具使用声明", false]);
    toc.push(["appendix", "附录（可选）", false]);
    toc.push(["abstract-en", "Abstract", false]);
    bodyHtml += `
      <div class="chapter-block" id="ai-statement"><h2 class="chapter-title"><span class="chapter-num">声明</span>AI工具使用声明</h2>
        ${D.aiStatement.map(p => `<p>${esc(p)}</p>`).join("")}
      </div>
      <div class="chapter-block" id="appendix"><h2 class="chapter-title"><span class="chapter-num">附录</span>附录（可选）</h2>
        <p>${esc(D.appendix)}</p>
      </div>
      <div class="chapter-block" id="abstract-en"><h2 class="chapter-title"><span class="chapter-num">EN</span>Abstract</h2>
        <p><b>Objective</b> — ${esc(D.abstractEn.objective)}</p>
        <p><b>Method</b> — ${esc(D.abstractEn.method)}</p>
        <p><b>Result</b> — ${esc(D.abstractEn.result)}</p>
        <p><b>Conclusion</b> — ${esc(D.abstractEn.conclusion)}</p>
        <p><b>Key words:</b> ${esc(D.abstractEn.keywords)}</p>
      </div>
    `;

    el.innerHTML = `
      <div class="section-head">
        <div><div class="eyebrow">Full Report</div><h2>报告全文</h2><p class="subtitle">依据《何少武(3).docx》原稿整理，支持目录跳转、全文检索与字号调节</p></div>
      </div>
      <div class="report-layout">
        <aside class="card report-sidebar">
          <div class="flex small" style="justify-content:space-between"><strong>目录导航</strong><button class="btn sm ghost" id="copy-citation">复制引用信息</button></div>
          <div class="toc-list">${toc.map(([id, label, sub]) => `<a class="toc-link ${sub ? "sub" : ""}" href="#${id}" data-toc="${id}">${esc(label)}</a>`).join("")}</div>
        </aside>
        <div>
          <div class="card report-tools">
            <input class="input" id="report-search" placeholder="在报告中检索关键词，例如：检索增强生成" style="flex:1;min-width:220px">
            <button class="btn sm" id="font-dec" title="缩小字号">A−</button>
            <span class="small muted" id="font-val">${font}px</span>
            <button class="btn sm" id="font-inc" title="放大字号">A+</button>
            <span class="badge" id="search-count">—</span>
          </div>
          <div class="card report-body" id="report-body" style="--report-font:${font}px">${bodyHtml}</div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-toc]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const target = document.getElementById(a.getAttribute("data-toc"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      el.querySelectorAll("[data-toc]").forEach(x => x.classList.toggle("active", x === a));
    }));

    const search = document.getElementById("report-search");
    search.addEventListener("input", () => {
      const body = document.getElementById("report-body");
      const kw = search.value.trim();
      // 清除旧标记
      body.querySelectorAll("mark").forEach(m => m.replaceWith(document.createTextNode(m.textContent)));
      if (!kw) { document.getElementById("search-count").textContent = "—"; return; }
      const re = new RegExp("(" + kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      let count = 0;
      body.querySelectorAll("p").forEach(p => {
        const hits = (p.textContent.match(re) || []).length;
        if (!hits) return;
        count += hits;
        p.innerHTML = esc(p.textContent).replace(re, "<mark>$1</mark>");
      });
      document.getElementById("search-count").textContent = "找到 " + count + " 处";
      if (count) {
        const first = body.querySelector("mark");
        first.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    function setFont(v) {
      const f = Math.min(20, Math.max(13, v));
      store.set(KEYS.font, f);
      document.getElementById("report-body").style.setProperty("--report-font", f + "px");
      document.getElementById("font-val").textContent = f + "px";
    }
    document.getElementById("font-dec").addEventListener("click", () => setFont(store.get(KEYS.font, 15) - 1));
    document.getElementById("font-inc").addEventListener("click", () => setFont(store.get(KEYS.font, 15) + 1));
    document.getElementById("copy-citation").addEventListener("click", () => {
      const m = D.meta;
      copyText(`${m.author}. ${m.title}[D]. ${m.university} ${m.college}, ${m.className}, ${m.date}.`, "已复制报告引用格式");
    });
  }

  /* ---------------- 系统设计 ---------------- */
  function renderArchitecture(el) {
    const arch = D.architecture;
    el.innerHTML = `
      <div class="section-head">
        <div><div class="eyebrow">System Design</div><h2>系统设计与实现</h2><p class="subtitle">对应报告第 4 章：分层架构、五大功能模块与核心数据流</p></div>
      </div>
      <div class="grid grid-2" style="align-items:start">
        <div class="card">
          <div class="card-title"><span class="dot"></span><h3>分层架构（点击查看职责）</h3></div>
          ${arch.layers.map((l, i) => `
            <div class="layer-card ${i === 0 ? "active" : ""}" data-layer="${i}">
              <div class="layer-name">${esc(l.name)}<small>${esc(l.en)}</small></div>
              <div class="node-row">${l.nodes.map(n => `<span class="node-pill">${esc(n)}</span>`).join("")}</div>
            </div>
          `).join("")}
          <div id="layer-detail" class="flow-detail" style="margin-top:12px">${esc(arch.layers[0].desc)}</div>
        </div>
        <div class="card">
          <div class="card-title"><span class="dot accent"></span><h3>核心数据流（点击步骤查看）</h3></div>
          <div class="flow-stepper" id="flow-stepper">
            ${arch.dataFlow.map((s, i) => `<button class="flow-pill ${i === 0 ? "active" : ""}" data-flow="${i}">${s.step} ${esc(s.title)}</button>`).join("")}
          </div>
          <div class="flow-detail" id="flow-detail">
            <h4>${arch.dataFlow[0].step} · ${esc(arch.dataFlow[0].title)}</h4>
            <p>${esc(arch.dataFlow[0].desc)}</p>
          </div>
          <div class="divider"></div>
          <div class="flex flex-wrap"><button class="btn sm" id="flow-prev">← 上一步</button><button class="btn sm primary" id="flow-next">下一步 →</button><span class="spacer"></span><span class="small faint" id="flow-pos">1 / 6</span></div>
        </div>
      </div>
      <div class="section-head" style="margin-top:26px"><div><div class="eyebrow">Modules</div><h3>五大功能模块</h3></div></div>
      <div class="grid grid-3">
        ${arch.modules.map(m => `<div class="module-card"><div class="flex" style="justify-content:space-between"><h4>${esc(m.name)}</h4><span class="badge accent">${esc(m.tag)}</span></div><p>${esc(m.desc)}</p></div>`).join("")}
      </div>
      <div class="card" style="margin-top:20px">
        <div class="card-title"><span class="dot"></span><h3>技术选型（报告 4.3）</h3><span class="badge warn">实际版本/模型待据实补充</span></div>
        <div class="grid grid-4">
          <div><h4>后端</h4><p class="small muted">Python + FastAPI 构建 REST 接口</p></div>
          <div><h4>前端</h4><p class="small muted">HTML + CSS + JavaScript 轻量交互界面</p></div>
          <div><h4>数据库</h4><p class="small muted">SQLite 原型验证，后续可迁移 PostgreSQL</p></div>
          <div><h4>检索与工具</h4><p class="small muted">本地向量库/数据库扩展 · Git 版本管理</p></div>
        </div>
      </div>
    `;
    el.querySelectorAll("[data-layer]").forEach(card => card.addEventListener("click", () => {
      el.querySelectorAll("[data-layer]").forEach(c => c.classList.toggle("active", c === card));
      document.getElementById("layer-detail").textContent = arch.layers[Number(card.dataset.layer)].desc;
    }));
    let flowIdx = 0;
    function setFlow(i) {
      flowIdx = (i + arch.dataFlow.length) % arch.dataFlow.length;
      const s = arch.dataFlow[flowIdx];
      el.querySelectorAll("[data-flow]").forEach(b => b.classList.toggle("active", Number(b.dataset.flow) === flowIdx));
      document.getElementById("flow-detail").innerHTML = `<h4>${s.step} · ${esc(s.title)}</h4><p>${esc(s.desc)}</p>`;
      document.getElementById("flow-pos").textContent = (flowIdx + 1) + " / " + arch.dataFlow.length;
    }
    el.querySelectorAll("[data-flow]").forEach(b => b.addEventListener("click", () => setFlow(Number(b.dataset.flow))));
    document.getElementById("flow-prev").addEventListener("click", () => setFlow(flowIdx - 1));
    document.getElementById("flow-next").addEventListener("click", () => setFlow(flowIdx + 1));

    if (R.codeSnippets && R.codeSnippets.length) {
      el.insertAdjacentHTML("beforeend", `
        <div class="section-head" style="margin-top:26px"><div><div class="eyebrow">Implementation</div><h3>核心实现：关键提示词、代码片段与运行方式</h3>
          <p class="subtitle">对应评分标准「系统设计与功能实现」20 分，完整代码见 GitHub 仓库</p></div></div>
        <div class="card">
          <div class="card-title"><span class="dot"></span><h3>核心提示词（报告 4.4）</h3></div>
          <pre class="code-block" style="white-space:pre-wrap;font-family:var(--font)">你是课程学习助手。请仅依据给定资料回答问题；资料不足时明确说明；回答包含结论、解释和引用编号，不得编造来源。</pre>
        </div>
        <div class="grid grid-3">
          ${R.codeSnippets.map(s => `<div class="card" style="padding:16px">
            <h4 style="margin-bottom:8px">${esc(s.title)}</h4>
            <pre class="code-block" style="max-height:260px;overflow:auto">${esc(s.code)}</pre>
          </div>`).join("")}
        </div>
        <div class="card">
          <div class="card-title"><span class="dot accent"></span><h3>运行方式</h3></div>
          <p class="small muted" style="margin:0 0 8px">本地直接双击 <code>index.html</code> 打开；或在项目目录运行 <code>python -m http.server 8000</code> 后访问 <code>http://localhost:8000</code>。部署到 GitHub Pages 后无需任何构建步骤。</p>
          <p class="small faint" style="margin:0">说明：本网站为可运行的前端演示原型；报告 4.3 所述的 FastAPI + SQLite + 向量库为目标系统后端方案，接入真实大模型时需通过后端代理保护 API Key。</p>
        </div>
      `);
    }
  }

  /* ---------------- 测试看板 ---------------- */
  const STATUS = {
    pending: { label: "待测", cls: "pending", color: "var(--primary)" },
    pass: { label: "通过", cls: "pass", color: "var(--success)" },
    fail: { label: "失败", cls: "fail", color: "var(--danger)" },
    block: { label: "阻塞", cls: "block", color: "var(--warn)" }
  };
  function getTestStatus() { return store.get(KEYS.testStatus, {}); }

  function renderTesting(el) {
    const cases = D.tables.testCases.rows;
    const status = getTestStatus();
    let filter = "all";
    el.innerHTML = `
      <div class="section-head">
        <div><div class="eyebrow">Test Dashboard</div><h2>功能测试看板</h2><p class="subtitle">对应表2 T01–T08，可动态记录测试状态；报告原稿均为「待测」，下表为本地记录</p></div>
        <div class="flex flex-wrap"><button class="btn sm" id="reset-tests">重置为待测</button><button class="btn sm primary" id="export-tests">导出 CSV</button></div>
      </div>
      <div class="notice" style="margin-bottom:18px"><span class="icon">ⓘ</span><div><strong>请注意：</strong>本稿尚未完成系统实测，不预设准确率或响应时间。看板中的状态仅用于本地跟踪，正式提交时请据实填写真实测试结果与测试环境。</div></div>
      <div class="grid grid-3" style="margin-bottom:18px">
        <div class="card"><div class="flex small muted" style="justify-content:space-between"><span>用例执行统计</span><span class="badge" id="test-total">0 / ${cases.length}</span></div><div class="donut-wrap" style="margin-top:12px"><svg class="donut" id="donut" viewBox="0 0 42 42"></svg><div class="legend" id="legend"></div></div></div>
        <div class="card"><div class="card-title"><span class="dot"></span><h3>定量评价指标</h3></div><div class="flex flex-wrap">${D.metrics.map(x => `<span class="badge">${esc(x)}</span>`).join("")}</div><p class="small faint" style="margin:10px 0 0">样本量、测试环境、模型版本与结果待实测记录。</p></div>
        <div class="card"><div class="card-title"><span class="dot accent"></span><h3>定性评价指标</h3></div><div class="flex flex-wrap">${D.qualitativeMetrics.map(x => `<span class="badge accent">${esc(x)}</span>`).join("")}</div><p class="small faint" style="margin:10px 0 0">重点关注引用是否充分、拒答是否合理。</p></div>
      </div>
      <div class="card">
        <div class="flex flex-wrap" style="margin-bottom:14px"><strong style="font-size:15px">${esc(D.tables.testCases.caption)}</strong><span class="spacer"></span>
          ${[["all", "全部"], ...Object.keys(STATUS).map(k => [k, STATUS[k].label])].map(([k, label]) => `<button class="chip" data-filter="${k}">${label}</button>`).join("")}
        </div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>用例编号</th><th>测试项目</th><th>操作与输入</th><th>预期结果</th><th>实测状态（可切换）</th></tr></thead>
          <tbody id="test-rows"></tbody></table></div>
      </div>
    `;
    function draw() {
      const st = getTestStatus();
      const rows = el.querySelector("#test-rows");
      rows.innerHTML = cases.filter(r => filter === "all" || (st[r[0]] || "pending") === filter).map(r => {
        const cur = st[r[0]] || "pending";
        return `<tr class="ai-row"><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td>
          <td><div class="test-status-group">${Object.keys(STATUS).map(k =>
            `<button class="status-btn ${STATUS[k].cls} ${cur === k ? "active" : ""}" data-case="${r[0]}" data-status="${k}">${STATUS[k].label}</button>`
          ).join("")}</div></td></tr>`;
      }).join("");
      rows.querySelectorAll("[data-status]").forEach(b => b.addEventListener("click", () => {
        const s = getTestStatus();
        s[b.dataset.case] = b.dataset.status;
        store.set(KEYS.testStatus, s);
        draw();
      }));
      el.querySelectorAll("[data-filter]").forEach(c => c.classList.toggle("badge", c.dataset.filter === filter));
      const counts = { pending: 0, pass: 0, fail: 0, block: 0 };
      cases.forEach(r => { counts[getTestStatus()[r[0]] || "pending"]++; });
      const done = cases.length - counts.pending;
      el.querySelector("#test-total").textContent = done + " / " + cases.length + " 已记录";
      let offset = 0;
      const circumference = 2 * Math.PI * 15.9155;
      el.querySelector("#donut").innerHTML = `<circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--bg-soft)" stroke-width="4"></circle>` +
        Object.keys(STATUS).map(k => {
          const pct = counts[k] / cases.length * 100;
          const dash = `${pct} ${100 - pct}`;
          const off = -offset;
          offset += pct;
          return `<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${STATUS[k].color}" stroke-width="4" stroke-dasharray="${dash}" stroke-dashoffset="${off}" transform="rotate(-90 21 21)"></circle>`;
        }).join("") +
        `<text x="21" y="22.5" text-anchor="middle" font-size="7" font-weight="700" fill="var(--text)">${done}/${cases.length}</text>`;
      void circumference;
      el.querySelector("#legend").innerHTML = Object.keys(STATUS).map(k =>
        `<span><i style="background:${STATUS[k].color}"></i>${STATUS[k].label} ${counts[k]}</span>`
      ).join("");
    }
    draw();
    el.querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", () => { filter = b.dataset.filter; draw(); }));
    el.querySelector("#reset-tests").addEventListener("click", () => { store.set(KEYS.testStatus, {}); draw(); toast("已重置为待测"); });
    el.querySelector("#export-tests").addEventListener("click", () => {
      const st = getTestStatus();
      const csv = "\uFEFF" + [["用例编号", "测试项目", "操作与输入", "预期结果", "实测状态"].join(","),
        ...cases.map(r => [r[0], r[1], r[2], r[3], STATUS[st[r[0]] || "pending"].label].map(x => '"' + x.replace(/"/g, '""') + '"').join(","))
      ].join("\n");
      downloadFile("功能测试结果.csv", csv, "text/csv;charset=utf-8");
    });

    if (R.verification) {
      const v = R.verification;
      el.insertAdjacentHTML("beforeend", `
        <div class="section-head" style="margin-top:26px"><div><div class="eyebrow">Verification Evidence</div><h3>真实自动化验证结果</h3>
          <p class="subtitle">${esc(v.date)} · ${esc(v.env)}</p></div></div>
        <div class="card">
          <div class="flex flex-wrap" style="margin-bottom:12px">
            <span class="badge success">${esc(v.syntax)}</span>
            <span class="badge accent">${esc(v.views)}</span>
            <span class="badge">默认文本块 ${v.defaultChunks} · 拒答阈值 ${v.threshold}</span>
          </div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>测试问题</th><th>最高相似度</th><th>引用条数</th><th>验证结果</th></tr></thead>
            <tbody>${v.rag.map(r => `<tr><td>${esc(r[0])}</td><td class="mono">${r[1]}</td><td>${r[2]}</td><td>${esc(r[3])}</td></tr>`).join("")}</tbody></table></div>
          <p class="small faint" style="margin:10px 0 0">${esc(v.scopeNote)}</p>
        </div>
        <div class="card">
          <div class="card-title"><span class="dot"></span><h3>表2 T01–T08 与演示原型覆盖对照</h3></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>编号</th><th>测试项目</th><th>演示原型覆盖情况</th><th>结论口径</th></tr></thead>
            <tbody>${R.testCoverage.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join("")}</tbody></table></div>
        </div>
      `);
    }
    if (R.screenshots && R.screenshots.length) {
      el.insertAdjacentHTML("beforeend", `
        <div class="section-head" style="margin-top:26px"><div><div class="eyebrow">Screenshots · 300dpi</div><h3>系统运行界面截图</h3>
          <p class="subtitle">真实运行界面，由本地无头浏览器按 3 倍缩放截取（≥300dpi），与报告插图一致</p></div></div>
        <div class="shot-grid">${R.screenshots.map(s => `<figure class="shot-card" style="margin:0"><img src="${esc(s.file)}" alt="${esc(s.title)}" loading="lazy"><figcaption>${esc(s.title)}</figcaption></figure>`).join("")}</div>
      `);
    }
  }

  /* ---------------- AI 辅助开发全过程记录（考核重点 25 分） ---------------- */
  function renderAI(el) {
    const t = D.tables.aiRecord;
    const proc = R.aiProcess || [];
    el.innerHTML = `
      <div class="section-head">
        <div><div class="eyebrow">Human-AI Collaboration · 25 分考核重点</div><h2>AI 辅助开发全过程记录</h2>
          <p class="subtitle">真实记录需求自然语言描述、关键提示词设计与调整、AI 输出评估筛选、多轮迭代与人工判断</p></div>
        <span class="badge primary">WorkBuddy · 2026-12-29</span>
      </div>
      <div class="card" style="margin-bottom:16px">
        <div class="card-title"><span class="dot"></span><h3>AI 工具使用声明（如实标注）</h3></div>
        <p class="small muted" style="margin:0 0 8px"><b>工具名称：</b>WorkBuddy（内置对话式 AI 助手，2026-12-29）。<b>辅助范围：</b>课程设计报告结构化、动态网站前端源码与配置生成、自动化验证脚本设计、三线表与 300dpi 截图排版、README 与提示词清单整理。</p>
        <p class="small muted" style="margin:0"><b>人工负责：</b>选题与功能取舍、需求边界确认、事实与引用核验、安全与学术诚信审查、待填项补充与最终提交。报告初稿阶段如另使用 DeepSeek / 通义千问 / 豆包 / Copilot 等工具，请在「资料与声明」页据实补充名称、版本与用途，不得将未使用的工具写入声明。</p>
      </div>

      <div class="section-head" style="margin-top:8px"><div><div class="eyebrow">Stage-by-Stage Record</div><h3>六阶段人机协作详录（点击展开）</h3></div></div>
      <div>${proc.map((s, i) => `
        <div class="stage-card ${i === 0 ? "open" : ""}">
          <div class="stage-head"><span class="arrow">▸</span><strong>${esc(s.stage)}</strong>
            <span class="badge">${esc(s.tool)}</span><span class="badge accent">${esc(s.date)}</span></div>
          <div class="stage-body">
            <div class="stage-field"><b>自然语言需求 / 提示词</b><p>${esc(s.prompt)}</p></div>
            <div class="stage-field"><b>需求描述与设计约束</b><p>${esc(s.requirement)}</p></div>
            <div class="stage-field"><b>AI 输出要点</b><p>${esc(s.aiOutput)}</p></div>
            <div class="stage-field"><b>评估与筛选</b><p>${esc(s.evaluation)}</p></div>
            <div class="stage-field"><b>多轮迭代优化</b><p>${esc(s.iteration)}</p></div>
            <div class="stage-field"><b>人工判断与修改</b><p>${esc(s.human)}</p></div>
          </div>
        </div>
      `).join("")}</div>

      <div class="section-head" style="margin-top:26px"><div><div class="eyebrow">Prompt Log</div><h3>关键提示词清单（附于 GitHub 仓库 PROMPTS.md）</h3></div></div>
      <div class="card">${(R.promptLog || []).map(p => `
        <div class="prompt-card">
          <div class="flex flex-wrap"><span class="badge primary">${esc(p.id)}</span><span class="badge">${esc(p.tool)}</span>
            <span class="badge accent">${esc(p.date)}</span><strong class="small">${esc(p.type)}</strong><span class="spacer"></span><span class="small faint">${esc(p.purpose)}</span></div>
          <pre>${esc(p.text)}</pre>
          <p class="small faint" style="margin:6px 0 0">人工处理：${esc(p.human)}</p>
        </div>
      `).join("")}</div>

      <div class="card">
        <div class="card-title"><span class="dot accent"></span><h3>提示词迭代前后对照</h3></div>
        <div class="prompt-compare">
          <div class="prompt-box"><span class="badge">迭代前（报告第 5 章示例方向）</span><pre>直接回答课程问题。</pre></div>
          <div class="prompt-box better"><span class="badge accent">迭代后（报告 4.4 核心提示词）</span><pre>你是课程学习助手。请仅依据给定资料回答问题；资料不足时明确说明；回答包含结论、解释和引用编号，不得编造来源。</pre></div>
        </div>
        <p class="small faint" style="margin:10px 0 0">新增约束：角色设定 · 仅依据资料 · 资料不足拒答 · 编号引用。说明：该对照源自报告原文，本轮将其落实为前端检索阈值与引用标注逻辑，未在真实大模型上做对比实验。</p>
      </div>

      <div class="card">
        <div class="table-caption" style="margin-top:0">${esc(t.caption)}（报告原稿示例框架，保留以体现初稿到成稿的演进）</div>
        <div class="table-wrap"><table class="data-table"><thead><tr>${t.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      </div>
    `;
    el.querySelectorAll(".stage-head").forEach(h => h.addEventListener("click", () => h.parentElement.classList.toggle("open")));
  }

  /* ---------------- 考核标准自查 ---------------- */
  function renderRubric(el) {
    const items = R.rubric || [];
    const total = items.reduce((a, b) => a + b.score, 0);
    const spec = R.spec || {};
    el.innerHTML = `
      <div class="section-head">
        <div><div class="eyebrow">Assessment Self-Check</div><h2>考核任务评分标准自查</h2>
          <p class="subtitle">依据《人工智能导论》考核任务说明书及评分标准，逐项对应本网站与报告证据位置</p></div>
        <span class="badge accent">${total} / ${spec.total || 100} 分对应</span>
      </div>
      <div class="notice" style="margin-bottom:18px"><span class="icon">ⓘ</span><div>
        <strong>提交要求核对：</strong>正文不少于 ${spec.minWords || 4000} 字（不含参考文献与附录）· 表格采用三线表 · 图片 ≥${spec.imageDpi || 300}dpi · 参考文献不少于 ${spec.minRefs || 10} 篇 · 报告命名「${spec.submitName || "学号_姓名_课程设计题目"}」· 源代码上传 GitHub 个人仓库（含完整源代码、README、关键提示词记录）· 截止时间 ${esc(spec.deadline || "")}。
      </div></div>
      <div>${items.map((r, i) => `
        <div class="rubric-card">
          <div class="rubric-head"><span class="chapter-num">${i + 1}</span><strong>${esc(r.dim)}</strong>
            <span class="badge success">${esc(r.status)}</span><span class="rubric-score">${r.score}<small class="small faint"> 分</small></span></div>
          <p><b>对应证据：</b>${esc(r.evidence)}</p>
          <p class="rubric-pending"><b>待本人补充：</b>${esc(r.pending)}</p>
        </div>
      `).join("")}</div>
      <div class="card">
        <div class="card-title"><span class="dot"></span><h3>需要本人据实完成的事项（不得由 AI 代填）</h3></div>
        <ol class="small muted" style="margin:0;padding-left:20px;line-height:2">
          <li>核对封面信息、学院邮编，并按《〈人工智能导论〉课程设计模板》最终套版（模板原件未提供）。</li>
          <li>如实补充本人在报告初稿阶段实际使用的 AI 工具名称、版本/访问日期、具体用途与人工修改情况。</li>
          <li>完成 T01–T08 真实环境功能测试，记录样本量、测试环境、模型版本、响应时间与失败案例。</li>
          <li>将完整源代码与 README、PROMPTS.md 推送至个人 GitHub 公开仓库并确认评阅期间可访问，填入真实仓库链接。</li>
          <li>选题分析、过程记录、测试结论与总结反思须由本人独立审阅确认，对 AI 生成内容承担最终学术责任。</li>
        </ol>
      </div>
    `;
  }

  /* ---------------- 参考文献 ---------------- */
  function renderRefs(el) {
    el.innerHTML = `
      <div class="section-head">
        <div><div class="eyebrow">References</div><h2>参考文献</h2><p class="subtitle">共 ${D.references.length} 篇，支持检索与单条复制</p></div>
      </div>
      <div class="card">
        <div class="field" style="margin-bottom:14px"><input class="input" id="ref-search" placeholder="按作者、题名或年份检索…"></div>
        <div id="ref-list"></div>
      </div>
    `;
    function draw(kw) {
      const k = (kw || "").trim().toLowerCase();
      const list = el.querySelector("#ref-list");
      const items = D.references.filter(r => !k || r.toLowerCase().includes(k));
      list.innerHTML = items.map(r => `<div class="ref-item">
        <span class="ref-num">${esc(r.match(/^\[\d+\]/) ? r.match(/^\[\d+\]/)[0] : "")}</span>
        <span class="ref-text">${highlight(r, k)}</span>
        <button class="btn sm ghost" data-copy="${esc(r)}">复制</button>
      </div>`).join("") || `<p class="small muted">未找到匹配文献。</p>`;
      list.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => copyText(b.dataset.copy, "已复制参考文献")));
    }
    draw("");
    el.querySelector("#ref-search").addEventListener("input", e => draw(e.target.value));
  }

  /* ---------------- 资料与声明 ---------------- */
  function renderAbout(el) {
    const m = D.meta;
    const done = store.get(KEYS.todos, []);
    el.innerHTML = `
      <div class="section-head"><div><div class="eyebrow">Information &amp; Statement</div><h2>资料、声明与部署说明</h2><p class="subtitle">作者信息据原稿呈现；正式提交前请逐项核对下方待填清单</p></div></div>
      <div class="grid grid-2" style="align-items:start">
        <div class="card">
          <div class="card-title"><span class="dot"></span><h3>报告基本信息</h3></div>
          <div class="meta-list">
            <div class="meta-pair"><span>题目</span><span>${esc(m.title)}</span></div>
            <div class="meta-pair"><span>作者</span><span>${esc(m.author)}</span></div>
            <div class="meta-pair"><span>学号</span><span>${esc(m.studentId)}</span></div>
            <div class="meta-pair"><span>班级</span><span>${esc(m.className)}</span></div>
            <div class="meta-pair"><span>学院</span><span>${esc(m.college)}</span></div>
            <div class="meta-pair"><span>学校</span><span>${esc(m.university)}</span></div>
            <div class="meta-pair"><span>任课老师</span><span>${esc(m.teacher)}</span></div>
            <div class="meta-pair"><span>日期</span><span>${esc(m.date)}</span></div>
            <div class="meta-pair"><span>邮编</span><span>${esc(m.zip)}</span></div>
          </div>
        </div>
        <div class="card">
          <div class="card-title"><span class="dot accent"></span><h3>AI工具使用声明（按考核要求明确标注）</h3></div>
          <p class="small muted" style="margin:0 0 10px"><b>本次实际使用工具：</b>WorkBuddy（内置对话式 AI 助手），使用日期 2026-12-29。<b>具体用途与辅助范围：</b>依据课程设计报告提取结构化信息，辅助生成动态网站源码、三线表样式、300dpi 运行截图、README 与 PROMPTS.md，以及自动化验证；关键提示词与对话记录见「AI 协作」页及仓库 PROMPTS.md、报告附录 A。</p>
          ${D.aiStatement.map(p => `<p class="small muted" style="margin:0 0 10px">${esc(p)}</p>`).join("")}
          <div class="divider"></div>
          <h4>附录（可选）</h4>
          <p class="small muted" style="margin:6px 0 0">${esc(D.appendix)}</p>
        </div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-title"><span class="dot"></span><h3>正式提交前的待填清单</h3><span class="badge warn" id="todo-badge"></span></div>
        <p class="small muted" style="margin:0 0 12px">勾选状态保存在本机浏览器。报告中的【待填】项与「示例框架」需据实替换，不得将示例表述为已经发生的实验事实。</p>
        <div id="todo-list"></div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-title"><span class="dot accent"></span><h3>在 GitHub Pages 上打开</h3></div>
        <p class="small muted" style="margin:0 0 10px">本项目无后端与外部依赖，可直接推送到 GitHub 仓库并开启 Pages（仓库 Settings → Pages → Build and deployment → GitHub Actions），或使用仓库自带的 <code>.github/workflows/deploy.yml</code> 自动部署。默认访问地址为 <code>https://&lt;用户名&gt;.github.io/&lt;仓库名&gt;/</code>。</p>
        <pre class="code-block">git init
git add .
git commit -m "Add campus learning assistant dynamic site"
git branch -M main
git remote add origin https://github.com/&lt;你的用户名&gt;/&lt;仓库名&gt;.git
git push -u origin main</pre>
        <p class="small faint" style="margin:10px 0 0">提示：所有路径均使用相对路径，兼容仓库子目录访问与本地直接双击 index.html 打开。</p>
      </div>
    `;
    const list = el.querySelector("#todo-list");
    function drawTodos() {
      const checked = store.get(KEYS.todos, []);
      list.innerHTML = D.todos.map(t => `<label class="todo-item ${checked.includes(t.id) ? "done" : ""}">
        <input type="checkbox" data-todo="${t.id}" ${checked.includes(t.id) ? "checked" : ""}><span>${esc(t.label)}</span>
      </label>`).join("");
      el.querySelector("#todo-badge").textContent = "已完成 " + checked.length + " / " + D.todos.length;
      list.querySelectorAll("[data-todo]").forEach(cb => cb.addEventListener("change", () => {
        const set = new Set(store.get(KEYS.todos, []));
        if (cb.checked) set.add(cb.dataset.todo); else set.delete(cb.dataset.todo);
        store.set(KEYS.todos, [...set]);
        drawTodos();
      }));
    }
    drawTodos();
  }

  /* ---------------- 启动 ---------------- */
  const initial = location.hash.replace(/^#/, "");
  navigate(VIEWS.includes(initial) ? initial : "home", false);
})();
