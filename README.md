# Kinotome for Mac

[Kinotome Help](https://kinotome.com/) and [library source downloads](https://kinotome.com/source/) live here. This repository contains the public website only.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from the repository root. Open [the local site](http://127.0.0.1:8000/) and check the keyboard shortcuts and [source page](http://127.0.0.1:8000/source).

The preview cycles through Select, Remove, Trim and Split every five seconds. Check that choosing an edit pauses the cycle, Play resumes it, and Split shows a six-second clip followed by a nine-second clip. With Reduce Motion on, the preview starts paused.

Run `./check.sh` before pushing. GitHub Pages serves `/docs` on `main` directly. No build step, package installation or deployment token is needed. Keep `.nojekyll` and the domain file in the publishing directory. Check the [deployment](https://github.com/pcolton/kinotome.com/actions) after a push, then run `./check.sh https://kinotome.com` to compare the live site and downloads with the local files.

## Publish a new library build

1. Add a new directory under `docs/source/`. Give each build its own directory, even when only a dependency or build setting changes. Keep earlier downloads and links intact.
2. Copy the build's `BUILD.txt` and the three unmodified source archives into that directory. Check each archive against its SHA-256 entry in the manifest.
3. In that directory, run `shasum -a 256 ffmpeg-*.tar.xz libvpx-*.tar.gz SVT-AV1-*.tar.gz BUILD.txt > SHA256SUMS`. Keep that file order so the check can compare it against the build manifest.
4. Add a section for the new build to `docs/source/index.html`, including links to all five files. Run the checks and publish before distributing the app build.

## Custom domain

Verify ownership in [GitHub account settings](https://github.com/settings/pages). Keep GitHub’s TXT record in DNS. Bind `kinotome.com` in the [repository’s Pages settings](https://github.com/pcolton/kinotome.com/settings/pages) before pointing DNS at GitHub. Use [GitHub’s published A records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for the apex and a `www` CNAME pointing to `pcolton.github.io`. Enable **Enforce HTTPS** after the certificate is ready.

If the site moves, point DNS at the new host before removing the custom domain or disabling Pages.
