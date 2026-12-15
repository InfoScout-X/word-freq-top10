// Fastest Top-10 Word Frequency Sprint (Node 22, stdlib only).
// Reads /input/<id>.in, writes /output/<id>.out: the ten most frequent
// lowercase a-z words, "<word> <count>" per line, count descending then
// word ascending. Optional argv[2]/argv[3] override the paths for tests.
//
// Speed: one pass over the raw bytes into a custom open-addressing hash
// table keyed by (start, length) slices of the input buffer, so repeated
// words allocate no strings at all. Hash collisions are resolved by
// comparing the actual bytes, so counting is exact for any words
// (including "constructor" and crafted hash-collision pairs). Only the
// final ten words are decoded to strings.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

let inPath = process.argv[2];
let outPath = process.argv[3];
if (!inPath) {
  const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const name = readdirSync(inDir).find((n) => n.endsWith('.in'));
  inPath = inDir + '/' + name;
  outPath = outDir + '/' + name.slice(0, -3) + '.out';
}
const buf = readFileSync(inPath);
const n = buf.length;

// Entries in parallel arrays; the table holds entry index + 1 (0 = empty).
const eStart = [];
const eLen = [];
const eCount = [];
const eHash = [];
let cap = 1 << 14;
let mask = cap - 1;
let table = new Int32Array(cap);

function grow() {
  cap <<= 1;
  mask = cap - 1;
  table = new Int32Array(cap);
  for (let id = 0; id < eStart.length; id++) {
    let j = eHash[id] & mask;
    while (table[j] !== 0) j = (j + 1) & mask;
    table[j] = id + 1;
  }
}

function addWord(start, len, hash) {
  let j = hash & mask;
  for (;;) {
    const v = table[j];
    if (v === 0) {
      table[j] = eStart.length + 1;
      eStart.push(start);
      eLen.push(len);
      eCount.push(1);
      eHash.push(hash);
      if (eStart.length * 10 > cap * 7) grow();
      return;
    }
    const id = v - 1;
    if (eHash[id] === hash && eLen[id] === len) {
      const s = eStart[id];
      let same = true;
      for (let k = 0; k < len; k++) {
        if (buf[s + k] !== buf[start + k]) { same = false; break; }
      }
      if (same) { eCount[id]++; return; }
    }
    j = (j + 1) & mask;
  }
}

// Single scan: words are runs of a-z, everything else separates.
let start = -1;
let hash = 0;
for (let i = 0; i < n; i++) {
  const c = buf[i];
  if (c >= 97 && c <= 122) {
    if (start < 0) { start = i; hash = 0x811c9dc5; }
    hash = Math.imul(hash ^ c, 2654435761);
  } else if (start >= 0) {
    addWord(start, i - start, hash >>> 0);
    start = -1;
  }
}
if (start >= 0) addWord(start, n - start, hash >>> 0);

// Lexicographic byte order between two entries (prefix sorts first).
function wordLess(a, b) {
  const la = eLen[a], lb = eLen[b];
  const m = la < lb ? la : lb;
  const sa = eStart[a], sb = eStart[b];
  for (let k = 0; k < m; k++) {
    const d = buf[sa + k] - buf[sb + k];
    if (d !== 0) return d < 0;
  }
  return la < lb;
}

// Partial selection: keep the best ten, sorted, by insertion.
const top = [];
for (let id = 0; id < eStart.length; id++) {
  const c = eCount[id];
  if (top.length === 10) {
    const worst = top[9];
    if (c < eCount[worst]) continue;
    if (c === eCount[worst] && !wordLess(id, worst)) continue;
  }
  let pos = top.length;
  while (pos > 0) {
    const o = top[pos - 1];
    if (eCount[o] > c) break;
    if (eCount[o] === c && wordLess(o, id)) break;
    pos--;
  }
  top.splice(pos, 0, id);
  if (top.length > 10) top.length = 10;
}

let out = '';
for (const id of top) {
  out += buf.toString('latin1', eStart[id], eStart[id] + eLen[id]) +
    ' ' + eCount[id] + '\n';
}
const slash = outPath.lastIndexOf('/');
if (slash > 0) mkdirSync(outPath.slice(0, slash), { recursive: true });
writeFileSync(outPath, out);
