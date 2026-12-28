#!/bin/bash
# With a URL, compare all public files to the deployed site as well.
set -euo pipefail
cd "$(dirname "$0")/docs"
test -f .nojekyll
test -s index.html
test -s source/index.html
for page in support privacy; do
  test -s "$page/index.html"
  grep -Fq "href=\"$page/\"" index.html
  grep -Fq 'href="mailto:hi@kinotome.com"' "$page/index.html"
  grep -Fq "href=\"https://kinotome.com/$page/\"" "$page/index.html"
done
for page in index.html support/index.html; do
  grep -Fq 'href="https://tally.so/r/dbPrlq"' "$page"
done
test -s 404.html
test -s CNAME
test -s theme.js
for asset in kinotome-demo.mp4 kinotome-demo.jpg tour.mp4 tour.jpg editor.webp inspector.webp surf/ride.webp surf/{0..8}.webp surf/{coast,paddle,ride,dusk}.mp4; do
  test -s "$asset" || { echo "Missing asset: $asset" >&2; exit 1; }
done
for asset in kinotome-demo.mp4 tour.mp4 editor.webp inspector.webp surf/ride.webp; do
  grep -Fq "$asset" index.html
done
for asset in kinotome-demo.jpg tour.jpg; do
  grep -Fq "$asset" timeline.js
done

for manifest in source/*/SHA256SUMS; do
  (
    cd "$(dirname "$manifest")"
    shasum -a 256 -c SHA256SUMS
    # BUILD.txt records upstream inputs. The downloadable kit is assembled from those inputs.
    diff -u <(awk '$1 == "SHA-256" {print $2}' BUILD.txt) <(awk '$2 != "BUILD.txt" && $2 !~ /^kinotome-.*-source\.tar\.gz$/ {print $1}' SHA256SUMS)
    for kit in kinotome-*-source.tar.gz; do
      test -f "$kit" || continue
      awk -v file="$kit" '$2 == file {found=1} END {exit !found}' SHA256SUMS
      tar -xOf "$kit" Source/BUILD.txt | cmp - BUILD.txt
      for archive in ffmpeg-*.tar.xz; do
        tar -xOf "$kit" "Source/$archive" | cmp - "$archive"
      done
    done
    while read -r hash file; do
      grep -Fq "href=\"$(basename "$PWD")/$file\"" ../index.html
    done < SHA256SUMS
    grep -Fq "href=\"$(basename "$PWD")/SHA256SUMS\"" ../index.html
  )
done

if [[ $# -gt 0 ]]; then
  base=${1%/}
  target=$(mktemp)
  trap 'rm -f "$target"' EXIT
  for path in index.html source/index.html support/index.html privacy/index.html style.css theme.js timeline.js *.png *.svg *.jpg *.mp4 *.webp surf/*.webp surf/*.mp4 source/*/*; do
    case "$path" in
      index.html) route='' ;;
      */index.html) route=${path%index.html} ;;
      *) route=$path ;;
    esac
    curl -fsSL --max-time 90 "$base/$route" -o "$target"
    cmp "$path" "$target"
    echo "$path matches"
  done
  code=$(curl -sSL -o "$target" -w '%{http_code}' --max-time 30 "$base/kinotome-404-check")
  [[ "$code" == 404 ]]
  cmp 404.html "$target"
  echo "Custom 404 matches"
fi
