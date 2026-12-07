---
name: codex-image-generation
description: "Use when generating images (background plates, covers, character art, carousel panoramas) with the Codex CLI (`codex exec` + image_generation) or a Hermes agent's built-in `image_gen` tool. Covers the invocation gotchas, prompt structure, and fitting plates to 1080x1920."
---

# Codex image generation

This repo makes all images with Codex. Two ways in:

- **Codex CLI:** `codex exec` with the `image_generation` feature on (`codex features list` shows it). Wrapper: `tools/gen_image.sh`.
- **Hermes agent:** use the built-in `image_gen` tool with provider `openai-codex`. Same prompt structure applies.

Then crop to the reel frame with `tools/fit_plate.py` (outputs 1080x1920). The story build (`engine/story.py`, skill `story-reel`) takes it from there.

## Silent failures to avoid
1. `-i/--image` takes MULTIPLE files, so a prompt placed after it is swallowed as an image: "No prompt provided via stdin", nothing generated.
2. Backgrounded runs hang on "Reading additional input from stdin..." forever.
3. Codex copies files with `python`, which fails with `python: command not found` on Ubuntu.
4. `pkill -f "codex exec ..."` run from a shell whose own command line contains that string kills the shell itself (exit 144).

## Working invocation
```bash
cd "<workdir>" && timeout 2400 codex exec --skip-git-repo-check \
  --sandbox workspace-write -C "$PWD" -c 'model_reasoning_effort="low"' \
  [-i "<reference.png>"] -- "$(cat BRIEF.md)" < /dev/null > codex.log 2>&1
```
- Always `--` before the prompt and `< /dev/null` for stdin.
- Brief says: "Save each PNG to <absolute path>; use python3 not python; write RESULT.md; nothing else; do not read config or skill files."
- Wait by polling for the expected files (`ls ... | wc -l`), not the process.
- Kill with `pgrep -f` then `kill <pid>`, never `pkill -f` on a pattern your own shell contains.
- Jobs over ~30 s: start detached (`setsid nohup ... &`) and have the job write a done-marker file.

## Prompt structure
BASE (style + palette) + LOOK (dark or light) + SUBJECT + FORMAT + NEGATIVE (no text, letters, numbers, logos, real people). Never let the model draw numbers or words; typeset them afterwards.

## Character consistency
Generate one reference image first. Attach it with `-i` on every later call and name the identifying mark ("thin red crack on the cheekbone, same side as the reference"). Reuse the same wording for the character in every prompt.

## Output size
Codex returns about 1672x941 or 1122x1402, not 1080x1920. Generate portrait where you can, then run `tools/fit_plate.py` to crop and scale to 1080x1920. Upscaling by CSS is fine at Instagram size.

## Seamless panorama sets (carousels)
- Landscape 16:9; each image spans TWO slides (0-50% left, 50-100% right); put key elements at 25% and 75% so they land mid-slide.
- Keep the running element at the same height, scale and light in every image; leave the top ~45% empty for headlines; fade the far left and right 5%.
- Place in HTML at left = 1080*(start-1+2k), width 2160, bottom-aligned; add a top mask fade (`mask-image: linear-gradient(180deg, transparent 140px, #000 320px)`) to hide plate edges.
- Sizes and element heights drift between plates: correct with per-plate CSS offsets or re-render with the previous plate attached via `-i`.
