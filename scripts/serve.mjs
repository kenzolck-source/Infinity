import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = resolve(process.cwd());
const port = Number(process.env.PORT || 4173);

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".mpeg": "audio/mpeg",
  ".wav": "audio/wav",
  ".json": "application/json; charset=utf-8"
};

const server = createServer((request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);
  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  let filePath = resolve(root, relativePath);

  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    if (extname(filePath) === ".mp4") {
      response.writeHead(404).end();
      return;
    }
    filePath = resolve(root, "index.html");
  }

  const extension = extname(filePath);
  const size = statSync(filePath).size;
  const headers = { "Content-Type":contentTypes[extension] || "application/octet-stream", "Content-Length":size };
  let range;
  if (extension === ".mp4") {
    // Browsers can probe just the header or seek into a film on mobile.
    headers["Accept-Ranges"] = "bytes";
    const parts = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range || "");
    if (parts && (parts[1] || parts[2]) && request.method === "GET") {
      const start = parts[1] ? Number(parts[1]) : Math.max(0,size-Number(parts[2]));
      const end = !parts[1] || !parts[2] ? size-1 : Math.min(size-1,Number(parts[2]));
      if (start >= size || start > end) {
        response.writeHead(416, { "Content-Range":`bytes */${size}` }).end();
        return;
      }
      range = { start, end };
      headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
      headers["Content-Length"] = end-start+1;
    }
  }
  response.writeHead(range ? 206 : 200, headers);
  if (request.method === "HEAD") return response.end();
  const file = createReadStream(filePath,range);
  response.once("close", () => file.destroy());
  file.once("error", () => response.destroy());
  file.pipe(response);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Preview ready: http://127.0.0.1:${port}`);
});
