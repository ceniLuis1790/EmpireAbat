// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { once } = require("node:events");
const { createServer } = require("../../abat-web/server");

const root = path.resolve(__dirname, "../../abat-web");
const server = createServer();
async function start(instance) {
  instance.listen(0, "127.0.0.1");
  await once(instance, "listening");
}
before(() => start(server));
after(() => server.close());

function request(url, method = "GET", instance = server) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: "127.0.0.1", port: instance.address().port, path: url, method
    }, async res => {
      try {
        const chunks = [];
        for await (const chunk of res) chunks.push(chunk);
        resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) });
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
    req.end();
  });
}

test("both entry points and project data are served with isolation headers", async () => {
  for (const [url, file] of [["/", "index.html"], ["/route.html?v=1", "route.html"],
    ["/data.json", "data.json"], ["/data-route.json", "data-route.json"], ["/style.css", "style.css"]]) {
    const { status, headers, body } = await request(url);
    assert.equal(status, 200);
    assert.equal(headers["cross-origin-opener-policy"], "same-origin");
    assert.equal(headers["cross-origin-embedder-policy"], "require-corp");
    assert.equal(headers["x-content-type-options"], "nosniff");
    assert.ok(body.equals(await fs.readFile(path.join(root, file))), file);
  }
});

test("all shipped assets return their bytes and correct media types", async () => {
  for (const [dir, type] of Object.entries({
    scripts: "text/javascript", icons: "image/png", images: "image/webp", assets: "image/jpeg",
    fonts: "font/ttf", media: "audio/mpeg"
  })) {
    const names = await fs.readdir(path.join(root, dir));
    assert.ok(names.length, dir);
    for (const name of names) {
      const expected = await fs.readFile(path.join(root, dir, name));
      const { status, headers, body } = await request(`/${dir}/${encodeURIComponent(name)}`);
      assert.equal(status, 200, name);
      assert.ok(body.equals(expected), name);
      const isWebM = dir === "media" && expected.readUInt32BE(0) === 0x1a45dfa3;
      assert.equal(headers["content-type"].split(";")[0], isWebM ? "audio/webm" : type, name);
    }
  }
});

test("rejects malformed requests, private files and other methods, then still handles HEAD", async () => {
  for (const url of ["/%", "/%00", "/%FF", "/%5C"]) assert.equal((await request(url)).status, 400);
  for (const url of ["/server.js", "/package.json", "/.env", "/scripts/.hidden.js",
    "/missing.html", "/../index.html", "/scripts%2F..%2Fserver.js", "/..%2Fabat-web-copy/index.html"]) {
    assert.equal((await request(url)).status, 404, url);
  }
  assert.equal((await request("/", "POST")).status, 405);
  const { status, headers, body } = await request("/", "HEAD");
  assert.equal(status, 200);
  assert.equal(body.length, 0);
  assert.equal(Number(headers["content-length"]), (await fs.stat(path.join(root, "index.html"))).size);
});

test("does not follow a linked file or directory", async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "abat-"));
  t.after(() => fs.rm(temp, { recursive: true, force: true }));
  await fs.symlink(path.join(root, "index.html"), path.join(temp, "index.html"), "file");
  await fs.symlink(path.join(root, "scripts"), path.join(temp, "scripts"), "dir");
  const isolated = createServer(temp);
  await start(isolated);
  t.after(() => isolated.close());
  for (const url of ["/", "/scripts/main.js"]) assert.equal((await request(url, "GET", isolated)).status, 404);
});

test("CSP permits only local scripts and the exact route adapter", async () => {
  const { createHash } = require("node:crypto");
  const { body, headers } = await request("/route.html");
  const [script] = [...body.toString().matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const hash = createHash("sha256").update(script[1].replaceAll("\r\n", "\n")).digest("base64");
  const policy = headers["content-security-policy"].split("; ");
  assert.deepEqual(policy.filter(d => d.startsWith("script-src")), [`script-src 'self' 'sha256-${hash}'`]);
  assert.ok(policy.includes("default-src 'self'"));
  assert.ok(policy.includes("form-action 'none'"));
  for (const url of ["/resources.sha256", "/core/server.js", "/scripts/unlisted.js"]) {
    assert.equal((await request(url)).status, 404);
  }
});
