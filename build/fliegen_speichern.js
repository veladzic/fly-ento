/* Nimmt nur von diesem Rechner Bilder an: .webp nach site/fliegen, Proben (.jpg) nach build/sheets/fliegen/out */
const http = require("http"), fs = require("fs"), p = require("path"), ziel = p.join(__dirname, "../site/fliegen"), probe = p.join(__dirname, "sheets/fliegen/out");
[ziel, probe].forEach(d => fs.mkdirSync(d, { recursive: true }));
http.createServer((q, r) => { r.setHeader("access-control-allow-origin", "http://localhost:8765"); if (q.method !== "POST" || !/^\/[\w-]+\.(jpg|webp)$/.test(q.url)) return r.end(); const c = []; q.on("data", x => c.push(x)).on("end", () => { fs.writeFileSync(p.join(q.url.endsWith(".webp") ? ziel : probe, q.url.slice(1)), Buffer.concat(c)); r.end("ok"); }); }).listen(8791, "127.0.0.1");
