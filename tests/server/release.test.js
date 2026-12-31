// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

test("review inventory covers only web runtime inputs and is reproducible", async () => {
  const { inspect } = await import("../../tools/release.mjs");
  const first = await inspect();
  // This includes the wrapper and server, in addition to the public inventory.
  assert.equal(first.sha256, "d9184f0e563e9a903129fa3a70744a3fe78000083e8f36e2d9b0242faaae3068");
  assert.equal(first.reviewed, 288);
  assert.equal(first.version, "1.1.6");
  assert.doesNotMatch(first.manifest, /node_modules|\.env|\.apk|\.log|README/);
  assert.deepEqual(await inspect(), first);
});

test("reject modified bytes and invalid release input before packaging", async t => {
  const { inspect } = await import("../../tools/release.mjs");
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "abat-release-"));
  t.after(() => fs.rm(root, { force: true, recursive: true }));
  await fs.writeFile(path.join(root, "package.json"), '{"private":true,"version":"1.1.6"}');
  const inventory = path.join(root, "resources.sha256");
  await fs.writeFile(path.join(root, "index.html"), "changed");
  await fs.writeFile(inventory, "0".repeat(64) + "  index.html\n");
  await assert.rejects(inspect(root), /Checksum mismatch/);
  await fs.writeFile(inventory, "0".repeat(64) + "  ../outside\n");
  await assert.rejects(inspect(root), /Unexpected/);
});

test("the project MIT notice matches only the nine approved paths", async () => {
  const root = path.join(__dirname, "../..");
  const approved = [
    "abat-web/core/server.js", "abat-web/server.js",
    "tests/server/core.test.js", "tests/server/http.test.js",
    "tools/release.mjs", "tests/server/release.test.js",
    "parse_abat_log.py", "prune_abat_static.py", "tests/tools/test_maintenance.py"
  ];
  const notice = await fs.readFile(path.join(root, "LICENSE"), "utf8");
  const license = await fs.readFile(path.join(root, "LICENSES/MIT.txt"), "utf8");
  assert.match(license, /Copyright \(c\) 2026 ceniLuis1790/);
  assert.deepEqual(notice.split(/\r?\n/).filter(line => /^[\w./-]+\.(?:m?js|py)$/.test(line)), approved);
  for (const file of approved) {
    const source = await fs.readFile(path.join(root, file), "utf8");
    const comment = file.endsWith(".py") ? "#" : "//";
    assert.equal(source.split(/\r?\n/)[1], comment + " SPDX-License-Identifier: MIT", file);
  }
});
