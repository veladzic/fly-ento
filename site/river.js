"use strict";
/* Fluss aus der Vogelperspektive für „Gewässer lesen“ (WebGL 2, ohne Bibliothek).
   Gelände, Flussgrund, Tiefe und Strömung sind vorgerechnet (build/fluss.html → site/fotos/fluss*.webp).
   Hier entstehen in jedem Bild Wasser, Schaum und Fische. Welt: x 0…2 mit der Strömung nach rechts, y 0…1,5 nach unten. */
window.RIVER = (() => {
  const WX = 2, WY = 1.5, g = (x, m, s) => Math.exp(-((x - m) / s) * ((x - m) / s));
  /* Flusslauf: dieselben Formeln stehen in build/fluss.html */
  const mid = x => 0.725 + 0.125 * Math.sin((x - 0.45) * 2.4), half = x => 0.205 + 0.055 * g(x, 1.13, 0.27) + 0.022 * g(x, 1.46, 0.14);
  const top = x => mid(x) - half(x) + 0.092 * g(x, 0.79, 0.05), bot = x => mid(x) + half(x);
  const VS = `#version 300 es
    in vec2 a;out vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
  const FN = 12;
  const FS2 = `#version 300 es
    precision highp float;in vec2 u;out vec4 o;uniform sampler2D A,B,C,N;uniform vec4 cam;uniform float t,px;uniform vec4 fi[${FN}];uniform vec2 fk[${FN}];
    vec2 S(vec2 p){return vec2(p.x/${WX}.,1.-p.y/${WY});}
    /* mit der Strömung wanderndes Rauschen: zwei versetzte Phasen, die ineinander übergehen */
    vec4 adv(vec2 p,vec2 V,vec2 s,float T,float k){float a=fract(t/T+k),b=fract(a+.5),w=abs(1.-2.*a);return mix(texture(N,(p-V*(a-.5)*T)*s),texture(N,(p-V*(b-.5)*T)*s+vec2(.37,.71)),w);}
    void main(){vec2 p=cam.xy+vec2(u.x,1.-u.y)*cam.zw,s=S(p);vec4 b=texture(B,s),m=texture(C,s);vec3 land=texture(A,s).rgb;float w=m.b,cl=1.-.15*smoothstep(.48,.66,texture(N,p*.17+vec2(t*.004,t*.0022)).b);
      if(w<.004){o=vec4(land*cl,1.);return;}
      vec2 V=(b.rg-.5)*2.38*.105;float ro=m.r,fm=m.g;
      vec4 g1=adv(p,V,vec2(3.2),3.6,0.),g2=adv(p*1.07+.3,V,vec2(9.),2.4,.2),g3=adv(p,V,vec2(23.),1.6,.6);
      vec2 n=(g1.rg*2.-1.)*.50+(g2.rg*2.-1.)*.46*(.35+ro)+(g3.rg*2.-1.)*.34*(.20+ro);n*=.26+1.15*ro;
      fm=max(fm*.35,texture(C,S(p+(g1.rg-.5)*.022+(g2.rg-.5)*.020)).g);vec2 so=n*.0052;vec3 c=texture(A,S(p+so)).rgb;float d=texture(B,S(p+so)).b;
      vec2 wv=(p-vec2(1.475,${(bot(1.475) - 0.085).toFixed(4)}))/vec2(.185,.085);float wm=smoothstep(1.1,.6,length(wv));if(wm>0.)c=mix(c,texture(A,S(p+so+vec2(0.,.0034*sin(t*1.7+p.x*46.+p.y*9.)+.0016*sin(t*2.9+p.x*90.)))).rgb,wm);
      /* Lichtnetz am flachen Grund */
      float ca=min(texture(N,p*9.5+n*.07-V*t*.30).a,texture(N,p*8.1-n*.07+vec2(.3,.6)-V*t*.18).a);float shl=1.-smoothstep(.04,.50,d);c*=1.+shl*(smoothstep(.34,.92,ca)*.72-.05)*(1.-.45*ro);
      vec3 ab=exp(-d*vec3(3.7,1.55,2.35)),deep=mix(vec3(.075,.170,.145),vec3(.020,.092,.108),smoothstep(.15,.95,d));
      float fs=0.;vec3 fc=vec3(0.);for(int i=0;i<${FN};i++){vec4 f=fi[i];vec2 q=p+so*1.1-f.xy;if(dot(q,q)>f.w*f.w*.62)continue;float cs=cos(f.z),sn=sin(f.z);
        for(int j=0;j<2;j++){vec2 r=q-(j==0?vec2(.010,.012)*(.4+d):vec2(0.));vec2 l=vec2(r.x*cs+r.y*sn,-r.x*sn+r.y*cs)/f.w;float x=.5-l.x;if(x<0.||x>1.06)continue;float y=l.y-fk[i].y*(.050*x*x+.004)*sin(x*5.4-t*fk[i].x+float(i));
          float bw=.082*pow(max(0.,sin(3.1416*pow(clamp(x,0.,.92)/.92,.60))),.72)+.006,tl=smoothstep(.86,1.,x)*.082,r2=max(bw,tl*step(x,1.02-.35*(.08-abs(y))));float fin=smoothstep(.030,.010,abs(x-.29-abs(y)*.75))*step(abs(y),.150)*step(bw*.8,abs(y)),fn2=smoothstep(.024,.006,abs(x-.60-abs(y)*.7))*step(abs(y),.105)*step(bw*.8,abs(y));
          if(j==0){c*=1.-.46*smoothstep(r2+.05,r2-.02,abs(y));continue;}
          float aa=px/f.w+.012,k=clamp(abs(y)/max(r2,.01),0.,1.),mk=max(smoothstep(r2+aa,r2-aa,abs(y)),max(fin,fn2)*.55);if(mk<=0.)continue;
          vec3 q3=mix(vec3(.47,.43,.25),vec3(.74,.66,.42),k*k);q3=mix(q3,vec3(.27,.25,.14),smoothstep(.040,.0,abs(y))*.75);float sp=texture(N,vec2(x*2.1+float(i)*.31,y*2.5)).b;q3*=1.-.50*smoothstep(.575,.640,sp)*smoothstep(1.,.7,k)*step(x,.86);q3*=1.-.35*smoothstep(.10,.02,x);q3=mix(q3,vec3(.50,.44,.26),max(fin,fn2)*step(bw,abs(y)));fc=mix(fc,q3,mk);fs=max(fs,mk);}}
      float fd=min(d,.30);vec3 col=c*ab+deep*(1.-ab);if(fs>0.)col=mix(col,fc*exp(-fd*vec3(2.2,1.0,1.4))+deep*(1.-exp(-fd*1.6))*.6,fs*.96);
      vec3 no=normalize(vec3(n*1.45,1.)),sky=mix(vec3(.38,.50,.54),vec3(.84,.90,.91),clamp(.46-no.y*1.1-no.x*.7,0.,1.));float fr=.035+.62*pow(1.-no.z,1.05);col=mix(col,sky,clamp(fr,0.,.5));
      float gl=pow(max(0.,dot(no,normalize(vec3(-.36,-.42,1.)))),170.);col+=vec3(1.,.97,.88)*gl*(.16+.62*ro);
      /* gebrochene Wellen quer zur Strömung, Schaum hinter Blöcken und auf der Schaumlinie */
      vec4 w1=adv(p,V*.55,vec2(15.,6.5),2.8,.1),w2=adv(p,V*.9,vec2(34.,21.),1.7,.45),w3=adv(p,V,vec2(11.,13.),2.6,.3);float cr=w1.b*.62+w2.b*.38,br=smoothstep(.555,.70,cr+(ro-.9)*.20)*smoothstep(.36,.80,ro),wt=.52+.62*w2.b;
      vec4 w4=adv(p,V,vec2(27.,24.),1.9,.7);float la=w3.a*.46+w4.a*.30+w2.b*.42,fo=smoothstep(1.02-fm*.98,1.42-fm*.98,la)*smoothstep(.02,.25,fm);fo=clamp(max(fo,br*.80)*wt*1.2,0.,1.);col=mix(col,vec3(.93,.955,.94),fo*.84*(1.-.6*fs));if(fs>0.)col=mix(col,fc*exp(-fd*vec3(1.6,.8,1.1)),fs*.42);
      col=mix(land*.66,col,smoothstep(0.,.045,d)*.55+.45);o=vec4(mix(land,col,smoothstep(0.,1.,w))*cl,1.);}`;

  /* ---------- Rauschtextur, kachelbar: RG Steigung, B Höhe, A Zellen (Schaum, Lichtnetz) ---------- */
  function noiseTex() {
    const S = 256, H = new Float32Array(S * S), W = new Float32Array(S * S), r = (s => () => (s = (s * 48271) % 2147483647) / 2147483647)(90210), wrap = (a, n) => ((a % n) + n) % n;
    [[8, 0.5], [16, 0.27], [32, 0.15], [64, 0.08]].forEach(([n, a]) => { const G = Float32Array.from({ length: n * n }, r), sm = f => f * f * (3 - 2 * f); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * n, Y = y / S * n, i = Math.floor(X), j = Math.floor(Y), f = sm(X - i), g2 = sm(Y - j), q = (u, v) => G[wrap(v, n) * n + wrap(u, n)]; H[y * S + x] += a * ((q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g2) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g2); } });
    const C = 9, P = Array.from({ length: C * C }, () => [r(), r()]); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * C, Y = y / S * C, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const p = P[wrap(j + v, C) * C + wrap(i + u, C)], d = Math.hypot(i + u + p[0] - X, j + v + p[1] - Y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } W[y * S + x] = Math.pow(1 - Math.min(1, b - a), 2.2); }
    const D = new Uint8Array(S * S * 4), c = v => Math.max(0, Math.min(255, Math.round(v * 255))); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, h = (u, v) => H[wrap(v, S) * S + wrap(u, S)]; D[k * 4] = c(0.5 + (h(x + 1, y) - h(x - 1, y)) * 7); D[k * 4 + 1] = c(0.5 + (h(x, y + 1) - h(x, y - 1)) * 7); D[k * 4 + 2] = c(H[k]); D[k * 4 + 3] = c(W[k]); }
    return { S, D };
  }
  let ok = null;
  const supported = () => { if (ok == null) { const g2 = document.createElement("canvas").getContext("webgl2"); ok = !!g2; if (g2) { const x = g2.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } } return ok; };

  /* Standplätze: [x, Lage im Fluss (-1 oben, 1 unten), Länge, Zone]; die Richtung kommt aus der Strömung */
  const FISH = [[0.225, 0.12, 0.046, "riffle"], [0.375, -0.35, 0.050, "riffle"], [0.60, 0.22, 0.066, "run"], [0.70, 0.52, 0.062, "run"], [0.64, -0.40, 0.066, "seam"], [1.09, 0.22, 0.104, "pool"], [1.19, 0.02, 0.090, "pool"], [1.225, 0.80, 0.094, "cut"], [1.43, -0.28, 0.062, "tail"], [1.375, 0.50, 0.058, "weed"], [1.795, 0.13, 0.050, "pocket"], [0.925, -0.62, 0.056, "eddy"]].map(f => [f[0], mid(f[0]) + half(f[0]) * f[1], f[2], f[3]]);

  /* Strömung klein auslesen (für Fische, Futter und die treibende Fliege): [vx, vy, Wasser 0…1] */
  function flowField(im) {
    const w = 256, h = 192, read = i => { const k = document.createElement("canvas"); k.width = w; k.height = h; const x = k.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }, a = read(im[1]), b = read(im[2]);
    return (x, y) => { const i = Math.max(0, Math.min(w - 1, Math.floor(x / WX * w))), j = Math.max(0, Math.min(h - 1, Math.floor(y / WY * h))), q = (j * w + i) * 4; return [(a[q] / 255 - 0.5) * 2.38, (a[q + 1] / 255 - 0.5) * 2.38, x < 0 || x > WX ? 0 : b[q + 2] / 255]; };
  }

  /* im = [Farbe, Strömung und Tiefe, Unruhe/Schaum/Wasser] als geladene Bilder */
  function engine(cv, im) {
    const gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }); if (!gl) throw new Error("WebGL 2 fehlt");
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, FS2);
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const tex = (src, mip, rep) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !rep); if (rep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, src.S, src.S, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.D); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return t; };
    const T = [tex(im[0], true), tex(im[1]), tex(im[2], true), tex(noiseTex(), true, true)];
    const flow = flowField(im);
    const fish = new Float32Array(FN * 4), kick = new Float32Array(FN * 2);
    FISH.forEach((q, i) => { const v = flow(q[0], q[1]), s = Math.hypot(v[0], v[1]); fish.set([q[0], q[1], Math.atan2(-v[1], -v[0]), q[2]], i * 4); kick.set([4 + s * 6, 0.7 + s * 0.7], i * 2); });
    const U = n => gl.getUniformLocation(p, n), u = { s: ["A", "B", "C", "N"].map(U), cam: U("cam"), t: U("t"), px: U("px"), fi: U("fi"), fk: U("fk") };
    const draw = (cam, t) => { gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(p); T.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u.s[i], i); }); gl.uniform4f(u.cam, ...cam); gl.uniform1f(u.t, t); gl.uniform1f(u.px, cam[2] / cv.width); gl.uniform4fv(u.fi, fish); gl.uniform2fv(u.fk, kick); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    return { draw, gl };
  }
  /* ---------- Zonen: Umriss, Kamera [Mitte x, y, Breite], Schild, Angler (a), Ziel der Fliege (t), Driftweg (d) ---------- */
  const at = (x, v) => mid(x) + half(x) * v, up = x => top(x) + 0.004, dn = x => bot(x) - 0.004;
  const run = (fn, a, b) => Array.from({ length: 19 }, (_, i) => { const x = a + (b - a) * i / 18; return [x, fn(x)]; });
  const band = (a, b, f0, f1) => run(f0, a, b).concat(run(f1, a, b).reverse());
  const oval = (x, y, rx, ry, sl) => Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 6.2832, q = Math.cos(t) * rx; return [x + q, y + Math.sin(t) * ry + q * (sl || 0)]; });
  /* gleichmäßig unterteilen und mitteln: runde Ecken statt Kästen */
  const soft = P => { const n = 180, L = [0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); let j = 0; const R = Array.from({ length: n }, (_, i) => { const d = L[P.length] * i / n; while (L[j + 1] < d) j++; const a = P[j], b = P[(j + 1) % P.length], u = (d - L[j]) / (L[j + 1] - L[j] || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }); return R.map((_, i) => { let x = 0, y = 0; for (let k = -6; k <= 6; k++) { const q = R[(i + k + n) % n]; x += q[0] / 13; y += q[1] / 13; } return [x, y]; }); };
  const EY = top(0.945) + 0.092;
  const ZONES = {
    riffle: { p: band(-0.06, 0.43, up, dn), cam: [0.35, at(0.27, 0.05), 0.74], pin: [0.19, at(0.19, -0.05)], a: [0.475, at(0.475, 0.66)], t: [0.165, at(0.165, 0.10)], d: 0.13 },
    run: { p: band(0.44, 0.87, x => at(x, -0.08), dn), cam: [0.70, at(0.68, 0.18), 0.82], pin: [0.60, at(0.60, 0.44)], a: [0.865, at(0.865, 0.84)], t: [0.545, at(0.545, 0.22)], d: 0.17 },
    seam: { p: band(0.44, 0.86, x => at(x, -0.52), x => at(x, -0.08)), cam: [0.68, at(0.68, -0.22), 0.72], pin: [0.585, at(0.585, -0.32)], a: [0.80, top(0.79) - 0.055], t: [0.525, at(0.525, -0.26)], d: 0.18 },
    eddy: { p: oval(0.945, EY, 0.118, 0.098), cam: [0.97, EY - 0.02, 0.60], pin: [0.955, EY - 0.115], a: [1.15, top(1.15) - 0.012], t: [0.985, EY + 0.062], d: 0.17 },
    pool: { p: band(0.90, 1.30, x => Math.max(up(x), x < 1.08 ? EY + 0.115 - Math.max(0, x - 1.0) * 1.5 : 0), x => at(x, 0.66)), cam: [1.12, at(1.12, 0.0), 0.90], pin: [1.075, at(1.075, 0.02)], a: [1.345, at(1.345, -0.86)], t: [1.02, at(1.02, 0.20)], d: 0.13 },
    cut: { p: band(0.88, 1.36, x => at(x, 0.66), x => bot(x) + 0.028), cam: [1.13, at(1.12, 0.22), 0.98], pin: [1.12, at(1.12, 0.86)], a: [1.20, at(1.20, -0.90)], t: [1.085, at(1.085, 0.86)], d: 0.15 },
    tail: { p: band(1.30, 1.60, up, x => at(x, 0.36)), cam: [1.48, at(1.46, -0.10), 0.78], pin: [1.455, at(1.455, -0.02)], a: [1.665, at(1.665, -0.86)], t: [1.355, at(1.355, -0.27)], d: 0.12 },
    weed: { p: oval(1.468, bot(1.475) - 0.088, 0.178, 0.078, -0.27), cam: [1.48, at(1.47, 0.52), 0.66], pin: [1.50, at(1.50, 0.86)], a: [1.665, at(1.665, 0.94)], t: [1.325, at(1.325, 0.50)], d: 0.09 },
    pocket: { p: band(1.60, 2.06, up, dn), cam: [1.70, at(1.78, 0.0), 0.68], pin: [1.80, at(1.80, -0.42)], a: [1.935, at(1.935, 0.80)], t: [1.785, at(1.785, 0.14)], d: 0.05 }
  };
  Object.values(ZONES).forEach(z => { z.p = soft(z.p); });
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, FLOW = 0.105;

  /* box: Rahmen auf der Seite; o = {src: [3 Bilder], img: Standbild, pins: {Zone: Knopf}, pick(Zone)}. Ohne WebGL 2 bleibt das Standbild, die Kamera fährt trotzdem */
  function mount(box, o) {
    const RM = matchMedia("(prefers-reduced-motion:reduce)"), gc = document.createElement("canvas"), oc = document.createElement("canvas"), x2 = oc.getContext("2d"); gc.className = "rv-gl"; oc.className = "rv-ov"; gc.hidden = true; box.prepend(o.img, gc, oc);
    let en = null, flow = null, zone = null, hover = null, W = 1, H = 1, dpr = 1, q = 1, cam = null, from = null, to = null, ct = 1, t = 6, last = 0, on = !RM.matches, vis = true, raf = 0, dim = 0, slow = 0, cnt = 0, ref = 0, fix = false, cyc = 0, path = [], dots = [], gone = false;
    const rect = z => { const A = W / H; let w, h, cx = 1, cy = 0.745; if (z) { [cx, cy, w] = ZONES[z].cam; h = w / A; } else { w = Math.min(2, 1.5 * A); h = w / A; } return [Math.max(0, Math.min(WX - w, cx - w / 2)), Math.max(0, Math.min(WY - h, cy - h / 2)), w, h]; };
    const size = () => { const b = box.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; dpr = Math.min(2, devicePixelRatio || 1); oc.width = Math.round(W * dpr); oc.height = Math.round(H * dpr); gc.width = Math.round(W * dpr * q); gc.height = Math.round(H * dpr * q); cam = to = rect(zone); ct = 1; kick(); };
    const kick = () => { if (!raf && vis && !document.hidden && !gone) { last = 0; raf = requestAnimationFrame(tick); } };
    /* zu langsam: Auflösung senken; bringt das nichts (fest gedrosselte Bildrate), bleibt sie */
    function tick(now) {
      raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; if (last && on && en && !fix) { slow += now - last; if (++cnt === 45) { const m = slow / cnt, set = v => { q = v; gc.width = Math.round(W * dpr * q); gc.height = Math.round(H * dpr * q); }; if (ref && m > ref * 0.85) { set(q / 0.75); fix = true; } else if (m > 27 && q > 0.5) { ref = m; set(q * 0.75); } else ref = 0; slow = cnt = 0; } } last = now;
      if (ct < 1) { ct = Math.min(1, ct + (dt || 0.016) / 0.85); const e = ease(ct); cam = to.map((v, i) => mix(from[i], v, e)); }
      const goal = zone ? 1 : 0; dim += Math.sign(goal - dim) * Math.min(Math.abs(goal - dim), (dt || 0.016) * 2.2);
      if (on) { t += dt; cyc += dt; }
      paint(on ? dt : 0); if (on || ct < 1 || dim !== goal) { if (vis && !document.hidden) raf = requestAnimationFrame(tick); else last = 0; }
    }
    function paint(dt) {
      if (!cam) return;
      if (en) { en.draw(cam, t); if (gc.hidden) { gc.hidden = false; o.img.style.visibility = "hidden"; } }
      else { const k = W / cam[2]; o.img.style.cssText = `width:${2 * k}px;height:${1.5 * k}px;transform:translate(${-cam[0] * k}px,${-cam[1] * k}px)`; }
      overlay(dt);
      for (const z in o.pins) { const b = o.pins[z], p = ZONES[z].pin, x = (p[0] - cam[0]) / cam[2], y = (p[1] - cam[1]) / cam[3], hw = b.offsetWidth / 2 / W, out = x < -0.02 || x > 1.02 || y < 0.03 || y > 0.97; b.style.transform = `translate(${(Math.max(hw + 0.008, Math.min(1 - hw - 0.008, x)) * W).toFixed(1)}px,${(y * H).toFixed(1)}px) translate(-50%,-50%)`; b.classList.toggle("out", out || (!!zone && z !== zone && ct < 1)); }
    }
    /* Futter, das mit dem Wasser treibt: viel in der Hauptströmung, dazu im Kehrwasser */
    function drift(dt) {
      if (!flow) return; const want = Math.round(Math.min(64, 26 + W / 18));
      const born = d => { for (let i = 0; i < 40; i++) { const x = cam[0] + Math.random() * cam[2], y = at(x, Math.random() * 1.96 - 0.98), f = flow(x, y), e = Math.hypot(x - 0.945, y - EY) < 0.09; if (f[2] < 0.9 || Math.random() > (e ? 0.9 : Math.min(1, 0.06 + Math.hypot(f[0], f[1]) * 0.8))) continue; d.x = x; d.y = y; d.a = 0; d.l = 3 + Math.random() * 5; return true; } d.l = 0; return false; };
      while (dots.length < want) { const d = {}; born(d); d.a = Math.random() * d.l; dots.push(d); }
      dots.forEach(d => { d.a += dt; const f = flow(d.x, d.y); d.x += f[0] * FLOW * dt; d.y += f[1] * FLOW * dt; if (d.a > d.l || f[2] < 0.5 || d.x > WX) born(d); });
    }
    const trace = z => { const Z = ZONES[z], P = [[...Z.t, 0]]; let [x, y] = Z.t, len = 0, s = 0; while (flow && len < Z.d && s < 6.5) { const f = flow(x, y); if (f[2] < 0.6) break; const vx = f[0] * FLOW / 60, vy = f[1] * FLOW / 60; x += vx; y += vy; len += Math.hypot(vx, vy); s += 1 / 60; P.push([x, y, s]); } return P; };
    function overlay(dt) {
      const S = W / cam[2], c = x2, px = 1 / S; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, oc.width, oc.height); c.setTransform(S * dpr, 0, 0, S * dpr, -cam[0] * S * dpr, -cam[1] * S * dpr); c.lineCap = c.lineJoin = "round";
      const poly = P => { P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }, z = zone || (dim > 0 ? overlay.z : null); if (zone) overlay.z = zone;
      if (z && dim > 0) { const P = ZONES[z].p; c.beginPath(); c.rect(-1, -1, 4, 4); poly(P); c.fillStyle = `rgba(6,20,22,${0.40 * dim})`; c.fill("evenodd"); c.beginPath(); poly(P); c.strokeStyle = `rgba(255,255,255,${0.9 * dim})`; c.lineWidth = 1.8 * px; c.setLineDash([7 * px, 6 * px]); c.stroke(); c.setLineDash([]); }
      if (hover && hover !== zone) { c.beginPath(); poly(ZONES[hover].p); c.fillStyle = "rgba(255,255,255,.14)"; c.fill(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.6 * px; c.stroke(); }
      drift(dt); const dr = (zone ? 2.5 : 1.7) * px;
      dots.forEach(d => { if (!d.l) return; const a = Math.min(1, d.a / 0.6, (d.l - d.a) / 0.6); if (a <= 0) return; c.globalAlpha = a * 0.95; c.beginPath(); c.arc(d.x, d.y, dr, 0, 7); c.fillStyle = "#F2B134"; c.fill(); c.lineWidth = 0.8 * px; c.strokeStyle = "rgba(60,34,0,.75)"; c.stroke(); }); c.globalAlpha = 1;
      if (z && dim > 0.02) { FISH.forEach((f, i) => { if (f[3] !== z) return; const k = 0.5 + 0.5 * Math.sin(t * 2 + i); c.beginPath(); c.arc(f[0], f[1], f[2] * (0.62 + 0.05 * k), 0, 7); c.strokeStyle = `rgba(255,255,255,${dim * (0.95 - 0.35 * k)})`; c.lineWidth = 2.2 * px; c.stroke(); }); if (zone) angler(c, px, dim); }
    }
    /* Angler von oben: Rückschwung, Vorschwung, Drift der Fliege mit der Strömung, Abheben */
    function angler(c, px, al) {
      const Z = ZONES[zone], [ax, ay] = Z.a, B = 0.7, F = 0.75, D = path.length ? path[path.length - 1][2] : 3, tot = B + F + D + 0.5, s = on ? cyc % tot : B + F + D * 0.55, dist = Math.hypot(Z.t[0] - ax, Z.t[1] - ay), L = Math.min(0.11, dist * 0.42);
      let fx, fy, tip, k; const pos = u => { const i = Math.min(path.length - 1, Math.max(0, Math.round(u * 60))); return path[i] || Z.t; };
      const aim = s > B + F ? pos(Math.min(D, s - B - F)) : Z.t, th = Math.atan2(aim[1] - ay, aim[0] - ax), ux = Math.cos(th), uy = Math.sin(th), hx = ax + ux * 0.018 - uy * 0.014, hy = ay + uy * 0.018 + ux * 0.014, tp = f => [hx + ux * L * f, hy + uy * L * f];
      c.save(); c.globalAlpha = al; c.strokeStyle = "#FFE45C"; c.lineWidth = 1.5 * px;
      if (s < B + F) { /* Schnur in der Luft: läuft mit einer Schlaufe nach hinten, dann nach vorn */
        const back = s < B, u = ease(back ? s / B : (s - B) / F), dir = back ? -0.72 : 1, tf = back ? mix(1, -0.45, Math.min(1, u * 1.6)) : mix(-0.45, 1, Math.min(1, u * 1.6)); tip = tp(tf);
        const ex = tip[0] + ux * dist * 0.66 * dir * u, ey = tip[1] + uy * dist * 0.66 * dir * u, o2 = 0.012 * Math.sin(u * 3.1416), v = Math.max(0, u * 2 - 1), sx = mix(back ? tip[0] + ux * dist * 0.5 : tip[0] - ux * dist * 0.4, back ? ex : Z.t[0], back ? v : ease(u)), sy = mix(back ? tip[1] + uy * dist * 0.5 : tip[1] - uy * dist * 0.4, back ? ey : Z.t[1], back ? v : ease(u));
        c.beginPath(); c.moveTo(...tip); c.lineTo(ex, ey); c.quadraticCurveTo(ex + ux * 0.02 * dir - uy * o2, ey + uy * 0.02 * dir + ux * o2, mix(ex, sx, 0.25) - uy * o2 * 2, mix(ey, sy, 0.25) + ux * o2 * 2); c.lineTo(sx, sy); c.stroke(); fx = sx; fy = sy; k = 0.55;
      } else { const u = s - B - F, lift = Math.max(0, (u - D) / 0.5); tip = tp(1 - lift * 0.5); const p = pos(Math.min(D, u)); fx = mix(p[0], tip[0], lift * 0.35); fy = mix(p[1], tip[1], lift * 0.35); const mx = (tip[0] + fx) / 2, my = (tip[1] + fy) / 2, f = flow ? flow(mx, my) : [0, 0], g2 = 0.03 * Math.min(1, u / 2.5) * (1 - lift), qx = mx + f[0] * g2 - uy * 0.008, qy = my + f[1] * g2 + ux * 0.008;
        c.beginPath(); c.moveTo(...tip); c.quadraticCurveTo(qx, qy, fx, fy); c.stroke(); if (u < 1.1) { c.beginPath(); c.arc(Z.t[0] + (fx - Z.t[0]) * 0.6, Z.t[1] + (fy - Z.t[1]) * 0.6, 0.004 + u * 0.022, 0, 7); c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - u / 1.1)})`; c.lineWidth = 1.4 * px; c.stroke(); } k = 1;
        if (path.length > 2 && lift === 0) { c.beginPath(); path.forEach((q3, i) => { if (i % 6 === 0) (i ? c.lineTo(q3[0], q3[1]) : c.moveTo(q3[0], q3[1])); }); c.setLineDash([2 * px, 5 * px]); c.strokeStyle = "rgba(255,120,70,.9)"; c.lineWidth = 1.8 * px; c.stroke(); c.setLineDash([]); } }
      /* Rute */
      c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 2.4 * px; c.beginPath(); c.moveTo(hx + 0.008, hy + 0.010); c.lineTo(tip[0] + 0.012, tip[1] + 0.015); c.stroke(); c.strokeStyle = "#1B1B17"; c.lineWidth = 2.6 * px; c.beginPath(); c.moveTo(hx, hy); c.lineTo(mix(hx, tip[0], 0.5), mix(hy, tip[1], 0.5)); c.stroke(); c.lineWidth = 1.5 * px; c.lineTo(...tip); c.stroke();
      /* Fliege */
      c.beginPath(); c.arc(fx, fy, 4.2 * px * k + 0.6 * px, 0, 7); c.fillStyle = "#FF6B35"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.5 * px; c.stroke();
      /* Körper, Arme, Hut */
      c.translate(ax, ay); c.fillStyle = "rgba(0,0,0,.30)"; c.beginPath(); c.ellipse(0.011, 0.014, 0.026, 0.022, 0, 0, 7); c.fill(); c.rotate(th);
      const E = (x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); }, arm = (x, y) => { c.beginPath(); c.moveTo(0.001, y > 0 ? 0.018 : -0.018); c.lineTo(x, y); c.lineWidth = 0.0095; c.strokeStyle = "#6E7550"; c.stroke(); E(x + 0.002, y, 0.0045, 0.0045, "#D9A982"); };
      arm(0.018, 0.013); arm(0.017, -0.008); E(-0.001, 0, 0.0125, 0.0235, "#7C8459"); E(-0.007, 0, 0.0085, 0.0145, "#4D5238"); E(0.001, 0, 0.0150, 0.0145, "#A8905C"); E(0, 0, 0.0088, 0.0086, "#C9B27B"); E(-0.0015, -0.002, 0.0045, 0.0042, "#DCC996");
      c.restore();
    }
    const go = z => { zone = z && ZONES[z] ? z : null; hover = null; cyc = 0; path = zone ? trace(zone) : []; for (const k in o.pins) { o.pins[k].classList.toggle("on", k === zone); o.pins[k].setAttribute("aria-pressed", k === zone); } box.classList.toggle("zoom", !!zone); from = cam || rect(null); to = rect(zone); if (RM.matches) { ct = 1; cam = to; dim = zone ? 1 : 0; } else ct = 0; kick(); };
    const hit = e => { const b = oc.getBoundingClientRect(), x = cam[0] + (e.clientX - b.left) / b.width * cam[2], y = cam[1] + (e.clientY - b.top) / b.height * cam[3]; return ["eddy", "seam", "weed", "cut", "tail", "pocket", "riffle", "run", "pool"].find(z => inside(ZONES[z].p, x, y)) || null; };
    oc.addEventListener("click", e => { const z = hit(e); if (z) o.pick(z === zone ? null : z); });
    oc.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; const z = hit(e); oc.style.cursor = z ? "pointer" : ""; if (z !== hover) { hover = z; kick(); } }); oc.addEventListener("pointerleave", () => { if (hover) { hover = null; kick(); } });
    gc.addEventListener("webglcontextlost", e => { e.preventDefault(); en = null; gc.hidden = true; o.img.style.visibility = ""; kick(); });
    let ims = null; gc.addEventListener("webglcontextrestored", () => { try { en = engine(gc, ims); } catch (e) { en = null; } kick(); });
    new ResizeObserver(size).observe(box); new IntersectionObserver(l => { vis = l[l.length - 1].isIntersecting; if (vis) kick(); }).observe(box); document.addEventListener("visibilitychange", kick);
    const load = s => new Promise((ok2, no) => { const i = new Image(); i.onload = () => ok2(i); i.onerror = no; i.src = s; });
    const ready = Promise.all(o.src.map(load)).then(l => { ims = l; flow = flowField(l); if (zone) path = trace(zone); if (supported()) try { en = engine(gc, l); } catch (e) { console.warn(e); } kick(); }).catch(() => { kick(); });
    size();
    return { go, ready, play(v) { on = v; kick(); }, get on() { return on; }, still(z, t2) { on = false; go(z); ct = 1; cam = rect(zone); dim = zone ? 1 : 0; t = t2; paint(0); } };
  }
  return { supported, engine, mount, mid, half, top, bot, WX, WY, FISH, ZONES };
})();
