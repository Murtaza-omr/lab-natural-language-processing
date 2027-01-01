"use strict";
/* LAB 88 logic tests — expected values computed independently in Python
   (tests/expected_values.py reimplements the declared algorithms). */
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
global.window = {};
eval(scripts[0]);
const F = global.window.LAB88;
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log("FAIL:", name); } }
function near(name, got, want, tol = 1e-9) {
  ok(name + ` (got ${got}, want ${want})`, Math.abs(got - want) <= tol);
}
function throws(name, fn, code) {
  try { fn(); ok(name + " should throw", false); }
  catch (e) { ok(name + " throws " + code, !code || e.message === code); }
}

/* defaults (labelled synthetic) — must match index.html DEFAULTS */
const M1 = "Language models learn from text data. The model reads text and the data teaches the model. Words carry meaning and meaning grows with context. اللغة تحمل المعنى والنص يحمل اللغة. البيانات تعلّم النموذج والنموذج يقرأ النص. Language data and text data shape every language model.";
const CORPUS = "The language model learns word patterns from text data\nFootball teams train hard and win matches with strong defence\nFresh bread and sweet dates make a simple breakfast\nData models predict text and language patterns from words";
ok("default M1 text present in html", html.includes("Language models learn from text data"));
ok("default corpus present in html", html.includes("Football teams train hard"));
ok("no LAB87 residue", !/reinforcement|gridworld|q-learning|LAB 87/i.test(html));
ok("no api key field", !/api[_-]?key/i.test(html.replace(/never|no api/gi, "")) || !/<input[^>]*key/i.test(html));
ok("credit present", html.includes("المطور مرتضى / Developer Mortada"));
ok("contacts present", html.includes("https://instagram.com/hd34") &&
  html.includes("tel:+17633422732") && html.includes("tel:+447576061496"));
ok("no LLM claim honesty", html.includes("لا يشغّل نموذجاً لغوياً كبيراً") &&
  html.includes("does NOT run a large language model"));

/* 1 text stats */
let r = F.calcTextStats(M1);
ok("m1 tokens 51", r.tokens === 51);
ok("m1 wordTokens 45", r.wordTokens === 45);
ok("m1 types 30", r.types === 30);
near("m1 ttr", r.ttr, 0.6666666666666666);
ok("m1 hapax 22", r.hapax === 22);
near("m1 meanLen", r.meanTokenLength, 5.044444444444444);
ok("m1 sentences 6", r.sentences === 6);
near("m1 zipf slope", r.zipf.slope, -0.5030873485801607);
near("m1 zipf intercept", r.zipf.intercept, 1.527508811332809);
near("m1 zipf r2", r.zipf.r2, 0.7994543146556742);
ok("m1 top word data x4", r.ranked[0].word === "data" && r.ranked[0].count === 4);
r = F.calcTextStats("Hello, hello! Don't stop…");
ok("tokenize apostrophe+punct", r.wordTokens === 4 && r.types === 3);
throws("empty text", () => F.calcTextStats("   "), "EMPTY_TEXT");
throws("punct only", () => F.calcTextStats("!!! ???"), "NO_WORD_TOKENS");
throws("too long", () => F.calcTextStats("a ".repeat(10001)), "TEXT_TOO_LONG");
r = F.calcTextStats("same same same");
ok("single type zipf null", r.zipf === null && r.ttr === 1 / 3);

/* 2 TF-IDF */
r = F.calcTfIdf(CORPUS);
ok("m2 vocab 30", r.vocabSize === 30);
ok("m2 top term learns (tie: earliest doc)", r.topOverall.term === "learns" && r.topOverall.doc === 0);
near("m2 top weight", r.topOverall.weight, 0.21292119243046168);
near("m2 sim D1-D2 = 0", r.similarity[0][1], 0);
near("m2 sim D1-D4", r.similarity[0][3], 0.45670275782656083);
near("m2 sim diag 1", r.similarity[2][2], 1, 1e-12);
throws("tfidf one doc", () => F.calcTfIdf("only one doc"), "NEED_TWO_DOCS");

/* 3 BM25 */
r = F.calcBm25(CORPUS, "language model data", 1.5, 0.75);
near("m3 avgdl", r.avgdl, 9.25);
near("m3 top score", r.topScore, 2.622158279657882);
ok("m3 best doc 0", r.results[0].doc === 0);
near("m3 doc4 score", r.results[1].score, 1.4033622807506416);
ok("m3 zero docs last", r.results[2].score === 0 && r.results[3].score === 0);
near("m3 contributions sum to score",
  r.results[0].contributions.reduce((s, c) => s + c.contribution, 0), r.results[0].score, 1e-12);
throws("bm25 k1 range", () => F.calcBm25(CORPUS, "x", 6, 0.5), "K1_RANGE");
throws("bm25 b NaN", () => F.calcBm25(CORPUS, "x", 1.5, NaN), "B_RANGE");
throws("bm25 empty query", () => F.calcBm25(CORPUS, "!!!", 1.5, 0.75), "EMPTY_QUERY");

/* 4 n-gram */
const M4_TRAIN = "the model reads the text and the model learns the words. the data teaches the model and the words carry meaning. language data helps the model predict the next word. the model predicts words from the text data.";
r = F.calcNgram(M4_TRAIN, "the model learns the words and predicts the next word", 0.1, "the model");
ok("m4 vocab 18 train 38 test 10 oov 0",
  r.vocabSize === 18 && r.trainTokens === 38 && r.testTokens === 10 && r.oov === 0);
near("m4 bigram PP", r.bigramPerplexity, 8.06253847934858);
near("m4 unigram PP", r.unigramPerplexity, 13.143281557404169);
ok("m4 bigram beats unigram", r.bigramPerplexity < r.unigramPerplexity);
ok("m4 next top and/learns/predict tie-break",
  r.nextWords[0].word === "and" && Math.abs(r.nextWords[0].prob - 0.15942028985507245) < 1e-12);
r = F.calcNgram(M4_TRAIN, "the quantum zebra sleeps", 0.1, "the model");
ok("m4 OOV counted", r.oov === 3 && isFinite(r.bigramPerplexity));
throws("ngram k range", () => F.calcNgram(M4_TRAIN, "the model", 0, "the"), "K_RANGE");

/* 5 Naive Bayes */
const M5 = ["tech|the computer software runs fast on the new chip",
"tech|software code and data systems power the computer",
"tech|the new phone chip runs software and apps fast",
"tech|computer data and code build modern software systems",
"sport|the football team wins the match with strong defence",
"sport|players train hard and score goals in the match",
"sport|the team coach plans defence and attack for football",
"sport|strong players win matches and score late goals",
"food|fresh bread and sweet dates make a simple breakfast",
"food|the cook bakes bread and serves hot soup",
"food|sweet fruit and fresh juice make a healthy breakfast",
"food|hot soup and fresh bread warm the winter table"].join("\n");
r = F.calcNaiveBayes(M5, "the computer software runs fast", 1);
ok("m5 vocab 56", r.vocabSize === 56);
ok("m5 predicted tech", r.predicted === "tech");
near("m5 posterior tech", r.posterior.tech, 0.9916590514286653);
near("m5 posterior food", r.posterior.food, 0.0031278557142505143);
near("m5 posterior sums to 1",
  r.labels.reduce((s, l) => s + r.posterior[l], 0), 1, 1e-12);
ok("m5 LOO 12/12", r.looCorrect === 12 && r.looAccuracy === 1);
ok("m5 confusion diagonal", r.confusion.tech.tech === 4 && r.confusion.food.sport === 0);
throws("nb bad line", () => F.calcNaiveBayes("no separator here\na|x y\nb|z w\nc|p q", "x", 1));
throws("nb one class", () => F.calcNaiveBayes("a|x y\na|y z\na|z x\na|x z", "x", 1), "NEED_TWO_CLASSES");
throws("nb alpha range", () => F.calcNaiveBayes(M5, "x", 0), "ALPHA_RANGE");

/* 6 sentiment */
const LEX = "love=3\nfast=1\nbeautiful=2\ngood=2\nexcellent=4\ncold=-1\nbad=-3\nslow=-2\nرائع=3\nممتازة=3\nممتاز=3\nسيئة=-3\nبطيء=-2\nجميل=2";
const REV = "I love this fast and beautiful app\nThe service was not good and the food was cold\nهذا المنتج رائع والخدمة ممتازة جدا\nالتطبيق بطيء والخدمة سيئة\nVery good quality but not excellent";
r = F.calcSentiment(REV, LEX);
ok("m6 per-line scores", JSON.stringify(r.perLine.map(x => x.score)) === "[6,-3,7.5,-5,-1]");
near("m6 mean", r.meanScore, 0.9);
ok("m6 pos/neg counts", r.positive === 2 && r.negative === 3 && r.neutral === 0);
r = F.calcSentiment("not very good", LEX);
near("sentiment negation+intensifier", r.perLine[0].score, -3);
throws("lexicon dup", () => F.calcSentiment("good", "good=2\ngood=3"));
throws("lexicon range", () => F.calcSentiment("good", "good=9"));

/* 7 edit distance */
r = F.calcEditDistance("language", "langauge",
  "language:120\nlanguages:40\nluggage:15\nlanguid:5\nmanage:60\nlineage:8");
ok("m7 distance 2", r.distance === 2);
ok("m7 dp size", r.dp.length === 9 && r.dp[8][8] === 2);
ok("m7 ops reconstruct b",
  r.ops.map(o => o.b).join("") === "langauge" && r.ops.map(o => o.a).join("") === "language");
ok("m7 candidate order", r.candidates[0].word === "language" &&
  r.candidates[1].word === "languages" && r.candidates[2].word === "manage");
ok("edit identical = 0", F.calcEditDistance("abc", "abc", "").distance === 0);
ok("edit empty vocab ok", F.calcEditDistance("abc", "abd", "").candidates.length === 0);
throws("edit word too long", () => F.calcEditDistance("a".repeat(31), "b", ""), "WORD_TOO_LONG");
throws("edit bad vocab freq", () => F.calcEditDistance("a", "b", "word:xyz"));

/* 8 TextRank */
const M8 = "Natural language processing lets computers analyse human text. Tokenization splits text into words and punctuation. Language models learn word patterns from large text collections. Retrieval systems rank documents by matching query words. Embeddings place similar words near each other in vector space. Careful evaluation keeps language systems honest and useful.";
r = F.calcTextRank(M8, 2);
ok("m8 sentences 6", r.sentences.length === 6);
ok("m8 converged 14 iter", r.converged && r.iterations === 14);
near("m8 top score", r.topScore, 0.23157692135579405);
ok("m8 top sentence index 1", r.ranked[0].index === 1);
near("m8 scores sum to 1", r.scores.reduce((s, x) => s + x, 0), 1, 1e-9);
ok("m8 summary original order", r.summary.length === 2 &&
  r.summary[0].index < r.summary[1].index);
throws("textrank one sentence", () => F.calcTextRank("Only one sentence here.", 1),
  "NEED_TWO_SENTENCES");
throws("textrank topn", () => F.calcTextRank(M8, 2.5), "TOPN_RANGE");

/* 9 PPMI */
const M9 = "the model learns language from text data\nthe model predicts words from language context\ndata teaches the model word patterns\nlanguage words carry meaning in context\ntext data helps the model learn patterns\nmeaning grows when words share context";
r = F.calcPpmi(M9, 2, "model");
ok("m9 vocab 21 tokens 39 pairs 120",
  r.vocabSize === 21 && r.totalTokens === 39 && r.totalPairs === 120);
ok("m9 nearest the", r.nearestWord === "the");
near("m9 nearest cosine", r.nearestCosine, 0.6797010372312975);
ok("m9 second learn", r.neighbours[1].word === "learn");
near("m9 second cosine", r.neighbours[1].cosine, 0.5726665389112832);
ok("m9 PCA points finite", r.points.length === 21 &&
  r.points.every(p => isFinite(p.x) && isFinite(p.y)));
throws("ppmi query oov", () => F.calcPpmi(M9, 2, "zebra"), "QUERY_NOT_IN_VOCAB");
throws("ppmi window", () => F.calcPpmi(M9, 0, "model"), "WINDOW_RANGE");

/* 10 strict CSV */
const M10 = "label,tokens,score\ntech,120,0.82\ntech,95,0.74\ntech,140,0.88\nsport,80,0.61\nsport,110,0.69\nfood,60,0.55\nfood,75,0.63\nfood,90,0.71";
r = F.calcCsv(M10);
ok("m10 rows 8", r.rows === 8);
near("m10 meanTokens", r.meanTokens, 96.25);
near("m10 meanScore", r.meanScore, 0.70375);
near("m10 correlation", r.correlation, 0.9456214484340415);
near("m10 tech meanScore", r.perLabel.find(g => g.label === "tech").meanScore, 0.8133333333333334);
r = F.calcCsv('label,tokens,score\n"a,b",10,0.5\n__proto__,20,0.6\nconstructor,30,0.7');
ok("csv quoted label + proto-safe labels", r.rows === 3 && r.labels.includes("__proto__"));
ok("csv zero variance r null",
  F.calcCsv("label,tokens,score\na,10,0.5\nb,10,0.6").correlation === null);
throws("csv bad header", () => F.calcCsv("tokens,label,score\na,1,2"), "CSV_BAD_HEADER_LINE_1");
throws("csv dup header rejected", () => F.calcCsv("label,label,score\na,1,2"), "CSV_BAD_HEADER_LINE_1");
throws("csv malformed row line number", () => F.calcCsv("label,tokens,score\na,10,0.5\nb,xx,0.6"),
  "CSV_TOKENS_LINE_3");
throws("csv negative tokens", () => F.calcCsv("label,tokens,score\na,-5,0.5"), "CSV_TOKENS_LINE_2");
throws("csv huge score", () => F.calcCsv("label,tokens,score\na,5,1e99"), "CSV_SCORE_LINE_2");
throws("csv unclosed quote", () => F.calcCsv('label,tokens,score\n"a,10,0.5'));
throws("csv empty", () => F.calcCsv(""), "CSV_EMPTY");
throws("csv extra field", () => F.calcCsv("label,tokens,score\na,10,0.5,extra"), "CSV_FIELDS_LINE_2");
throws("csv blank line strict", () => F.calcCsv("label,tokens,score\na,10,0.5\n\nb,20,0.6"));
throws("csv row cap", () => F.calcCsv("label,tokens,score\n" + "a,1,0.5\n".repeat(5001)),
  "CSV_TOO_MANY_ROWS");

/* formula-injection guard */
ok("csvCell =formula", F.csvCell("=SUM(A1)") === "'=SUM(A1)");
ok("csvCell +formula", F.csvCell("+cmd") === "'+cmd");
ok("csvCell @formula", F.csvCell("@cmd") === "'@cmd");
ok("csvCell negative number kept", F.csvCell(-0.4947) === "-0.4947");
ok("csvCell quoting", F.csvCell('a,"b"') === '"a,""b"""');
ok("csvCell plain", F.csvCell("tech") === "tech");

/* 20-agent regression fixes */
r = F.calcSentiment("constructor good", "good=2");
ok("sentiment constructor not NaN", r.meanScore === 2 && r.perLine[0].hits[0].negated === false);
r = F.calcSentiment("ما كان جيدا\nالخدمة ليست ممتازة جدا\nكلش زين\nوممتاز", "جيد=2\nممتازة=3\nزين=2\nممتاز=3");
ok("Arabic negation/postposed intensifier/clitic", JSON.stringify(r.perLine.map(x=>x.score)) === "[-2,-4.5,3,3]");
throws("lexicon empty score strict", () => F.calcSentiment("good", "good="), "BAD_LEXICON_LINE_1");
throws("lexicon hex strict", () => F.calcSentiment("good", "good=0x2"), "BAD_LEXICON_LINE_1");
r = F.calcNgram("a a", "a zz", 0.1, "a");
ok("ngram UNK reserved in next words", r.nextWords.some(x=>x.word==="<unk>") &&
  Math.abs(r.nextWords.reduce((sum,x)=>sum+x.prob,0)-1) < 1e-12);
r = F.calcNgram("a b a b", "zz yy", 0.1, "zz");
ok("ngram OOV context maps UNK", r.contextWord === "<unk>" && isFinite(r.bigramPerplexity));
throws("csv junk after quote", () => F.calcCsv('label,tokens,score\n"tech"x,1,0.5'), "CSV_QUOTE_LINE_2");
throws("csv stray CR", () => F.calcCsv("label,tokens,score\nte\rch,1,0.5"), "CSV_CR_LINE_2");
throws("csv final empty quoted row strict", () => F.calcCsv('label,tokens,score\ntech,1,2\n""'), "CSV_FIELDS_LINE_3");
ok("csvCell formula-like negative guarded", F.csvCell("-2+3") === "'-2+3" && F.csvCell(" -2+3") === "' -2+3");
r = F.calcPpmi("model model model model", 2, "model");
ok("ppmi no neighbour is null", r.nearestCosine === null && r.nearestWord === "");
r = F.calcPpmi("the model learns language from text data\nthe model predicts words from language context\ndata teaches the model word patterns\nlanguage words carry meaning in context\ntext data helps the model learn patterns\nmeaning grows when words share context", 2, "model");
ok("Jacobi PCA explained variance ordered", r.pc1Explained >= r.pc2Explained && r.pc1Explained > 0 &&
  r.points.every(pt=>isFinite(pt.x)&&isFinite(pt.y)));
throws("bm25 query cap", () => F.calcBm25("a b\nc d", Array.from({length:21},(_,i)=>"w"+i).join(" "), 1.5, .75), "QUERY_TOO_LONG");
throws("nb class cap", () => F.calcNaiveBayes(Array.from({length:21},(_,i)=>"c"+i+"|word"+i).join("\n"), "word1", 1), "TOO_MANY_CLASSES");

console.log(`LAB88 logic tests: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
