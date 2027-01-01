# LAB 88 — مختبر هندسة معالجة اللغة الطبيعية وذكاء اللغة
# Natural Language Processing & Language AI Engineering Lab

**MURTAZA ENGINEERING & TECHNOLOGY LABS · Developer: MURTAZA**
**المطور مرتضى / Developer Mortada**

- Preview / المعاينة: https://murtaza-omr.github.io/lab-natural-language-processing/
- Repository / المستودع: https://github.com/Murtaza-omr/lab-natural-language-processing
- Unified labs platform / منصة المختبرات الموحدة: https://murtaza-omr.github.io/murtaza-engineering-labs/
- Mortada Platform / منصة المطور مرتضى: https://murtaza-omr.github.io/

## الوصف

مختبر تفاعلي ثنائي اللغة (عربي RTL / إنجليزي LTR) بعشر وحدات معالجة لغة طبيعية
كلاسيكية تُحسب فعلياً في متصفحك على نصوص قابلة للتحرير، مع لوحة تحكم حية
بـ11 مؤشراً محسوباً، ورسوم من البيانات الحالية، ومساعد صابونة AI، وتصدير
JSON/CSV مع مصدر البيانات.

**بصراحة: هذا المختبر لا يشغّل نموذجاً لغوياً كبيراً (LLM).** كل وحدة خوارزمية
كلاسيكية معلنة بمعادلتها وحدودها داخل الواجهة، والنصوص الافتراضية عينات
اصطناعية موسومة — عدّلها بنصوصك فتتحدث كل النتائج والمؤشرات فوراً.

## Description

A bilingual (Arabic RTL / English LTR) interactive lab with ten classical NLP
modules computed live in your browser on editable texts, a live dashboard of
11 computed KPIs, charts from the current data, the Sabouna AI assistant, and
JSON/CSV export with provenance.

**Honestly: this lab does NOT run a large language model (LLM).** Every module
is a declared classical algorithm with its equation and limits in the UI, and
the default texts are labelled synthetic samples — edit them with your own
texts and every result and KPI updates immediately.

## الوحدات / Modules

1. **Tokenization, text statistics & Zipf** — Unicode-aware tokens, types/TTR,
   hapax, mean token length, sentences, Zipf log-log regression slope + R².
2. **TF-IDF** — `tf = count/docLength`, `idf = ln((1+N)/(1+df)) + 1`
   (declared smoothed variant), top terms per document, cosine similarity matrix.
3. **BM25 retrieval** — editable `k1`/`b`,
   `idf = ln(1+(N−df+0.5)/(df+0.5))`, ranked documents with per-term contributions.
4. **N-gram language model** — unigram/bigram with add-k smoothing and a reserved `<unk>` type,
   perplexity on held-out text, next-word predictions including `<unk>`.
5. **Naive Bayes classification** — multinomial NB, Laplace `alpha`, log-space
   normalized posteriors, leave-one-out accuracy and confusion counts.
6. **Lexicon sentiment** — small declared editable EN+AR lexicon, 3-word
   negation window, pre/postposed intensifiers, Arabic normalization. Lexicon method only; sarcasm/context are
   not understood and the lexicon is not sentiment truth.
7. **Edit distance & spelling** — Levenshtein DP table, alignment/backtrace,
   correction candidates ranked by distance then declared frequency.
8. **TextRank summarization** — sentence cosine graph, PageRank
   (`d=0.85`, tol `1e-6`, max 200 iterations), extractive summary in original order.
9. **PPMI embeddings** — co-occurrence window, PPMI matrix, cosine nearest
   neighbours, 2D PCA projection (Jacobi eigendecomposition). Built from
   your corpus only — **not pretrained**; small corpora are noisy.
10. **Strict CSV analysis** — schema `label,tokens,score`, quoted fields,
    malformed rows rejected with line numbers, no silent normalization,
    5,000-row cap, per-label means and Pearson correlation.

## طريقة الاستخدام / How to use

1. افتح رابط المعاينة؛ لوحة التحكم أعلى الصفحة تعرض المؤشرات الحية.
   Open the preview; the dashboard at the top shows the live KPIs.
2. بدّل اللغة من زر اللغة في الأعلى — كل الواجهة والمؤشرات وصابونة تتبدل.
   Toggle the language from the top button — UI, KPIs and Sabouna all switch.
3. عدّل أي نص أو رقم في الوحدات العشر؛ النتائج والرسوم والمؤشرات تتحدث فوراً،
   والمدخل غير الصالح يظهر خطأً ثنائي اللغة ويُخفي النتيجة القديمة.
   Edit any text or number in the ten modules; results, charts and KPIs update
   immediately, and invalid input shows a bilingual error and clears stale output.
4. جرّب: نصك في الوحدة 1، استعلام BM25 في 3، غيّر `k` في 4 وراقب الحيرة،
   أضف أسطر `label|text` في 5، وعدّل المعجم في 6.
   Try: your text in module 1, a BM25 query in 3, change `k` in 4 and watch
   perplexity, add `label|text` lines in 5, edit the lexicon in 6.
5. صدّر النتائج الحالية JSON أو CSV من لوحة التحكم (مع مصدر البيانات وحارس
   حقن الصيغ). Export current results as JSON or CSV from the dashboard
   (with provenance and a formula-injection guard).
6. اضغط كرة صابونة AI الحمراء واسألها عن الوحدات والمؤشرات الحية (تجيب محلياً)
   أو أي سؤال عام. Tap the red Sabouna AI sphere and ask about modules and
   live KPIs (answered locally) or any general question.

## الحدود باختصار / Limits in brief

- تقطيع قاعدي لا صرفي؛ لا فصل للواصق العربية. Rule-based, not morphological;
  Arabic clitics are not split.
- TF-IDF/BM25 حقيبة كلمات معجمية بلا فهم دلالي. Lexical bag-of-words, no
  semantic understanding.
- نموذج n-gram سياقه كلمة واحدة؛ ليس LLM. One-word context; not an LLM.
- بايز الساذج يفترض استقلال الكلمات واحتمالاته مفرطة الثقة غالباً.
  Naive Bayes assumes word independence; posteriors are often overconfident.
- المشاعر معجمية صغيرة معلنة، لا حقيقة. Small declared lexicon, not truth.
- PPMI من مدونتك الصغيرة فقط، ليست مدربة مسبقاً، وكلمات الوقف لا تُحذف.
  PPMI from your small corpus only, not pretrained, stopwords kept.
- CSV صارم: الترويسة حرفياً `label,tokens,score`. Strict CSV header, exactly
  `label,tokens,score`.

## الاختبارات / Tests

```bash
node tests/test_lab88.js       # logic vs independent Python oracle
node tests/dom_stub_test.js    # DOM-stub render/KPI/language/Sabouna routing
python3 tests/expected_values.py
```

## التواصل / Contact

- Instagram: [@hd34](https://instagram.com/hd34)
- Phone: [+17633422732](tel:+17633422732) · [+447576061496](tel:+447576061496)

**المطور مرتضى / Developer Mortada** — MURTAZA ENGINEERING & TECHNOLOGY LABS
