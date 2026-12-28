# Kinotome for Mac

[Kinotome Help](https://kinotome.com/) and [library source downloads](https://kinotome.com/source/) live here. This repository contains the public website only.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from the repository root. Open [the local site](http://127.0.0.1:8000/) and check the keyboard shortcuts and [source page](http://127.0.0.1:8000/source).

The [Support page](https://kinotome.com/support/) and [Privacy Policy](https://kinotome.com/privacy/) are linked from the Mac app and the site footer. Keep both paths stable. The support form is a link to Tally, so the browser only contacts Tally when the visitor opens the form.

The homepage doubles as Kinotome Help. Keep the sections at `#help`, `#shortcuts`, `#connect`, `#projects` and `#mix` reachable by direct links. Open the last three URLs in a fresh tab and check that the corresponding answer expands.

The header switch follows the system appearance until the visitor chooses light or dark mode. Check that the choice persists across reloads and the source page. Both Mac App Store badges are inactive placeholders until a listing is available.

Test at desktop and phone sizes. Drag the labels or thumbnails in either direction and check that each label moves with its shots. Play should start the new sequence at zero, play all four MP4s in the chosen order and stop at 20 seconds. Check that the gradual camera moves pause and resume with the playhead. Click a clip to cue it or scrub on the ruler. Check keyboard focus, arrow keys, Home and End on the clips, Escape during a drag, and reduced motion. Reset restores Coast, Paddle, Ride and Dusk with the playhead on the original Ride shot.

Play both films. The main Watch demo button opens the 36-second watch film showing manual cuts with music. Watch MCP demo in the AI agents section opens the silent 24-second agent tour. Opening either pauses the timeline. Check Escape and the close button, and verify that both links open their MP4 files directly with JavaScript disabled.

See [media notes](MEDIA.md) for the source of the surf stills and the product captures.

Run `./check.sh` before pushing. GitHub Pages serves `/docs` on `main` directly. No build step, package installation or deployment token is needed. Keep `.nojekyll` and the domain file in the publishing directory. Check the [deployment](https://github.com/pcolton/kinotome.com/actions) after a push, then run `./check.sh https://kinotome.com` to compare the live site and downloads with the local files.

## Publish a new library build

1. Add a new directory under `docs/source/`. Give each build its own directory, even when only a dependency or build setting changes. Keep earlier downloads and links intact.
2. For the macOS codec build, use the public bundle produced from `Scripts/stage-ffmpeg-source.sh` in the app repository. Verify the bundle in a clean folder and copy it, the unmodified FFmpeg archive and its matching `BUILD.txt` into the new directory. Keep private app sources and Xcode archives out of the website.
3. In that directory, run `shasum -a 256 kinotome-ffmpeg-*-source.tar.gz ffmpeg-*.tar.xz BUILD.txt > SHA256SUMS`. The older libvpx and SVT-AV1 recipe keeps its original files and checksums.
4. Link each file from `docs/source/index.html`. Identify builds by the number in About Kinotome. If only the app changed and the libraries are identical, extend the existing build range. Run the checks and publish before distributing the app build.

## Custom domain

Verify ownership in [GitHub account settings](https://github.com/settings/pages). Keep GitHub’s TXT record in DNS. Bind `kinotome.com` in the [repository’s Pages settings](https://github.com/pcolton/kinotome.com/settings/pages) before pointing DNS at GitHub. Use [GitHub’s published A records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for the apex and a `www` CNAME pointing to `pcolton.github.io`. Enable **Enforce HTTPS** after the certificate is ready.

If the site moves, point DNS at the new host before removing the custom domain or disabling Pages.
