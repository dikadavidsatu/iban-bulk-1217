// Bulk IBAN checksum validator: one pass over the input bytes.
//
// Each line's answer is decided as early as possible. A non-letter in
// either of the first two non-space positions means XX INVALID; any later
// pattern break (a non-digit check digit, punctuation, a non-ASCII letter,
// a 35th character) means CC INVALID. Either way the rest of the line is
// skipped without further work, so junk, odd-character and over-long lines
// cost almost nothing. Only lines matching /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/
// (spaces removed, a-z upper-cased) reach the checksum verdict.
//
// The checksum accumulates the body (characters from position 5 on) as a
// running number: x10 per digit, x100 per letter (A=10 .. Z=35), reduced
// mod 97 only once it passes 8e13, so every intermediate is an exact
// integer (< 2^53). The first four characters form a fixed 6-digit tail
// (two letters, two digits) that the rearrangement moves to the end, and
// 10^6 mod 97 = 27, so with rem < 8e13 the whole verdict is one exact
// (rem * 27 + tail) % 97 === 1.
//
// Non-ASCII bytes are all >= 0x80 and fail every ASCII range check below:
// in the first two positions they give XX, later they break the pattern.
// Character length only matters for pattern-matching lines, which are pure
// ASCII, so counting bytes is exact there.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

function run(): void {
  const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const name = readdirSync(inDir)[0];
  const buf = readFileSync(inDir + '/' + name);
  const n = buf.length;
  let out = Buffer.allocUnsafe(n + 65536);
  let o = 0;
  let i = 0;

  while (i < n) {
    let cc1 = 88; // 'X'
    let cc2 = 88;
    let tail = 0; // first four characters as their 6-digit number
    let rem = 0; // body as a running number, reduced mod 97 past 8e13
    let cnt = 0; // non-space characters seen on this line
    let bad = 0; // 1 = CC INVALID decided, 2 = XX INVALID decided

    while (i < n) {
      const c = buf[i++];
      if (c > 32) {
        cnt++;
        if (cnt > 4) {
          // Body: letters and digits only, at most 34 characters total.
          if (cnt > 34) { bad = 1; break; }
          const d = c - 48;
          if ((d >>> 0) < 10) {
            rem = rem * 10 + d;
          } else {
            const u = c & ~32; // a-z -> A-Z; other bytes stay out of range
            if (((u - 65) >>> 0) >= 26) { bad = 1; break; }
            rem = rem * 100 + (u - 55);
          }
          if (rem >= 8e13) rem %= 97;
        } else if (cnt <= 2) {
          const u = c & ~32;
          if (((u - 65) >>> 0) >= 26) { bad = 2; break; }
          if (cnt === 1) { cc1 = u; tail = u - 55; }
          else { cc2 = u; tail = tail * 100 + (u - 55); }
        } else {
          // Check digits must be digits.
          const d = c - 48;
          if ((d >>> 0) >= 10) { bad = 1; break; }
          tail = tail * 10 + d;
        }
      } else if (c === 10) {
        break;
      }
      // c === 32: space, skipped wherever it appears.
    }

    if (bad) {
      // Answer already decided: skip the rest of the line.
      while (i < n && buf[i] !== 10) i++;
      i++; // consume the newline (harmless past EOF)
      if (bad === 2) { cc1 = 88; cc2 = 88; }
    } else if (cnt < 2) {
      cc1 = 88;
      cc2 = 88;
    }

    const valid = !bad && cnt >= 15 && (rem * 27 + tail) % 97 === 1 ? 1 : 0;

    if (o + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2 + 64);
      out.copy(bigger);
      out = bigger;
    }
    out[o++] = cc1;
    out[o++] = cc2;
    out[o++] = 32;
    if (valid) {
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
    } else {
      out[o++] = 73; // I
      out[o++] = 78; // N
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
    }
    out[o++] = 10;
  }

  writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
}

run();
