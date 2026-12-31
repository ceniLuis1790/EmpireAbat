// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { once } = require("node:events");
const { createStaticServer } = require("../../abat-web/core/server");

test("serve a standalone lesson from an explicit list, without ABAT files", async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "lesson-"));
  t.after(() => fs.rm(root, { force: true, recursive: true }));
  await fs.writeFile(path.join(root, "index.html"), "<h1>Lesson</h1>");
  await fs.mkdir(path.join(root, "cards"));
  await fs.writeFile(path.join(root, "cards", "№ 1.json"), "[1,2]");
  await fs.writeFile(path.join(root, "cards", "private.json"), "[]");
  const files = new Map([
    ["index.html", "text/html"],
    ["cards/№ 1.json", "application/json"]
  ]);
  const server = createStaticServer({ root, files });
  files.set("cards/private.json", "application/json");
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  const home = await fetch(url);
  assert.equal(await home.text(), "<h1>Lesson</h1>");
  assert.match(home.headers.get("content-security-policy"), /script-src 'self';/);
  const card = await fetch(url + "/cards/" + encodeURIComponent("№ 1.json"));
  assert.deepEqual(await card.json(), [1, 2]);
  assert.equal((await fetch(url + "/cards/private.json")).status, 404);
});

test("reject ambiguous manifest entries and malformed CSP sources at startup", () => {
  for (const name of ["", "/tmp/file", "../file", "cards//file", ".env", "cards/.config", "x\\file", "x:file"]) {
    assert.throws(() => createStaticServer({ root: ".", files: [[name, "text/plain"]] }), /Invalid manifest/);
  }
  assert.throws(() => createStaticServer({ root: ".", files: [], scriptHashes: ["*"] }), /Invalid inline/);
});
