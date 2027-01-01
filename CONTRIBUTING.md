# Contributing / المساهمة

**LAB 88 — Natural Language Processing & Language AI Engineering Lab**
MURTAZA ENGINEERING & TECHNOLOGY LABS · المطور مرتضى / Developer Mortada

## Rules / القواعد

- Keep every model honest: default texts are labelled synthetic samples in
  the UI, exports and docs; every formula variant (TF-IDF idf, BM25 idf,
  smoothing, TextRank damping) stays declared. Never claim an LLM runs here,
  never present corpus-built PPMI as pretrained, and never present the small
  sentiment lexicon as truth.
- Keep the lab bilingual (Arabic RTL / English LTR): every new string needs both
  languages, including Sabouna answers and error messages.
- No external libraries; `index.html` stays a single self-contained file.
  Content must be visible by default (no scroll-gated hiding) and respect
  `prefers-reduced-motion`.
- Strict input validation: invalid input shows a bilingual error and clears stale
  results — never `NaN`/`Infinity` on screen, never silent normalization of CSV.
- Sabouna AI answers lab questions locally from live data; general questions go
  to the Sabouna assistant endpoint. Never add a credential/key field to the UI.

## Before submitting / قبل الإرسال

```bash
node tests/test_lab88.js
node tests/dom_stub_test.js
python3 tests/expected_values.py
```

Add logic tests with independently computed expected values for any calculation
change, and update `README.md`, `docs/REFERENCES.md` and `TEST_LOG.md` when
behaviour or model limits change.

- أبقِ النماذج صادقة وموسومة: النصوص الافتراضية عينات اصطناعية موسومة،
  وصيغ المعادلات معلنة، ولا تدّعِ نموذجاً لغوياً كبيراً ولا تضمينات مدربة مسبقاً.
- حافظ على ثنائية اللغة كاملة، وبلا مكتبات خارجية، والمحتوى ظاهر افتراضياً.
