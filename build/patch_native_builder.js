/* Stellt Seite, Service Worker und Standalone-Build auf den nativen Fliegen-Baukasten um (Version 15). */
const fs = require("fs"), path = require("path");
const R = p => path.join(__dirname, "..", p);
const rd = p => fs.readFileSync(R(p), "utf8"), wr = (p, s) => fs.writeFileSync(R(p), s);
const rep = (s, a, b) => { if (!s.includes(a)) throw new Error("fehlt: " + a.slice(0, 70)); return s.replace(a, b); };

let h = rd("site/index.html");
h = h.replace(/\?v=14/g, "?v=15");
if (!h.includes("builder2d.js")) h = rep(h, '<script src="neu.js?v=15"></script>', '<script src="neu.js?v=15"></script>\n<script src="builder-data.js?v=15"></script>\n<script src="builder2d.js?v=15"></script>\n<script src="builder.js?v=15"></script>');
wr("site/index.html", h);

let sw = rd("site/sw.js");
sw = sw.replace(/\?v=14/g, "?v=15").replace("flyento-v14", "flyento-v15");
sw = sw.replace(/"builder\/"[^\]]*\];/, '"builder-data.js?v=15", "builder2d.js?v=15", "builder.js?v=15", "builder3d.js?v=15", "lib/three.min.js?v=15", "lib/OrbitControls.js?v=15"];');
sw = sw.replace(/  if \(url\.pathname\.includes\("\/builder\/"\)\) \{[\s\S]*?\n  \}\n/, "");
wr("site/sw.js", sw);

let st = rd("build/standalone.py");
st = st.replace(/\\\?v=14/g, "\\?v=15").replace(/\?v=14/g, "?v=15");
wr("build/standalone.py", st);
console.log("ok");
