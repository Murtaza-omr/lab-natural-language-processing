#!/usr/bin/env python3
"""Independent Python oracle for LAB 88 default expected values.

Reimplements the declared algorithms from scratch on the same default
(synthetic, labelled) inputs and prints the values asserted in
tests/test_lab88.js. It does not read index.html.
"""
import math, re, unicodedata
from collections import Counter

def _is_word_char(ch):
    return unicodedata.category(ch)[0] in "LMN"

def tokenize(text):
    """Unicode word tokens (letters/marks/numbers, internal apostrophe)
    plus single punctuation tokens — mirrors the declared JS rules."""
    text = text.lower(); toks = []; i = 0
    while i < len(text):
        ch = text[i]
        if ch.isspace():
            i += 1; continue
        if _is_word_char(ch):
            j = i
            while j < len(text) and _is_word_char(text[j]):
                j += 1
            if (j < len(text) and text[j] in "'’" and j + 1 < len(text)
                    and unicodedata.category(text[j + 1])[0] in "LM"):
                j += 1
                while j < len(text) and unicodedata.category(text[j])[0] in "LM":
                    j += 1
            toks.append(text[i:j]); i = j
        else:
            toks.append(ch); i += 1
    return toks

def words(text):
    return [t for t in tokenize(text) if _is_word_char(t[0])]

def sentences(text):
    return [s.strip() for s in re.split(r"[.!?؟…\n]+", text) if words(s)]

# defaults (labelled synthetic)
M1 = ("Language models learn from text data. The model reads text and the data teaches the model. "
      "Words carry meaning and meaning grows with context. اللغة تحمل المعنى والنص يحمل اللغة. "
      "البيانات تعلّم النموذج والنموذج يقرأ النص. Language data and text data shape every language model.")
CORPUS = ["The language model learns word patterns from text data",
          "Football teams train hard and win matches with strong defence",
          "Fresh bread and sweet dates make a simple breakfast",
          "Data models predict text and language patterns from words"]
M4_TRAIN = ("the model reads the text and the model learns the words. the data teaches the model "
            "and the words carry meaning. language data helps the model predict the next word. "
            "the model predicts words from the text data.")
M4_TEST = "the model learns the words and predicts the next word"
M5_TRAIN = """tech|the computer software runs fast on the new chip
tech|software code and data systems power the computer
tech|the new phone chip runs software and apps fast
tech|computer data and code build modern software systems
sport|the football team wins the match with strong defence
sport|players train hard and score goals in the match
sport|the team coach plans defence and attack for football
sport|strong players win matches and score late goals
food|fresh bread and sweet dates make a simple breakfast
food|the cook bakes bread and serves hot soup
food|sweet fruit and fresh juice make a healthy breakfast
food|hot soup and fresh bread warm the winter table"""
M6_REVIEWS = ["I love this fast and beautiful app",
              "The service was not good and the food was cold",
              "هذا المنتج رائع والخدمة ممتازة جدا",
              "التطبيق بطيء والخدمة سيئة",
              "Very good quality but not excellent"]
LEX = {"love":3,"fast":1,"beautiful":2,"good":2,"excellent":4,"cold":-1,"bad":-3,"slow":-2,
       "رائع":3,"ممتازة":3,"ممتاز":3,"سيئة":-3,"بطيء":-2,"جميل":2}
M8 = ("Natural language processing lets computers analyse human text. Tokenization splits text into "
      "words and punctuation. Language models learn word patterns from large text collections. "
      "Retrieval systems rank documents by matching query words. Embeddings place similar words near "
      "each other in vector space. Careful evaluation keeps language systems honest and useful.")
M9 = ["the model learns language from text data",
      "the model predicts words from language context",
      "data teaches the model word patterns",
      "language words carry meaning in context",
      "text data helps the model learn patterns",
      "meaning grows when words share context"]
M10 = [("tech",120,0.82),("tech",95,0.74),("tech",140,0.88),("sport",80,0.61),
       ("sport",110,0.69),("food",60,0.55),("food",75,0.63),("food",90,0.71)]

# 1 text stats + Zipf
all_toks = tokenize(M1)
w = words(M1); freq = Counter(w)
ranked = sorted(freq.items(), key=lambda kv: (-kv[1], kv[0]))
n = len(ranked)
xs = [math.log(i+1) for i in range(n)]; ys = [math.log(c) for _, c in ranked]
sx, sy = sum(xs), sum(ys); sxx = sum(x*x for x in xs); sxy = sum(x*y for x, y in zip(xs, ys))
syy = sum(y*y for y in ys)
slope = (n*sxy - sx*sy) / (n*sxx - sx*sx); intercept = (sy - slope*sx) / n
ss_tot = syy - sy*sy/n
ss_res = sum((y - (intercept + slope*x))**2 for x, y in zip(xs, ys))
print("m1 tokens", len(all_toks), "wordTokens", len(w), "types", len(freq),
      "ttr", repr(len(freq)/len(w)), "hapax", sum(1 for c in freq.values() if c == 1),
      "meanLen", repr(sum(len(x) for x in w)/len(w)), "sentences", len(sentences(M1)))
print("m1 zipf slope", repr(slope), "intercept", repr(intercept), "r2", repr(1-ss_res/ss_tot))
print("m1 top", ranked[:5])

# 2 TF-IDF
docs = [words(d) for d in CORPUS]; N = len(docs)
df = Counter()
for d in docs: df.update(set(d))
idf = {t: math.log((1+N)/(1+df[t]))+1 for t in df}
vecs = [{t: (c/len(d))*idf[t] for t, c in Counter(d).items()} for d in docs]
def cosine(a, b):
    dot = sum(a[k]*b.get(k, 0) for k in a)
    na = math.sqrt(sum(v*v for v in a.values())); nb = math.sqrt(sum(v*v for v in b.values()))
    return dot/(na*nb) if na and nb else 0.0
# tie-break declared in the lab: earliest document, then alphabetical
top_candidates = [(v, t, i) for i, vec in enumerate(vecs) for t, v in vec.items()]
top_v = max(v for v, t, i in top_candidates)
top = min((c for c in top_candidates if c[0] == top_v), key=lambda c: (c[2], c[1]))
print("m2 vocab", len(df), "top", top[1], repr(top[0]), "doc", top[2])
print("m2 sim01", repr(cosine(vecs[0], vecs[1])), "sim03", repr(cosine(vecs[0], vecs[3])))

# 3 BM25 k1=1.5 b=0.75 query language model data
q = list(dict.fromkeys(words("language model data"))); k1, b = 1.5, 0.75
avgdl = sum(len(d) for d in docs)/N
bm_idf = {t: math.log(1+(N-df.get(t,0)+0.5)/(df.get(t,0)+0.5)) for t in q}
scores = []
for d in docs:
    f = Counter(d); s = 0.0
    for t in q:
        tf = f.get(t, 0)
        if tf: s += bm_idf[t] * tf*(k1+1)/(tf + k1*(1-b+b*len(d)/avgdl))
    scores.append(s)
print("m3 avgdl", repr(avgdl), "scores", [repr(s) for s in scores], "top", repr(max(scores)))

# 4 n-gram k=0.1
train, test, k = words(M4_TRAIN), words(M4_TEST), 0.1
vocab = set(train); V = len(vocab); uni = Counter(train)
bi = Counter(); ctx = Counter(); prev = "<s>"
for x in train:
    bi[(prev, x)] += 1; ctx[prev] += 1; prev = x
log_bi = log_uni = 0.0; prev = "<s>"; oov = 0
for x in test:
    if x not in vocab: oov += 1
    log_bi += math.log((bi.get((prev, x), 0)+k)/(ctx.get(prev, 0)+k*(V+1)))
    log_uni += math.log((uni.get(x, 0)+k)/(len(train)+k*(V+1)))
    prev = x
print("m4 vocab", V, "train", len(train), "test", len(test), "oov", oov,
      "ppBi", repr(math.exp(-log_bi/len(test))), "ppUni", repr(math.exp(-log_uni/len(test))))
nxt = sorted((( (bi.get(("model", x),0)+k)/(ctx.get("model",0)+k*(V+1)), x) for x in vocab),
             key=lambda p: (-p[0], p[1]))[:3]
print("m4 next after model", [(x, repr(p)) for p, x in nxt])

# 5 Naive Bayes alpha=1, LOO
rows = []
for line in M5_TRAIN.splitlines():
    lab, body = line.split("|", 1); rows.append((lab, words(body)))
labels = sorted({lab for lab, _ in rows})
def nb_train(rs, alpha=1.0):
    Vv = len({w for _, ws in rs for w in ws}); model = {}
    for lab in sorted({l for l, _ in rs}):
        cnt = Counter(); total = 0; dc = 0
        for l, ws in rs:
            if l == lab: cnt.update(ws); total += len(ws); dc += 1
        model[lab] = (dc, cnt, total)
    return model, Vv, len(rs)
def nb_pred(model, Vv, total_docs, ws, alpha=1.0):
    lp = {}
    for lab, (dc, cnt, total) in model.items():
        s = math.log(dc/total_docs)
        for x in ws: s += math.log((cnt.get(x, 0)+alpha)/(total+alpha*Vv))
        lp[lab] = s
    mx = max(lp.values()); ex = {l: math.exp(v-mx) for l, v in lp.items()}
    tot = sum(ex.values()); post = {l: v/tot for l, v in ex.items()}
    return max(sorted(post), key=lambda l: post[l]), post
model, Vv, td = nb_train(rows)
pred, post = nb_pred(model, Vv, td, words("the computer software runs fast"))
correct = 0
for i, (lab, ws) in enumerate(rows):
    m2, v2, t2 = nb_train(rows[:i]+rows[i+1:])
    p, _ = nb_pred(m2, v2, t2, ws)
    correct += (p == lab)
print("m5 vocab", Vv, "pred", pred, "post", {l: repr(post[l]) for l in labels},
      "loo", correct, "/", len(rows), repr(correct/len(rows)))

# 6 sentiment
NEG = {"not","no","never","don't","doesn't","isn't","can't","won't","لا","ليس","مش","مو","أبدا","أبداً"}
INT = {"very":1.5,"really":1.5,"extremely":2,"so":1.3}
POST_INT = {"جدا":1.5,"جداً":1.5,"كثيرا":1.4,"كثيراً":1.4,"أوي":1.5}
per = []
for line in M6_REVIEWS:
    ws = words(line); s = 0.0
    for i, x in enumerate(ws):
        if x not in LEX: continue
        neg = any(ws[j] in NEG for j in range(max(0, i-3), i))
        fac = max(INT.get(ws[i-1], 1) if i > 0 else 1, POST_INT.get(ws[i+1], 1) if i+1 < len(ws) else 1)
        s += LEX[x]*fac*(-1 if neg else 1)
    per.append(s)
print("m6 perLine", per, "total", repr(sum(per)), "mean", repr(sum(per)/len(per)))

# 7 edit distance language/langauge
def lev(a, b):
    dp = [[0]*(len(b)+1) for _ in range(len(a)+1)]
    for i in range(len(a)+1): dp[i][0] = i
    for j in range(len(b)+1): dp[0][j] = j
    for i in range(1, len(a)+1):
        for j in range(1, len(b)+1):
            dp[i][j] = min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+(a[i-1] != b[j-1]))
    return dp
print("m7 distance", lev("language", "langauge")[-1][-1],
      "candidates", sorted([(lev("language", x)[-1][-1], -f, x) for x, f in
      [("language",120),("languages",40),("luggage",15),("languid",5),("manage",60),("lineage",8)]]))

# 8 TextRank d=0.85 tol 1e-6
sents = sentences(M8); vecs8 = [Counter(words(s)) for s in sents]; N8 = len(sents)
sim = [[0.0]*N8 for _ in range(N8)]; out = [0.0]*N8
for i in range(N8):
    for j in range(N8):
        if i != j:
            sim[i][j] = cosine(dict(vecs8[i]), dict(vecs8[j])); out[i] += sim[i][j]
d = 0.85; rank = [1/N8]*N8; it = 0
while True:
    it += 1
    dangling = sum(rank[i] for i in range(N8) if out[i] == 0)
    nxt_r = []
    for i in range(N8):
        s = sum(sim[j][i]/out[j]*rank[j] for j in range(N8) if j != i and out[j] > 0)
        nxt_r.append((1-d)/N8 + d*(s + dangling/N8))
    delta = max(abs(a-b) for a, b in zip(nxt_r, rank)); rank = nxt_r
    if delta < 1e-6: break
print("m8 sentences", N8, "iterations", it, "scores", [repr(x) for x in rank],
      "top", repr(max(rank)), "argmax", rank.index(max(rank)))

# 9 PPMI window=2 query=model
lines9 = [words(s) for s in M9]; all9 = [x for ws in lines9 for x in ws]
freq9 = Counter(all9)
vocab9 = sorted(freq9, key=lambda x: (-freq9[x], x))[:60]
idx = {x: i for i, x in enumerate(vocab9)}; V9 = len(vocab9)
co = [[0]*V9 for _ in range(V9)]; pairs = 0
for ws in lines9:
    for p, x in enumerate(ws):
        for qq in range(max(0, p-2), min(len(ws), p+3)):
            if qq != p:
                co[idx[x]][idx[ws[qq]]] += 1; pairs += 1
row = [sum(r) for r in co]
ppmi = [[max(0.0, math.log2((co[a][bb]/pairs)/((row[a]/pairs)*(row[bb]/pairs))))
         if co[a][bb] and row[a] and row[bb] else 0.0 for bb in range(V9)] for a in range(V9)]
def rowvec(x): return {vocab9[c]: v for c, v in enumerate(ppmi[idx[x]]) if v > 0}
neigh = sorted(((cosine(rowvec("model"), rowvec(x)), x) for x in vocab9 if x != "model"),
               key=lambda p: (-p[0], p[1]))
print("m9 vocab", V9, "tokens", len(all9), "pairs", pairs,
      "nearest", neigh[0][1], repr(neigh[0][0]), "second", neigh[1][1], repr(neigh[1][0]))

# 10 CSV stats
mt = sum(r[1] for r in M10)/len(M10); ms = sum(r[2] for r in M10)/len(M10)
cov = sum((r[1]-mt)*(r[2]-ms) for r in M10)
vt = sum((r[1]-mt)**2 for r in M10); vs = sum((r[2]-ms)**2 for r in M10)
print("m10 rows", len(M10), "meanTokens", repr(mt), "meanScore", repr(ms),
      "r", repr(cov/math.sqrt(vt*vs)))
for lab in sorted({r[0] for r in M10}):
    g = [r for r in M10 if r[0] == lab]
    print("m10", lab, len(g), repr(sum(r[1] for r in g)/len(g)), repr(sum(r[2] for r in g)/len(g)))
