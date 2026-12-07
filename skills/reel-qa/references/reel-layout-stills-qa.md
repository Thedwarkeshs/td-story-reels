# Reel layout QA from renderer stills

Context: on-screen graphics drawn by code (headline, kicker, cards, CTA) on top of a plate or video.

## Problem
Video frames are blurry, mid-animation and partly covered by characters, so layout bugs hide. Overflow, uneven sizes, floating markers and empty card space only show when every beat is compared side by side.

## Solution
1. **Render stills, not frames.** For every beat of every reel, call the renderer's static layer directly (no video), crop to y 0-1440, paste 5 per row (540x720 each) into one sheet per reel, and look at the sheets.
2. **Element checklist:** background seams behind text; cards with fixed heights leaving empty space; the same element at different sizes across cards or columns; labels, numbers and markers not on one centre line; text past the card or frame edge; headline or keyword wider than W-144; footer or verdict lines stuck to the card bottom.
3. **Fix with rules in the renderer, not per-beat tweaks:**
   - Centre text on cap height (`font.getbbox("H")`) with `anchor="ls"` at `cy + cap/2`; size markers from cap height.
   - Card height follows content (title band + rows x fixed row height + padding); the box bottom is only a maximum.
   - One size per group: fit all values in a card or column pair, shrink the whole group together.
   - Shrink-to-fit loops for headlines, CTA keywords and big numbers.
   - Above a moved background plate, fill with the plate's own top colour (stretching rows leaves streaks; flat ink leaves a seam).
4. Re-render the stills, compare with the old sheet, then re-render the videos; cached clips and voice cost no credits. Keep a copy of the renderer before the pass for rollback.

## When to use
Before a batch of reels is final; when text, cards or graphics look off; after any renderer or brand change, to see every card type at once. Pair with `references/reel-frame-qa.md` (motion, sync, edges).
