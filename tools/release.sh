#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
stage=${STAGE:-$(mktemp -d)}
dest="$(cd .. && pwd)/Releases"
mkdir -p "$dest" "$stage"
if [[ ! -d "$stage/linux" || ! -d "$stage/win32" ]]; then
 (cd "$stage"
 v=45.7.0
 base="https://github.com/electron/electron/releases/download/v${v}"
 curl -fLsSO "$base/SHASUMS256.txt"
 for plat in linux win32; do
  f=electron-v${v}-$plat-x64.zip
  curl -fLsSO --retry 2 "$base/$f"
  grep -F "*$f" SHASUMS256.txt | sha256sum -c -
  unzip -oq "$f" -d "$plat"
 done)
fi
bash tools/notices.sh
bash tools/pack.sh "$stage"
mkdir -p "$stage/portable"
cp "The Night Post.html" "$stage/portable/"
pack(){
 local sub="$1" name="$2"
 cp THIRD-PARTY.txt PLAY.txt "$stage/$sub/"
 mkdir -p "$stage/$name"
 cp -al "$stage/$sub/." "$stage/$name/"
 (cd "$stage" && zip -q -4 -r "$dest/$name.zip" "$name")
}
pack portable The-Night-Post-Portable
pack linux The-Night-Post-Linux-x64 &
linuxzip=$!
pack win32 The-Night-Post-Windows-x64 &
winzip=$!
zip -q -r "$dest/The-Night-Post-Source.zip" src assets tools desktop build.mjs package*.json PLAY.txt THIRD-PARTY.txt BUILD.md
wait "$linuxzip" "$winzip"
for archive in "$dest"/The-Night-Post-*.zip; do unzip -tq "$archive"; done
