// Local play-test server for Emberfall Duels: serves game/ on port 8080 with
// no dependencies, so the duel opens in desktop Chrome exactly as submitted.

import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = join(dirname(fileURLToPath(import.meta.url)), "game");
const port = Number(process.env.PORT || 8080);
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

createServer((request, response) => {
  const url = new URL(request.url || "/", "http://localhost");
  const relative = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const filePath = normalize(join(gameRoot, relative));
  if (!filePath.startsWith(gameRoot) || !existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404, { "content-type": "text/plain" });
    response.end("not found");
    return;
  }
  response.writeHead(200, { "content-type": types[extname(filePath)] || "application/octet-stream" });
  response.end(readFileSync(filePath));
}).listen(port, () => {
  console.log(`Emberfall Duels at http://localhost:${port}/ (try ?shot=cover)`);
});
