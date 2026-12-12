<div align="center">

<img src="docs/screenshots/cover.jpg" width="100%" alt="The Night Post — sunset over Port Merrow">

### When you were eight, you wrote to the Moon. Every morning, the Moon wrote back.

**A third-person story for one player** &nbsp; · &nbsp; **20–40 minutes** &nbsp; · &nbsp; **Linux & Windows**

[**Download the latest release**](https://github.com/kaibur02/The-Night-Post/releases/latest) &nbsp; · &nbsp; [Controls](PLAY.txt) &nbsp; · &nbsp; [Build from source](BUILD.md)

</div>

---

## One last collection

Kit Bell has a roll of labels, a return ticket for the six ten and a perfectly reasonable plan. She’ll help her dad pack up the island post office, sleep a few hours, then catch the first ferry home.

By the time she gets there, he’s packed the lot.

He has another job in mind. Somewhere among the houses of Port Merrow are three letters Kit wrote as a little girl. Dad wants them back. And the people who’ve been keeping them have a few things to tell her.

<img src="docs/screenshots/arrival.jpg" width="100%" alt="Kit steps off the ferry onto a bunting-lined pier at sunset.">

## Take the long way home

Follow the smell of bread or head out towards the light. The footbridges loop back on themselves, the neighbours remember you and there’s time to stop at the water’s edge. The ferry runs on story time.

<table>
<tr>
<td width="50%"><img src="docs/screenshots/bakery.jpg" alt="Kit outside the bakery under a red striped awning."></td>
<td width="50%"><img src="docs/screenshots/lights.jpg" alt="Moonlight on the green and a fork in the path."></td>
</tr>
<tr>
<td valign="top"><strong>Find your own route.</strong><br>Visit the islanders in any order. Listen for their clues, follow familiar landmarks or unfold the map in your satchel.</td>
<td valign="top"><strong>Stay out a little longer.</strong><br>Skip a stone. Read a folded note. Go back to someone you’ve already met. What you find gives you new things to talk about.</td>
</tr>
</table>

### The things people keep

Put your hands to work with an old brass seal, a set of tide bells and a telescope. Each has a part in a family story that Kit thought she knew by heart.

There’s **one ending**. How much you understand about the people at the table when you get there depends on where you stopped along the way.

<img src="docs/screenshots/gil.jpg" width="100%" alt="Kit and her dad meeting outside the post office.">

### Listen to the harbour

Seven original pieces of music follow the island from sunset to morning. A familiar tune passes between piano, strings and bells. In the quieter stretches, listen for the gulls, the creak of the boards and the paper in Kit’s bag.

## Before you sail

| | |
|---|---|
| **Genre** | Narrative adventure · Exploration · Light puzzles |
| **Playtime** | Estimated 20–40 minutes, at your own pace |
| **Desktop** | Linux x86-64 or Windows x64 |
| **Portable edition** | A desktop browser with WebGL 2 and hardware acceleration |
| **Input** | Keyboard and mouse · WASD to move · E to interact · M for the satchel |
| **Language** | English text · Original instrumental score and environmental sound |
| **Accessibility** | Adjustable text size, reduced camera movement, independent volume controls and visual cues for sound puzzles |
| **Saves** | Automatic local checkpoints · Fully offline after download |
| **Themes** | Bereavement, family and life after a stroke |

[Choose a build](https://github.com/kaibur02/The-Night-Post/releases/latest), extract the entire ZIP and launch `TheNightPost` on Linux or `TheNightPost.exe` on Windows. For the portable edition, open `The Night Post.html` in your browser. Headphones recommended.

---

**[Version 1.1](https://github.com/kaibur02/The-Night-Post/releases/tag/v1.1.0)** · The main menu now plays the opening theme and remembers your mute setting.

## Version 1 · Production notes

**[Version 1](https://github.com/kaibur02/The-Night-Post/releases/tag/v1.0.0) was made in one try by GPT 6.3 Astra on high effort.** The creator reported that the first try used **63% of the five-hour limit** and **90% of the weekly limit**.

<details>
<summary><strong>How the game was built</strong></summary>

The town, characters and effects are generated in code. The music was composed and rendered for the game. The repository includes the rendered tracks, so rebuilding the game does not require rendering the score again.

| Task | Tools |
|---|---|
| Build the portable game | Node.js 22 or newer, npm, esbuild |
| Render the world | Three.js, WebGL 2, custom GLSL shaders |
| Interface and audio | HTML, CSS, JavaScript, Canvas 2D, Web Audio, Fontsource |
| Package Linux and Windows builds | Electron 45.7.0, Bash, curl, sha256sum, zip and unzip on Linux |
| Recreate the score, if desired | Python, NumPy, SciPy and SoundFile |
| Verify gameplay | Chromium and Playwright · Xvfb and Wine for desktop launch checks |

```sh
npm ci
npm run build
```

See the [build guide](BUILD.md) for packaging and tests, or read the [third-party notices](THIRD-PARTY.txt).

</details>
