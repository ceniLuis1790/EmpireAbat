// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const defaultRoot = fileURLToPath(new URL("../abat-web", import.meta.url));
const support = ["core/server.js", "server.js", "package.json", "resources.sha256"];
const digest = data => createHash("sha256").update(data).digest("hex");

// The complete textbook can only be inspected, never packaged here.
export async function inspect(root = defaultRoot) {
  const base = await realpath(root);
  async function read(name) {
    const file = path.join(base, name);
    if (await realpath(file) !== file || !(await stat(file)).isFile()) {
      throw new Error("Expected a regular file: " + name);
    }
    return readFile(file);
  }

  const metadata = JSON.parse(await read("package.json"));
  if (metadata.version !== "1.1.6" || metadata.private !== true) {
    throw new Error("Expected private web shell 1.1.6");
  }
  const lines = (await read("resources.sha256")).toString().trimEnd().split(/\r?\n/);
  const files = new Map();
  for (const line of lines) {
    const match = /^([a-f0-9]{64})  (.+)$/.exec(line);
    if (!match) throw new Error("Invalid inventory line");
    const [, expected, name] = match;
    if (!/^(index\.html|route\.html|data(?:-route)?\.json|(?:style|exercises)\.css|(?:scripts|assets|icons|images|media|fonts)\/[^.\\/:][^\\/:]*)$/.test(name)
        || files.has(name)) throw new Error("Unexpected or duplicate entry: " + name);
    if (digest(await read(name)) !== expected) throw new Error("Checksum mismatch: " + name);
    files.set(name, expected);
  }
  if (files.size !== 288) throw new Error("Review changed public file count");
  for (const name of support) files.set(name, digest(await read(name)));
  const manifest = [...files.keys()].sort().map(name => files.get(name) + "  " + name + "\n").join("");
  return { version: metadata.version, reviewed: files.size, manifest, sha256: digest(manifest) };
}

// Reviewed, immutable inputs for the standalone Core candidate. No globbing,
// no web export, no dependency installation and no network or publication.
const coreFiles = new Map([
  ["LICENSES/MIT.txt", "131966b77f87aa1fc7d3007252add926ca12d5237c56e5bff4bc0f028378d9f2"],
  ["abat-web/core/server.js", "68ee1adae44420b2a849b2d3293c50e045a35bedaa3f13820abbe094d37e0735"],
  ["tests/server/core.test.js", "1893767663c26f486724a082756e6dc70d9d3028e4994ddef15b55321cde08b9"]
]);

export async function coreArchive(root = path.dirname(defaultRoot)) {
  const base = await realpath(root);
  for (const [name, expected] of coreFiles) {
    const file = path.join(base, name);
    if (await realpath(file) !== file || !(await stat(file)).isFile() ||
        digest(await readFile(file)) !== expected) {
      throw new Error("Unreviewed Core input: " + name);
    }
  }
  // Build from a trusted checkout without concurrent writers. GNU tar normalizes
  // timestamps, permissions and ownership. Never accept user-specified file names.
  const archive = execFileSync("tar", [
    "--format=ustar", "--mtime=@0", "--owner=0", "--group=0", "--numeric-owner",
    "--mode=0644", "--no-recursion", "-cf", "-", "--", ...coreFiles.keys()
  ], { cwd: base, env: { PATH: process.env.PATH, LC_ALL: "C" } });
  return gzipSync(archive, { level: 9 });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "--core") {
    if (process.stdout.isTTY) throw new Error("Redirect --core output to a new .tar.gz file");
    process.stdout.write(await coreArchive());
  } else {
    const { manifest, ...summary } = await inspect();
    if (process.argv[2] === "--manifest") process.stdout.write(manifest);
    else console.log(JSON.stringify({ ...summary, distribution: "BLOCKED", approvedFiles: 0 }));
  }
}
