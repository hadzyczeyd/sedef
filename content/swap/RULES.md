# Replace examples without a visible German word (QuranALP)

Some learning examples have an empty highlight. The Arabic word is shown in the verse, but nothing is highlighted in the German Rowwad translation, because the translation does not render that word visibly. Learners find this confusing.

Your job is to choose a better example for each such case, from other verses where the same Arabic form appears.

## Input: `content/swap/candidates.json`

Each item has:
- `form`, `ar`, `meaning`: the form id, the Arabic form, and its German meaning.
- `keep`: the good examples that stay. Do not reuse their `ref`.
- `replace`: the examples to replace. You get `id`, the old `ref`, the German `ctx`, and the old `gloss`.
- `cands`: up to 14 verses with this exact form, shortest first. Each has:
  - `ref` ("surah:ayah")
  - `target`: the word position of the form in the verse (1-based)
  - `ar`: the numbered Arabic words
  - `de`: the full German Rowwad text
  - `en`: an English word gloss of the target, for orientation only

## Output: `content/swap/authored-N.json`

Write a JSON array, with one entry per `replace` id of your assigned forms:

```json
{ "replace": "F0034-E03", "ref": "7:177", "start_word": 1, "end_word": 7, "target": 6,
  "context_de": "…exact substring of de…", "target_de": "pflegten", "gloss_de": "sie pflegten (zu tun)" }
```

If no candidate fits, write this instead:

```json
{ "replace": "…", "remove": true, "reason": "…" }
```

## Rules

1. **Visible translation.** `target_de` is the German word or words that translate the Arabic target word in `context_de`.
   - They must be whole words of `context_de`.
   - For a split rendering, give the parts in order, separated by " … ", for example "erklärten … für Lüge".
   - They must really translate that Arabic word (check with `en` and the meaning).
   - If the German of a verse does not render the word visibly, take another candidate.
2. **Same use as the form's meaning.**
   - F0074 إِنْ = "nicht" together with إِلَّا ("nur").
   - F0083 مِنْهَا also "als sie" in comparisons.
   - F0889 = the reinforcing مَا, for example in أَيْنَمَا / إِمَّا. It is often not translated. If no candidate shows it in German, use `remove`.
   - F0639 مَا = "was; solange; so viel wie".
3. **Choice, in priority order:**
   1. A part of a verse that is a complete thought (a full sentence or a main clause with all it needs), about 15 Arabic words or fewer.
   2. A whole short verse (20 Arabic words or fewer).
   3. A longer excerpt or verse, 25 Arabic words or fewer.
4. **Rowwad text is never changed.** `context_de` must be an exact, character-for-character contiguous substring of the candidate's `de`.
5. **The Arabic range must match the German piece** as closely as possible, with `start_word ≤ target ≤ end_word`.
6. **No broken thoughts:**
   - Never cut off an exception ("nicht … außer" must stay together).
   - No "Wenn/Wer …," without its consequence.
   - A quotation must include its speaker ("Sie sagten: …") when the speaker is in the same verse.
   - Do not start mid-sentence with a small letter. Starting with und/so/dann/doch/aber/oder/denn is fine.
7. **Ref choice.** Use each `ref` only once per form, and never a ref from `keep`.
8. **`gloss_de`** is the short meaning shown under the word.
   - Keep it close to the old gloss and the form's meaning, and fitting this verse.
   - Use school-level grammar words only (männlich/weiblich/Einzahl/Mehrzahl), never maskulin/feminin/Singular/Plural.
9. **Arabic text.** Do not retype Arabic text anywhere; only numbers are needed.

## Checks and final reply

- **Verify before you finish.** Write a small Node script that checks every entry:
  - `context_de` is a substring of the candidate's `de`.
  - Each `target_de` part occurs in `context_de` as whole words, in order.
  - The bounds hold.
- **Final reply.** Give one line per entry: id → ref (words a–b), "context_de" [target_de]. Also list the removed ids, each with its reason.
