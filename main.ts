import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Blanks are exactly space (32) and tab (9). A line ends only at LF (10).
// Every other byte is content and passes through unchanged, so scanning
// raw bytes is safe for UTF-8: no multi-byte sequence contains 9, 10 or 32.
// state: 0 = at line start (blanks drop), 1 = in content,
//        2 = one blank run seen after content (emit one space if more
//            content follows on this line, drop it at LF or end of file)
// Pick the .in file by suffix rather than directory order, so a stray
// entry in /input can never be mistaken for the test input. Sorting the
// tiny listing makes the pick deterministic even if more than one .in
// file is present, since readdir order depends on the filesystem; with
// the contracted single input it costs nothing measurable. Fail loudly
// when there is no .in file instead of reading "/input/undefined".
const name = readdirSync("/input").filter((f) => f.endsWith(".in")).sort()[0];
if (!name) throw new Error("no .in file in /input");
const b = readFileSync("/input/" + name);
const n = b.length;

// Compact in place: the output is never longer than the input, and the
// write index o never passes the read index i, so no unread byte is
// overwritten. Content runs (bytes above 32, which covers letters,
// punctuation and every byte of a multi-byte UTF-8 sequence) and blank
// runs are consumed by tight inner loops; the outer loop only decides
// what a run means. Bytes at or below 32 that are not space, tab or LF
// (vertical tab, form feed, and the like) are ordinary content.
let o = 0;
let i = 0;
let state = 0;
while (i < n) {
  const c = b[i];
  if (c > 32) {
    if (state === 2) b[o++] = 32;
    state = 1;
    do {
      b[o++] = b[i++];
    } while (i < n && b[i] > 32);
  } else if (c === 10) {
    b[o++] = 10;
    i++;
    state = 0;
  } else if (c === 32 || c === 9) {
    if (state === 1) state = 2;
    do {
      i++;
    } while (i < n && (b[i] === 32 || b[i] === 9));
  } else {
    if (state === 2) b[o++] = 32;
    b[o++] = c;
    i++;
    state = 1;
  }
}
writeFileSync("/output/" + name.slice(0, -3) + ".out", b.subarray(0, o));
