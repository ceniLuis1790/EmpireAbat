// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const fs = require("node:fs");
const path = require("node:path");
const { createStaticServer } = require("./core/server");

const publicFiles = new Map([
  ["index.html", "text/html; charset=utf-8"],
  ["route.html", "text/html; charset=utf-8"],
  ["data.json", "application/json; charset=utf-8"],
  ["data-route.json", "application/json; charset=utf-8"],
  ["style.css", "text/css; charset=utf-8"]
]);
const assets = {
  scripts: [".js", "text/javascript; charset=utf-8"],
  icons: [".png", "image/png"],
  assets: [".png", "image/png"],
  images: [".webp", "image/webp"],
  media: [".webm", "audio/webm"],
  fonts: [".ttf", "font/ttf"]
};

function contentType(name) {
  if (publicFiles.has(name)) return publicFiles.get(name);
  const parts = name.split("/");
  if (parts.length !== 2 || !Object.hasOwn(assets, parts[0])) return null;
  const [extension, type] = assets[parts[0]];
  return !parts[1].startsWith(".") && path.extname(parts[1]) === extension ? type : null;
}

// Pin the shipped names. A new file in scripts/ or media/ must first be reviewed.
const inventory = fs.readFileSync(path.join(__dirname, "resources.sha256"), "utf8");
const files = new Map(inventory.trimEnd().split(/\r?\n/).map(line => {
  const name = line.slice(66);
  const type = contentType(name);
  if (!type) throw new Error("Unknown asset type: " + name);
  return [name, type];
}));

function createServer(root = __dirname) {
  return createStaticServer({
    root, files,
    // Preserve legacy URLs while serving the actual audio and image formats.
    resolveType(type, data) {
      if (type === "audio/webm" && data.toString("ascii", 0, 3) === "ID3") return "audio/mpeg";
      if (type === "image/png" && data[0] === 0xff && data[1] === 0xd8) return "image/jpeg";
      return type;
    },
    // Only the route adapter has an inline script. See tests/server/http.test.js.
    scriptHashes: ["sha256-A325VcPvg26NHR/BarDX8D8CwGg86Vkk6c11BRA2yDE="]
  });
}

if (require.main === module) {
  const host = process.env.HOST || "127.0.0.1";
  const server = createServer();
  server.listen(Number(process.env.PORT || 4173), host, () => {
    console.log(`Abat web version is running at http://${host}:${server.address().port}`);
  });
}

module.exports = { createServer };
