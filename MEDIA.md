# Alpine Dawn

The website shows Kinotome 1.1 for Mac, build 23. The editor, timeline, split comparison, Inspector and save dialog are native window captures. Only the sample landscapes are generated.

## Source and capture

Two original ImageGen images provided seven alpine views. The eight-shot sequence includes a second framing of the wide mountain view. The sample is 16 seconds long at 24 fps, 1920 × 800, with two nonmusical noise tracks to demonstrate the Inspector and waveform.

A temporary copy of the Release build used a separate bundle identifier, ad hoc signing, ignored saved state, dark appearance and the orange system accent. No capture code was compiled into the app. Prepared local projects set the selection, clip names, audio levels and references to the two sources. The second movie is a four-second compatible extract from the same material. App commands produced the split, trim, comparison and Save as One Video sheet. Each window was captured at 2× without the desktop or system shadow.

The MP4 save sheet reports that every frame can be copied untouched for this edit. This is a preview of the app’s decision. Other files or cut points can require re-encoding.

## Web assets

- `mac/editor.webp` shows the 6–12 second selection at 10.25 seconds. `range` is a detail from that window.
- `mac/split.webp` shows the split at eight seconds. `boundary` shows the cut in detail.
- `mac/join.webp` compares the last frame of Forest with the first frame of Summit.
- `mac/inspector.webp` shows track levels of 80% and 35%. `mix` is the sound detail.
- `mac/export.webp` shows Save as One Video. `save` shows the options at reading size.
- `mac/kinotome.jpg` is the 1200 × 630 link preview.
- `kinotome-demo.mp4` is a 24-second silent tour of six captured states, with a matching JPEG poster.

Screenshots are color matched from Display P3 to sRGB before WebP encoding. The two sizes of each inline image use quality 84 and 88 with sharp YUV conversion. CSS adds the shadow on the page. Select a detail to open the full window.

## Interactive timeline

Run `./render-alpine.sh` with FFmpeg and libx264 to rebuild the four silent 1440 × 600 clips from the eight WebP stills. The browser version adds slow camera moves. Each clip lasts four seconds. The browser previews the chosen order locally without exporting a file.
