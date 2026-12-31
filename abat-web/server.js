const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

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

function createServer(root = __dirname) {
  return http.createServer(async (req, res) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Content-Security-Policy", "base-uri 'none'; object-src 'none'; connect-src 'self' blob: data:; form-action 'none'");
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
    let type = contentType(name);
    if (!type) return error(404);

    try {
      const file = path.join(root, name);
      // The export needs no links, including links in intermediate directories.
      if (await fs.realpath(file) !== file) return error(404);
      const data = await fs.readFile(file);
      // Some legacy filenames don't describe their actual container.
      if (type === "audio/webm" && data.toString("ascii", 0, 3) === "ID3") type = "audio/mpeg";
      if (type === "image/png" && data[0] === 0xff && data[1] === 0xd8) type = "image/jpeg";
      res.writeHead(200, { "Content-Type": type, "Content-Length": data.length });
      res.end(req.method === "HEAD" ? undefined : data);
    } catch {
      error(404);
    }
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
