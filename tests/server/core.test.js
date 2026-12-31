// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { once } = require("node:events");
const { createStaticServer } = require("../../abat-web/core/server");

// A small, independent fixture. Run with --demo for an interactive lesson.
async function makeLesson(root) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>EmpireAbat Core · Number cards</title>
    <style>
      body{margin:12vh auto;padding:0 24px;max-width:520px;background:#f3f6fb;color:#142d46;font:20px/1.5 system-ui}
      h1{font-size:clamp(28px,6vw,42px);line-height:1.15}
      small{font-weight:700;color:#116657}
      button{width:26%;min-height:88px;margin-right:4%;border:0;border-radius:12px;background:#17489f;color:white;font:600 36px system-ui;cursor:pointer}
      button:focus-visible{outline:4px solid #108065;outline-offset:3px}
    </style>
    <main><small>EmpireAbat Core · Local demo</small><h1>Which number is larger?</h1>
    <div id="cards"></div><p role="status">Loading cards…</p></main>
    <script src="lesson.js"></script></html>`;
  const script = `const feedback = document.querySelector('[role="status"]');
    fetch("cards/" + encodeURIComponent("№ 1.json")).then(r => r.json()).then(numbers => {
      feedback.textContent = "Choose a card.";
      for (const n of numbers) {
        const card = document.createElement("button");
        card.textContent = n;
        card.addEventListener("click", () => {
          feedback.textContent = n === Math.max(...numbers) ? "Correct!" : "Try again.";
        });
        document.querySelector("#cards").append(card);
      }
    }).catch(() => { feedback.textContent = "Could not load cards."; });`;
  await fs.writeFile(path.join(root, "index.html"), html);
  await fs.writeFile(path.join(root, "lesson.js"), script);
  await fs.mkdir(path.join(root, "cards"));
  await fs.writeFile(path.join(root, "cards", "№ 1.json"), "[1,2]");
  return new Map([
    ["index.html", "text/html; charset=utf-8"],
    ["lesson.js", "text/javascript; charset=utf-8"],
    ["cards/№ 1.json", "application/json"]
  ]);
}

async function demo() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "core-demo-"));
  try {
    const server = createStaticServer({ root, files: await makeLesson(root) });
    const close = () => server.close();
    process.once("SIGINT", close);
    process.once("SIGTERM", close);
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    console.log("http://127.0.0.1:" + server.address().port);
    await once(server, "close");
  } finally {
    await fs.rm(root, { force: true, recursive: true });
  }
}

if (process.argv.includes("--demo")) {
  demo().catch(error => { console.error(error.message); process.exitCode = 1; });
} else {
  test("serve a standalone lesson from an explicit list, without ABAT files", async t => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "lesson-"));
    t.after(() => fs.rm(root, { force: true, recursive: true }));
    const files = await makeLesson(root);
    await fs.writeFile(path.join(root, "cards", "private.json"), "[]");
    const server = createStaticServer({ root, files });
    files.set("cards/private.json", "application/json");
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => server.close());
    const url = "http://127.0.0.1:" + server.address().port;
    const home = await fetch(url);
    assert.match(await home.text(), /Which number is larger/);
    const script = await fetch(url + "/lesson.js");
    assert.equal(script.status, 200);
    assert.match(script.headers.get("content-type"), /^text\/javascript/);
    assert.match(home.headers.get("content-security-policy"), /frame-ancestors 'none'/);
    assert.equal(home.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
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
}
