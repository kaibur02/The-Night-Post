# The Night Post

An offline 3D game for keyboard and mouse. No runtime requests to a service or model are needed. See PLAY.txt for controls and launch information.

## Build

Run `npm ci` with Node.js 22 or later in this folder. Then run `npm run build`. Open the resulting HTML file directly. The bundle embeds Three.js, local fonts, original game code and all seven Ogg tracks. No HTTP server is required.

## Desktop packages

On Linux run `bash tools/release.sh` with curl, unzip, zip, sha256sum, Node.js and the project packages installed. The script downloads the two unmodified x64 Electron distributions from the official release, checks their SHA-256 digests and adds the same HTML file to each local shell. It writes the release archives to a sibling Releases directory. No signing keys are required.

## Project layout

- src/render.js and mesh.js handle materials, procedural meshes, camera rendering, reflections, lighting, colour grading and glow.
- src/world.js, actors.js, room.js and wonders.js contain the world, characters and ambient animation.
- src/story.js contains the narrative and dialogue. It includes spoilers.
- src/play.js, stones.js, cinema.js and main.js handle player interaction, state, cinematics, autosaves and input.
- src/ui.js, style.css and page.html define the interface. src/sound.js manages the music and generates effects in Web Audio.
- assets contains the complete rendered stereo score. To render it again, install NumPy, SciPy and soundfile in an isolated Python environment and run `python tools/music.py` from the project root. This is optional.

## Verification

Run `npm test` on a Linux machine with Chromium installed. Set CHROMIUM to change the executable path. This runs an instrumented bundle with a faster game clock and checks six encounter orders, alternative responses, optional visits, save restoration and completion. The input test sends actual browser key and mouse events. The navigation test samples the walkable area at quarter-unit intervals. For a visual review, build the test bundle and run `bash tools/inside.sh` or `bash tools/actions.sh`. Frames are written to /tmp. The shipping bundle omits the test interface.

See THIRD-PARTY.txt for the font and engine notices. The desktop packages also include their runtime licences.
