#!/usr/bin/env bash
set -eu
{
 for lib in three @fontsource/lora @fontsource/caveat @fontsource/dm-sans; do
 printf '\n%s\n\n' "$lib"
 cat "node_modules/$lib/LICENSE"
 done
} > THIRD-PARTY.txt
