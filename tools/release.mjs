// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const defaultRoot = fileURLToPath(new URL("../abat-web", import.meta.url));
const support = ["core/server.js", "server.js", "package.json", "resources.sha256"];
const digest = data => createHash("sha256").update(data).digest("hex");

// This is an inspection tool. It never writes an archive or authorizes distribution.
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
    if (!/^(index\.html|route\.html|data(?:-route)?\.json|style\.css|(?:scripts|assets|icons|images|media|fonts)\/[^.\\/:][^\\/:]*)$/.test(name)
        || files.has(name)) throw new Error("Unexpected or duplicate entry: " + name);
    if (digest(await read(name)) !== expected) throw new Error("Checksum mismatch: " + name);
    files.set(name, expected);
  }
  if (files.size !== 284) throw new Error("Review changed public file count");
  for (const name of support) files.set(name, digest(await read(name)));
  const manifest = [...files.keys()].sort().map(name => files.get(name) + "  " + name + "\n").join("");
  return { version: metadata.version, reviewed: files.size, manifest, sha256: digest(manifest) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { manifest, ...summary } = await inspect();
  if (process.argv[2] === "--manifest") process.stdout.write(manifest);
  else console.log(JSON.stringify({ ...summary, distribution: "BLOCKED", approvedFiles: 0 }));
}
