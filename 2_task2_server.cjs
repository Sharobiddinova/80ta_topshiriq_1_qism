const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5500;
const ROOT_DIR = __dirname;
const DEFAULT_PAGE = "2_connect_localhost_metamask.html";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function safeResolve(requestPath) {
  const normalized = requestPath.replace(/^\/+/, "");
  const decoded = decodeURIComponent(normalized || DEFAULT_PAGE);
  const resolved = path.resolve(ROOT_DIR, decoded);

  if (!resolved.startsWith(ROOT_DIR)) {
    return null;
  }

  return resolved;
}

const server = http.createServer((req, res) => {
  const urlPath = req.url === "/" ? `/${DEFAULT_PAGE}` : req.url || "/";
  const filePath = safeResolve(urlPath);

  if (!filePath) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("File not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${PORT}/${DEFAULT_PAGE}`;
  console.log("[Task 2] Local server ishga tushdi.");
  console.log(`[Task 2] Brauzerda oching: ${url}`);
  console.log("[Task 2] To'xtatish: Ctrl + C");
});
