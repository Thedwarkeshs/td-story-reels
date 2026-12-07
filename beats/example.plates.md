# Plates for beats/example.json

Shared style line (put it first in every prompt):
> Warm 2D Indian comic illustration, flat colours with soft shading, clean dark outlines, cinematic lighting, vertical 9:16 frame, characters full body and in proportion. No text, no letters, no numbers, no logos, no watermark, no real people.

Cast line (keep identical across plates; attach the first plate with `-i` from plate 2 on so faces stay the same):
> Kunal: Indian man about 30, short black hair, light stubble, mustard kurta. Pooja: Indian woman about 28, long black hair in a loose braid, teal cotton nightwear.

| File (sets/2d/) | Subject |
|---|---|
| ex-bed-night.png | Night bedroom in a small Surat flat, Kunal and Pooja asleep in bed, a phone on the side table lit up, blue moonlight through the window, Kunal on the left half of the frame. |
| ex-bed-awake.png | Same bedroom, same night. Kunal sitting bolt upright on the left holding the glowing phone, wide-eyed and thrilled; Pooja on the right half asleep, eyes shut, annoyed frown. |
| ex-godown.png | Small morning godown: shelves of folded kurtas, brown parcels, packing tape. Kunal at a wooden counter taping one parcel, proud smile. A blank empty picture frame on the left wall (keep it empty, the engine draws into it). Soft warm sunlight. |

Make each with `tools/gen_image.sh sets/2d/<file> "<style line> <cast line> <subject>" [reference.png]`, then `python3 tools/fit_plate.py sets/2d/<file>`.
