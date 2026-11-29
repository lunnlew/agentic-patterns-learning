/* Agentic Design Patterns · 交互逻辑 */
(function () {
  'use strict';

  const DATA = window.DATA || [];
  const STORE_KEY = 'agentic-patterns-progress-v1';
  const REPO = 'https://github.com/evoiz/Agentic-Design-Patterns';
  const TOTAL = DATA.length;

  const PARTS = [
    { id: 1, name: '核心模式', en: 'Core Patterns', desc: '从顺序分解到多智能体协作，掌握智能体设计的七块基石。' },
    { id: 2, name: '进阶模式', en: 'Advanced Patterns', desc: '让智能体拥有记忆、学习能力与标准化接口。' },
    { id: 3, name: '生产模式', en: 'Production Patterns', desc: '面向真实部署的容错、人工介入与知识检索。' },
    { id: 4, name: '企业模式', en: 'Enterprise Patterns', desc: '跨系统协作、治理、评估与自主探索。' },
    { id: 5, name: '附录专题', en: 'Appendices', desc: '提示技术、环境交互、框架选型与编码智能体。' }
  ];

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function announce(text) {
    const node = $('#announcer');
    if (!node) return;
    node.textContent = '';
    setTimeout(() => { node.textContent = text; }, 40);
  }

  /* ---------- 本地状态 ---------- */
  function defaultState() {
    return { completed: [], scores: {}, notes: {}, bookmarks: [], last: null };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        scores: parsed.scores && typeof parsed.scores === 'object' ? parsed.scores : {},
        notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {}
      });
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 无痕模式忽略 */ }
  }

  function keyOf(item) { return String(item.id); }
  function getChapter(ref) { return DATA.find(d => String(d.id) === String(ref) || d.num === String(ref)); }
  function isDone(item) { return state.completed.indexOf(keyOf(item)) !== -1; }
  function isBookmarked(item) { return state.bookmarks.indexOf(keyOf(item)) !== -1; }
  function partOf(id) { return PARTS.find(p => p.id === id) || PARTS[0]; }

  function toggleDone(item) {
    const key = keyOf(item);
    const idx = state.completed.indexOf(key);
    if (idx === -1) state.completed.push(key); else state.completed.splice(idx, 1);
    saveState();
    updateChrome();
    announce(idx === -1 ? '已标记为完成' : '已取消完成标记');
    return idx === -1;
  }

  function toggleBookmark(item) {
    const key = keyOf(item);
    const idx = state.bookmarks.indexOf(key);
    if (idx === -1) state.bookmarks.push(key); else state.bookmarks.splice(idx, 1);
    saveState();
    announce(idx === -1 ? '已加入收藏' : '已取消收藏');
    return idx === -1;
  }

  function percent() { return Math.round(state.completed.length / TOTAL * 100); }

  function nextChapter() {
    const pending = DATA.find(d => !isDone(d));
    return pending || DATA[0];
  }

  /* ---------- 阅读宽度 ---------- */
  const WIDTH_KEY = 'agentic-patterns-reading-width';
  const DEFAULT_WIDTH = 1080;
  let readingWidth = DEFAULT_WIDTH;
  try {
    const stored = Number(localStorage.getItem(WIDTH_KEY));
    if (stored >= 720 && stored <= 1440) readingWidth = stored;
  } catch (e) { /* 无痕模式忽略 */ }

  function applyReadingWidth(px, persist) {
    const value = Math.min(1440, Math.max(720, Math.round(px / 4) * 4));
    readingWidth = value;
    document.documentElement.style.setProperty('--maxw', value + 'px');
    document.documentElement.dataset.reading = value < 900 ? 'narrow' : 'wide';
    const handle = $('#reading-resizer');
    if (handle) handle.setAttribute('aria-valuenow', String(value));
    const slider = $('#width-slider');
    if (slider) { slider.value = value; slider.setAttribute('aria-valuetext', value + ' 像素'); }
    const label = $('#width-value');
    if (label) label.textContent = value + 'px';
    if (persist) {
      try { localStorage.setItem(WIDTH_KEY, String(value)); } catch (e) { /* 忽略 */ }
    }
  }
  applyReadingWidth(readingWidth, false);

  function mountResizer() {
    const main = $('#main');
    const el = document.createElement('div');
    el.id = 'reading-resizer';
    el.className = 'reading-resizer';
    el.setAttribute('role', 'separator');
    el.setAttribute('aria-orientation', 'vertical');
    el.setAttribute('aria-label', '拖动调整内容区宽度，左右方向键也可调整');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-valuemin', '720');
    el.setAttribute('aria-valuemax', '1440');
    el.setAttribute('aria-valuenow', String(readingWidth));
    el.innerHTML = '<span class="resizer-tip" aria-hidden="true"></span>';
    main.appendChild(el);
    const tip = $('.resizer-tip', el);
    let startX = 0;
    let startW = 0;
    let dragging = false;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dragging = true;
      startX = e.clientX;
      startW = readingWidth;
      el.setPointerCapture(e.pointerId);
      document.body.classList.add('resizing');
      el.classList.add('active');
      tip.textContent = readingWidth + 'px';
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      applyReadingWidth(startW + (e.clientX - startX), false);
      tip.textContent = readingWidth + 'px';
    });
    const finish = () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove('resizing');
      el.classList.remove('active');
      applyReadingWidth(readingWidth, true);
      announce('阅读宽度 ' + readingWidth + ' 像素');
    };
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);
    el.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = readingWidth + 40;
      else if (e.key === 'ArrowLeft') next = readingWidth - 40;
      else if (e.key === 'Home') next = DEFAULT_WIDTH;
      if (next !== null) {
        e.preventDefault();
        applyReadingWidth(next, true);
        tip.textContent = readingWidth + 'px';
        announce('阅读宽度 ' + readingWidth + ' 像素');
      }
    });
  }

  /* ---------- 路由 ---------- */
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const questionAt = raw.indexOf('?');
    const path = questionAt === -1 ? raw : raw.slice(0, questionAt);
    const query = questionAt === -1 ? '' : raw.slice(questionAt + 1);
    const seg = path.split('/').filter(Boolean);
    return { page: seg[0] || 'home', param: seg[1] || '', query: new URLSearchParams(query) };
  }

  function hrefChapter(item) { return '#/chapter/' + encodeURIComponent(item.num); }
  function hrefQuiz(item) { return '#/quiz/' + encodeURIComponent(item.num); }

  let mapFilter = 'all';
  let quizState = null;

  function updateNav(route) {
    let active = route.page;
    if (route.page === 'chapter') active = 'path';
    if (route.page === 'quiz' && route.param) active = 'quiz';
    if (route.page === 'search') active = '';
    $$('.side-nav a').forEach(a => {
      if (a.dataset.nav === active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    closeNav();
  }

  function updateChrome() {
    const pct = percent();
    $('#side-percent').textContent = pct + '%';
    $('#side-bar').value = state.completed.length;
    $('#top-count').textContent = state.completed.length + ' / ' + TOTAL + ' 已完成';
    const next = nextChapter();
    $('#side-summary').textContent = state.completed.length === TOTAL
      ? '全部完成，回顾一下笔记吧'
      : '已完成 ' + state.completed.length + ' / ' + TOTAL + ' 个主题';
    $('#side-continue').href = hrefChapter(next);
    $('#side-continue').innerHTML = (state.completed.length ? '继续：' + esc(next.title) : '从第 1 章开始') + ' <svg aria-hidden="true"><use href="#i-right"/></svg>';
  }

  function closeNav() {
    $('#sidebar').classList.remove('open');
    const btn = $('#menu-btn');
    btn.setAttribute('aria-expanded', 'false');
    const bd = $('.backdrop');
    if (bd) bd.remove();
  }

  /* ---------- 可视化 ---------- */
  const LAYOUTS = {
    chain:   { nodes: [[20,102,150,56],[190,102,150,56],[360,102,150,56],[530,102,150,56],[700,102,150,56]], edges: [[0,1],[1,2],[2,3],[3,4]] },
    route:   { nodes: [[20,102,130,56],[205,102,150,64],[500,20,170,52],[500,102,170,52],[500,184,170,52]], edges: [[0,1],[1,2],[1,3],[1,4]], accent: [1] },
    parallel:{ nodes: [[20,102,120,56],[185,102,130,56],[400,40,160,54],[400,160,160,54],[660,102,160,60]], edges: [[0,1],[1,2],[1,3],[2,4],[3,4]] },
    loop:    { nodes: [[30,110,140,56],[240,24,150,54],[500,24,150,54],[500,182,150,54],[240,182,150,54]], edges: [[0,1],[1,2],[2,3],[3,4],[3,1]], accent: [3] },
    tool:    { nodes: [[20,110,130,56],[200,110,130,56],[410,24,160,56],[410,188,160,56],[670,110,160,56]], edges: [[0,1],[1,2],[1,3],[2,4],[3,4]], accent: [2,3] },
    plan:    { nodes: [[20,110,120,56],[180,110,130,56],[350,110,130,56],[520,110,140,56],[710,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4],[3,1]], accent: [1] },
    multi:   { nodes: [[20,110,130,56],[250,24,150,54],[250,110,150,54],[250,196,150,54],[560,110,170,64]], edges: [[0,1],[0,2],[0,3],[1,4],[2,4],[3,4]], accent: [4] },
    memory:  { nodes: [[20,110,120,56],[180,110,130,56],[370,24,150,56],[580,24,150,56],[470,190,180,56]], edges: [[0,1],[1,2],[2,3],[3,4],[4,1]], accent: [3] },
    mcp:     { nodes: [[20,110,120,56],[180,110,120,56],[340,110,150,56],[530,110,120,56],[690,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4]], accent: [2] },
    goal:    { nodes: [[20,110,130,56],[195,110,130,56],[370,110,130,56],[545,110,130,56],[720,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4],[3,1]], accent: [3] },
    recover: { nodes: [[20,110,120,56],[185,30,150,54],[185,190,150,54],[420,110,160,56],[650,110,160,56]], edges: [[0,1],[0,2],[1,3],[2,3],[3,4]], accent: [1,2] },
    hitl:    { nodes: [[20,110,120,56],[180,110,130,56],[370,24,150,56],[580,24,150,56],[470,190,190,56]], edges: [[0,1],[1,2],[2,3],[3,4],[2,4]], accent: [3] },
    rag:     { nodes: [[20,110,130,56],[195,110,130,56],[370,110,130,56],[545,110,130,56],[720,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4]], accent: [2] },
    a2a:     { nodes: [[20,110,120,56],[200,110,130,56],[385,110,130,56],[570,110,130,56],[755,110,120,56]], edges: [[0,1],[1,2],[2,3],[3,4]], accent: [0,4] },
    resource:{ nodes: [[20,110,130,56],[195,110,130,56],[370,110,130,56],[545,110,130,56],[720,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4]], accent: [2] },
    reason:  { nodes: [[30,110,140,56],[240,24,150,54],[500,24,150,54],[500,182,150,54],[240,182,150,54]], edges: [[0,1],[1,2],[2,3],[3,1],[2,4]], accent: [2] },
    guard:   { nodes: [[20,110,130,56],[195,110,130,56],[370,110,130,56],[545,110,130,56],[720,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4]], accent: [1,3] },
    eval:    { nodes: [[20,110,130,56],[195,110,130,56],[370,110,130,56],[545,110,130,56],[720,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4]], accent: [4] },
    priority:{ nodes: [[20,110,130,56],[195,110,130,56],[370,110,130,56],[545,110,130,56],[720,110,150,56]], edges: [[0,1],[1,2],[2,3],[3,4]], accent: [1] },
    explore: { nodes: [[30,110,140,56],[240,24,150,54],[500,24,150,54],[500,182,150,54],[240,182,150,54]], edges: [[0,1],[1,2],[2,3],[3,4],[4,1]], accent: [3] },
    hub:     { nodes: [[20,110,130,56],[250,24,150,54],[250,110,150,54],[250,196,150,54],[560,110,180,64]], edges: [[0,1],[0,2],[0,3],[1,4],[2,4],[3,4]], accent: [4] }
  };

  function wrapLabel(text, max) {
    const chars = Array.from(String(text));
    if (chars.length <= max) return [String(text)];
    const lines = [];
    for (let i = 0; i < chars.length; i += max) lines.push(chars.slice(i, i + max).join(''));
    return lines.slice(0, 2);
  }

  function renderDiagram(item) {
    const layout = LAYOUTS[item.diagram] || LAYOUTS.chain;
    const accent = layout.accent || [];
    const edgePaths = layout.edges.map((pair) => {
      const a = layout.nodes[pair[0]];
      const b = layout.nodes[pair[1]];
      const backward = b[0] < a[0];
      let d;
      if (backward) {
        d = `M ${a[0] + a[2] / 2} ${a[1] + a[3]} C ${a[0] + a[2] / 2} ${a[1] + a[3] + 44}, ${b[0] + b[2] / 2} ${b[1] + b[3] + 44}, ${b[0] + b[2] / 2} ${b[1] + b[3]}`;
      } else {
        d = `M ${a[0] + a[2]} ${a[1] + a[3] / 2} L ${b[0] - 6} ${b[1] + b[3] / 2}`;
      }
      return `<path class="dedge${backward ? ' dashed' : ''}" d="${d}" marker-end="url(#arrow)"/>`;
    }).join('');

    const nodes = layout.nodes.map((n, i) => {
      const [x, y, w, h] = n;
      const lines = wrapLabel(item.steps[i] || ('步骤 ' + (i + 1)), 7);
      const startY = y + h / 2 - (lines.length - 1) * 8 + 5;
      const tspans = lines.map((line, k) => `<tspan x="${x + w / 2}" dy="${k === 0 ? 0 : 16}">${esc(line)}</tspan>`).join('');
      const cls = 'dnode' + (i === 0 ? ' active' : '') + (accent.indexOf(i) !== -1 ? ' key' : '');
      return `<g class="${cls}" data-step="${i}" tabindex="0" role="button" aria-label="步骤 ${i + 1}：${esc(item.steps[i])}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>
        <text x="${x + w / 2}" y="${startY}" text-anchor="middle">${tspans}</text>
      </g>`;
    }).join('');

    return `<svg viewBox="0 0 900 260" role="img" aria-labelledby="diagram-title-${esc(item.num)}">
      <title id="diagram-title-${esc(item.num)}">${esc(item.title)}模式流程图，共 ${layout.nodes.length} 个步骤</title>
      <defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 z" fill="var(--line-strong)"/></marker></defs>
      ${edgePaths}${nodes}
    </svg>`;
  }

  function heroArt() {
    const nodes = [
      [300, 42, '提示链'], [470, 42, '路由'], [640, 42, '反思'],
      [180, 130, '工具'], [350, 130, '记忆'], [520, 130, '规划'], [690, 130, 'RAG'],
      [260, 218, '多智能体'], [470, 218, '护栏'], [660, 218, '评估']
    ];
    const edges = [[0,1],[1,2],[0,3],[0,4],[1,5],[2,6],[3,7],[4,5],[5,6],[5,9],[6,8],[7,8],[8,9]];
    const lines = edges.map(([a, b]) => {
      const p = nodes[a], q = nodes[b];
      return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#bfd3ff" stroke-width="1.5"/>`;
    }).join('');
    const dots = nodes.map(([x, y, label], i) => {
      const main = i === 4 || i === 5;
      return `<g><circle cx="${x}" cy="${y}" r="${main ? 17 : 12}" fill="${main ? '#2563eb' : '#fff'}" stroke="#2563eb" stroke-width="1.6"/><text x="${x}" y="${y + (main ? 34 : 28)}" text-anchor="middle" font-size="12" fill="#6b6b73" font-family="var(--font)">${esc(label)}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 860 270" role="img" aria-label="智能体设计模式关系网络示意图"><title>智能体设计模式关系网络</title>${lines}${dots}</svg>`;
  }

  /* ---------- 页面 ---------- */
  function pageHome() {
    const parts = PARTS.map(part => {
      const items = DATA.filter(d => d.part === part.id);
      const done = items.filter(isDone).length;
      const chips = items.map(d => `<a class="chapter-chip${isDone(d) ? ' done' : ''}" href="${hrefChapter(d)}">${esc(d.num)} ${esc(d.title)}</a>`).join('');
      return `<article class="card part-card">
        <div class="part-top"><span class="part-num">0${part.id}</span><span class="badge">${items.length} 个主题</span></div>
        <div><h3>${esc(part.name)} <span class="muted" style="font-size:12px;font-weight:400">${esc(part.en)}</span></h3><p>${esc(part.desc)}</p></div>
        <div class="chapter-chips">${chips}</div>
        <div class="part-bar"><progress max="${items.length}" value="${done}" aria-label="${esc(part.name)}完成进度"></progress><span>${done}/${items.length}</span></div>
      </article>`;
    }).join('');

    const next = nextChapter();
    const resume = state.completed.length
      ? `<article class="card"><div class="chapter-card-top"><span class="eyebrow">继续学习</span><span class="badge badge-accent">第 ${esc(next.num)} 个待完成</span></div><h3 style="margin:8px 0 4px;font-size:20px">${esc(next.title)} <span class="muted" style="font-size:14px;font-weight:400">${esc(next.en)}</span></h3><p class="muted" style="font-size:14px">${esc(next.summary)}</p><p style="margin-top:16px"><a class="btn btn-accent" href="${hrefChapter(next)}">继续学习 <svg aria-hidden="true"><use href="#i-right"/></svg></a></p></article>`
      : `<article class="card"><span class="eyebrow">推荐起点</span><h3 style="margin:8px 0 4px;font-size:20px">从「提示链」开始</h3><p class="muted" style="font-size:14px">按顺序完成 7 个核心模式，再进入进阶与生产主题；每章约 20–30 分钟，附随堂测验。</p><p style="margin-top:16px"><a class="btn btn-accent" href="#/chapter/1">开始第 1 章 <svg aria-hidden="true"><use href="#i-right"/></svg></a></p></article>`;

    const quizDone = Object.keys(state.scores).length;
    return `
      <div class="hero">
        <div>
          <p class="eyebrow">21 章正文 · 7 篇附录 · 原创交互精讲</p>
          <h1>把智能体设计模式<br><em>学懂、会用、能讲清</em></h1>
          <p class="lede">围绕 Antonio Gulli 同名著作的章节结构，逐章拆解核心思路、模式流程与常见误区，用测验和笔记把知识真正留下来。</p>
          <div class="hero-actions">
            <a class="btn btn-accent" href="#/path">开始学习路线 <svg aria-hidden="true"><use href="#i-right"/></svg></a>
            <a class="btn btn-ghost" href="#/map">浏览模式图谱</a>
          </div>
        </div>
        <div class="hero-art">${heroArt()}</div>
      </div>
      <section class="section">
        <div class="stat-grid">
          <div class="stat"><strong>${TOTAL}</strong><span>个主题（21 章 + 7 附录）</span></div>
          <div class="stat"><strong>${DATA.reduce((a, d) => a + d.quiz.length, 0)}</strong><span>道随堂测验题</span></div>
          <div class="stat"><strong>4</strong><span>个递进学习阶段</span></div>
          <div class="stat"><strong>${state.completed.length}</strong><span>个已完成主题</span></div>
        </div>
      </section>
      <section class="section"><div class="section-head"><h2>你的学习</h2><span>进度保存在本机浏览器</span></div>${resume}</section>
      <section class="section"><div class="section-head"><h2>学习路线</h2><span>已测验 ${quizDone} 个主题</span></div><div class="part-grid">${parts}</div></section>`;
  }

  function pagePath() {
    const list = PARTS.map(part => {
      const items = DATA.filter(d => d.part === part.id);
      const rows = items.map(d => {
        const status = isDone(d) ? '<span class="badge badge-success">已完成</span>' : '<span class="badge">未开始</span>';
        return `<div class="progress-row">
          <div><strong style="font-size:14px">${esc(d.num)} ${esc(d.title)}</strong><div class="muted" style="font-size:12px">${esc(d.en)}</div></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${status}<span class="badge">${esc(d.level)}</span><a class="btn btn-sm btn-ghost" href="${hrefChapter(d)}">${isDone(d) ? '复习' : '学习'}</a></div>
          <div class="num">${esc(d.minutes)} 分</div>
        </div>`;
      }).join('');
      const done = items.filter(isDone).length;
      return `<section class="block"><div class="section-head"><h2>${esc(part.name)} <span class="muted" style="font-size:14px;font-weight:400">${esc(part.en)}</span></h2><span>${done}/${items.length} 完成</span></div>
        <div class="card" style="padding:8px 20px">${rows}</div></section>`;
    }).join('');
    return `<div class="page-head"><p class="eyebrow">Learning Path</p><h1>学习路线</h1><p class="lede">四段递进的学习路径：先打基础，再进进阶与生产主题，最后掌握企业级模式与附录专题。点击任意主题进入精讲与测验。</p></div>${list}`;
  }

  function pageMap() {
    const filters = [['all','全部'],[1,'核心'],[2,'进阶'],[3,'生产'],[4,'企业'],[5,'附录']];
    const filterHtml = filters.map(([val, label]) => `<button type="button" class="filter-btn" data-filter="${val}" aria-pressed="${String(mapFilter) === String(val)}">${label}</button>`).join('');
    const shown = mapFilter === 'all' ? DATA : DATA.filter(d => d.part === Number(mapFilter));
    const groups = PARTS.filter(p => shown.some(d => d.part === p.id)).map(part => {
      const cards = shown.filter(d => d.part === part.id).map(d => `
        <article class="card chapter-card">
          <div class="chapter-card-top"><span class="chapter-num">${esc(d.num)}</span>${isDone(d) ? '<span class="badge badge-success">已学</span>' : ''}</div>
          <h3><a class="card-link" href="${hrefChapter(d)}">${esc(d.title)}</a></h3>
          <p class="chapter-en">${esc(d.en)}</p>
          <p class="chapter-summary">${esc(d.summary)}</p>
          <div class="chapter-meta"><span class="badge">${esc(d.level)}</span><span>${d.quiz.length} 题</span></div>
        </article>`).join('');
      return `<section class="block"><div class="section-head"><h2>${esc(part.name)}</h2><span>${shown.filter(d => d.part === part.id).length} 个主题</span></div><div class="chapter-grid">${cards}</div></section>`;
    }).join('');
    return `<div class="page-head"><p class="eyebrow">Pattern Map</p><h1>模式图谱</h1><p class="lede">28 个主题一图总览。点击卡片查看核心思路、流程图与随堂测验；点节点可按阶段筛选。</p></div>
      <div class="filters" role="group" aria-label="按阶段筛选">${filterHtml}</div>${groups}`;
  }

  function pageQuizIndex() {
    const items = DATA.map(d => {
      const s = state.scores[keyOf(d)];
      const best = s ? `${s.best}/${s.total}` : '未测验';
      return `<article class="card quiz-item">
        <div class="chapter-card-top"><span class="chapter-num">${esc(d.num)}</span><span class="badge ${s ? 'badge-accent' : ''}">${best}</span></div>
        <h3 style="margin:0;font-size:16px">${esc(d.title)}</h3>
        <p class="chapter-en">${esc(d.en)} · ${d.quiz.length} 道题</p>
        <p class="chapter-summary">${esc(d.summary)}</p>
        <a class="btn btn-sm btn-ghost" href="${hrefQuiz(d)}">${s ? '再测一次' : '开始测验'} <svg aria-hidden="true"><use href="#i-right"/></svg></a>
      </article>`;
    }).join('');
    return `<div class="page-head"><p class="eyebrow">Quiz Center</p><h1>随堂测验</h1><p class="lede">每个主题配 3 道概念题，答完立即显示解析。最好成绩会保存在本机，方便你回头复习薄弱环节。</p></div><div class="quiz-list">${items}</div>`;
  }

  function pageQuiz(item) {
    const bank = item.quiz;
    if (!quizState || quizState.id !== keyOf(item)) {
      quizState = { id: keyOf(item), index: 0, answers: [], selected: null, revealed: false, finished: false };
    }
    let body;
    if (quizState.finished) {
      const score = quizState.answers.filter((a, i) => a === bank[i].answer).length;
      body = `<div class="quiz-result">
        <strong>${score} / ${bank.length}</strong>
        <p>${score === bank.length ? '全部答对，概念掌握得很扎实。' : score >= 2 ? '基本掌握了，错的题再看一遍解析。' : '建议回到本章精讲，重点看「核心思路」和「关键概念」。'}</p>
        <div class="quiz-actions" style="justify-content:center;margin-top:20px">
          <button type="button" class="btn btn-accent" data-quiz="retry">重新测验</button>
          <a class="btn btn-ghost" href="${hrefChapter(item)}">回看本章</a>
        </div>
      </div>`;
    } else {
      const i = quizState.index;
      const q = bank[i];
      const options = q.options.map((opt, oi) => {
        let cls = 'quiz-option';
        if (quizState.revealed) {
          if (oi === q.answer) cls += ' correct';
          else if (oi === quizState.selected) cls += ' wrong';
        }
        return `<label class="${cls}">
          <input type="radio" name="answer" value="${oi}" ${quizState.selected === oi ? 'checked' : ''} ${quizState.revealed ? 'disabled' : ''}>
          <span>${esc(opt)}</span>
        </label>`;
      }).join('');
      const feedback = quizState.revealed
        ? `<div class="quiz-feedback ${quizState.selected === q.answer ? 'good' : 'bad'}" role="status">
             <strong>${quizState.selected === q.answer ? '回答正确' : '再想想'} · 正确答案：${String.fromCharCode(65 + q.answer)}</strong>${esc(q.explain)}
           </div>` : '';
      const actions = quizState.revealed
        ? `<button type="button" class="btn btn-accent" data-quiz="next">${i === bank.length - 1 ? '查看成绩' : '下一题'} <svg aria-hidden="true"><use href="#i-right"/></svg></button>`
        : `<button type="submit" class="btn btn-accent">提交答案</button>`;
      body = `<form id="quiz-form" novalidate>
        <div class="quiz-progress"><span>第 ${i + 1} 题 / 共 ${bank.length} 题</span><span>${esc(item.title)}</span></div>
        <progress max="${bank.length}" value="${i}" aria-label="测验进度"></progress>
        <h2 class="quiz-question">${esc(q.q)}</h2>
        <fieldset class="quiz-options"><legend>选择一个答案</legend>${options}</fieldset>
        ${feedback}
        <div class="quiz-actions">${actions}<button type="button" class="btn btn-ghost" data-quiz="skip">跳过本题</button></div>
      </form>`;
    }
    return `<div class="page-head"><p class="eyebrow">Quiz · ${esc(item.num)} ${esc(item.title)}</p><h1>随堂测验</h1><p class="lede">${esc(item.summary)}</p></div><div class="quiz-card" id="quiz-root">${body}</div>`;
  }

  function pageChapter(item) {
    const objectives = item.objectives.map(o => `<li><svg aria-hidden="true"><use href="#i-check"/></svg><span>${esc(o)}</span></li>`).join('');
    const concepts = item.concepts.map(c => `<div class="concept"><strong>${esc(c.term)}</strong><p>${esc(c.desc)}</p></div>`).join('');
    const ideas = item.idea.map(p => `<p>${esc(p)}</p>`).join('');
    const pitfalls = item.pitfalls.map(p => `<li>${esc(p)}</li>`).join('');
    const idx = DATA.indexOf(item);
    const prev = DATA[idx - 1];
    const next = DATA[idx + 1];
    const note = state.notes[keyOf(item)] || '';
    const done = isDone(item);
    const bookmarked = isBookmarked(item);
    const score = state.scores[keyOf(item)];
    const notebookUrl = item.notebook ? REPO + '/blob/main/chapter_notebooks/' + encodeURIComponent(item.notebook) : REPO;

    return `
      <nav class="crumbs" aria-label="面包屑"><a href="#/home">总览</a><span>/</span><a href="#/path">学习路线</a><span>/</span><span>${esc(partOf(item.part).name)}</span><span>/</span><span>${esc(item.num)}</span></nav>
      <h1 class="detail-title">${esc(item.title)}</h1>
      <p class="detail-en">${esc(item.en)}</p>
      <div class="detail-badges">
        <span class="badge badge-accent">${esc(partOf(item.part).name)}</span>
        <span class="badge">${esc(item.level)}</span>
        <span class="badge"><svg aria-hidden="true" style="width:12px;height:12px"><use href="#i-clock"/></svg> 约 ${item.minutes} 分钟</span>
        ${done ? '<span class="badge badge-success">已完成</span>' : ''}
        ${score ? `<span class="badge badge-warn">测验 ${score.best}/${score.total}</span>` : ''}
      </div>
      <div class="detail-grid">
        <div class="detail-main">
          <section class="block" id="sec-idea" style="margin-top:0"><h2>核心思路</h2><div class="prose">${ideas}</div></section>
          <section class="block" id="sec-objectives"><h2>学完你能做到</h2><ul class="objectives">${objectives}</ul></section>
          <section class="block" id="sec-diagram"><h2>模式流程图</h2><div class="diagram-card"><div class="diagram-canvas">${renderDiagram(item)}</div><div class="diagram-caption" id="diagram-caption"><b>步骤 1 · ${esc(item.steps[0])}</b><span>${esc(item.stepDesc[0])}</span></div></div></section>
          <section class="block" id="sec-concepts"><h2>关键概念</h2><div class="concept-grid">${concepts}</div></section>
          <section class="block" id="sec-code"><h2>代码骨架</h2><div class="code-card"><div class="code-head"><span>${esc(item.codeTitle)}</span><button type="button" class="copy-btn" data-copy><svg aria-hidden="true"><use href="#i-copy"/></svg>复制</button></div><pre><code>${esc(item.code)}</code></pre></div></section>
          <section class="block" id="sec-pitfalls"><h2>常见误区</h2><ul class="pitfalls">${pitfalls}</ul></section>
          <section class="block" id="sec-quiz"><h2>随堂测验</h2><p class="muted" style="font-size:14px;margin:0 0 16px">${item.quiz.length} 道题，答完立即显示解析。</p><a class="btn btn-accent" href="${hrefQuiz(item)}">开始测验 <svg aria-hidden="true"><use href="#i-right"/></svg></a></section>
          ${deepBlock(item)}
          <section class="block" id="sec-lab"><h2>交互实验室</h2><p class="muted" style="font-size:14px;margin:0 0 16px">改代码、改输入，直接看这个模式的控制流如何运转。</p>${labWidget(item)}</section>
          <div class="detail-nav">
            ${prev ? `<a class="btn btn-ghost" href="${hrefChapter(prev)}"><svg aria-hidden="true"><use href="#i-left"/></svg> ${esc(prev.num)} ${esc(prev.title)}</a>` : '<span></span>'}
            ${next ? `<a class="btn btn-ghost" href="${hrefChapter(next)}">${esc(next.num)} ${esc(next.title)} <svg aria-hidden="true"><use href="#i-right"/></svg></a>` : '<span></span>'}
          </div>
        </div>
        <aside class="detail-side" aria-label="本章辅助信息">
          <div class="side-box"><h2>本页内容</h2><ul class="toc">
            <li><button type="button" class="toc-btn" data-target="sec-idea">核心思路</button></li>
            <li><button type="button" class="toc-btn" data-target="sec-objectives">学完你能做到</button></li>
            <li><button type="button" class="toc-btn" data-target="sec-diagram">模式流程图</button></li>
            <li><button type="button" class="toc-btn" data-target="sec-concepts">关键概念</button></li>
            <li><button type="button" class="toc-btn" data-target="sec-code">代码骨架</button></li>
            <li><button type="button" class="toc-btn" data-target="sec-pitfalls">常见误区</button></li>
            <li><button type="button" class="toc-btn" data-target="sec-quiz">随堂测验</button></li>
            ${window.DEEP && window.DEEP[keyOf(item)] ? '<li><button type="button" class="toc-btn" data-target="sec-deep">原书精读</button></li>' : ''}
            <li><button type="button" class="toc-btn" data-target="sec-lab">交互实验室</button></li>
          </ul></div>
          <div class="side-box"><h2>学习动作</h2><div class="side-action">
            <button type="button" class="btn ${done ? 'btn-ghost' : 'btn-accent'}" data-done="${esc(item.num)}">${done ? '✓ 已完成 · 点击取消' : '标记为已完成'}</button>
            <button type="button" class="btn btn-ghost" data-bookmark="${esc(item.num)}" aria-pressed="${bookmarked}"><svg aria-hidden="true" style="width:15px;height:15px"><use href="#i-bookmark"/></svg>${bookmarked ? '已收藏' : '收藏本章'}</button>
            <a class="btn btn-ghost" href="${notebookUrl}" target="_blank" rel="noopener noreferrer">原始资料 <svg aria-hidden="true"><use href="#i-external"/></svg></a>
          </div></div>
          <div class="side-box"><h2 id="note-heading">我的笔记 · 自动保存</h2><textarea class="note-area" id="note-area" aria-labelledby="note-heading" placeholder="写下你的理解、疑问或实践计划…">${esc(note)}</textarea><div class="note-status" id="note-status" aria-live="polite"></div></div>
        </aside>
      </div>`;
  }

  function pageProgress() {
    const pct = percent();
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const dash = (pct / 100) * circumference;
    const rows = PARTS.map(part => {
      const items = DATA.filter(d => d.part === part.id);
      const done = items.filter(isDone).length;
      return `<div class="progress-row"><span>${esc(part.name)}</span><progress max="${items.length}" value="${done}" aria-label="${esc(part.name)}完成进度"></progress><span class="num">${done}/${items.length}</span></div>`;
    }).join('');
    const quizTaken = Object.keys(state.scores).length;
    const perfect = Object.values(state.scores).filter(s => s.best === s.total).length;
    const achievements = [
      [state.completed.length >= 1, '启程者', '完成第一个主题'],
      [state.completed.length >= 7, '基础扎实', '完成核心模式'],
      [state.completed.length >= 14, '进阶在望', '完成 14 个主题'],
      [state.completed.length === TOTAL, '全书通关', '完成全部主题'],
      [quizTaken >= 1, '敢于自测', '完成一次测验'],
      [perfect >= 5, '概念高手', '5 次满分测验'],
      [state.bookmarks.length >= 3, '收藏家', '收藏 3 个主题']
    ].map(([unlocked, name, desc]) => `<span class="achievement ${unlocked ? '' : 'locked'}"><svg aria-hidden="true"><use href="#i-${unlocked ? 'check' : 'bookmark'}"/></svg>${esc(name)} · ${esc(desc)}</span>`).join('');
    return `<div class="page-head"><p class="eyebrow">Your Progress</p><h1>学习进度</h1><p class="lede">进度、成绩与笔记只保存在当前浏览器中。换设备或清理数据前，请自行备份。</p></div>
      <div class="progress-hero">
        <div class="stat-grid">
          <div class="stat"><strong>${state.completed.length}</strong><span>已完成主题 / ${TOTAL}</span></div>
          <div class="stat"><strong>${quizTaken}</strong><span>已测验主题</span></div>
          <div class="stat"><strong>${perfect}</strong><span>满分测验次数</span></div>
          <div class="stat"><strong>${state.bookmarks.length}</strong><span>收藏主题</span></div>
        </div>
        <div class="card">
          <svg class="ring" viewBox="0 0 132 132" role="img" aria-label="${pct}% 完成">
            <title>总体完成度 ${pct}%</title>
            <circle cx="66" cy="66" r="${radius}" fill="none" stroke="var(--surface-3)" stroke-width="12"/>
            <circle cx="66" cy="66" r="${radius}" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${dash} ${circumference}" transform="rotate(-90 66 66)"/>
            <text x="66" y="72" text-anchor="middle" font-size="28" font-weight="600" fill="var(--text)" font-family="var(--font)">${pct}%</text>
          </svg>
          <strong style="font-size:16px">总体完成度</strong>
          <span class="muted" style="font-size:12px">${state.completed.length} / ${TOTAL} 个主题</span>
        </div>
      </div>
      <section class="block"><div class="section-head"><h2>各阶段进度</h2><span>按学习路线统计</span></div><div class="card" style="padding:8px 20px">${rows}</div></section>
      <section class="block"><div class="section-head"><h2>学习徽章</h2><span>随进度自动解锁</span></div><div class="badge-grid">${achievements}</div></section>
      <section class="block"><div class="section-head"><h2>阅读宽度</h2><span>也可拖动正文右边缘调整</span></div><div class="card resizer-setting">
        <label for="width-slider">内容区宽度 <strong id="width-value">${readingWidth}px</strong></label>
        <input type="range" id="width-slider" min="720" max="1440" step="40" value="${readingWidth}" aria-valuetext="${readingWidth} 像素">
        <button type="button" class="btn btn-sm btn-ghost" id="width-reset">恢复默认</button>
      </div></section>
      <section class="block"><div class="section-head"><h2>数据管理</h2><span>本机存储</span></div><div class="card"><p class="muted" style="font-size:14px;margin:0 0 16px">重置将清除所有完成记录、测验成绩、笔记与收藏，且不可恢复。</p><button type="button" class="btn btn-danger" id="reset-btn">重置全部进度</button></div></section>`;
  }

  function pageSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) return `<div class="page-head"><p class="eyebrow">Search</p><h1>搜索</h1><p class="lede">输入章节名、英文原名或概念关键词开始搜索。</p></div><div class="empty">例如：反思、RAG、路由、memory</div>`;
    const hits = DATA.filter(d => {
      const hay = [d.num, d.title, d.en, d.summary, d.level].concat(d.tags, d.concepts.map(c => c.term)).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    const list = hits.length ? `<div class="result-list">${hits.map(d => `<article class="card result-item">
      <div><h3><a href="${hrefChapter(d)}">${esc(d.num)} ${esc(d.title)}</a></h3><p>${esc(d.en)} · ${esc(d.summary)}</p></div>
      <a class="btn btn-sm btn-ghost" href="${hrefQuiz(d)}">去测验</a>
    </article>`).join('')}</div>` : `<div class="empty">没有找到与「${esc(query)}」相关的主题，试试别的关键词。</div>`;
    return `<div class="page-head"><p class="eyebrow">Search</p><h1>搜索结果</h1><p class="lede">关键词「${esc(query)}」· 找到 ${hits.length} 个主题。</p></div>${list}`;
  }

  /* ---------- 原书精读 ---------- */
  function splitHeading(text) {
    const match = /^(.*?)[（(](.*?)[）)]$/.exec(String(text || ''));
    return match ? { zh: match[1].trim(), en: match[2].trim() } : { zh: String(text || ''), en: '' };
  }

  function splitSentences(raw) {
    const result = [];
    let buffer = '';
    let depth = 0;
    for (let i = 0; i < raw.length; i += 1) {
      const ch = raw[i];
      if (ch === '「' || ch === '『' || ch === '（') depth += 1;
      if (ch === '」' || ch === '』' || ch === '）') depth = Math.max(0, depth - 1);
      buffer += ch;
      if (depth === 0 && /[。！？；]/.test(ch)) { result.push(buffer); buffer = ''; }
    }
    if (buffer.trim()) result.push(buffer);
    return result;
  }

  function proseParagraphs(text, target) {
    const limit = target || 120;
    const raw = String(text || '').replace(/\s+/g, ' ').trim();
    if (!raw) return [];
    const sentences = splitSentences(raw);
    const paragraphs = [];
    let buffer = '';
    const flush = () => {
      const value = buffer.trim();
      if (value) paragraphs.push(value);
      buffer = '';
    };
    sentences.forEach(sentence => {
      const piece = sentence.trim();
      if (!piece) return;
      if (piece.length > limit * 1.8) {
        let depth = 0;
        let clause = '';
        for (let i = 0; i < piece.length; i += 1) {
          const ch = piece[i];
          if (ch === '「' || ch === '『' || ch === '（') depth += 1;
          if (ch === '」' || ch === '』' || ch === '）') depth = Math.max(0, depth - 1);
          clause += ch;
          if (depth === 0 && /[，,]/.test(ch) && !/[」』）]/.test(piece[i - 1] || '')) {
            if ((buffer + clause).length > limit && buffer) flush();
            buffer += clause;
            clause = '';
          }
        }
        if (clause) {
          if ((buffer + clause).length > limit && buffer) flush();
          buffer += clause;
        }
        return;
      }
      if ((buffer + piece).length > limit && buffer) flush();
      buffer += piece;
    });
    flush();
    return paragraphs;
  }

  function proseHtml(text, target) {
    return proseParagraphs(text, target).map(p => {
      const marked = String(p).replace(/「[^」]+」/g, (quote) => {
        const words = (quote.match(/[A-Za-z]+/g) || []).length;
        return words >= 6 ? '\u0001' + quote + '\u0002' : quote;
      });
      const html = esc(marked)
        .replace(/\u0001/g, '<code class="quote-en">')
        .replace(/\u0002/g, '</code>');
      return `<p>${html}</p>`;
    }).join('');
  }

  function deepAcc(index, label, body, anchor) {
    return `<section class="deep-item" id="deep-${esc(anchor)}">
      <header class="deep-item-head"><span class="deep-item-no">${String(index).padStart(2, '0')}</span><h3>${esc(label)}</h3></header>
      <div class="deep-body">${body}</div>
    </section>`;
  }

  function deepQuizHtml(item, data) {
    return (data.deepQuiz || []).map((q, i) => `<div class="deep-q" data-deep-q="${i}">
      <span class="deep-q-no">Q${i + 1}</span>
      <p>${esc(q.q)}</p>
      <fieldset class="quiz-options"><legend>选择一个答案后提交</legend>
        ${q.options.map((opt, oi) => `<label class="quiz-option"><input type="radio" name="dq-${esc(item.num)}-${i}" value="${oi}"><span>${esc(opt)}</span></label>`).join('')}
      </fieldset>
      <button type="button" class="btn btn-sm btn-ghost" data-deep-submit="${i}">提交答案</button>
      <div class="deep-q-feedback" hidden></div>
    </div>`).join('');
  }

  function deepBlock(item) {
    const data = window.DEEP && window.DEEP[keyOf(item)];
    if (!data) return '';

    const sections = (data.sections || []).map((s, i) => {
      const h = splitHeading(s.heading);
      return `<article class="deep-chapter">
        <div class="deep-chapter-rail"><span class="deep-chapter-no">${String(i + 1).padStart(2, '0')}</span>${h.en ? `<span class="deep-chapter-en">${esc(h.en)}</span>` : ''}</div>
        <div class="deep-chapter-main"><h4>${esc(h.zh)}</h4>${proseHtml(s.body, 110)}</div>
      </article>`;
    }).join('');

    const ideas = (data.deepIdea || []).map((p, i) => `<article class="deep-argument"><span class="deep-argument-no">论点 ${String(i + 1).padStart(2, '0')}</span><div class="deep-argument-body">${proseHtml(p, 130)}</div></article>`).join('');

    const cases = '<div class="deep-case-grid">' + (data.useCases || []).map(c => `<article class="deep-case"><h4>${esc(c.title)}</h4>${proseHtml(c.detail, 110)}</article>`).join('') + '</div>';

    const trades = '<div class="deep-trade-list">' + (data.tradeoffs || []).map(t => `<div class="deep-trade"><span class="deep-trade-label">${esc(t.aspect)}</span><div class="deep-trade-body">${proseHtml(t.detail, 140)}</div></div>`).join('') + '</div>';

    const codes = (data.codeExamples || []).map((c, i) => `<article class="deep-code">
      <div class="deep-code-head"><span class="deep-code-no">示例 ${String(i + 1).padStart(2, '0')}</span><span class="badge badge-accent">${esc(c.framework)}</span><strong>${esc(c.title)}</strong></div>
      <div class="code-card"><pre><code>${esc(c.code)}</code></pre></div>
      <p class="deep-code-note">${esc(c.note)}</p>
    </article>`).join('');

    const pitfalls = '<ol class="deep-pitfalls">' + (data.pitfalls || []).map(p => `<li>${esc(p)}</li>`).join('') + '</ol>';

    const project = data.project ? `<div class="deep-project">
      <h4 class="deep-project-title">${esc(data.project.title)}</h4>
      ${proseHtml(data.project.brief, 140)}
      <div class="deep-project-grid">
        <div><h4>实施步骤</h4><ol class="project-steps">${(data.project.steps || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
        <div><h4>验收条件</h4><ul class="project-accept">${(data.project.acceptance || []).map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>
      </div>
    </div>` : '';

    const jumps = [
      ['deep-sections', '逐节精讲'], ['deep-ideas', '核心论证'], ['deep-cases', '实战用例'],
      ['deep-trades', '设计权衡'], ['deep-codes', '框架代码'], ['deep-pitfalls-list', '常见误区'],
      ['deep-quiz', '深度测验'], ['deep-project', '实战项目']
    ].map(([id, label]) => `<button type="button" class="deep-jump-btn" data-target="${id}">${label}</button>`).join('');

    return `<section class="block" id="sec-deep">
      <div class="deep-intro">
        <p class="eyebrow">From the Book · 原书精读</p>
        <h2>原书精读</h2>
        <p class="lede">依据原书 PDF 正文逐节整理的原创中文摘要；代码取自原书示例，深度题与实战项目为配套练习。</p>
        <div class="deep-jump" role="group" aria-label="精读区导航">${jumps}</div>
      </div>
      <div class="deep-acc">
        ${deepAcc(1, '逐节精讲 · 按原书小节顺序', sections || '<p>本节内容暂无。</p>', 'deep-sections')}
        ${deepAcc(2, '核心论证与具体例子', ideas, 'deep-ideas')}
        ${deepAcc(3, '实战用例', cases, 'deep-cases')}
        ${deepAcc(4, '设计权衡与边界', trades, 'deep-trades')}
        ${deepAcc(5, '框架代码示例', codes, 'deep-codes')}
        ${deepAcc(6, '原书警示与常见误区', pitfalls, 'deep-pitfalls-list')}
        ${deepAcc(7, '深度测验（3 题）', deepQuizHtml(item, data), 'deep-quiz')}
        ${deepAcc(8, '实战项目', project, 'deep-project')}
      </div>
    </section>`;
  }

  /* ---------- 交互实验室 ---------- */
  let labRunner = null;
  let labHandler = null;

  function ensureLabRunner() {
    if (!labRunner && window.SANDBOX) {
      labRunner = window.SANDBOX.runner(evt => { if (labHandler) labHandler(evt); });
    }
    return labRunner;
  }

  function labWidget(item) {
    const demos = window.SANDBOX ? window.SANDBOX.demos : {};
    const demo = demos[item.diagram] || demos.chain;
    const uid = esc(String(item.num).replace(/[^a-zA-Z0-9]/g, ''));
    return `<div class="lab-card" data-lab="${esc(item.num)}">
      <div class="lab-head">
        <div><strong>${esc(demo.title)}</strong><p>${esc(demo.hint)}</p></div>
        <span class="badge badge-accent">隔离沙箱 · 3 秒超时</span>
      </div>
      <div class="lab-grid">
        <div>
          <label class="lab-label" for="lab-input-${uid}">输入（可修改）</label>
          <input class="lab-input" id="lab-input-${uid}" value="${esc(demo.input)}">
          <label class="lab-label" for="lab-code-${uid}">可编辑代码（JavaScript 表达同样的控制流）</label>
          <textarea class="lab-code" id="lab-code-${uid}" spellcheck="false">${esc(demo.code)}</textarea>
          <div class="lab-actions">
            <button type="button" class="btn btn-accent" data-lab-run>运行代码</button>
            <button type="button" class="btn btn-ghost" data-lab-reset>恢复示例</button>
          </div>
        </div>
        <div>
          <div class="lab-output-head"><span>执行轨迹</span><span class="lab-state" aria-live="polite">等待运行</span></div>
          <ol class="lab-trace"><li><b>提示</b><span>点击「运行代码」，这里会逐步显示模拟 LLM / 工具的返回结果。</span></li></ol>
          <div class="lab-result" role="status"></div>
          <p class="lab-note">沙箱运行在隔离 iframe 中，LLM 与工具为确定性模拟，不会调用外部 API。可以修改判断条件、循环次数和工具名，观察控制流如何变化。</p>
        </div>
      </div>
    </div>`;
  }

  function pageLabIndex() {
    const groups = PARTS.map(part => {
      const items = DATA.filter(d => d.part === part.id);
      const cards = items.map(d => `<article class="card chapter-card">
        <div class="chapter-card-top"><span class="chapter-num">${esc(d.num)}</span><span class="badge">${esc(d.level)}</span></div>
        <h3><a class="card-link" href="#/lab/${encodeURIComponent(d.num)}">${esc(d.title)}</a></h3>
        <p class="chapter-summary">${esc((window.SANDBOX && window.SANDBOX.demos[d.diagram] || {}).title || '交互式示例')}</p>
        <div class="chapter-meta"><span>${d.quiz.length} 道基础题 + 3 道深度题</span></div>
      </article>`).join('');
      return `<section class="block"><div class="section-head"><h2>${esc(part.name)}</h2><span>${items.length} 个实验室</span></div><div class="chapter-grid">${cards}</div></section>`;
    }).join('');
    return `<div class="page-head"><p class="eyebrow">Interactive Lab</p><h1>交互实验室</h1><p class="lede">每个模式配一个可编辑的沙箱示例。LLM 与工具是确定性模拟，你可以改判断条件、循环次数和参数，直接看到控制流与结果如何变化——不会调用外部 API，也不会产生费用。</p></div>${groups}`;
  }

  function pageLab(item) {
    const idx = DATA.indexOf(item);
    const prev = DATA[idx - 1];
    const next = DATA[idx + 1];
    return `<nav class="crumbs" aria-label="面包屑"><a href="#/home">总览</a><span>/</span><a href="#/lab">交互实验室</a><span>/</span><span>${esc(item.num)}</span></nav>
      <h1 class="detail-title">${esc(item.title)} · 交互实验室</h1>
      <p class="detail-en">${esc(item.en)}</p>
      <div class="detail-badges"><span class="badge badge-accent">${esc(partOf(item.part).name)}</span><span class="badge">${esc(item.diagram)}</span></div>
      ${labWidget(item)}
      <p style="margin-top:20px"><a class="btn btn-ghost" href="${hrefChapter(item)}">回到本章精讲 <svg aria-hidden="true"><use href="#i-right"/></svg></a></p>
      <div class="detail-nav">
        ${prev ? `<a class="btn btn-ghost" href="#/lab/${encodeURIComponent(prev.num)}"><svg aria-hidden="true"><use href="#i-left"/></svg> ${esc(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="btn btn-ghost" href="#/lab/${encodeURIComponent(next.num)}">${esc(next.title)} <svg aria-hidden="true"><use href="#i-right"/></svg></a>` : '<span></span>'}
      </div>`;
  }

  function bindLab(item, root) {
    const widget = $('.lab-card', root);
    if (!widget || !window.SANDBOX) return;
    const codeArea = $('.lab-code', widget);
    const inputArea = $('.lab-input', widget);
    const trace = $('.lab-trace', widget);
    const state = $('.lab-state', widget);
    const result = $('.lab-result', widget);
    const demo = window.SANDBOX.demos[item.diagram] || window.SANDBOX.demos.chain;

    labHandler = (evt) => {
      if (!document.body.contains(widget)) return;
      if (evt.kind === 'start') {
        trace.innerHTML = '';
        state.textContent = '运行中…';
        result.textContent = '';
        result.className = 'lab-result';
      } else if (evt.kind === 'log') {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = evt.label;
        const span = document.createElement('span');
        span.textContent = evt.value;
        li.appendChild(b); li.appendChild(span);
        trace.appendChild(li);
      } else if (evt.kind === 'done') {
        state.textContent = evt.ok ? '执行完成' : '执行失败';
        if (!evt.ok) {
          result.className = 'lab-result error';
          result.textContent = evt.error || '未知错误';
        } else {
          result.textContent = '返回值：' + (evt.result || '(空)');
        }
      }
    };

    const runner = ensureLabRunner();
    const run = () => {
      const violation = window.SANDBOX.guard(codeArea.value);
      if (violation) {
        state.textContent = '已拒绝';
        result.className = 'lab-result error';
        result.textContent = violation;
        return;
      }
      runner.run(codeArea.value, inputArea.value);
    };
    $('[data-lab-run]', widget).addEventListener('click', run);
    $('[data-lab-reset]', widget).addEventListener('click', () => {
      codeArea.value = demo.code;
      inputArea.value = demo.input;
      trace.innerHTML = '';
      result.textContent = '';
      state.textContent = '已恢复示例';
    });
  }

  /* ---------- 事件 ---------- */
  function bindCommon() {
    $('#menu-btn').addEventListener('click', () => {
      const open = $('#sidebar').classList.toggle('open');
      $('#menu-btn').setAttribute('aria-expanded', String(open));
      if (open) {
        const bd = document.createElement('div');
        bd.className = 'backdrop';
        bd.addEventListener('click', closeNav);
        document.body.appendChild(bd);
      } else {
        const bd = $('.backdrop');
        if (bd) bd.remove();
      }
    });

    $('#search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#site-search');
      const q = input.value.trim();
      if (!q) { announce('请输入搜索关键词'); return; }
      location.hash = '#/search?q=' + encodeURIComponent(q);
    });

    const dialog = $('#confirm-dialog');
    $('#confirm-reset').addEventListener('click', () => {
      state = defaultState();
      saveState();
      quizState = null;
      dialog.close();
      updateChrome();
      render();
      announce('学习进度已重置');
    });
    $$('[data-dialog-close]').forEach(btn => btn.addEventListener('click', () => dialog.close()));
  }

  function bindPage(route) {
    const main = $('#main');
    if (route.page !== 'chapter' && route.page !== 'lab') labHandler = null;
    const deepItem = getChapter(route.param);
    const deepData = deepItem && window.DEEP ? window.DEEP[keyOf(deepItem)] : null;

    $$('[data-deep-submit]', main).forEach(btn => btn.addEventListener('click', () => {
      const wrap = btn.closest('.deep-q');
      const i = Number(btn.dataset.deepSubmit);
      const picked = $('input[name^="dq-"]:checked', wrap);
      const feedback = $('.deep-q-feedback', wrap);
      if (!picked) {
        feedback.hidden = false;
        feedback.className = 'deep-q-feedback bad';
        feedback.textContent = '请先选择一个答案';
        return;
      }
      const chosen = Number(picked.value);
      const q = deepData && deepData.deepQuiz && deepData.deepQuiz[i];
      if (!q) return;
      $$('.quiz-option', wrap).forEach((label, oi) => {
        if (oi === q.answer) label.classList.add('correct');
        else if (oi === chosen) label.classList.add('wrong');
      });
      feedback.hidden = false;
      feedback.className = 'deep-q-feedback ' + (chosen === q.answer ? 'good' : 'bad');
      feedback.innerHTML = '<strong>' + (chosen === q.answer ? '回答正确' : '再想想') + ' · 正确答案：' + String.fromCharCode(65 + q.answer) + '</strong>' + esc(q.explain);
      btn.disabled = true;
      announce(chosen === q.answer ? '回答正确' : '已显示解析');
    }));

    $$('.filter-btn', main).forEach(btn => btn.addEventListener('click', () => {
      mapFilter = btn.dataset.filter;
      render();
    }));

    $$('[data-bookmark]', main).forEach(btn => btn.addEventListener('click', () => {
      const item = getChapter(btn.dataset.bookmark);
      if (!item) return;
      const added = toggleBookmark(item);
      btn.setAttribute('aria-pressed', String(added));
      btn.lastChild.textContent = added ? '已收藏' : '收藏本章';
    }));

    $$('[data-done]', main).forEach(btn => btn.addEventListener('click', () => {
      const item = getChapter(btn.dataset.done);
      if (!item) return;
      const done = toggleDone(item);
      btn.textContent = done ? '✓ 已完成 · 点击取消' : '标记为已完成';
      btn.className = 'btn ' + (done ? 'btn-ghost' : 'btn-accent');
    }));

    $$('[data-target]', main).forEach(btn => btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    const copyBtn = $('[data-copy]', main);
    if (copyBtn) copyBtn.addEventListener('click', async () => {
      const code = $('.code-card code', main).textContent;
      try {
        if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(code);
        else {
          const ta = document.createElement('textarea');
          ta.value = code; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
        }
        copyBtn.lastChild.textContent = '已复制';
        announce('代码已复制');
        setTimeout(() => { copyBtn.lastChild.textContent = '复制'; }, 1600);
      } catch (e) { announce('复制失败，请手动选择代码'); }
    });

    const diagram = $('.diagram-canvas svg', main);
    if (diagram) {
      const caption = $('#diagram-caption');
      const item = getChapter(route.param);
      const select = (node) => {
        $$('.dnode', diagram).forEach(n => n.classList.remove('active'));
        node.classList.add('active');
        const i = Number(node.dataset.step);
        if (caption && item) caption.innerHTML = `<b>步骤 ${i + 1} · ${esc(item.steps[i])}</b><span>${esc(item.stepDesc[i])}</span>`;
      };
      $$('.dnode', diagram).forEach(node => {
        node.addEventListener('click', () => select(node));
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); select(node); }
          if (e.key === ' ') e.preventDefault();
        });
        node.addEventListener('keyup', (e) => { if (e.key === ' ') { e.preventDefault(); select(node); } });
      });
    }

    const noteArea = $('#note-area', main);
    if (noteArea) {
      const item = getChapter(route.param);
      const status = $('#note-status');
      let timer;
      noteArea.addEventListener('input', () => {
        status.textContent = '正在保存…';
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.notes[keyOf(item)] = noteArea.value;
          saveState();
          status.textContent = '已自动保存';
        }, 400);
      });
    }

    const quizForm = $('#quiz-form', main);
    if (quizForm) {
      quizForm.addEventListener('change', (e) => {
        if (e.target.name === 'answer') quizState.selected = Number(e.target.value);
      });
      quizForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (quizState.selected === null) {
          announce('请先选择一个答案');
          const first = $('input[name="answer"]', quizForm);
          if (first) first.focus();
          return;
        }
        quizState.answers[quizState.index] = quizState.selected;
        quizState.revealed = true;
        render();
        announce('答案已提交，查看下方解析');
      });
    }

    $$('[data-quiz]', main).forEach(btn => btn.addEventListener('click', () => {
      const bank = getChapter(route.param).quiz;
      const action = btn.dataset.quiz;
      if (action === 'retry') {
        quizState = { id: quizState.id, index: 0, answers: [], selected: null, revealed: false, finished: false };
      } else if (action === 'next') {
        if (quizState.index < bank.length - 1) {
          quizState.index += 1;
          quizState.selected = quizState.answers[quizState.index] !== undefined ? quizState.answers[quizState.index] : null;
          quizState.revealed = quizState.answers[quizState.index] !== undefined;
        } else {
          quizState.finished = true;
          const score = quizState.answers.filter((a, i) => a === bank[i].answer).length;
          const key = quizState.id;
          const prev = state.scores[key];
          state.scores[key] = {
            best: prev ? Math.max(prev.best, score) : score,
            total: bank.length,
            attempts: (prev ? prev.attempts : 0) + 1
          };
          saveState();
          updateChrome();
          announce('测验完成，得分 ' + score + ' / ' + bank.length);
        }
      } else if (action === 'skip') {
        quizState.index = (quizState.index + 1) % bank.length;
        quizState.selected = quizState.answers[quizState.index] !== undefined ? quizState.answers[quizState.index] : null;
        quizState.revealed = quizState.answers[quizState.index] !== undefined;
      }
      render();
    }));

    const resetBtn = $('#reset-btn', main);
    if (resetBtn) resetBtn.addEventListener('click', () => $('#confirm-dialog').showModal());
    const widthSlider = $('#width-slider', main);
    if (widthSlider) widthSlider.addEventListener('input', () => applyReadingWidth(Number(widthSlider.value), true));
    const widthReset = $('#width-reset', main);
    if (widthReset) widthReset.addEventListener('click', () => {
      applyReadingWidth(DEFAULT_WIDTH, true);
      announce('已恢复默认阅读宽度');
    });

    if (route.page === 'chapter' || route.page === 'lab') {
      const item = getChapter(route.param);
      if (item) bindLab(item, main);
    }
  }

  function render() {
    const route = parseHash();
    updateNav(route);
    let html;
    let title;
    switch (route.page) {
      case 'path': html = pagePath(); title = '学习路线'; break;
      case 'map': html = pageMap(); title = '模式图谱'; break;
      case 'quiz': {
        const item = getChapter(route.param);
        if (item) { html = pageQuiz(item); title = item.title + ' · 随堂测验'; }
        else { html = pageQuizIndex(); title = '随堂测验'; }
        break;
      }
      case 'progress': html = pageProgress(); title = '学习进度'; break;
      case 'lab': {
        const item = getChapter(route.param);
        if (item) { html = pageLab(item); title = item.title + ' · 交互实验室'; }
        else { html = pageLabIndex(); title = '交互实验室'; }
        break;
      }
      case 'search': html = pageSearch(route.query.get('q') || ''); title = '搜索'; break;
      case 'chapter': {
        const item = getChapter(route.param);
        if (item) {
          html = pageChapter(item);
          title = item.title + ' · ' + item.en;
          state.last = keyOf(item);
          saveState();
        } else { html = '<div class="empty">没有找到这个主题，<a href="#/map">返回模式图谱</a>。</div>'; title = '未找到'; }
        break;
      }
      default: html = pageHome(); title = '总览';
    }
    $('#main').innerHTML = html;
    document.title = title + ' | Agentic Design Patterns 学习平台';
    bindPage(route);
    mountResizer();
    updateChrome();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  bindCommon();
  window.addEventListener('hashchange', render);
  render();
})();
