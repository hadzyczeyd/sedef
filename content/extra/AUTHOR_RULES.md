# Regeln: neue Wortformen für QuranALP (Etappen 19–21)

You are preparing content for QuranALP, a German app for learning Qur'an word forms. Work only with files.

**INPUT:** `C:\Projekti\Arabic App Deutsch\content\extra\candidates.json` is a JSON array of 112 word forms. Each item has these fields:
- `lem`: the QAC lemma, in Buckwalter transliteration.
- `book`: the word plus its English meaning from a word list. Use it for orientation only.
- `form`: the Arabic word form to learn.
- `qac`: the QAC morphology of the form.
- `en`: the English word-by-word gloss of the form.
- `cands`: up to 6 candidate verses. Each candidate has:
  - `ref`: `"sura:aya"`.
  - `target`: the 1-based word index of the form in that verse.
  - `ar`: the Arabic words, numbered `"1:word 2:word …"`.
  - `de`: the German Rowwad translation of the **whole** verse.
  - `en`: the English gloss of the target word in that verse.

**YOUR SLICE:** handle exactly the items with 0-based array index FROM..TO (inclusive), as given in your task. Read the file with the Read tool; it is large, so read it in parts if needed.

## For each item, produce

- `"lem"`: a copy of `lem`.
- `"form"`: a copy of `form`.
- `"meaning_de"`: a short German meaning **of this exact, inflected form**.
  - Follow the app's style at school level. Existing entries look like this: "er machte, er setzte" · "ihr wisst (Mehrzahl)" · "sie wollen, sie beabsichtigen" · "die Strafe" · "die Gefährten, die Bewohner" · "sie waren ungläubig (oft: die ungläubig sind)".
  - Grammar terms, if needed, must be school terms only: männlich, weiblich, Einzahl, Mehrzahl, Zweizahl, Befehl, Passiv. **Never** use Latin terms such as maskulin, feminin, Singular, Plural, Imperativ or Jussiv.
  - Attached pronouns belong to the form: يُدْخِلْهُ = "er lässt ihn eintreten"; نِعْمَتَ = "die Gunst (von …)".
  - Keep it to about 40 characters at most. If there are two meanings, separate similar ones with ", " and different ones with "; ".
- `"examples"`: 2 or 3 examples (3 if possible), chosen from `cands`. Each example looks like this:
  `{ "ref": "s:a", "start_word": N, "end_word": M, "target": T, "context_de": "...", "target_de": "...", "gloss_de": "..." }`
  - **`start_word`..`end_word`:** a contiguous range of the Arabic words (the numbers in `ar`) that contains the target word T (T = `cands.target`).
    - If the verse is short (10 words or fewer), prefer the whole verse.
    - Otherwise choose a meaningful phrase or sentence of about 4–10 words around the target.
  - **`context_de`:** the German that corresponds to exactly that Arabic range.
    - Copy it **character for character** as one contiguous piece of the verse's `de` text, with the same punctuation, quotes „“, brackets and spaces.
    - Never change, shorten inside or reword the Rowwad text. Only choose where the piece starts and ends: start and end at word boundaries; a trailing comma or period may be included.
    - If the Arabic range is the whole verse, `context_de` may be the whole `de`.
  - **`target_de`:** the German word(s) inside `context_de` that translate the target Arabic word. Use whole words, copied exactly.
    - If the meaning is split in the sentence, write the parts in order joined by " … " (space, the ellipsis character …, space). Example: "Und sie erklärten Unsere Zeichen gänzlich für Lüge" → "erklärten … für Lüge".
    - Each part must appear in `context_de` in that order.
  - **`gloss_de`** (optional): the meaning to show under the Arabic word.
    - Add it only if `target_de` alone is not a good standalone meaning. Example: `target_de` "pflegten" → `gloss_de` "sie pflegten (zu tun)".
    - Maximum 26 characters. The same school-term rule applies.
  - Choose examples where the German clearly contains the meaning of the target word.
  - Prefer verses where the form appears without a و/ف prefix.
  - Use a different verse for each example.
- If an item has fewer than 2 usable candidates, give what you can and add `"note": "..."` explaining why.

## Output

- Write a JSON array (UTF-8, no BOM) with the Write tool to `C:\Projekti\Arabic App Deutsch\content\extra\authored-PART.json`. PART is given in your task.
- Before finishing, re-read your file and check every example:
  - `context_de` is an exact substring of that candidate's `de`.
  - Every part of `target_de` is an exact substring of `context_de`.
  - `start_word ≤ target ≤ end_word`.
  Fix anything that fails.
- Do not edit any other file.

**Final reply:** one line, in the form "PART: N items, M examples, notes: …".
