# ElevenLabs Hinglish pronunciation fixes

Context: story reels voiced with eleven_v4 Hindi voices, script lines passed to the TTS as Devanagari plus Latin script. One pass fixed about 20 words across 4 reels.

## Problem
eleven_v4 reads Latin-script English inside Hindi text as Hindi words. Acronyms become syllables (COD heard as "kausi/kaud", DM as "diyam", RTO as "artiyo"), short English words flip to Hindi homophones (app as "aap", Day as "de"), and rupee numbers blur at a sped-up tempo (859 heard as "869"). Whisper is a weak judge: a line transcribed as "COD" can still sound wrong to a human.

## Solution
1. **Acronyms to letters in Devanagari:** COD `सी-ओ-डी`, RTO `आर टी ओ`, CAC `सी-ए-सी`, CTR `सी-टी-आर`, DM `डी-एम`. A hyphen can cause a pause at the end of a sentence ("Row... S"); join the letters there (`रोऐस`).
2. **English words to Devanagari spelling:** reminder `रिमाइंडर`, app `ऐप`, Day `डे`, fatigue `फ़ैटीग`, discount `डिस्काउंट`, combo `कॉम्बो`, calculator `कैलकुलेटर`.
3. **Numbers to words**, split with a pause if they slur: `आठ सौ... उनसठ रुपये`. Prefer `एक सौ पचास` over `डेढ़ सौ` when the card shows 150. Play that line at tempo 1.0 (a per-line `tempo`, no re-bill).
4. **Rephrase when spelling can't save it:** a bare name alone gets mangled, so add a lead-in ("Arre, <name>!"); a voice that says "jaagti" as "jaati" gets "nahi soti"; "naye" heard as "nahin" becomes "new".
5. **Delivery tags matter:** `[scared]` turned "kaun" into "gaun"; `[surprised]` fixed it.
6. **Check every line separately:** run Whisper large-v3 (`tools/whisper_check.py`) on each line's clip, once with language=hi and once with en, `condition_on_previous_text=False`. Flag anything odd, then have a human listen at the exact timestamps. Never claim a fix is confirmed from Whisper alone.
7. **Budget:** the line cache keys on text plus previous and next text, so changing one line re-voices its neighbours too. Change the fewest lines, batch the fixes, and expect roughly 100-500 characters billed per reel pass.
8. **Acronym letter-names:** spelled-out respellings like "roe-ass" for ROAS can come out as one blurry word on some voices; test the plain word too and keep whichever a human approves.

## When to use
- A reviewer reports a word sounding wrong ("kausi", a wrong number) in a Hindi/Hinglish VO.
- Before a reel's final export: scan its voiced lines for Latin acronyms, short English words and rupee numbers, and respell them first.
- Writing new scripts: write acronyms and numbers in Devanagari from the start.
