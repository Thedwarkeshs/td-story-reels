# What makes these reels work: lessons from ~100 TD reels

Read this before writing a script or building a reel. Every rule here came from a real rejection or from live Instagram numbers. `skills/story-reel/SKILL.md` covers how to build; this page covers what to build.

## 1. Format and topic
- Animated story reels (one relatable character, a real moment, one emotional turn, one lesson) beat 3D talking-avatar explainers by a wide margin on reach, about 20x in our tests. Default to story.
- Remaking a proven viral reel works: same script, same order, new character and visuals. Post the remake as an Instagram **Trial Reel** (shown to non-followers first). One remake went from ~38K views as a normal post to ~90K views and ~500 follows as a Trial Reel.
- Pick topics from proof: your own top posts by outlier score first, then small and mid creators in the same niche. Big creators win on familiarity, not on the format.
- Never re-offer an angle or payoff that an earlier reel already used, unless it is a deliberate Trial Reel remake.

## 2. Hook (first 3 seconds)
- One subject, one question. Name who it is for and what it is about. Viewers leave from confusion, not dislike. Never assume context.
- The spoken line, the on-screen text hook and the visual must say the same thing. If they disagree, the viewer freezes and misses the next line. Always show a text hook (separate from captions).
- The visual must stop the thumb: something atypical for the category, a recognisable object, or an unusual layout. Generic stock-looking frames lose.
- A question hook is the cheat code: say the exact question you want in their head.
- Copying a reference: open the way the creator opens. Neutral and conversational beats clickbait ad-style shock lines.

## 3. Script
- Expectation vs reality: every line must make reality beat what the hook promised. Confirm the click in the first line, then give one extra.
- Intro formula: context → common belief → contrarian take → proof/plan, all within about 5 s.
- Put your second-best point first, your best second, then the rest in descending order.
- Each point is a loop: what (simple) → how (example, number) → why it matters. Add a one-line rehook between points ("aur ye sabse bada nahi hai...").
- Length sweet spot is **70-90 s**. Don't over-compress: cutting the "why it hurts" lines made reels feel rushed. Builds come out about 10% longer than the script estimate.
- End on a high note. The CTA is a natural fix for the pain you just showed (a comment keyword for a free tool), never a tacked-on ad.
- Numbers on screen come from the engine, never from the image model. Fact-check every outside claim, and put disclaimers in the caption, not on screen ("this is an example" on screen kills trust).

## 4. Visuals
- Design the visual from the topic: one hero visual that builds with the spoken words (a calorie meter draining, a campaign tree growing). Generic reusable cards (lists, pills, tiles) make every reel look the same; motion tweaks alone don't fix that.
- Pasted flat cards on top of the frame read as "AI slop". Make graphics part of the scene (on a wall, on a phone, on a slip), never covering faces.
- One consistent character (character sheet + reference image on every plate), same left/right side across scenes.
- Motion: image-to-video clips of the plates (a 5 s clip per plate; put `sets/2d/<plate>.mp4` next to the png) make the character actually move. Check the clips for morphing faces, extra limbs and objects that change.

## 5. Voice and sound
- The voice is the hero. Use ElevenLabs v4 for anything a human will review. Free/local TTS was rejected every time.
- Hinglish: spoken lines in Devanagari with English words in Latin script. Respell anything Whisper mishears, and keep acronyms and brand terms the voice can't say off voiced lines.
- Default speed about 1.05x with ~0.3 s gaps. 1.1x and up started to sound clogged.
- SFX: 6-10 per reel, each on a real on-screen event, at least 1.5 s apart, at most one in the first 3 s, never on a line's first word. Use recognisable sounds (order ding, cash counter, cha-ching). Music bed low (about -27 dB under the voice). Overdone sound was rejected.
- Mix at -14 LUFS, true peak at or below -1 dBTP.

## 6. Process (how not to waste 50 renders)
- Script → reviewer OK → stills/storyboard → OK → one 15-20 s test → OK → full build. Never render the full reel before the stills are approved.
- Keep a numbered list of what was approved and never touch approved parts.
- After two rejections of the same element, stop and ask exactly what is wrong (give timestamps). Don't render a third guess.
- Never call a reel "good" from your own checks. Say what you measured (loudness, Whisper, stills) and what you could not judge (taste, timing feel, voice emotion).
- Keep every version (`-v01`, `-v02`). One reel first, then batches of at most 4 at a time.
- Cost guard per reel: about 10-15 images, about 3,000 voice characters, about 6 clips of 5 s.
