# Fix flagged excerpts (QuranALP, new words F2001–F2112)

Some examples in `content/extra/authored-*.json` cut a verse so that the thought is incomplete. Your job is to fix only the flagged examples listed in `content/extra/fix-list.json`.

**How to find an example.** Each entry in `fix-list.json` has:
- `form`, e.g. "F2006". The candidate index is form number − 2001, so F2006 is index 5 in `content/extra/candidates.json`.
- `ex`, the example number. 1 means the first entry of that item's `"examples"` array.
- `cat`, the problem category.
- `line`, the current text.

The authored file for each index:

| Index | File |
|---|---|
| 0–27 | `authored-1.json` |
| 28–55 | `authored-2.json` |
| 56–83 | `authored-3.json` |
| 84–111 | `authored-4.json` |

Match the item by `lem`, which is the same in both files. Do not rely on the Arabic `form` string, because it may differ in diacritic order.

**The candidate verse.** In `candidates.json`, the item's `cands` contains the verse with the same `ref`. Its `ar` has numbered Arabic words and its `de` has the full German Rowwad text.

## What to change

- **cat B** (a "Wenn/Wer/Als …," clause without its consequence): extend `end_word` and `context_de` so the excerpt also contains the consequence (the main clause), making a complete sentence.
- **cat C** (the excerpt is inside a quotation and the speaker is not visible): extend `start_word` and `context_de` backwards to include who speaks ("Sie sagten: …", "Sag: …"), when that is in the same verse. If the speaker is not in the verse, or the quote is clearly Allah's address, keep the example as it is.
- **cat E** (starts in the middle of a sentence with a small letter): move `start_word` and `context_de` back to the start of the sentence (or of the clause, if the sentence is very long).

## Rules for every change

- If the verse has 20 Arabic words or fewer, the simplest fix is the whole verse: `start_word` = 1, `end_word` = last, and `context_de` = the full `de`.
- Otherwise, keep the excerpt at about 25 Arabic words or fewer. If a complete thought would need more, you may instead replace the example with another candidate verse from `cands` (one not already used for this item) that gives a complete, short thought, following the original rules in `content/extra/AUTHOR_RULES.md`.
- `context_de` must stay an exact, character-for-character contiguous substring of that verse's `de`. Never reword the Rowwad text.
- The Arabic range must match the German piece as closely as possible.
- `target`, `target_de` (and `gloss_de`) stay the same unless you replace the verse. `target_de` must still appear in the new `context_de`.
- Keep `start_word ≤ target ≤ end_word`.

## Files and checks

- Edit only your assigned authored files.
- Preserve all other items and examples unchanged.
- Keep the Arabic `form` and `lem` strings byte-exact. If you rewrite the file, prefer a small Node script (read JSON, change fields, write JSON) over retyping Arabic text.
- After editing, verify with a script for every changed example: `context_de` is a substring of the candidate's `de`, `target_de` parts are in `context_de` in order, and the start/target/end bounds hold.

**Final reply:** one line per file, giving the number of examples changed and any that you left as they are (with the reason).
