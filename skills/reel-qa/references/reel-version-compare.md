# Reel version compare (frame by frame)

Context: reels re-edited across versions with the same voice and clips, so timestamps line up 1:1.

## Problem
A re-edit can fix one thing and quietly break others (unreadable captions, a lost on-screen rule, empty cards, headline sizes jumping, soft punch-ins). A contact sheet of the new version alone hides regressions; they show up only when both versions are viewed together.

## Solution
1. Extract both at 1 fps, same width:
   `ffmpeg -v error -i old.mp4 -vf "fps=1,scale=300:-2" a/%03d.jpg` (same for new into b/).
2. Paste pairs with PIL (some ffmpeg builds have no `drawtext`): 5 pairs per row, 15 per sheet, label "Ns vOLD | vNEW".
3. Look at every sheet. Write three lists:
   - **Wrong in new**: severity, seconds, what and why (readability, overlap, empty cards, softness, lost info for muted viewers).
   - **Inconsistent inside new**: headline sizes, caption fonts and heights, colour systems, kicker missing on some beats, sharp vs soft characters.
   - **Changed old to new**: table of area, old, new, better/mixed/worse.
4. End with numbered fixes that cost no credits (reuse voice and clips), then build them as opt-in plan fields so older builds stay reproducible.
5. After the fix build, re-run the same comparison old vs new and verify each fix at its exact seconds before exporting.

## When to use
- "compare v4 and v5", "what changed", "check frame by frame", "list what's wrong in this version".
- Before declaring any re-edited reel final.
