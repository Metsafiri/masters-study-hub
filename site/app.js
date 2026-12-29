// Study library: a small hash-routed page over data.json (made by scripts/build-site.py).

const CDN = {
  marked: "https://cdn.jsdelivr.net/npm/marked@15/lib/marked.esm.js",
  purify: "https://cdn.jsdelivr.net/npm/dompurify@3/dist/purify.es.mjs",
  mermaid: "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs",
  pdfjs: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs",
  pdfWorker: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs",
  pdfCmaps: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",
};

const KINDS = {
  brief: { label: "خلاصه", icon: "📄" },
  guide: { label: "راهنمای مطالعه", icon: "📘" },
  podcast: { label: "پادکست", icon: "🎧" },
  mindmap: { label: "نقشه‌ی ذهنی", icon: "🧠" },
  quiz: { label: "نمونه سؤال", icon: "❓" },
  flashcards: { label: "فلش‌کارت", icon: "🃏" },
  lecture: { label: "یادداشت جلسه", icon: "📝" },
};
const TAB_ORDER = ["brief", "guide", "mindmap", "quiz", "flashcards", "lecture"];
const COURSE_ICONS = ["🧭", "⚖️", "🏛️", "⚙️", "📈", "📊", "💡", "🌐"];

const main = document.getElementById("main");
let DATA = null;
const libs = {};

// ── helpers ──────────────────────────────────────────────
const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const url = (path) => path.split("/").map(encodeURIComponent).join("/");
const fmtDate = (iso) => {
  if (!iso) return "";
  try { return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(iso)); } catch { return ""; }
};
const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; };

async function lib(name) {
  if (!libs[name]) libs[name] = import(CDN[name]);
  return libs[name];
}

function setPage(html, title) {
  main.replaceChildren(h(html));
  document.title = title ? `${title} — کتابخانه‌ی مطالعه‌ی ارشد` : "کتابخانه‌ی مطالعه‌ی ارشد";
  document.querySelectorAll(".topnav a").forEach((a) => {
    const here = location.hash === a.getAttribute("href") || (a.getAttribute("href") === "#/" && location.hash.startsWith("#/c/"));
    if (here) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

function badge(item) {
  if (item.type !== "md") return "";
  if (item.status === "reviewed") {
    return `<span class="badge ok" title="محتوا با منابع درس مقایسه شده">✓ بازبینی‌شده${item.reviewed_by ? " توسط " + esc(item.reviewed_by) : ""}</span>`;
  }
  return `<span class="badge draft" title="ساخته‌ی هوش مصنوعی؛ هنوز کسی آن را با منبع مقایسه نکرده">پیش‌نویس — بازبینی نشده</span>`;
}

const findCourse = (slug) => DATA.courses.find((c) => c.slug === slug);

// ── pages ────────────────────────────────────────────────
function homePage() {
  const all = DATA.courses.flatMap((c) => c.sessions.map((s) => ({ c, s })));
  const count = (k) => all.filter(({ s }) => s.files[k]).length;
  const recent = all.filter(({ s }) => s.updated).sort((a, b) => b.s.updated.localeCompare(a.s.updated)).slice(0, 6);

  const cards = DATA.courses.map((c, i) => {
    const n = c.sessions.length;
    const chips = ["podcast", "brief", "guide", "mindmap", "quiz", "flashcards"].map((k) =>
      `<li class="chip ${c.counts[k] ? "on" : ""}">${KINDS[k].icon} ${fa(c.counts[k] || 0)} ${KINDS[k].label}</li>`).join("")
      + `<li class="chip ${c.assignments?.length ? "on" : ""}">📝 ${fa(c.assignments?.length || 0)} تمرین</li>`;
    return `<a class="card" href="#/c/${c.slug}">
      <div class="card-icon" aria-hidden="true">${COURSE_ICONS[i % COURSE_ICONS.length]}</div>
      <h2>${esc(c.title)}</h2>
      <p class="who">${c.instructor ? "استاد: " + esc(c.instructor) + " · " : ""}${n || c.assignments?.length ? [n ? fa(n) + " جلسه" : "", c.assignments?.length ? fa(c.assignments.length) + " تمرین" : ""].filter(Boolean).join(" · ") : "به‌زودی"}</p>
      <ul class="chips">${chips}</ul>
    </a>`;
  }).join("");

  const recentHtml = recent.length ? `
    <h2 class="section-title">🆕 تازه‌ها</h2>
    <ul class="sessions">${recent.map(({ c, s }) => sessionRow(c, s, c.title)).join("")}</ul>` : "";

  setPage(`
    <section class="hero">
      <h1>همه‌ی درس‌های ارشد، یک‌جا</h1>
      <p>خلاصه‌ی جلسات، پادکست برای مرور در مسیر، نقشه‌ی ذهنی، نمونه سؤال و فلش‌کارت — ساخته‌ی دانشجویان با کمک هوش مصنوعی، رایگان برای همه.</p>
      <ul class="stats">
        <li><b>${fa(DATA.courses.length)}</b> درس</li>
        <li><b>${fa(all.length)}</b> جلسه</li>
        <li>🎧 <b>${fa(count("podcast"))}</b> پادکست</li>
        <li>📘 <b>${fa(count("guide"))}</b> راهنمای مطالعه</li>
        <li>🧠 <b>${fa(count("mindmap"))}</b> نقشه‌ی ذهنی</li>
        <li>❓ <b>${fa(count("quiz"))}</b> آزمون</li>
        <li>📝 <b>${fa(DATA.courses.reduce((n, c) => n + (c.assignments?.length || 0), 0))}</b> تمرین حل‌شده</li>
      </ul>
    </section>
    <div class="grid">${cards}</div>
    ${recentHtml}`);
}

function sessionRow(c, s, prefix) {
  const icons = ["podcast", "brief", "guide", "mindmap", "quiz", "flashcards"].map((k) =>
    `<span class="${s.files[k] ? "on" : ""}" title="${KINDS[k].label}">${KINDS[k].icon}</span>`).join("");
  const label = prefix ? `${esc(prefix)} · ${esc(s.label)}` : esc(s.label);
  return `<li><a class="session" href="#/c/${c.slug}/s/${encodeURIComponent(s.key)}">
    <span class="num">${s.number != null ? fa(s.number) : "•"}</span>
    <span class="t">${esc(s.title) || label}<small>${[s.title ? label : "", s.date ? "📅 " + fa(s.date) : fmtDate(s.updated), s.reviewed ? "✓ بازبینی‌شده" : ""].filter(Boolean).join(" · ")}</small></span>
    <span class="icons" aria-label="محتوای موجود">${icons}</span>
  </a></li>`;
}

function coursePage(slug) {
  const c = findCourse(slug);
  if (!c) return notFound();
  const repo = DATA.repo;
  const empty = `<div class="panel empty-note">هنوز جلسه‌ای برای این درس اضافه نشده.
    ${repo ? `<a href="${repo}/blob/main/docs/guide-adding-files.md">اولین نفر باشید ←</a>` : ""}</div>`;
  const exam = c.exam.length ? `
    <h2 class="section-title">🎯 آمادگی امتحان</h2>
    <ul class="sessions">${c.exam.map((e, i) => `<li><a class="session" href="#/c/${c.slug}/exam/${i}">
      <span class="num">🎯</span><span class="t">${esc(e.title)}<small>${[e.type === "pdf" ? "PDF" : "", e.date ? "📅 " + fa(e.date) : fmtDate(e.updated)].filter(Boolean).join(" · ")}</small></span><span></span></a></li>`).join("")}</ul>` : "";

  setPage(`
    <nav class="crumbs"><a href="#/">درس‌ها</a> / ${esc(c.title)}</nav>
    <div class="page-head">
      <div>
        <h1>${esc(c.title)}</h1>
        ${c.instructor ? `<p class="sub">استاد: ${esc(c.instructor)}</p>` : ""}
      </div>
      <div class="row">
        ${c.notebook ? `<a class="btn" href="${esc(c.notebook)}" target="_blank" rel="noopener">📓 نوت‌بوک NotebookLM</a>` : ""}
        ${repo ? `<a class="btn" href="${repo}/tree/main/courses/${c.slug}" target="_blank" rel="noopener">✏️ مشارکت در این درس</a>` : ""}
      </div>
    </div>
    ${exam}
    ${assignmentList(c)}
    <h2 class="section-title">📚 جلسات</h2>
    ${c.sessions.length ? `<ul class="sessions">${c.sessions.map((s) => sessionRow(c, s)).join("")}</ul>` : empty}`, c.title);
}

function assignmentList(c) {
  if (!c.assignments?.length) return "";
  return `<h2 class="section-title">📝 تمرین‌ها</h2>
    <ul class="sessions">${c.assignments.map((a) => `<li><a class="session" href="#/c/${c.slug}/hw/${encodeURIComponent(a.key)}">
      <span class="num">${a.number != null ? fa(a.number) : "📝"}</span>
      <span class="t">${esc(a.title) || esc(a.label)}<small>${[a.title ? esc(a.label) : "", a.due ? "مهلت: " + esc(fa(a.due)) : "", a.reviewed ? "✓ بازبینی‌شده" : "", a.files.some((f) => f.type === "pdf") ? "PDF" : ""].filter(Boolean).join(" · ")}</small></span>
      <span class="icons"><span class="on" title="پاسخ دارد">✅</span></span></a></li>`).join("")}</ul>`;
}

function assignmentPage(slug, key) {
  const c = findCourse(slug);
  const a = c?.assignments?.find((x) => x.key === key);
  if (!a) return notFound();
  const i = c.assignments.indexOf(a);
  const prev = c.assignments[i - 1], next = c.assignments[i + 1];
  const hw = (x) => `#/c/${c.slug}/hw/${encodeURIComponent(x.key)}`;
  setPage(`
    <nav class="crumbs"><a href="#/">درس‌ها</a> / <a href="#/c/${c.slug}">${esc(c.title)}</a> / ${esc(a.label)}</nav>
    <div class="page-head">
      <div>
        <h1>📝 ${esc(a.title) || esc(a.label)}</h1>
        <p class="sub">${[esc(c.title), esc(a.label), a.due ? "مهلت تحویل: " + esc(fa(a.due)) : ""].filter(Boolean).join(" · ")}</p>
      </div>
      <div class="row">
        ${prev ? `<a class="btn" href="${hw(prev)}">→ ${esc(prev.label)}</a>` : ""}
        ${next ? `<a class="btn" href="${hw(next)}">${esc(next.label)} ←</a>` : ""}
      </div>
    </div>
    <p class="notice">💡 اول خودتان حل کنید، بعد روی «پاسخ» بزنید. این پاسخ‌ها برای یادگیری‌اند — تمرین خودتان را با کلمات خودتان بنویسید.</p>
    <section class="panel" id="panel"></section>`, `${a.title || a.label} — ${c.title}`);
  renderKind("assignment", a.files);
}

function sessionPage(slug, key, tab) {
  const c = findCourse(slug);
  const s = c?.sessions.find((x) => x.key === key);
  if (!s) return notFound();
  const i = c.sessions.indexOf(s);
  const prev = c.sessions[i - 1], next = c.sessions[i + 1];
  const tabs = TAB_ORDER.filter((k) => s.files[k]);
  const active = tabs.includes(tab) ? tab : tabs[0];
  const podcast = s.files.podcast?.[0];

  setPage(`
    <nav class="crumbs"><a href="#/">درس‌ها</a> / <a href="#/c/${c.slug}">${esc(c.title)}</a> / ${esc(s.label)}</nav>
    <div class="page-head">
      <div>
        <h1>${esc(s.title) || esc(s.label)}</h1>
        <p class="sub">${[esc(c.title), esc(s.label), s.date ? "📅 تاریخ کلاس: " + fa(s.date) : ""].filter(Boolean).join(" · ")}</p>
      </div>
      <div class="row">
        ${prev ? `<a class="btn" href="#/c/${c.slug}/s/${encodeURIComponent(prev.key)}">→ ${esc(prev.label)}</a>` : ""}
        ${next ? `<a class="btn" href="#/c/${c.slug}/s/${encodeURIComponent(next.key)}">${esc(next.label)} ←</a>` : ""}
      </div>
    </div>
    ${podcast ? playerHtml(podcast, `پادکست ${s.label}`) : ""}
    ${tabs.length ? `<div class="tabs" role="tablist">${tabs.map((k) =>
      `<button role="tab" data-tab="${k}" aria-selected="${k === active}">${KINDS[k].icon} ${KINDS[k].label}</button>`).join("")}</div>
      <section class="panel" id="panel" role="tabpanel"></section>` : (podcast ? "" : `<div class="panel empty-note">محتوایی نیست.</div>`)}`,
    `${s.title || s.label} — ${c.title}`);

  if (podcast) wirePlayer(podcast);
  main.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => {
    history.replaceState(null, "", `#/c/${c.slug}/s/${encodeURIComponent(s.key)}/${b.dataset.tab}`);
    main.querySelectorAll(".tabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
    renderKind(b.dataset.tab, s.files[b.dataset.tab]);
  }));
  if (active) renderKind(active, s.files[active]);
}

function examPage(slug, idx) {
  const c = findCourse(slug);
  const e = c?.exam[Number(idx)];
  if (!e) return notFound();
  setPage(`
    <nav class="crumbs"><a href="#/">درس‌ها</a> / <a href="#/c/${c.slug}">${esc(c.title)}</a> / آمادگی امتحان</nav>
    <div class="page-head"><div><h1>🎯 ${esc(e.title)}</h1><p class="sub">${esc(c.title)}</p></div></div>
    <section class="panel" id="panel"></section>`, e.title);
  renderKind(e.type === "pdf" ? "brief" : "lecture", [e]);
}

function aboutPage() {
  const repo = DATA.repo;
  setPage(`
    <section class="hero prose">
      <h1>درباره‌ی این کتابخانه</h1>
      <p>این سایت را دانشجویان کارشناسی ارشد برای هم ساخته‌اند تا مطالعه‌ی درس‌های آنلاین آسان‌تر شود.</p>
    </section>
    <div class="panel prose">
      <h2>چطور از سایت استفاده کنم؟</h2>
      <ul>
        <li><b>🎧 پادکست:</b> مرور صوتی هر جلسه — برای مسیر رفت‌وآمد. سرعت پخش را می‌توانید تا ۲ برابر کنید؛ سایت جای توقف شما را به خاطر می‌سپارد.</li>
        <li><b>📄 خلاصه:</b> یک‌صفحه‌ای از نکات کلیدی جلسه، به‌صورت PDF یا متن.</li>
        <li><b>🧠 نقشه‌ی ذهنی:</b> تصویر کلی ارتباط مفاهیم. در نقشه‌های تعاملی می‌توانید شاخه‌ها را باز و بسته کنید.</li>
        <li><b>❓ نمونه سؤال:</b> اول خودتان جواب دهید، بعد روی «پاسخ» بزنید.</li>
        <li><b>📝 تمرین‌ها:</b> تمرین‌های درس با پاسخ کامل؛ برای یادگیری — تمرین خودتان را با کلمات خودتان بنویسید.</li>
        <li><b>🧠 نقشه‌ساز:</b> طرح کلی یک نقشه‌ی ذهنی (مثلاً کپی‌شده از NotebookLM) را در <a href="#/mindmap">نقشه‌ساز</a> بچسبانید تا نسخه‌ی تعاملی آن ساخته شود.</li>
        <li><b>🃏 فلش‌کارت:</b> روی کارت بزنید تا برگردد؛ برای Anki هم قابل دانلود است.</li>
      </ul>
      <h2>⚠️ قابل اعتماد است؟</h2>
      <p>بیشتر محتوا با <b>هوش مصنوعی</b> (NotebookLM و Claude) و از روی منابع درس ساخته شده و ممکن است خطا داشته باشد.
      برچسب <span class="badge ok">✓ بازبینی‌شده</span> یعنی یک دانشجو آن را با منبع مقایسه کرده؛
      <span class="badge draft">پیش‌نویس</span> یعنی هنوز نه. مرجع نهایی همیشه کلاس و منابع استاد است.</p>
      <h2>🤝 می‌خواهم کمک کنم</h2>
      <p>عالی! خلاصه، سؤال یا اصلاح خود را اضافه کنید — بدون نیاز به نصب برنامه.
      ${repo ? `<br><a class="btn primary" href="${repo}/blob/main/docs/guide-adding-files.md" target="_blank" rel="noopener">راهنمای افزودن فایل</a>
      <a class="btn" href="${repo}/issues/new" target="_blank" rel="noopener">گزارش خطا</a>` : ""}</p>
      <h2>📄 مجوز</h2>
      <p>محتوای دانشجویان تحت مجوز CC BY-NC-SA 4.0 است: استفاده‌ی آزاد غیرتجاری با ذکر منبع. اسلایدها و کتاب‌های درس اینجا منتشر نمی‌شوند.</p>
    </div>`, "درباره");
}

// ── mind map maker: outline → interactive Markmap HTML file ─────────────
const MM_SAMPLE = `# مدیریت موجودی
## مدل EOQ
- هزینه‌ی سفارش
- هزینه‌ی نگهداری
## نقطه‌ی سفارش مجدد
- تقاضای روزانه × زمان تحویل
## طبقه‌بندی ABC
- اقلام A
- اقلام B
- اقلام C`;

// Accepts Markdown headings/lists (e.g. copied by a NotebookLM mind map
// extension) or plain text indented with tabs or spaces.
function normalizeOutline(text) {
  const lines = text.replace(/\r/g, "").replace(/^\uFEFF/, "").replace(/^---\n[\s\S]*?\n---\n/, "")
    .split("\n").filter((l) => l.trim());
  if (!lines.length) return "";
  const isMarkdown = lines.some((l) => /^\s*(#{1,6}\s|[-*+]\s|\d+[.)]\s)/.test(l));
  if (isMarkdown) return lines.join("\n");
  // Indented plain text: one top line becomes the title (#), deeper lines nest as "- ".
  const indents = lines.map((l) => l.match(/^[\t ]*/)[0].replace(/\t/g, "    ").length);
  const levels = [...new Set(indents)].sort((x, y) => x - y);
  const singleRoot = indents.filter((x) => x === levels[0]).length === 1 && indents[0] === levels[0];
  return lines.map((l, i) => {
    const depth = levels.indexOf(indents[i]);
    if (singleRoot && i === 0) return `# ${l.trim()}`;
    return `${"  ".repeat(singleRoot ? depth - 1 : depth)}- ${l.trim()}`;
  }).join("\n");
}

function mindmapFile(title, outline, expand) {
  const safe = outline.replace(/<\/script/gi, "<\\/script");
  return `<!DOCTYPE html>
<html lang="fa">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title || "نقشه‌ی ذهنی")}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&display=swap">
<style>
  html, body { margin: 0; height: 100%; background: #fff; }
  .markmap { height: 100vh; }
  .markmap > svg { width: 100%; height: 100%; font-family: Vazirmatn, Tahoma, sans-serif; }
</style>
<script>window.markmap = { autoLoader: { toolbar: true } };<\/script>
<script src="https://cdn.jsdelivr.net/npm/markmap-autoloader@0.18"><\/script>
</head>
<body>
<div class="markmap">
<script type="text/template">
---
markmap:
  colorFreezeLevel: 2
  initialExpandLevel: ${expand}
---
${safe}
<\/script>
</div>
</body>
</html>
`;
}

function mindmapMakerPage() {
  const repo = DATA.repo;
  const courseOptions = DATA.courses.map((c) => `<option value="${c.slug}">${esc(c.title)}</option>`).join("");
  setPage(`
    <nav class="crumbs"><a href="#/">درس‌ها</a> / نقشه‌ساز</nav>
    <div class="page-head"><div>
      <h1>🧠 ساخت نقشه‌ی ذهنی تعاملی</h1>
      <p class="sub">طرح کلی (outline) را بچسبانید، پیش‌نمایش را ببینید و فایل HTML را با نام درست دانلود کنید.</p>
    </div></div>
    <div class="maker">
      <section class="panel maker-form">
        <label class="field"><span>۱. طرح کلی نقشه</span>
          <textarea id="mm-text" rows="14" spellcheck="false" dir="auto" placeholder="${esc(MM_SAMPLE)}"></textarea>
          <small>از افزونه‌ی NotebookLM (مثل Copy All در Xmind)، از پاسخ AI، یا متنی که با Tab تورفتگی دارد. تیتر # = موضوع اصلی؛ ## و «- » = شاخه‌ها.</small>
        </label>
        <div class="field-row">
          <label class="field"><span>۲. درس</span><select id="mm-course">${courseOptions}</select></label>
          <label class="field small"><span>شماره‌ی جلسه</span><input id="mm-week" type="number" min="1" max="40" value="1" inputmode="numeric"></label>
          <label class="field"><span>تاریخ کلاس</span><input id="mm-date" placeholder="1405-09-25" dir="ltr" inputmode="numeric"></label>
        </div>
        <label class="field"><span>باز بودن شاخه‌ها در شروع</span>
          <select id="mm-expand"><option value="1">فقط موضوع اصلی</option><option value="2" selected>تا سطح ۲</option><option value="3">تا سطح ۳</option><option value="-1">همه</option></select>
        </label>
        <p class="filename">نام فایل: <code id="mm-name" dir="ltr"></code> <span id="mm-warn" class="warn"></span></p>
        <div class="row">
          <button type="button" class="btn primary" id="mm-download">⬇️ دانلود فایل HTML</button>
          <button type="button" class="btn" id="mm-copy">📋 کپی کد</button>
          <button type="button" class="btn" id="mm-sample">نمونه</button>
        </div>
        ${repo ? `<p class="step3">۳. فایل دانلودشده را در پوشه‌ی mindmaps درس آپلود کنید:
          <a class="btn" id="mm-upload" target="_blank" rel="noopener">↗ صفحه‌ی آپلود گیت‌هاب</a></p>` : ""}
      </section>
      <section class="panel maker-preview">
        <div class="panel-tools"><span>پیش‌نمایش</span><span id="mm-count"></span></div>
        <iframe id="mm-frame" class="mindmap-frame" sandbox="allow-scripts allow-same-origin" title="پیش‌نمایش نقشه‌ی ذهنی"></iframe>
      </section>
    </div>`, "نقشه‌ساز");

  const $ = (id) => document.getElementById(id);
  const saved = JSON.parse(localStorage.getItem("mm-draft") || "{}");
  if (saved.text) $("mm-text").value = saved.text;
  if (saved.course) $("mm-course").value = saved.course;
  if (saved.date) $("mm-date").value = saved.date;

  const state = () => {
    const outline = normalizeOutline($("mm-text").value || "");
    const week = String(Math.max(1, Number($("mm-week").value) || 1)).padStart(2, "0");
    const raw = $("mm-date").value.trim().replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[\/\s.]/g, "-");
    const m0 = raw.match(/^(1[34]\d\d)-(\d{1,2})-(\d{1,2})$/);
    const m = m0 && +m0[2] >= 1 && +m0[2] <= 12 && +m0[3] >= 1 && +m0[3] <= 31 ? m0 : null;
    const date = m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : "";
    const title = (outline.match(/^#\s+(.+)$/m) || outline.match(/^\s*[-*+]\s+(.+)$/m) || [, "نقشه‌ی ذهنی"])[1].trim();
    return { outline, title, name: `week-${week}${date ? "-" + date : ""}.html`, badDate: raw && !m, course: $("mm-course").value };
  };

  let timer;
  const update = (now) => {
    const s = state();
    $("mm-name").textContent = s.name;
    $("mm-warn").textContent = s.badDate ? "تاریخ را به شکل 1405-09-25 بنویسید" : "";
    $("mm-count").textContent = s.outline ? `${fa(s.outline.split("\n").length)} گره` : "";
    if ($("mm-upload")) $("mm-upload").href = `${repo}/upload/main/courses/${s.course}/mindmaps`;
    localStorage.setItem("mm-draft", JSON.stringify({ text: $("mm-text").value, course: s.course, date: $("mm-date").value }));
    clearTimeout(timer);
    timer = setTimeout(() => {
      $("mm-frame").srcdoc = s.outline ? mindmapFile(s.title, s.outline, $("mm-expand").value)
        : `<p style="font-family:Tahoma;color:#888;text-align:center;margin-top:40px" dir="rtl">طرح کلی را در کادر بچسبانید…</p>`;
    }, now === true ? 0 : 500);
  };
  ["mm-text", "mm-week", "mm-date", "mm-course", "mm-expand"].forEach((id) => $(id).addEventListener("input", update));
  $("mm-sample").addEventListener("click", () => { $("mm-text").value = MM_SAMPLE; update(true); });
  $("mm-download").addEventListener("click", () => {
    const s = state();
    if (!s.outline) return $("mm-text").focus();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([mindmapFile(s.title, s.outline, $("mm-expand").value)], { type: "text/html;charset=utf-8" }));
    a.download = s.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $("mm-copy").addEventListener("click", async () => {
    const s = state();
    if (!s.outline) return $("mm-text").focus();
    await navigator.clipboard.writeText(mindmapFile(s.title, s.outline, $("mm-expand").value));
    $("mm-copy").textContent = "✓ کپی شد";
    setTimeout(() => { $("mm-copy").textContent = "📋 کپی کد"; }, 1500);
  });
  update(true);
}

function notFound() {
  setPage(`<div class="error"><p>این صفحه پیدا نشد.</p><a class="btn" href="#/">بازگشت به درس‌ها</a></div>`, "پیدا نشد");
}

// ── podcast player ───────────────────────────────────────
function playerHtml(item, title) {
  return `<section class="player" aria-label="پخش‌کننده‌ی پادکست">
    <div class="cover" aria-hidden="true">🎧</div>
    <div>
      <h2>${esc(title)}</h2>
      <audio controls preload="metadata" src="${url(item.path)}"></audio>
      <div class="row" role="group" aria-label="سرعت پخش">
        ${[1, 1.25, 1.5, 2].map((r) => `<button type="button" data-rate="${r}" aria-pressed="${r === 1}">${fa(r)}×</button>`).join("")}
        <a href="${url(item.path)}" download>⬇️ دانلود</a>
      </div>
    </div>
  </section>`;
}

function wirePlayer(item) {
  const audio = main.querySelector(".player audio");
  const key = "pos:" + item.path;
  const rateKey = "podcast-rate";
  const saved = Number(localStorage.getItem(key) || 0);
  const rate = Number(localStorage.getItem(rateKey) || 1);
  audio.addEventListener("loadedmetadata", () => { if (saved > 5 && saved < audio.duration - 5) audio.currentTime = saved; }, { once: true });
  let last = 0;
  audio.addEventListener("timeupdate", () => {
    if (Math.abs(audio.currentTime - last) > 5) { last = audio.currentTime; localStorage.setItem(key, String(Math.floor(last))); }
  });
  audio.addEventListener("ended", () => localStorage.removeItem(key));
  const buttons = main.querySelectorAll(".player [data-rate]");
  const setRate = (r) => {
    audio.playbackRate = r;
    localStorage.setItem(rateKey, String(r));
    buttons.forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.rate) === r));
  };
  buttons.forEach((b) => b.addEventListener("click", () => setRate(Number(b.dataset.rate))));
  setRate(rate);
}

// ── panels ───────────────────────────────────────────────
async function renderKind(kind, items) {
  const panel = document.getElementById("panel");
  if (!panel || !items?.length) return;
  // Prefer PDF for briefs and HTML for mind maps; other versions are offered as a switch.
  const pref = { brief: ["pdf", "md"], assignment: ["md", "pdf"], mindmap: ["html", "htm", "md", "png", "jpg", "jpeg", "webp", "svg"], guide: ["html", "htm", "md"] }[kind] || [];
  const sorted = [...items].sort((a, b) => (pref.indexOf(a.type) + 99) % 99 - (pref.indexOf(b.type) + 99) % 99);
  const names = { pdf: "PDF", md: "متن", html: "تعاملی", htm: "تعاملی", png: "تصویر", jpg: "تصویر", jpeg: "تصویر", webp: "تصویر", svg: "تصویر" };

  const show = async (item) => {
    const switcher = sorted.length > 1 ? `<span class="row">${sorted.map((x, i) =>
      `<button type="button" class="btn" data-v="${i}" ${x === item ? 'aria-pressed="true" style="border-color:var(--accent)"' : ""}>${names[x.type] || x.type}</button>`).join(" ")}</span>` : "<span></span>";
    panel.replaceChildren(h(`<div class="panel-tools">${switcher}<span>${badge(item)} ${item.updated ? fmtDate(item.updated) : ""}
      <a class="btn" href="${url(item.path)}" target="_blank" rel="noopener">↗ باز کردن جدا</a></span></div><div id="body"><p class="loading">در حال بارگذاری…</p></div>`));
    panel.querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => show(sorted[Number(b.dataset.v)])));
    const body = panel.querySelector("#body");
    try {
      if (item.type === "pdf") await renderPdf(body, item.path);
      else if (item.type === "html" || item.type === "htm") renderFrame(body, item.path, kind);
      else if (["png", "jpg", "jpeg", "webp", "svg"].includes(item.type)) renderImage(body, item.path);
      else if (kind === "flashcards") await renderFlashcards(body, item.path);
      else await renderMarkdown(body, item.path);
    } catch (err) {
      console.error(err);
      body.replaceChildren(h(`<p class="error">نمایش این فایل ممکن نشد. <a href="${url(item.path)}" target="_blank" rel="noopener">باز کردن فایل</a></p>`));
    }
  };
  show(sorted[0]);
}

// Pictures (e.g. NotebookLM's mind map export) start fitted to the panel and can be
// zoomed with the buttons or a double-click; the box scrolls when zoomed in.
function renderImage(body, path) {
  const steps = [1, 1.5, 2, 3, 4];
  let i = 0;
  body.replaceChildren(h(`<div class="zoom-tools" role="group" aria-label="بزرگ‌نمایی">
      <button type="button" class="btn" data-z="1" aria-label="بزرگ‌تر">＋</button>
      <button type="button" class="btn" data-z="-1" aria-label="کوچک‌تر">－</button>
      <button type="button" class="btn" data-z="0">اندازه‌ی صفحه</button>
      <span class="zoom-level"></span>
    </div>
    <div class="zoom-box"><img src="${url(path)}" alt="نقشه‌ی ذهنی"></div>`));
  const box = body.querySelector(".zoom-box"), img = box.querySelector("img"), level = body.querySelector(".zoom-level");
  const apply = (keep) => {
    const cx = keep ? (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth : 0;
    const cy = keep ? (box.scrollTop + box.clientHeight / 2) / box.scrollHeight : 0;
    img.style.width = `${steps[i] * 100}%`;
    level.textContent = i ? `${fa(Math.round(steps[i] * 100))}٪` : "";
    if (keep) { box.scrollLeft = cx * box.scrollWidth - box.clientWidth / 2; box.scrollTop = cy * box.scrollHeight - box.clientHeight / 2; }
  };
  body.querySelectorAll("[data-z]").forEach((b) => b.addEventListener("click", () => {
    const d = Number(b.dataset.z);
    i = d === 0 ? 0 : Math.min(steps.length - 1, Math.max(0, i + d));
    apply(true);
  }));
  img.addEventListener("dblclick", () => { i = i ? 0 : 2; apply(true); });
  apply(false);
}

function renderFrame(body, path, kind) {
  // Mind-map pages (e.g. Markmap) need their own origin to start, so the sandbox keeps
  // allow-same-origin. The site holds no sign-ins or private data; it only blocks
  // forms, top-level navigation and downloads from contributor HTML.
  // Learning guides are long pages, so they get a taller frame.
  const cls = kind === "guide" ? "mindmap-frame guide-frame" : "mindmap-frame";
  body.replaceChildren(h(`<iframe class="${cls}" src="${url(path)}" sandbox="allow-scripts allow-same-origin allow-popups" title="${KINDS[kind]?.label || "صفحه"}"></iframe>`));
}

async function renderPdf(body, path) {
  const pdfjs = await lib("pdfjs");
  pdfjs.GlobalWorkerOptions.workerSrc = CDN.pdfWorker;
  // disableFontFace: draw glyphs from the PDF's own font data. Handing Persian
  // fonts to the browser as web fonts drops letter joining in Chromium.
  const doc = await pdfjs.getDocument({ url: url(path), cMapUrl: CDN.pdfCmaps, cMapPacked: true, disableFontFace: true }).promise;
  const wrap = document.createElement("div");
  wrap.className = "pdf-pages";
  body.replaceChildren(wrap);
  const width = Math.min(820, body.clientWidth || 820);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: (width / base.width) * dpr });
    const canvas = document.createElement("canvas");
    canvas.width = vp.width; canvas.height = vp.height;
    canvas.setAttribute("aria-label", `صفحه‌ی ${fa(p)} از ${fa(doc.numPages)}`);
    wrap.append(canvas);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
  }
}

const stripFrontMatter = (t) => t.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

async function fetchText(path) {
  const r = await fetch(url(path));
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.text();
}

async function renderMarkdown(body, path) {
  const [{ marked }, { default: DOMPurify }, text] = await Promise.all([lib("marked"), lib("purify"), fetchText(path)]);
  let md = stripFrontMatter(text)
    .replace(/^\*\*پرامپت:\*\*.*$/m, ""); // prompt links point inside the repo, not useful to readers
  const html = DOMPurify.sanitize(marked.parse(md), { ADD_TAGS: ["details", "summary"], ADD_ATTR: ["dir", "open"] });
  const div = document.createElement("div");
  div.className = "md";
  div.innerHTML = html;
  // Resolve relative links and pictures against the file's own folder.
  const base = new URL(url(path), location.href);
  div.querySelectorAll("img[src]").forEach((el) => { el.src = new URL(el.getAttribute("src"), base).href; });
  div.querySelectorAll("a[href]").forEach((el) => {
    const href = el.getAttribute("href");
    if (/^(https?:|mailto:|#)/.test(href)) { if (href.startsWith("http")) { el.target = "_blank"; el.rel = "noopener"; } return; }
    if (DATA.repo) { el.href = new URL(href, `${DATA.repo}/blob/main/${path}`).href; el.target = "_blank"; el.rel = "noopener"; }
  });
  const blocks = [...div.querySelectorAll("pre > code.language-mermaid")];
  blocks.forEach((code) => {
    const m = document.createElement("div");
    m.className = "mermaid";
    m.textContent = code.textContent;
    code.parentElement.replaceWith(m);
  });
  body.replaceChildren(div);
  if (blocks.length) {
    const { default: mermaid } = await lib("mermaid");
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    mermaid.initialize({ startOnLoad: false, theme: dark ? "dark" : "default", fontFamily: "Vazirmatn, Tahoma, sans-serif" });
    await mermaid.run({ nodes: div.querySelectorAll(".mermaid") });
  }
}

async function renderFlashcards(body, path) {
  const text = stripFrontMatter(await fetchText(path));
  const block = text.match(/```(?:text|tsv)?\r?\n([\s\S]*?)```/);
  const lines = (block ? block[1] : "").split(/\r?\n/).map((l) => l.split("\t")).filter((p) => p.length >= 2 && p[0].trim());
  const cards = lines.filter(([f]) => f.trim() !== "سؤال روی کارت");
  if (!cards.length) return renderMarkdown(body, path);
  let i = 0;
  const blob = URL.createObjectURL(new Blob([cards.map((c) => c.join("\t")).join("\n")], { type: "text/plain;charset=utf-8" }));
  body.replaceChildren(h(`<div class="deck">
    <button type="button" class="flash" aria-live="polite"><div class="flash-inner"><div class="flash-face front"></div><div class="flash-face back"></div></div></button>
    <div class="deck-nav">
      <button type="button" class="btn" data-d="-1">→ قبلی</button>
      <span class="count"></span>
      <button type="button" class="btn" data-d="1">بعدی ←</button>
    </div>
    <p class="empty-note">روی کارت بزنید تا پاسخ را ببینید · <a href="${blob}" download="flashcards.txt">دانلود برای Anki</a></p>
  </div>`));
  const flash = body.querySelector(".flash");
  const draw = () => {
    flash.classList.remove("flipped");
    flash.querySelector(".front").textContent = cards[i][0].trim();
    flash.querySelector(".back").textContent = cards[i].slice(1).join(" ").trim();
    body.querySelector(".count").textContent = `${fa(i + 1)} از ${fa(cards.length)}`;
  };
  flash.addEventListener("click", () => flash.classList.toggle("flipped"));
  body.querySelectorAll("[data-d]").forEach((b) => b.addEventListener("click", () => {
    i = (i + Number(b.dataset.d) + cards.length) % cards.length; draw();
  }));
  draw();
}

// ── router ───────────────────────────────────────────────
function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  window.scrollTo(0, 0);
  if (parts[0] === "c" && parts[2] === "s") return sessionPage(parts[1], parts[3], parts[4]);
  if (parts[0] === "c" && parts[2] === "exam") return examPage(parts[1], parts[3]);
  if (parts[0] === "c" && parts[2] === "hw") return assignmentPage(parts[1], parts[3]);
  if (parts[0] === "c" && parts[1]) return coursePage(parts[1]);
  if (parts[0] === "about") return aboutPage();
  if (parts[0] === "mindmap") return mindmapMakerPage();
  return homePage();
}

async function start() {
  try {
    const r = await fetch("data.json", { cache: "no-cache" });
    DATA = await r.json();
  } catch (err) {
    console.error(err);
    main.replaceChildren(h(`<div class="error">بارگذاری فهرست درس‌ها ممکن نشد. صفحه را دوباره باز کنید.</div>`));
    return;
  }
  const updated = document.getElementById("updated");
  if (updated && DATA.generated) updated.textContent = "آخرین به‌روزرسانی: " + fmtDate(DATA.generated);
  addEventListener("hashchange", route);
  route();
}
start();
