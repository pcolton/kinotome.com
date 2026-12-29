# Kinotome for Mac

[Kinotome Help](https://kinotome.com/) and [library source downloads](https://kinotome.com/source/) live here. This repository contains the public website only.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from the repository root. Open [the local site](http://127.0.0.1:8000/) and check the keyboard shortcuts and [source page](http://127.0.0.1:8000/source).

The [Support page](https://kinotome.com/support/) and [Privacy Policy](https://kinotome.com/privacy/) are linked from the Mac app and the site footer. Keep both paths stable. The homepage sends questions and feedback to the Support page, which explains that replies and fixes are not guaranteed. Visitors can email or open the feedback form on Tally. The site does not embed the form.

The homepage doubles as Kinotome Help. Keep the sections at `#help`, `#shortcuts`, `#connect`, `#projects` and `#mix` reachable by direct links. Open the last three URLs in a fresh tab and check that the corresponding answer expands.

The header switch follows the system appearance until the visitor chooses light or dark mode. Check that the choice persists across reloads and the source page. The hero’s Mac App Store link leads to requirements at `#availability` while the listing is unavailable. At launch, switch both the hero and the lower placeholder to the official download badge once [the public Mac listing](https://apps.apple.com/app/id6848644928) works.

Test desktop and narrow browser widths in both themes. Open each screenshot and close it with Escape or the close button. The 24-second silent tour pauses the interactive timeline. With JavaScript disabled, the tour and screenshots open directly.

Drag the timeline clips or use the arrow keys, Home and End. Escape cancels a drag. Play runs all four clips in order and stops at 16 seconds. Check pause, scrubbing and reduced motion. Reset returns to Mist, Forest, Ridge and Lake at zero.

See the [media notes](MEDIA.md) for the alpine sample and capture details.

Run `./check.sh` before pushing. GitHub Pages serves `/docs` on `main` directly. No build step, package installation or deployment token is needed. Keep `.nojekyll` and the domain file in the publishing directory. Check the [deployment](https://github.com/pcolton/kinotome.com/actions) after a push, then run `./check.sh https://kinotome.com` to compare the live site and downloads with the local files.

## Publish a new library build

1. Add a new directory under `docs/source/`. Give each build its own directory, even when only a dependency or build setting changes. Keep earlier downloads and links intact.
2. For the macOS codec build, use the public bundle produced from `Scripts/stage-ffmpeg-source.sh` in the app repository. Verify the bundle in a clean folder and copy it, the unmodified FFmpeg archive and its matching `BUILD.txt` into the new directory. Keep private app sources and Xcode archives out of the website.
3. In that directory, run `shasum -a 256 kinotome-ffmpeg-*-source.tar.gz ffmpeg-*.tar.xz BUILD.txt > SHA256SUMS`. The older libvpx and SVT-AV1 recipe keeps its original files and checksums.
4. Link each file from `docs/source/index.html`. Identify builds by the number in About Kinotome. If only the app changed and the libraries are identical, extend the existing build range. Run the checks and publish before distributing the app build.

## Custom domain

Verify ownership in [GitHub account settings](https://github.com/settings/pages). Keep GitHub’s TXT record in DNS. Bind `kinotome.com` in the [repository’s Pages settings](https://github.com/pcolton/kinotome.com/settings/pages) before pointing DNS at GitHub. Use [GitHub’s published A records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for the apex and a `www` CNAME pointing to `pcolton.github.io`. Enable **Enforce HTTPS** after the certificate is ready.

If the site moves, point DNS at the new host before removing the custom domain or disabling Pages.
