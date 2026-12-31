# EmpireAbat

**ABAT (Абат)** is an interactive Chechen alphabet textbook. This repository
contains a browser adaptation of a Construct export originally packaged for
NW.js. It lets learners explore letters, hear sounds and solve illustrated
puzzles on a local computer without installing the desktop application.
Teachers can open the exercise route directly. Developers can examine how
the browser port loads a different starting layout and test the interaction
between canvas exercises and HTML controls.

[ceniLuis1790](https://github.com/ceniLuis1790) is the lead developer and
maintainer and declares authorship of the original teaching materials they
created. The owner retains the original Construct project privately.
See the [bilingual declaration](AUTHORSHIP.md) and [authors](AUTHORS.md).

**Status** · Web development snapshot · Android [screen prototype](docs/ANDROID.md)
· [Embedded Core RC1](docs/CORE.md) · [Standalone Core](https://github.com/ceniLuis1790/EmpireAbat-Core) · [Textbook distribution on hold](LICENSE)

[Русская документация](docs/INSTALLATION.md) · [Architecture](docs/ARCHITECTURE.md)
· [Test guide](docs/TESTING.md) · [Contributing](CONTRIBUTING.md)

## Run locally

Use Node.js 24 and a current Chromium browser with JavaScript and WebGL.
Check the [rights notice](THIRD_PARTY_NOTICES.md) before using or sharing materials.
From the root of an authorized checkout, run

```sh
npm start
```

The server uses only Node.js built-ins. No install or build step is needed
to run the book. Keep the terminal open and use one of these entry points.

| Open | Try | Existing screenshots |
| --- | --- | --- |
| [Main menu](http://127.0.0.1:4173/) | Choose the alphabet, explore the letter grid and use the home button to return. | [Letter grid](abat-web-verification.png) |
| [Exercise route](http://127.0.0.1:4173/route.html) | Advance from the map, drag pieces to their targets and use the arrows to revisit exercises. | [Map](abat-web-route-verification.png) · [Map with forward control](abat-web-route-after-fix.png) |

These links to historical screenshots refer to files already in the repository.
There is no verified public demo. The [evidence log](docs/ADOPTION.md) separates
locally tested scenarios from external adoption.

## How it works

- `abat-web/server.js` serves the two HTML entry points, project data, scripts,
  styles and local assets over loopback HTTP. It uses a [standalone server
  module](docs/CORE.md) and a checksum inventory of 288 public files. A separate
  adapter resets the ten shared slots when a new letter card game starts.
- The Construct runtime renders the book in a canvas. The main entry loads
  `data.json`. The route page redirects that request to `data-route.json`
  and opens the exercise map. Both pages offer a menu to select any of the
  19 numbered exercises, restart the current one or return to the book.
  The adapter reads the original layout for puzzle 12 from the book when
  exactly two matching objects are missing in the route export. Layout 13
  and the separate school activity support an on-screen keyboard. During
  loading, the adapter restores the original letter-game victory sound for
  33 actions using an existing recording. The files on disk stay unchanged.
- `abat-nw-extracted/` is the desktop export for comparison. The repository
  does not include an NW.js executable or an editable Construct project.
- The [Android draft](https://github.com/ceniLuis1790/EmpireAbat/pull/1)
  uses a separate reader with sample pages. It has no verified lesson parity.

## Develop and test

On Linux with GNU tar, install the pinned development tools and run the checks
from the repository root. For the independent number card demo, run
`node tests/server/core.test.js --demo` and open the printed loopback address.

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm test
npm run release:check
python3 -m unittest discover -s tests/tools -v
```

The release check verifies web inputs without producing an archive.
The test suite also validates a separate Core archive in a temporary directory. The HTTP suite
compares served assets with files on disk. Playwright operates
the real canvas and checks the runtime state after navigation and puzzle moves.
See [Testing](docs/TESTING.md) for Linux dependencies, a local browser override
and coverage limits. Report vulnerabilities through [Security](SECURITY.md).

## Next steps and licensing

The [roadmap](ROADMAP.md) prioritizes rights clearance, repeatable browser
checks and device testing. See the [changelog](CHANGELOG.md) for the history.
The [web shell candidate](docs/RELEASE.md) is 1.1.6. The original Construct
export remains at [1.1.5](docs/CONSTRUCT-AUDIT.md). Neither version has a public release here.

[Nine named software files](LICENSE) carry the [MIT License](LICENSES/MIT.txt)
with Copyright (c) 2026 ceniLuis1790. They include the standalone local
server, its ABAT wrapper, release checker, maintenance scripts and their
server and utility tests. Only the standalone server and its independent
test/demo are needed for [EmpireAbat Core](docs/CORE.md). You can run
the sample without the textbook, Construct or npm dependencies.

The MIT grant excludes all other paths. The owner reserves rights to their
own textbook, Chechen texts, exercises, illustrations, recordings, private
Construct project and other teaching materials. No public license is granted
for those works. Existing [third-party notices](THIRD_PARTY_NOTICES.md)
remain in effect. Check the [rights register](docs/RIGHTS-REGISTER.md) before
sharing a copy, export, screenshot or build.

**По-русски.** MIT действует только для [девяти программных файлов](LICENSE).
Автор сохранил права на собственные материалы «Абат» и проект Construct.
Публикация учебника и исходников не разрешена этой лицензией.
