# beats/<id>.json reference

```json
{
  "id": "example", "title": "Pehla Order (example)",
  "music": "music/bed.mp3", "music_loop": true,   // optional; missing file = no bed
  "vo_in": 0.15, "vo_tail": 0.3,                   // voice starts vo_in s into a beat; beat lasts until the line ends + vo_tail
  "beats": [ { ...beat... } ]
}
```

## Beat fields

| Field | What it does |
|---|---|
| `who` | Speaker: a `voices.json` key (`founder`, `wife`, ...) or a one-letter code from `voices.json` `codes` (N, K, P, H, D, F, M, W, V, S). |
| `say` | Spoken line, Devanagari + Latin English. `[excited]`, `[softly]`, `[sleepy]` = delivery tags (not spoken). No `say` = silent beat. |
| `audio` | Pre-recorded line instead of TTS (path from repo root, any wav). Same loudness chain. |
| `tempo` | Speed for this line (1.0 = as generated). Default comes from the voice in `voices.json`. |
| `plate` | Plate name in `sets/2d/` without `.png`. If `sets/2d/<plate>.mp4` exists (an image-to-video clip made from that plate), it plays instead of the still, slowed to fill a longer beat; the camera move still applies. `"split"` = two plates side by side (see `cam`), `"end"` = end card only. |
| `cam.type` | `wide` (slow 5% drift), `push` (push-in 16%), `cu` (close-up 1.45x), `punch` (fast zoom-out hit), `insert` (1.25x hold), `split`, `end`. |
| `cam.focus` | `[x, y]` in plate pixels the camera centres on. Split: `left`, `right` plate names, `lfocus`, `rfocus` (x only). |
| `chip` | Caption box. `[word]` = highlighted. `chipAt: "bottom"` or `chipTop: <px>`. |
| `pill` | Small rounded time/place label (`🌙 Raat [2:47] baje`). `pillTop: <px>`. |
| `bubble` | Speech bubble `{text, x, y, tail: "down"\|"up", w}`; x/y = tail tip on screen. |
| `card` | UI card: `notif` (+`notif: {order, sub}`), `call` (+`call: {time, status, name, top}`), `frame` (framed order slip), `review` (+`review: "text"`), `order1002`, `stack` (+`stack: [{order, line, time, badge, at}]`), `end` (+`end: {l1, l2, l3, foot}`). |
| `orders` | Store orders card with refresh steps `{top, steps: [[refresh#, "clock", at_s], ...]}`. |
| `tag` | Series tag at the top (`PEHLI BAAR · EP 1`). |
| `grade` | Plate look: `night`, `dark`, `sepia`. `dim`: 0-1 black overlay. |
| `wallslip` | Draws the small order slip into the blank wall frame of a plate. |
| `zzz` | Floating Z's at `[[x, y], ...]` screen points. |
| `sfx` | `["pop", "ding@0.4", "whoosh@0"]`: `name@seconds` from the beat start; no time = 0.12 s (+0.2 s per extra sound). File = `sfx/<name>.wav`. |
| `music_db` | Music bed gain for this beat in dB (e.g. -8 to dip, -60 to cut). |
| `dur` / `hold` | Fixed length in seconds / extra seconds. Default length = 1.5 s + 0.25 s per on-screen word, at least the voice line. |
| `words` | Text the viewer reads on a card (only used for the default length). |

## Adding your own card
Write a component in `engine/src/cards.tsx` (or a new file), add its field to `Beat` in `engine/src/Story.tsx`, and render it in `Overlay`. Keep numbers and names in the card, never in the plate.
