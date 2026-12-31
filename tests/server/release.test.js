const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

test("review inventory covers only web runtime inputs and is reproducible", async () => {
  const { inspect } = await import("../../tools/release.mjs");
  const first = await inspect();
  // This includes the wrapper and server, in addition to the public inventory.
  assert.equal(first.sha256, "bc2e4e67aa60d7c1c0962b619858298ccade0b23004cbf68fca634d59bf7342a");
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
