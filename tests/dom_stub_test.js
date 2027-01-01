"use strict";
/* LAB 88 DOM-stub simulation (no jsdom needed): executes all inline scripts
   against a minimal DOM, verifying render, KPIs, hero draw ops, language
   toggle, invalid-input handling and Sabouna local/general routing. */
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log("FAIL:", n)); };

let drawOps = 0;
function ctxStub() {
  return new Proxy({}, {
    get(t, p) {
      if (p === "createLinearGradient" || p === "createRadialGradient")
        return () => ({ addColorStop() {} });
      if (p === "measureText") return () => ({ width: 10 });
      if (p === "canvas") return null;
      return (...a) => { drawOps++; };
    },
    set() { return true; }
  });
}
const registry = {};
function unesc(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'").replace(/&amp;/g, "&");
}
class El {
  constructor(id) {
    this.id = id || ""; this.children = []; this.style = {};
    this._html = ""; this.textContent = ""; this.value = "";
    this.clientWidth = 800; this.clientHeight = 280;
    this.scrollHeight = 1000; this.scrollTop = 0;
    this.handlers = {}; this.attrs = {}; this._classes = new Set();
    const self = this;
    this.classList = {
      add: c => self._classes.add(c),
      remove: c => self._classes.delete(c),
      contains: c => self._classes.has(c),
      toggle: (c, force) => {
        const on = force !== undefined ? force : !self._classes.has(c);
        if (on) self._classes.add(c); else self._classes.delete(c);
        return on;
      }
    };
  }
  set innerHTML(v) {
    this._html = v;
    if (v === "") { this.children = []; return; }
    for (const m of v.matchAll(/<input id="([^"]+)"[^>]*value="([^"]*)"/g))
      getEl(m[1]).value = unesc(m[2]);
    for (const m of v.matchAll(/<textarea id="([^"]+)"[^>]*>([\s\S]*?)<\/textarea>/g))
      getEl(m[1]).value = unesc(m[2]);
    for (const m of v.matchAll(/<(?:canvas|div|button|section|span) id="([^"]+)"/g))
      getEl(m[1]);
  }
  get innerHTML() { return this._html; }
  get lastChild() { return this.children[this.children.length - 1]; }
  get firstChild() { return this.children[0]; }
  appendChild(c) { this.children.push(c); return c; }
  removeChild(c) { this.children = this.children.filter(x => x !== c); return c; }
  remove() {}
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); }
  click() { (this.handlers.click || []).forEach(f => f({ target: this })); }
  focus() {}
  getContext() { return ctxStub(); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 20, height: 20 }; }
  querySelectorAll() { return []; }
}
function getEl(id) { if (!registry[id]) registry[id] = new El(id); return registry[id]; }

global.window = global;
global.document = {
  hidden: false,
  documentElement: new El("html"),
  body: new El("body"),
  getElementById: getEl,
  createElement: () => new El(""),
  querySelectorAll: () => [],
  addEventListener() {}
};
global.innerWidth = 390; global.innerHeight = 844; /* phone viewport */
global.devicePixelRatio = 3;
global.matchMedia = q => ({ matches: false, media: q, addEventListener() {} });
global.addEventListener = () => {};
let rafCb = null;
global.requestAnimationFrame = cb => { rafCb = cb; return 1; };
global.cancelAnimationFrame = () => {};
global.fetch = () => Promise.reject(new Error("offline stub"));
global.Blob = class { constructor(parts) { this.parts = parts; } };
global.URL.createObjectURL = () => "blob:x";
global.URL.revokeObjectURL = () => {};

eval(scripts.join("\n") +
  "\n;global.__computeAll = computeAll;" +
  "\n;global.__localAnswer = localAnswer;" +
  "\n;global.__setChatTimeout = function(ms){CHAT_TIMEOUT_MS = ms;};" +
  "\n;global.__chatHistory = function(){return chatHistory;};");

/* hero animation frame draws */
if (rafCb) rafCb(1000);
ok("hero+bg drew first frame (ops>50)", drawOps > 50);

const modulesHtml = getEl("modules").innerHTML;
ok("10 module sections rendered", (modulesHtml.match(/<section class="card"/g) || []).length === 10);
ok("synthetic labels on modules", (modulesHtml.match(/عيّنة اصطناعية موسومة/g) || []).length >= 10);
const kpiHtml = getEl("kpis").innerHTML;
ok("11 KPIs rendered", (kpiHtml.match(/class="kpi"/g) || []).length === 11);
ok("KPI word tokens 45", kpiHtml.includes(">45<"));
ok("KPI Zipf -0.503", kpiHtml.includes("-0.503"));
ok("KPI TF-IDF 0.2129 learns", kpiHtml.includes("0.2129") && kpiHtml.includes("learns"));
ok("KPI BM25 2.6222", kpiHtml.includes("2.6222"));
ok("KPI perplexity 8.063", kpiHtml.includes("8.063"));
ok("KPI NB accuracy 100.0%", kpiHtml.includes("100.0%"));
ok("KPI sentiment 0.900", kpiHtml.includes("0.900"));
ok("KPI edit distance 2", kpiHtml.includes(">2<"));
ok("KPI TextRank 0.2316", kpiHtml.includes("0.2316"));
ok("KPI PPMI 0.6797 the", kpiHtml.includes("0.6797") && kpiHtml.includes("the"));
ok("KPI CSV mean displayed 0.7037", kpiHtml.includes("0.7037"));
let allOut = "";
for (let i = 1; i <= 10; i++) allOut += getEl("m" + i + "_out").innerHTML;
ok("all 10 module outputs have tables", (allOut.match(/<table>/g) || []).length >= 10);
ok("no NaN in outputs", !/NaN/.test(allOut + kpiHtml));
ok("no Infinity in outputs", !/Infinity/.test(allOut + kpiHtml));
ok("event log has open entry", getEl("eventLog").children.length >= 1);
ok("KPI note names synthetic defaults",
  getEl("kpiNote").textContent.includes("اصطناعية"));
ok("footer contacts rendered",
  getEl("footer").innerHTML.includes("@hd34") &&
  getEl("footer").innerHTML.includes("tel:+17633422732"));
ok("hero honesty no-LLM", getEl("heroHonest").textContent.includes("لا يشغّل نموذجاً لغوياً كبيراً"));

/* language toggle flips direction and preserves inputs */
getEl("m3_query").value = "custom query words";
getEl("langBtn").click();
ok("LTR after toggle", global.document.documentElement.dir === "ltr");
ok("input preserved across toggle", getEl("m3_query").value === "custom query words");
ok("English KPI label", getEl("kpis").innerHTML.includes("Word tokens"));
getEl("m3_query").value = "language model data";
getEl("langBtn").click();
ok("RTL restored", global.document.documentElement.dir === "rtl");
global.__computeAll(false);

/* invalid input -> error shown, stale output cleared, KPI unavailable */
getEl("m3_k1").value = "99";
global.__computeAll(false);
ok("invalid k1 error shown", getEl("m3_err").classList.contains("show"));
ok("invalid k1 aria-invalid", getEl("m3_k1").getAttribute("aria-invalid") === "true");
ok("stale BM25 output cleared", getEl("m3_out").innerHTML === "");
ok("BM25 KPI unavailable not stale", getEl("kpis").innerHTML.includes("غير متاح") &&
  !getEl("kpis").innerHTML.includes("2.6222"));
getEl("m3_k1").value = "1.5";
global.__computeAll(false);
ok("recovery after fix", !getEl("m3_err").classList.contains("show") &&
  getEl("kpis").innerHTML.includes("2.6222"));
ok("aria-invalid removed after fix", getEl("m3_k1").getAttribute("aria-invalid") === undefined);

/* Sabouna panel + local answers from live data */
getEl("sabounaBtn").click();
ok("sabouna panel opens", getEl("sabounaPanel").classList.contains("open"));
getEl("chatInput").value = "ما حيرة bigram الحالية؟";
getEl("chatSend").click();
const chatText = getEl("chatLog").children.map(c => c.textContent).join(" ");
ok("sabouna local perplexity 8.063", chatText.includes("8.063"));

const LA = global.__localAnswer;
ok("identity Arabic", /صابونة AI/.test(LA("منو انت؟")) && /المطور مرتضى/.test(LA("من هو مطورك؟")));
ok("identity English", /Sabouna AI/.test(LA("who created you?")) &&
  /Developer Mortada/.test(LA("Who built you?")));
ok("creator economy not hijacked", LA("What is a creator economy?") === null);
ok("transformer embeddings not hijacked",
  LA("Explain transformers and embeddings in large language models") === null);
ok("generic summarization not hijacked", LA("لخص لي هذا المقال الطويل عن الاقتصاد") === null);
ok("generic csv not hijacked", LA("How do I open a csv file in Excel?") === null);
ok("long general BM25 question not hijacked",
  LA("What is BM25 in search engines generally and how do large production systems tune it at web scale over billions of documents?") === null);
ok("greeting short", /هلا/.test(LA("هلا، كيف حالك؟")));
ok("greeting does not swallow KPI question",
  /8\.063/.test(LA("مرحبا، ما حيرة bigram الحالية؟")));
ok("answer language follows question",
  /perplexity/i.test(LA("what is the current bigram perplexity?")));
ok("dashboard answer lists KPIs", /2\.6222|BM25/.test(LA("ما مؤشرات لوحة التحكم؟")));
ok("sentiment answer warns lexicon limits", /سخرية/.test(LA("اشرح تحليل المشاعر")));
ok("ppmi answer not pretrained", /ليست مدربة مسبقاً/.test(LA("اشرح PPMI")));
ok("what-is-lab honesty", /لا يشغّل نموذجاً لغوياً كبيراً/.test(LA("ما هذا المختبر؟")));

ok("developer lab question local", /Developer Mortada/.test(LA("Who created this lab?")) && /المطور مرتضى/.test(LA("من هو المطور؟")));
ok("general CSV schema not hijacked", LA("Explain CSV schema in general") === null);
ok("general Arabic feelings not hijacked", LA("كيف أتعامل مع مشاعر الحزن؟") === null);
ok("Arabic definite extractive local", /TextRank/.test(LA("ما هو التلخيص الاستخراجي؟")));
ok("long live BM25 local", /BM25/.test(LA("Please tell me the BM25 top document score and the query terms right now please, thanks a lot")));

/* async chat: server error not literal, concurrent guard, timeout */
(async () => {
  const chatLog = getEl("chatLog");
  const lastText = () => chatLog.children[chatLog.children.length - 1].textContent;
  global.fetch = () => Promise.resolve({
    ok: false, json: () => Promise.resolve({ error: "SECRET_INTERNAL_TRACE" }) });
  getEl("chatInput").value = "سؤال عام بعيد تماما xyz";
  getEl("chatSend").click();
  await new Promise(r => setTimeout(r, 30));
  ok("server error not shown literally",
    !chatLog.children.map(c => c.textContent).join(" ").includes("SECRET_INTERNAL_TRACE") &&
    /خادم صابونة بخطأ/.test(lastText()));
  ok("history matches displayed error",
    global.__chatHistory().slice(-1)[0].content === lastText());
  let resolveFetch;
  global.fetch = () => new Promise(res => { resolveFetch = res; });
  getEl("chatInput").value = "general question one qqq";
  getEl("chatSend").click();
  const countWhileSending = chatLog.children.length;
  getEl("chatInput").value = "general question two qqq";
  getEl("chatSend").click();
  ok("concurrent general send gets busy feedback, no second fetch",
    chatLog.children.length === countWhileSending + 1 && /busy/.test(lastText()));
  getEl("chatInput").value = "ما حيرة bigram الحالية؟";
  getEl("chatSend").click();
  ok("local answer works while general request pending", /8\.063/.test(lastText()));
  resolveFetch({ ok: true, json: () => Promise.resolve({ reply: "done reply" }) });
  await new Promise(r => setTimeout(r, 30));
  ok("first reply lands after guard release",
    chatLog.children.map(c => c.textContent).includes("done reply"));
  global.__setChatTimeout(40);
  global.fetch = (url, opts) => Promise.resolve({
    ok: true,
    json: () => new Promise((res, rej) => {
      if (opts && opts.signal)
        opts.signal.addEventListener("abort", () => rej(new Error("aborted")));
    }) });
  getEl("chatInput").value = "another general question www";
  getEl("chatSend").click();
  await new Promise(r => setTimeout(r, 150));
  ok("timeout during res.json reported as timeout",
    /Timed out/.test(lastText()) && !/empty reply/i.test(lastText()));
  global.__setChatTimeout(20000);
  global.fetch = () => Promise.resolve({
    ok: true, json: () => Promise.resolve({ reply: { nested: 1 } }) });
  getEl("chatInput").value = "general question with object reply zzz";
  getEl("chatSend").click();
  await new Promise(r => setTimeout(r, 30));
  ok("non-string reply not rendered as object",
    /empty reply/i.test(lastText()) && !/object Object/.test(lastText()));
  ok("history capped at 10", global.__chatHistory().length <= 10);

  console.log(`LAB88 DOM-stub tests: ${pass} passed, ${fail} failed (drawOps=${drawOps})`);
  process.exit(fail ? 1 : 0);
})();
