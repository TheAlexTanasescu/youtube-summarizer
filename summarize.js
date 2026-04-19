const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "from",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "it",
  "this",
  "that",
  "i",
  "you",
  "he",
  "she",
  "they",
  "we",
  "his",
  "her",
  "their",
  "my",
  "have",
  "has",
  "had",
  "do",
  "not",
  "so",
  "if",
  "as",
  "its",
  "will",
  "can",
]);

function tokenize(sentence) {
  return sentence
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w));
}

export function summarize(transcript, numSentences = 5) {
  // NOTE: this splits on any .?! followed by whitespace, so abbreviations like
  // "Dr. Smith" or "U.S." will be incorrectly treated as sentence boundaries.
  // Good enough for v1 transcript input; revisit with a proper sentence tokenizer if it causes bad splits.
  const sentences = transcript
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (sentences.length <= numSentences) return sentences.join(" ");

  const tokenizedSentences = sentences.map(tokenize);

  // TF: word frequency within a sentence, normalised by sentence length
  const tf = tokenizedSentences.map((words) => {
    const freq = {};
    for (const w of words) freq[w] = (freq[w] ?? 0) + 1;
    const len = words.length || 1;
    for (const w in freq) freq[w] /= len;
    return freq;
  });

  // IDF: log(total sentences / sentences containing word)
  const docFreq = {};
  for (const words of tokenizedSentences) {
    for (const w of new Set(words)) docFreq[w] = (docFreq[w] ?? 0) + 1;
  }
  const n = sentences.length;
  const idf = {};
  for (const w in docFreq) idf[w] = Math.log(n / docFreq[w]);

  // Score each sentence
  const scores = tf.map((freq) => {
    let score = 0;
    for (const w in freq) score += freq[w] * (idf[w] ?? 0);
    return score;
  });

  // Pick top-N indices, then restore original order
  const ranked = scores
    .map((score, i) => ({ score, i }))
    .sort((a, b) => b.score - a.score)
    .slice(0, numSentences)
    .map(({ i }) => i)
    .sort((a, b) => a - b);

  return ranked.map((i) => sentences[i]).join(" ");
}
