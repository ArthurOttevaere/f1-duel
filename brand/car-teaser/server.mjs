import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const MODEL = process.env.CAR_MODEL ?? path.join(ROOT, "model.fbx");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };
export function serve(port = 4789) {
  const s = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    const f = u.pathname === "/model.fbx" ? MODEL : path.join(ROOT, u.pathname === "/" ? "index.html" : u.pathname);
    if (!f.startsWith(ROOT) && f !== MODEL) { res.writeHead(403); return res.end(); }
    fs.readFile(f, (e, b) => {
      if (e) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "content-type": types[path.extname(f)] ?? "application/octet-stream" });
      res.end(b);
    });
  });
  return new Promise((r) => s.listen(port, () => r(s)));
}
