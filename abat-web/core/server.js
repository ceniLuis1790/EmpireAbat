// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

// Serve only named assets from a trusted, read-only directory. The caller
// owns the manifest and decides which MIME types are safe for this origin.
function createStaticServer({ root, files, scriptHashes = [], resolveType = type => type }) {
  root = path.resolve(root);
  const manifest = new Map(files);
  for (const [name, type] of manifest) {
    if (name.split("/").some(part => !part || part.startsWith(".")) || /[\\:\x00-\x1f]/.test(name)) {
      throw new Error("Invalid manifest path: " + name);
    }
    http.validateHeaderValue("Content-Type", type);
  }
  const sources = scriptHashes.map(hash => {
    if (!/^sha256-[a-zA-Z0-9+/]{43}=$/.test(hash)) throw new Error("Invalid inline script hash");
    return "'" + hash + "'";
  });
  const policy = [
    "default-src 'self'", "frame-ancestors 'none'", "base-uri 'none'", "object-src 'none'", "form-action 'none'",
    "script-src 'self'" + sources.map(source => " " + source).join(""),
    "worker-src 'self' blob:", "style-src 'self' 'unsafe-inline'",
    "connect-src 'self' blob: data:", "img-src 'self' blob: data:", "media-src 'self' blob: data:"
  ].join("; ");

  return http.createServer(async (req, res) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Content-Security-Policy", policy);
    res.setHeader("Cache-Control", "no-store");

    function error(status) {
      res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(http.STATUS_CODES[status]);
    }

    if (!["GET", "HEAD"].includes(req.method)) {
      res.setHeader("Allow", "GET, HEAD");
      return error(405);
    }

    let pathname;
    try {
      pathname = decodeURIComponent(req.url.split("?", 1)[0]);
    } catch {
      return error(400);
    }
    if (!pathname.startsWith("/") || /[\\:\x00-\x1f]/.test(pathname)) return error(400);
    const name = pathname === "/" ? "index.html" : pathname.slice(1);
    const type = manifest.get(name);
    if (!type) return error(404);

    try {
      const file = path.join(root, name);
      // Deny symlinks in both the final name and its parent directories.
      if (await fs.realpath(file) !== file) return error(404);
      const data = await fs.readFile(file);
      res.writeHead(200, { "Content-Type": resolveType(type, data), "Content-Length": data.length });
      res.end(req.method === "HEAD" ? undefined : data);
    } catch {
      error(404);
    }
  });
}

module.exports = { createStaticServer };
