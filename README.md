# iban-bulk-1217

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/dikadavidsatu/iban-bulk-1217/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/dikadavidsatu/iban-bulk-1217/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Fastest bulk IBAN checksum validator in Node: reads the one file in
`/input`, writes one `CC VALID` / `CC INVALID` (or `XX INVALID`) answer per
line to `/output`, about 100,000 lines per run.

How it works: a single pass over the input bytes, no per-line strings or
regex. Spaces are skipped and a-z is upper-cased on the fly. A line's answer
is decided as early as possible — a non-letter among the first two non-space
characters gives `XX INVALID`, and any later pattern break (non-digit check
digits, punctuation, a non-ASCII letter, a 35th character) gives
`CC INVALID`, with the rest of the line skipped untouched. For lines that
match the IBAN pattern, the body accumulates as a running number (x10 per
digit, x100 per letter, reduced mod 97 only past 8e13 so all arithmetic
stays exact), and the first four characters fold in at the end as a fixed
6-digit tail: the verdict is one `(rem * 27 + tail) % 97 === 1`, since
10^6 mod 97 = 27. Answers are written into one preallocated buffer and
flushed with a single write.

## Run it

```sh
node main.ts
```

Reads `$MAKEFUN_INPUT_DIR` (default `/input`) and writes to
`$MAKEFUN_OUTPUT_DIR` (default `/output`). Node 22, standard library only.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vyqgkf3p&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
