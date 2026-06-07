import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const port = Number(process.argv[2] ?? 4173);
const host = "127.0.0.1";

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml; charset=utf-8"],
]);

function resolvePath(url) {
  const safePath = decodeURIComponent(new URL(url, `http://${host}:${port}`).pathname);
  const requested = safePath === "/" ? "/index.html" : safePath;
  const target = path.normalize(path.join(root, requested));
  if (!target.startsWith(root)) return null;
  return target;
}

const server = http.createServer((request, response) => {
  const target = resolvePath(request.url ?? "/");
  if (!target || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  response.writeHead(200, {
    "Content-Type": types.get(path.extname(target)) ?? "application/octet-stream",
  });
  fs.createReadStream(target).pipe(response);
});

server.listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}/`);
});
