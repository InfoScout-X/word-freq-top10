[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/InfoScout-X/word-freq-top10/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/InfoScout-X/word-freq-top10/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

# Fastest Top-10 Word Frequency Sprint in Node

- Competition: Fastest Top-10 Word Frequency Sprint in Node
- Slug: `u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636`
- Prize: $2
- Deadline: 2026-12-18 10:00 (Beijing time, UTC+8)
- Entry: `main.ts` (Node 22, standard library only) reads
  `/input/<id>.in` and writes `/output/<id>.out`.

## Approach

One pass over the raw input bytes into a custom open-addressing hash
table keyed by `(start, length)` slices of the buffer, so a repeated
word allocates no string at all. Hash collisions are resolved by
comparing the actual bytes, so counting stays exact for any words,
including `constructor` and crafted hash-collision pairs. The best ten
are picked by partial selection (count descending, word ascending) and
only those ten words are ever decoded to strings.

## Run

```sh
node main.ts                 # /input/<id>.in -> /output/<id>.out
node main.ts in.txt out.txt  # or explicit paths, for local tests
```

`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` are honoured when set, as
the kit's grade-local process driver requires.
