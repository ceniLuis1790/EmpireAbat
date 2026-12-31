# Component rights and third-party notices

**Release hold.** The two initial uploads (`7d85c36`, `1fc1fe3`) contain no
project-wide license or documented transfer of rights. Git authorship, a package
identifier and the availability of files on GitHub cannot establish ownership.
No component is confirmed here as owned by the repository account. See [LICENSE](LICENSE).

## Export inventory at `1fc1fe3`

[The web port notes](abat-web/README.md) describe extraction from an NW.js build.
Both package manifests and the three Construct project data files report
version `1.1.5`. The desktop manifest and project data identify
`com.zemakhaliev.abat`. The tree contains exported files without a Construct
authoring project or an NW.js executable.

| Component | Evidence and scope | Evidence still needed before redistribution |
| --- | --- | --- |
| Construct export | Scirra Construct generator tags in both `index.html` files, generated script headers, workers, runtime, object references and CSS. The port changes `scripts/main.js` from NW.js to HTML5. | Confirm the original exporter, applicable [Construct](https://www.construct.net/) agreement and permission for modified web exports, source hosting and each target platform. Check NW.js notices separately if ever packaging the desktop runtime. |
| Lessons and interactions | Both `data.json` files and `abat-web/data-route.json` include layouts, events and content. They differ. | Identify the authors and source materials, with permission for educational text, adaptations, exercise logic and publication of exported data. |
| Artwork | Each export has 210 WebP images and one PNG icon. The web port adds `assets/route-tab.png` (JPEG). The four root captures include three JPEGs named `abat-web*.png` and one PNG. | Document artists, image sources, permitted uses and screenshot rights before distributing images, promotional captures or a public demo. |
| Fonts | Both `fonts/` directories contain the same two TTF files. The copyright records in the name tables identify `!22! Soft 1992` for Jikharev and `Copyright (c) ParaGraph, 1997. All rights reserved.` for Propisi. Neither supplies license text or a license URL in the name table. | Obtain terms for web embedding, source distribution and app bundling. File names beginning with `ofont.ru_` and embedding flags alone cannot establish those rights. |
| Audio | In each `media/` directory, 57 files have the `.webm` suffix. FFprobe identifies 49 MP3 files and 8 WebM/Opus files. The container tags inspected supply no license. | Document the recording sources, performer permissions and licenses for speech, effects and any underlying works. |
| Local integrations | `abat-web/server.js`, the custom parts of `abat-web/route.html`, `route_server.html` and two Python maintenance scripts have no identified license. Both route pages include Construct markup. | Verify authorship and separate original integration code from exported or copied code. |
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

## Test tooling and proposed licensing

The root [lockfile](package-lock.json) records the development dependencies.
`@playwright/test`, `playwright` and `playwright-core` declare Apache-2.0.
Keep upstream license and notice files if redistributing the tools. Browser
binaries carry separate terms. Exclude installed test tools and downloaded
browsers from application bundles.

For each component, record the source and revision, rights holder, authorized
uses and attribution obligations. Keep private contracts and personal details
out of the repository. Review current public availability with the rights
holders and withhold further distribution of unresolved material.

**Proposal for the owner.** Consider MIT for independently authored, separable
code such as the local server and test harness once the relevant rights holders
confirm the scope in writing. Document covered paths and exclusions, then
approve the license text in a separate review. This proposal grants no rights.
