#!/usr/bin/env bash
set -eu
node build.mjs
stage=${1:-/tmp/nite}
for p in linux win32; do
 d="$stage/$p"
 mkdir -p "$d/resources/app"
 if [ -f "$d/resources/default_app.asar" ]; then mv "$d/resources/default_app.asar" "$stage/default-$p.asar"; fi
 cp desktop/{main.cjs,night.png,package.json} "$d/resources/app/"
 cp 'The Night Post.html' "$d/resources/app/index.html"
 if [ -f "$d/electron" ]; then mv "$d/electron" "$d/TheNightPost"; fi
 if [ -f "$d/electron.exe" ]; then mv "$d/electron.exe" "$d/TheNightPost.exe"; fi
done
