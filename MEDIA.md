# Website media

The built-in image generation tool created two original images. The first became `docs/surf/ride.webp`. The second used the first as its reference. Its nine shots are `docs/surf/0.webp` through `docs/surf/8.webp`, read left to right and top to bottom. The interactive timeline places the main image between 5 and 6.

## Hero prompt

A single extraordinary ultra-wide 2.2:1 cinematic photograph, a frame from an elite 35mm surf documentary filmed at water level on the Pacific at sunset. Hero background for a film editor. On the RIGHT at x=72%, y=51% a clearly defined silhouetted athletic adult surfer in dark wetsuit, dynamic balanced low crouched carve riding leftwards on a pale surfboard across the glassy steep face of a large breaking turquoise deep petrol teal wave. The surfer is mid distance, about 22% of image height, not tiny. Arc of sparkling orange backlit spray flies off his board behind him to the right, catching every detail. A billowing wave crest at far right, translucent golden copper glowing sea mist in the upper right, apricot amber sky with a setting sun veiled in the spray just to his left. The left 45% of the image is VERY DARK negative space: the textured shadowed blue-black rising ocean swell in foreground sloping down from upper left towards lower center, in deep shadow, no highlights and no sky at left. Dark bottom foreground below the surfer. The eye is drawn to the backlit action on the right, super crisp ocean texture, natural film grain, rich luminous sunset highlights, deep inky shadows. Art directed high-end adventure sports editorial. No typography, no graphics, no black bars or borders, no logos, no text.

## Sequence prompt

Create a 3 by 3 cinematic contact sheet, 9 DIFFERENT film stills, equal size widescreen frames edge to edge in precise rows and columns. Overall aspect ratio 16:9 horizontal. No gaps, no borders, no text. High-end surf film. Use reference for cinematic film look, surfer identity, rich sunset and teal colors. Each frame has a different composition and angle. Keep focal point to RIGHT of center. Top row: 1) blue aerial of rocks and surf crashing against Pacific cliffs with haze on horizon. 2) Wide view of blue ocean swells breaking in lines from above. 3) Surfer in black wetsuit holding white board by his side standing with his back to camera in surf with moody orange sky. Middle row: 4) low angle surfer paddling on ocean in golden hour. 5) closeup hollow wave glowing gold turquoise with backlit spray. 6) sunset surfing action like reference but rider standing more upright against orange mist. Bottom row: 7) surfer making an aerial turn with big splash in sunset light, 8) underwater turquoise sunbeams through breaking wave bubbling foam, 9) tranquil dark blue ocean with the last hints of golden hour light on horizon, silhouette of a rugged cliff coastline in distance. Naturalistic ultra photoreal editorial cinematography. Crisp. Precisely nine images in 3x3 grid completely filling canvas.

## Product tour

The surf stills play for two seconds each in a 20-second test movie. The two example sound tracks are synthesized noise for the waveform and Inspector demonstration. The tour itself has no audio.

`docs/editor.webp`, `docs/inspector.webp`, and the 24-second `docs/tour.mp4` use window captures of the isolated Kinotome agent test build. The local MCP client found scene changes, split the movie at 6, 10 and 16 seconds, named the clips Coast, Paddle out, Ride and Dusk, and reordered them to 3, 1, 2, 4. In a separate take it imported Coastal Wind.wav and set track 2 to 35%. The tour combines these captures with titles, close-ups and a highlight around Ride. `docs/tour.jpg` is the frame at one second.

The original watch film and poster are still available under their existing filenames. There are no third-party website graphics in the page.

## Lossless export example

For the 480-frame example in the first feature section, Kinotome split the 24 fps H.264 sample at 6, 10 and 16 seconds and moved Ride to the front. It imported Coastal Wind.wav, set it to 35% and exported one MP4 with a stereo AAC mix. The export report gave 480 frames and zero re-encoded. We also compared each video packet’s payload in presentation order with its source. All 480 matched byte for byte in the new order (source frames 240–383, 0–239, 384–479, counting from zero). The result applies to this sequence and these cut points. Recheck it if the example changes.

## Interactive timeline

Run `./render-surf.sh` with FFmpeg and libx264 to rebuild the four silent 1440 × 810 H.264 clips in `docs/surf/`. Each shot uses a slow push in or out over 48 frames at 24 fps. Coast and Ride last six seconds each. Paddle and Dusk last four seconds each. The stills provide thumbnails and a fallback while the videos load. The browser plays the MP4s in the chosen order without encoding them.

We repeated the 480-frame lossless export check above using the four motion clips joined in their original order with a test audio track. All 480 video packets matched after the edit and audio mix.

For the earlier stills test, the isolated Kinotome app exported examples using the original 24 fps movie and a selection from 10 to 16 seconds. Trim kept 144 frames, Remove kept 336 and Rearrange moved the 144 selected frames ahead of the other 336. Split was tested at all nine internal two-second boundaries, exporting each side separately. Each pair totaled 480 frames. The app reported zero re-encoded frames for every export. Each video packet payload matched its corresponding source packet in presentation order.
