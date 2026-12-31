# Component rights and third-party notices

**Release hold.** The two initial uploads (`7d85c36`, `1fc1fe3`) contain no
project-wide license or documented transfer of rights. Git authorship, a package
identifier and the availability of files on GitHub cannot establish ownership.
The [owner's statement](AUTHORSHIP.md) now identifies the original developer,
maintainer and author of their own educational materials. It does not establish
third-party permissions. See the [rights register](docs/RIGHTS-REGISTER.md)
and [LICENSE](LICENSE).

## Current web inventory at `4ca3665`

The [web manifest](abat-web/resources.sha256) lists 288 HTTP resources.
Both entry pages load `scripts/book-adapter.js`, which imports
`scripts/project-data.js` and `scripts/exercises.js`. They share
`exercises.css`. These four integration files, both pages and all
educational assets fall outside the project's nine-file MIT grant.

A [private comparison](docs/CONSTRUCT-AUDIT.md) identified project 1.1.5
as the most likely source of the desktop export. The web adapter restores
33 playback references in memory. The resulting 443 playback actions
reference 56 of the 57 audio files. Matching references to the desktop
export establishes neither the origin of the recordings nor permission
to redistribute them.

## Export inventory at `1fc1fe3`

[The web port notes](abat-web/README.md) describe extraction from an NW.js build.
Both package manifests and the three Construct project data files report
version `1.1.5`. The desktop manifest and project data identify
`com.zemakhaliev.abat`. The public tree contains exported files without a Construct
authoring project or an NW.js executable. The owner has the private original
and has not authorized its publication.

| Component | Evidence and scope | Evidence still needed before redistribution |
| --- | --- | --- |
| Construct export | Scirra Construct generator tags in both `index.html` files, generated script headers, workers, runtime, object references and CSS. The port changes `scripts/main.js` from NW.js to HTML5. | Confirm the original exporter, applicable [Construct](https://www.construct.net/) agreement and permission for modified web exports, source hosting and each target platform. Check NW.js notices separately if ever packaging the desktop runtime. |
| Lessons and interactions | Both `data.json` files and `abat-web/data-route.json` include layouts, events and content. They differ. | Map the owner-declared lessons to source files and separate any borrowed elements. No public license for the original educational content has been granted. |
| Artwork | Each export has 210 WebP images and one PNG icon. The web port adds `assets/route-tab.png` (JPEG). The four root captures include three JPEGs named `abat-web*.png` and one PNG. | Document artists, image sources, permitted uses and screenshot rights before distributing images, promotional captures or a public demo. |
| Fonts | Both `fonts/` directories contain the same two TTF files. The copyright records in the name tables identify `!22! Soft 1992` for Jikharev and `Copyright (c) ParaGraph, 1997. All rights reserved.` for Propisi. Neither supplies license text or a license URL in the name table. | Obtain terms for web embedding, source distribution and app bundling. File names beginning with `ofont.ru_` and embedding flags alone cannot establish those rights. |
| Audio | In each `media/` directory, 57 files have the `.webm` suffix. FFprobe identifies 49 MP3 files and 8 WebM/Opus files. The container tags inspected supply no license. | Document the recording sources, performer permissions and licenses for speech, effects and any underlying works. |
| Local integrations | At the time of upload, `abat-web/server.js`, the custom parts of `abat-web/route.html`, `route_server.html` and two Python maintenance scripts had no identified license. Both route pages included Construct markup. | The [current grant](LICENSE) covers the server and the two Python utilities. Verify rights to the mixed pages separately. |
| Historical HTML | The four `tmp_game_index*.html` snapshots reference the Tailwind CDN and Google Fonts (Inter). These external references lack fixed artifact versions. | Verify the page and embedded content separately. Review the exact provider terms and notices before reusing any fetched files. Keep these snapshots outside the served tree. |

Paths above refer to the audit revision. Recheck the file inventory with
`git ls-tree -rl 1fc1fe3`. Among 581 paths there are 302 distinct Git blobs.
The desktop and web trees contain 282 and 287 paths respectively. Exactly 279
same-path pairs share identical blob IDs (144,958,568 bytes per copy).
These include the 270 files under `images/`, `icons/`, `fonts/` and `media/`,
seven scripts, `index.html` and `style.css`. Both exports use relative paths.
Removing a duplicate from one tree can break that export.

## Libraries embedded in both copies of `scripts/c3runtime.js`

- **gl-matrix 3.4.1** — Copyright (c) 2015-2021, Brandon Jones, Colin MacKenzie IV.
  The runtime contains the MIT permission and warranty notice at its head.
  Preserve that notice in copies and substantial portions of gl-matrix.
- **poly-decomp.js** — The `3rdparty/poly-decomp.js` section names the library
  without a version or license block. All 28 named functions appear in the same
  order in `src/index.js` of the [upstream 0.3.0 package](https://registry.npmjs.org/poly-decomp/-/poly-decomp-0.3.0.tgz).
  The upstream notice below comes from that package's `LICENSE`. Confirm the
  precise bundled revision and modifications with the exporter.

The following MIT notice applies solely to the identified upstream poly-decomp
code. Neither library's terms extend to the surrounding Construct runtime.

```text
The MIT License (MIT)

Copyright (c) 2013 Stefan Hedman

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## Test tooling and project licensing

The root [lockfile](package-lock.json) records the development dependencies.
`@playwright/test`, `playwright` and `playwright-core` declare Apache-2.0.
Keep upstream license and notice files if redistributing the tools. Browser
binaries carry separate terms. Exclude installed test tools and downloaded
browsers from application bundles.

For each component, record the source and revision, rights holder, authorized
uses and attribution obligations. Keep private contracts and personal details
out of the repository. Review current public availability with the rights
holders and withhold further distribution of unresolved material.

**Nine licensed files.** The original upload inventory above describes
the historical state. In the preparation branch the [explicit file list](LICENSE)
now covers two server files, release tooling, two maintenance utilities and
four test files. The [MIT notice](LICENSES/MIT.txt) for those files is
independent of third-party MIT notices. No part of the Construct export,
including the adapter page, JSON, object references or media, is included.
The [rights register](docs/RIGHTS-REGISTER.md) documents the review.

Лицензия MIT проекта охватывает только девять программных файлов.
Условия лицензий сторонних библиотек сохраняются отдельно. Права на
экспорт Construct, дополнения, шрифты, графику и записи требуют
отдельной проверки. Лицензия сервера не меняет условия его содержимого.

## Separate Android prototype

The draft Android reader and the local review patch use the Android SDK
and Gradle tooling. No SDK redistribution is authorized by this repository.
The local test configuration uses JUnit 4.13.2 (EPL-1.0) and Robolectric
4.14.1 (MIT) according to their respective Maven POMs. These are test
dependencies, excluded from the web candidate. Verify transitive notices
separately before bundling any tools or publishing a reader build.

## Additional checks in the third review

The exported gl-matrix section and upstream 3.4.1 match in name, order and
arity for 291 named functions. For poly-decomp the same check covers 28
functions in 0.3.0. Both upstream package archives matched the SHA-512
integrity values in the npm registry. The MIT notices matched after
whitespace normalization. Function signatures alone cannot establish
identical implementations. The exact poly-decomp build remains unverified.

The exported data lists 16 plugin types and six behaviors. The list alone
cannot establish the exact components bundled or the terms that applied
at export time. Confirm the applicable Scirra agreement and any separate
add-on licenses before redistribution.

Android SDK terms §§3.4–3.5 restrict redistribution of the SDK and preserve
the terms of its open-source components. SDK notices include QEMU
(GPL-2.0-only) and SwiftShader (Apache-2.0). Gradle 8.9 and Android Gradle
Plugin 8.7.3 use Apache-2.0. Retain the applicable notices for any tools
redistributed separately. The Core candidate contains none of those tools.
