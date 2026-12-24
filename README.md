# Whitespace Squeezer

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/dankurniaone/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/dankurniaone/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Entry for the make.fun bounty [Whitespace Squeezer: fastest Node 22 normalizer](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36). It reads the one file in `/input`, collapses every run of spaces and tabs to a single space, trims each line, keeps every LF where it was, and writes the result to `/output` under the same id.

## How it works

`main.ts` works on raw bytes. A blank is byte 32 or 9 and a line ends at byte 10, nothing else counts. Every other byte is content, including the bytes of multi-byte UTF-8 characters, no-break spaces, vertical tabs and byte-order marks, so those pass through unchanged and a space next to one is treated like a space between two words.

The scan is one pass and compacts the buffer in place. The output is never longer than the input and the write index never passes the read index, so nothing unread gets overwritten and no second buffer is allocated. A small state value tracks whether the scan is at a line start, inside content, or holding a blank run that becomes one space only if more content follows on the same line. Content runs and blank runs are consumed by tight inner loops, so the outer loop only decides what each run means. An empty input still produces an empty output file, and a file with no trailing LF gets none added.

## Local numbers

Measured on the kit practice file (2,800,078 bytes), warm in-process, median of 24 interleaved runs, Node v24.22.1 on a shared local VM. The grader runs Node 22 in a fresh container per test and counts whole-run CPU, so these numbers only compare the methods against each other on this machine.

| method | median |
| --- | ---: |
| this entry | 8.89 ms |
| first version (byte loop into a second buffer) | 10.08 ms |
| latin1 string with two regex passes | 17.78 ms |
| split into lines and words, join again | 42.43 ms |

A lookup-table loop, an unrolled copy loop, a `Uint8Array` view and dropping the inner bounds checks were all tried and measured slower here, so none of them stayed. Dropping the bounds checks was much slower, because the byte load could no longer be proven in range.

Correctness was checked against all six kit examples byte for byte, plus 300 seeded fuzz inputs and 29 hand-picked edge cases (empty file, blank-only lines, no trailing LF, 200,000-character blank runs, NBSP, U+2028, BOM, vertical tab, form feed, emoji) compared against a split-and-join reference. All 335 cases matched.
