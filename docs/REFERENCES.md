# References / المراجع — LAB 88

**Natural Language Processing & Language AI Engineering Lab**
MURTAZA ENGINEERING & TECHNOLOGY LABS · المطور مرتضى / Developer Mortada

These are the real published sources behind the declared algorithms in the
lab. The lab implements simplified educational versions; each module states
its exact formula variant and limits in the UI.

## General NLP textbooks

- Jurafsky, D. & Martin, J. H. *Speech and Language Processing* (3rd ed.
  draft, Stanford). Chapters on tokenization, n-gram language models,
  Naive Bayes text classification, and vector semantics.
  https://web.stanford.edu/~jurafsky/slp3/
- Manning, C. D. & Schütze, H. (1999). *Foundations of Statistical Natural
  Language Processing*. MIT Press. Zipf's law, collocations, smoothing.
- Manning, C. D., Raghavan, P. & Schütze, H. (2008). *Introduction to
  Information Retrieval*. Cambridge University Press. TF-IDF, cosine
  similarity, and probabilistic retrieval.
  https://nlp.stanford.edu/IR-book/

## Module-specific sources

1. **Zipf's law** — Zipf, G. K. (1949). *Human Behavior and the Principle of
   Least Effort*. Addison-Wesley. The lab fits log frequency vs log rank by
   least squares on the user's text (descriptive on short texts).
2. **TF-IDF** — Salton, G. & Buckley, C. (1988). "Term-weighting approaches
   in automatic text retrieval." *Information Processing & Management*,
   24(5), 513–523. The lab declares its smoothed idf variant explicitly.
3. **BM25** — Robertson, S. E. & Walker, S. (1994). "Some simple effective
   approximations to the 2-Poisson model for probabilistic weighted
   retrieval." *SIGIR '94*, 232–241; Robertson, S. E. et al. (1995),
   Okapi at TREC-3. The lab declares its idf variant
   `ln(1+(N−df+0.5)/(df+0.5))`.
4. **N-gram models & perplexity** — Shannon, C. E. (1951). "Prediction and
   Entropy of Printed English." *Bell System Technical Journal*, 30(1),
   50–64; Chen, S. F. & Goodman, J. (1999). "An empirical study of smoothing
   techniques for language modeling." *Computer Speech & Language*, 13(4),
   359–393 (add-k is the simplest smoothing baseline).
5. **Naive Bayes** — McCallum, A. & Nigam, K. (1998). "A comparison of event
   models for Naive Bayes text classification." *AAAI-98 Workshop on
   Learning for Text Categorization* (multinomial event model, Laplace
   smoothing).
6. **Lexicon sentiment** — Liu, B. (2012). *Sentiment Analysis and Opinion
   Mining*. Morgan & Claypool; Taboada, M. et al. (2011). "Lexicon-based
   methods for sentiment analysis." *Computational Linguistics*, 37(2),
   267–307 (negation and intensifier handling). The lab's small lexicon is
   declared and editable, not a validated resource.
7. **Edit distance** — Levenshtein, V. I. (1966). "Binary codes capable of
   correcting deletions, insertions, and reversals." *Soviet Physics
   Doklady*, 10(8), 707–710; Wagner, R. A. & Fischer, M. J. (1974).
   "The string-to-string correction problem." *JACM*, 21(1), 168–173.
8. **TextRank / PageRank** — Mihalcea, R. & Tarau, P. (2004). "TextRank:
   Bringing order into texts." *EMNLP 2004*; Brin, S. & Page, L. (1998).
   "The anatomy of a large-scale hypertextual Web search engine."
   *Computer Networks*, 30(1–7), 107–117.
9. **PPMI embeddings** — Levy, O. & Goldberg, Y. (2014). "Neural word
   embedding as implicit matrix factorization." *NeurIPS 2014* (PPMI
   factorization view); Bullinaria, J. A. & Levy, J. P. (2007).
   "Extracting semantic representations from word co-occurrence statistics."
   *Behavior Research Methods*, 39(3), 510–526. The lab builds PPMI from
   the user's small corpus only — it is not pretrained — and projects with
   PCA (power iteration with deflation).
10. **CSV** — Shafranovich, Y. (2005). RFC 4180, "Common Format and MIME
    Type for Comma-Separated Values (CSV) Files." IETF. The lab is stricter
    than RFC 4180: exact declared header, malformed rows rejected with line
    numbers, no silent normalization.

## Honesty note

No large language model runs in this lab. Default texts are labelled
synthetic samples. Simplified/rule-based methods (tokenization, lexicon
sentiment, corpus-built PPMI) are labelled as such in every module.
