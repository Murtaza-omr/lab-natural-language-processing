# TEST_LOG — LAB 88 Natural Language Processing & Language AI Engineering Lab

MURTAZA ENGINEERING & TECHNOLOGY LABS · المطور مرتضى / Developer Mortada
Slot: 2027-01-01 22:00 Asia/Baghdad · Planned preview:
https://murtaza-omr.github.io/lab-natural-language-processing/

## Builder self-test (2027-01-01)

Commands run locally by the builder agent:

```bash
node --check <each inline script>     # 2 scripts, both OK
node tests/test_lab88.js              # logic vs independent Python oracle
node tests/dom_stub_test.js           # DOM-stub render/KPI/language/Sabouna
python3 tests/expected_values.py      # independent oracle, prints defaults
```

Results:

- `tests/test_lab88.js`: **123 passed, 0 failed**. Covers all ten modules
  against independently computed Python values, validation/range errors,
  strict CSV (quoted fields, `__proto__`/`constructor` labels, duplicate
  header, malformed rows with line numbers, row cap, huge numbers, blank
  lines), formula-injection guard, negation+intensifier sentiment, edit
  alignment reconstruction, TextRank score sum, PPMI PCA finiteness, and
  honesty strings (no-LLM statement, credit, contacts, no LAB 87 residue).
- `tests/dom_stub_test.js`: **61 passed, 0 failed** (drawOps=2531 at a
  390×844 phone viewport stub). Covers 10 rendered modules with synthetic
  labels, 11 KPIs with exact default displays, no NaN/Infinity, language
  toggle RTL↔LTR with input preservation, invalid-input error + stale-output
  clearing + KPI unavailable (not stale) + recovery, Sabouna panel, local
  answers from live values, routing traps (creator economy, transformer
  embeddings, generic summarization/CSV, long general BM25 question all go
  to the service), greeting not swallowing a KPI question, server error not
  shown literally, concurrent-send guard with local answers still working,
  timeout during `res.json()`, non-string reply, history capped at 10.
- `tests/expected_values.py`: independent reimplementation (including a
  Unicode-category tokenizer matching the declared JS rules, Arabic combining
  marks included) — prints every default KPI asserted above.

Bugs found and fixed during builder self-test:

1. Python oracle tokenizer split Arabic words at combining marks (shadda);
   oracle rewritten with Unicode categories to mirror the declared rules.
   JS values were correct; expected values updated from the fixed oracle.
2. TF-IDF top-weight tie: oracle and JS picked different tied terms.
   Tie-break declared in the UI (earliest document, then alphabetical) and
   implemented in both.
3. Sabouna chat timeout during `res.json()` was swallowed as an empty
   reply; now reported honestly as a timeout.
4. Sabouna local routing tightened: generic CSV questions and long general
   questions merely mentioning a module word now go to the service.

Default KPI values (labelled synthetic defaults; full precision in the
builder report): word tokens 45 (types 30), Zipf slope −0.503087…,
top TF-IDF 0.212921… (`learns`), BM25 top 2.622158…, bigram perplexity
8.062538… (reserved `<unk>`), Naive Bayes LOO accuracy 1.0 (12/12, separable synthetic set),
mean sentiment 0.9 (Arabic postposed جدا applied), edit distance 2, TextRank top 0.231577…,
PPMI nearest cosine 0.679701… (`the`), CSV mean score 0.70375
(displayed 0.7037 by JS `toFixed(4)`).

Not tested by the builder: real iPhone rendering/touch, live GitHub Pages
serving, live Sabouna endpoint reply (stubbed offline), real-browser layout
at 390px (DOM stub only). Publishing and integration are handled by the
parent agent after the 20-agent test.

## 20-agent test — fixes applied and rechecked (2027-01-01)

The 20 test agents found real issues; the confirmed ones were fixed and the
affected areas rechecked with the updated suites above (123 logic + 61 DOM):
sentiment prototype/NaN (`constructor`), Arabic negation forms and
postposed intensifiers with normalization, strict lexicon parsing, reserved
`<unk>` n-gram normalization, Jacobi PCA (replacing non-converged power
iteration), strict CSV quote/CR handling, dashboard stale-chart clearing,
export/Sabouna debounce flushing, PPMI no-neighbour unavailable KPI, Sabouna
routing traps, BM25/NB performance caps, dirty-module recompute, hero-canvas
resize/off-screen pause, and mobile/accessibility fixes (16px textareas,
hero geometry, chart label thinning, chat label/Escape/focus, skip-link
target, heat-cell contrast, table scope, dir=auto, forced-colors).
Real iPhone rendering/touch remains Mortada's verdict.
