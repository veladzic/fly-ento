"use strict";
/* Unterwasser-Bühne in 3D (three.js, erst bei Bedarf geladen): Schnitt durch den Fluss vom Grund bis über die Oberfläche.
   Eine Bühne für „Fischarten“, „Lebenszyklen“ und „Technik nach Stadium“; sie wandert in den Rahmen, der gerade gezeigt wird.
   Welt in Metern: x mit der Strömung nach rechts, y nach oben (0 = Oberfläche, -D = Grund), z vom Betrachter weg negativ (0 = Schnittfläche).
   Fische schauen nach links, gegen die Strömung. Fische sind gerechnete Körper mit gemalter Haut, Kies und Bäume kommen aus fotos/ufer_*.webp,
   Fliegen sind freigestellte Bilder aus dem Baukasten (fliegen/uw_*.webp, build/fliegen_bilder.html).
   UW.view(box, o) → {fish, spr, set(o), project(p), ring(x, a), line(punkte), box, W} · o.frame(v, t, dt) bewegt alles */
window.UW = (function () {
  const X = window.THREE, PI = Math.PI, TAU = PI * 2, RM = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, col = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  let ok = null;
  const supported = () => { if (ok == null) { const g = document.createElement("canvas").getContext("webgl2"); ok = !!g; const x = g && g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } return ok; };

  /* ---------- Gemeinsame Formeln ---------- */
  const U = {t: {value: 0}, uD: {value: 1}, uFlow: {value: 0.4}, uRough: {value: 0.01}, uMurk: {value: 0.32}, uCam: {value: new X.Vector3()}, uWa: {value: new X.Vector3()}, uWb: {value: new X.Vector3()}, uRing: {value: [0, 1, 2].map(() => new X.Vector4(0, 99, 0, 0))}, uMound: {value: new X.Vector3(0, 1, 0)}, tN: {value: null}, tK: {value: null}, tP: {value: null}, uHW: {value: 2}, uLit: {value: 1}};
  const GL = `
    uniform float t,uD,uFlow,uRough,uMurk,uHW,uLit;uniform vec3 uCam,uWa,uWb;uniform vec4 uRing[3];uniform vec3 uMound;uniform sampler2D tN;
    /* Wellen: treiben mit der Strömung; dazu Ringe, wo ein Fisch steigt (x, Alter, Stärke), und eine Wölbung über seinem Rücken (x, Breite, Höhe) */
    float wav(float x,float z){float f=uFlow*t;return((texture2D(tN,vec2((x-f)*.21,z*.19+t*.017)).b-.5)*1.5+(texture2D(tN,vec2((x-f*1.06)*.83,z*.71-t*.03)).b-.5)*.62)*uRough;}
    float ring(float x){float s=0.;for(int i=0;i<3;i++){vec4 r=uRing[i];float a=r.y,d=abs(x-r.x-uFlow*a*.8);s+=r.z*exp(-a*1.5)*cos((d-a*.42)*34.)*exp(-pow((d-a*.42)/.11,2.));}return s+uMound.z*exp(-pow((x-uMound.x)/uMound.y,2.));}
    vec3 wc(float y){float d=clamp(-y/max(uD,.6),0.,1.);return mix(uWa,uWb,smoothstep(-.06,1.,d));}
    float caus(vec2 q){float a=texture2D(tN,q*.62+vec2(t*.021,t*.013)).a,b=texture2D(tN,q*.55+vec2(-t*.017,t*.019)+.37).a;return pow(min(a,b)*1.28,2.6);}
    float glass(vec3 p){return length(p-uCam)*max(-p.z,0.)/max(uCam.z-p.z,.01);}
    vec3 dim(vec3 c,vec3 p,float L){return c*exp(-(L*.75+max(-p.y,0.)*.30)*vec3(.44,.12,.20));}
    vec3 murk(vec3 c,vec3 p,float L){return mix(dim(c,p,L),wc(p.y),1.-exp(-L*uMurk));}`;
  const VS2 = `varying vec2 vP;uniform vec4 uRect;void main(){vP=mix(uRect.xy,uRect.zw,position.xy*.5+.5);gl_Position=vec4(position.xy,.9999,1.);}`;
  const BG = GL + `
    varying vec2 vP;uniform sampler2D tK,tP;
    vec3 stones(vec2 q){float m=smoothstep(.35,.65,texture2D(tN,q*.11).b);vec3 a=texture2D(tK,q*.92).rgb,b=texture2D(tK,mat2(.8,.6,-.6,.8)*q*.71+.31).rgb;return mix(a,b,m);}
    void main(){float h=wav(vP.x,0.)+ring(vP.x);
      if(vP.y>h){vec3 d=vec3(vP-uCam.xy,-uCam.z);float k=9./uCam.z;vec2 q=uCam.xy+d.xy*(1.+k);gl_FragColor=vec4(texture2D(tP,vec2(q.x/17.+.5,clamp(q.y/6.4,.002,.998)),2.2).rgb*mix(.94,1.04,uLit),1.);return;}
      float yb=-uD+(texture2D(tN,vec2(vP.x*.9,.3)).b-.5)*.05+(texture2D(tN,vec2(vP.x*3.1,.7)).b-.5)*.03;
      if(vP.y<yb){float e=yb-vP.y;vec3 c=texture2D(tK,vP*1.35+.2).rgb;c*=mix(.72,.20,smoothstep(0.,.16,e))*vec3(1.,.93,.80);c*=smoothstep(-.004,.012,e)*.6+.4;gl_FragColor=vec4(c,1.);return;}
      vec3 o=vec3(vP,0.),d=normalize(o-uCam),c;
      if(d.y<-.0005){float k=(yb-vP.y)/d.y;vec3 p=o+d*k;vec2 q=p.xz;float al=texture2D(tN,q*.23+.6).b;vec3 g=stones(q)*mix(vec3(1.),vec3(.80,.86,.52),smoothstep(.42,.74,al)*.75);
        g*=.92+uLit*(.16+1.25*caus(q*1.25)*exp(-k*.55));c=mix(dim(g,p,min(k,9.)),wc(vP.y),1.-exp(-k*uMurk));}
      else{float k=-vP.y/max(d.y,.0005);k=min(k,60.);vec3 p=o+d*k;vec2 q=vec2(p.x-uFlow*t,p.z);vec3 n=vec3(texture2D(tN,q*.33).rg*2.-1.+(texture2D(tN,q*1.27+t*.02).rg*2.-1.)*.7,0.);n.xy*=.25+uRough*13.;
        float w=clamp(d.y*1.5+n.x*.55+n.y*.40,0.,1.);vec3 refl=mix(wc(vP.y),wc(-uD*.45),.35)*1.06;c=mix(refl,vec3(.80,.92,.90),smoothstep(.22,.62,w));c+=vec3(.9,1.,.92)*pow(clamp(n.x*n.y*2.2+.1,0.,1.),3.)*uLit;float f=1.-exp(-k*uMurk*1.1);c=mix(c,wc(vP.y),f);}
      /* Lichtbahnen schräg von oben */
      float s=vP.x+vP.y*.46,b=texture2D(tN,vec2(s*.33+t*.006,t*.011)).b*.6+texture2D(tN,vec2(s*1.13-t*.009,.4+t*.015)).b*.4;c+=vec3(.62,.80,.66)*smoothstep(.50,.78,b)*exp(vP.y*1.25)*.30*uLit;
      /* knapp unter der Oberfläche heller, dort Schaum im schnellen Wasser */
      float dp=h-vP.y;c+=vec3(.16,.22,.19)*exp(-dp*26.);float fo=texture2D(tN,vec2((vP.x-uFlow*t)*1.7,dp*2.6)).b*texture2D(tN,vec2((vP.x-uFlow*t*.94)*5.3,dp*9.)).b;c=mix(c,vec3(.90,.96,.95),smoothstep(.30,.42,fo)*exp(-dp*19.)*smoothstep(.018,.05,uRough));
      gl_FragColor=vec4(c,1.);}`;
  /* Wasserlinie an der Schnittfläche, liegt über allem */
  const LINE = GL + `varying vec2 vP;void main(){float h=wav(vP.x,0.)+ring(vP.x),e=vP.y-h,w=fwidth(vP.y);float a=smoothstep(-w*1.6,0.,e)*(1.-smoothstep(w*1.4,w*3.2,e)),b=(1.-smoothstep(0.,w*9.,-e))*step(e,0.);if(a+b<.01)discard;gl_FragColor=vec4(mix(vec3(.05,.13,.12),vec3(.97,1.,.99),a),max(a*.92,b*.22));}`;

  /* Körper: Farbe aus Haut oder Eckpunkten, Licht von oben mit Lichtnetz */
  const LIT = `
    vec3 lit(vec3 c,vec3 n,vec3 p,float gl,float thin){vec3 S=normalize(vec3(.32,.86,.42)),V=normalize(uCam-p);if(dot(n,V)<0.)n=-n;float under=step(p.y,.0);
      float k=max(dot(n,S)*.75+.25,0.),up=n.y*.5+.5;vec3 amb=mix(vec3(.34,.33,.26),vec3(.62,.72,.70),up);float ca=under*caus(p.xz*1.25+p.y*.45)*smoothstep(-.15,.6,n.y+thin*.6);
      vec3 r=c*(amb+vec3(.86,.84,.74)*k*uLit*(.72+.28*(1.-under))+vec3(.95,1.,.86)*ca*1.15*uLit);vec3 hv=normalize(S+V);r+=vec3(.95,1.,.96)*gl*pow(max(dot(n,hv),0.),26.)*uLit;r+=vec3(.42,.56,.54)*gl*.55*pow(1.-max(dot(n,V),0.),3.);
      return p.y>.0?r:murk(r,p,glass(p));}`;

  /* ---------- Rauschen: RG Steigung, B Höhe, A Zellränder (Lichtnetz) ---------- */
  function noise() {
    const S = 256, r = rng(4711), H = new Float32Array(S * S), wr = (a, n) => ((a % n) + n) % n, sm = f => f * f * (3 - 2 * f), D = new Uint8Array(S * S * 4), c8 = v => clamp(Math.round(v * 255), 0, 255);
    [[6, .46], [12, .27], [24, .16], [48, .11]].forEach(([n, a]) => { const G = Float32Array.from({length: n * n}, r); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * n, v = y / S * n, i = Math.floor(u), j = Math.floor(v), f = sm(u - i), g = sm(v - j), q = (p, o) => G[wr(o, n) * n + wr(p, n)]; H[y * S + x] += a * ((q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g); } });
    const C = 8, Q = Array.from({length: C * C}, () => [r(), r()]), h = (x, y) => H[wr(y, S) * S + wr(x, S)];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S * C, v = y / S * C, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9;
      for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const p = Q[wr(j + k, C) * C + wr(i + l, C)], d = Math.hypot(i + l + p[0] - u, j + k + p[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const o = (y * S + x) * 4; D[o] = c8(.5 + (h(x + 1, y) - h(x - 1, y)) * 9); D[o + 1] = c8(.5 + (h(x, y + 1) - h(x, y - 1)) * 9); D[o + 2] = c8(h(x, y)); D[o + 3] = c8(1 - (b - a) * 1.55);
    }
    const T = new X.DataTexture(D, S, S, X.RGBAFormat); T.wrapS = T.wrapT = X.RepeatWrapping; T.magFilter = X.LinearFilter; T.minFilter = X.LinearMipmapLinearFilter; T.generateMipmaps = true; T.needsUpdate = true; return T;
  }
  const img = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(src)); i.src = src; });
  /* Ufer im Hintergrund: Himmel, Bäume, Böschung; der Shader zeichnet es unscharf */
  function shore(sky, tree, grass) {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 768; const g = c.getContext("2d"), r = rng(77);
    g.drawImage(sky, 300, 0, 1900, 400, 0, 0, 2048, 520); g.fillStyle = "#a9c3b4"; g.fillRect(0, 500, 2048, 268);
    const tw = tree.width / 4; const row = (n, y, h0, h1, f, al) => { for (let i = 0; i < n; i++) { const k = Math.floor(r() * 4), h = mix(h0, h1, r()), w = h * tw / tree.height, x = (i + r() * .8) / n * 2200 - 80; g.globalAlpha = al; g.filter = "none"; g.drawImage(tree, k * tw, 0, tw, tree.height, x - w / 2, y - h, w, h); } g.globalAlpha = 1; g.fillStyle = f; g.fillRect(0, y - h1 * .9, 2048, h1 * .9 + 300); };
    row(26, 560, 200, 300, "rgba(168,196,190,.38)", .95); row(15, 640, 320, 470, "rgba(120,150,110,.12)", 1);
    g.save(); g.beginPath(); g.moveTo(0, 600); for (let x = 0; x <= 2048; x += 32) g.lineTo(x, 596 + 16 * Math.sin(x * .006) + 9 * Math.sin(x * .021)); g.lineTo(2048, 768); g.lineTo(0, 768); g.clip(); for (let x = 0; x < 2048; x += 420) g.drawImage(grass, x, 560, 420, 300); const l = g.createLinearGradient(0, 590, 0, 768); l.addColorStop(0, "rgba(255,255,190,.18)"); l.addColorStop(1, "rgba(18,30,14,.45)"); g.fillStyle = l; g.fillRect(0, 560, 2048, 208); g.restore();
    for (let i = 0; i < 520; i++) { const x = r() * 2048, y = 640 + r() * 120, h = 30 + r() * 74; g.strokeStyle = ["#6f8a3a", "#8ea54a", "#4d6a2c", "#a7a860"][i % 4]; g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r() * 8 - 4, y - h * .6, x + (r() - .4) * 40, y - h); g.stroke(); }
    const T = new X.CanvasTexture(c); T.generateMipmaps = true; T.minFilter = X.LinearMipmapLinearFilter; T.wrapS = X.MirroredRepeatWrapping; return T;
  }

  /* ---------- Fische ----------
     Dieselben Tiere wie in fish-model.js, dort in voller Feinheit, hier als leichtes Netz mit gemaltem Hautbild (gebacken mit build/uw_fische.cjs).
     Netz je Art in uwf-<art>.js, Hautbild in fotos/uw_haut_<art>.webp, beides kommt erst, wenn die Art gebraucht wird. Je Ecke aux: Art (0 Körper, 1 Flosse in der Mitte, 2 Flosse links oder rechts, 3 Maulhöhle, 4 Auge), Abstand vom Ansatz, Anteil am Unterkiefer, Silberglanz */
  const HEAD = .42, KL = .0118; /* Drehpunkt: so weit hinter der Schnauze; das ganze Tier ist 1.18 lang */
  const GLOSS = {trout: .34, rainbow: .52, char: .38, marble: .38, grayling: .60, huchen: .46, barbel: .42, chub: .56, asp: .70, pike: .46, koppe: .30};
  function fishGeo(sp) {
    const D = UWF[sp], b = atob(D.d), n = D.n, C = []; let k = 0; const num = () => { let v = 0, m = 1, q; do { q = b.charCodeAt(k++); v += (q & 127) * m; m *= 128; } while (q > 127); return v & 1 ? -(v + 1) / 2 : v / 2; };
    for (let c = 0; c < 12; c++) { const a = new Float32Array(n); for (let i = 0, q = 0; i < n; i++) a[i] = q += num(); C.push(a); } const ix = new Uint16Array(D.i); for (let i = 0, q = 0; i < D.i; i++) ix[i] = q += num();
    const G = new X.BufferGeometry(), at = (name, cs, f) => { const w = cs.length, a = new Float32Array(n * w); for (let i = 0; i < n; i++) for (let c = 0; c < w; c++) a[i * w + c] = f(C[cs[c]][i], c); G.setAttribute(name, new X.BufferAttribute(a, w)); };
    at("position", [0, 1, 2], (v, c) => v * .01 * KL - (c ? 0 : HEAD)); at("uv", [3, 4], v => v / 4096); at("normal", [5, 6, 7], v => v / 63); at("aux", [8, 9, 10, 11], (v, c) => c ? v / 63 : v); G.setIndex(new X.BufferAttribute(ix, 1)); G.jaw = new X.Vector2(D.jaw[0] * KL - HEAD, D.jaw[1] * KL); return G;
  }
  /* Netz und Haut einer Art holen; nach einem Verlust des Grafikspeichers neu anlegen */
  const kin = sp => { const M = S.kin; return M[sp] || (M[sp] = Promise.all([window.UWF && UWF[sp] || UWKIN[sp](), img(photo("uw_haut_" + sp + ".webp"))]).then(([, i]) => { const T = new X.Texture(i); T.generateMipmaps = true; T.minFilter = X.LinearMipmapLinearFilter; T.anisotropy = 4; T.flipY = false; T.needsUpdate = true; return M[sp].q = {geo: fishGeo(sp), tex: T}; }).catch(e => { delete M[sp]; throw e; })); };
  const FV = `varying vec2 vU;varying vec3 vN,vW;varying vec2 vK;attribute vec4 aux;uniform float uAmp,uPh,uMo,uFlap,uArc;uniform vec2 uJaw;
    void main(){vec3 p=position,n=normal;float s=clamp(p.x+${HEAD},0.,1.3),k=mix(.06,1.,s*s),q=s*5.6-uPh;float z=uAmp*k*sin(q),dz=uAmp*(k*5.6*cos(q)+2.*s*sin(q));
      /* Unterkiefer klappt um das Kiefergelenk nach unten */
      float a=uMo*.62*aux.z;if(a>0.){vec2 d=p.xy-uJaw;p.xy=uJaw+vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));}
      if(aux.x>1.5&&aux.x<2.5){float g=aux.y*uFlap;p.z+=sign(p.z)*g*.020*(sin(uPh*.7+s*3.)+.25);p.y+=g*.016*cos(uPh*.7+s*3.+step(0.,p.z)*.8);}else if(aux.x>.5&&aux.x<1.5)p.z+=aux.y*aux.y*.007*sin(uPh*1.2-s*8.+uv.y*20.);
      p.z+=z;n=normalize(vec3(n.x-dz*n.z,n.y,n.z+dz*n.x));
      /* Rücken krumm, wenn er durch die Oberfläche rollt: Kopf und Schwanz tiefer */
      if(uArc!=0.){float b=2.*uArc*p.x;p.y-=uArc*p.x*p.x;n=normalize(vec3(n.x+b*n.y,n.y-b*n.x,n.z));}
      vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vU=uv;vK=aux.xw;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const FF = GL + LIT + `varying vec2 vU;varying vec3 vN,vW;varying vec2 vK;uniform sampler2D tS;uniform float uGl;void main(){float k=floor(vK.x+.5);bool fin=k>.5&&k<2.5;vec4 c=texture2D(tS,vU);if(c.a<.05)discard;vec3 n=normalize(vN);
      if(k==3.){gl_FragColor=vec4(lit(c.rgb,n,vW,0.,0.),1.);return;}
      /* silberne Flanken spiegeln das Wasser: oben hell, unten dunkel */
      if(!fin&&k<.5&&vK.y>.02){vec3 V=normalize(uCam-vW),m=dot(n,V)<0.?-n:n,R=reflect(-V,m);vec3 e=mix(wc(-uD*.8)*.9,vec3(.86,.95,.93),smoothstep(-.55,.75,R.y));float g=dot(c.rgb,vec3(.3,.55,.15));c.rgb=mix(c.rgb,e*(.42+.85*g),vK.y*.42);}
      vec3 r=lit(c.rgb,n,vW,fin?.05:k==4.?1.1:uGl,fin?.75:0.);gl_FragColor=vec4(r,fin?mix(.32,.98,c.a):1.);}`;

  /* ---------- Steine, Kiesel, Wasserpflanzen ---------- */
  function rockGeo(seed, det) {
    const G = new X.IcosahedronGeometry(1, det), p = G.attributes.position, r = rng(seed), D = Array.from({length: 7}, () => { const a = r() * TAU, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); return [q * Math.cos(a), z, q * Math.sin(a), .72 + r() * .3]; }), w = Array.from({length: 4}, () => [r() * 4 + 1.5, r() * 4 + 1.5, r() * 4 + 1.5, r() * 9]);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1; D.forEach(d => { const e = x * d[0] + y * d[1] + z * d[2]; if (e > d[3]) k = Math.min(k, mix(1, d[3] / e, .8)); }); w.forEach(([a, b, c, o], j) => { k += .035 / (1 + j * .5) * Math.sin(x * a + y * b + z * c + o); }); p.setXYZ(i, x * k, y * k, z * k); }
    G.computeVertexNormals(); /* Icosaeder ohne gemeinsame Ecken: Normalen über die Lage mitteln */
    const N = G.attributes.normal, M = new Map(), key = i => Math.round(p.getX(i) * 500) + "," + Math.round(p.getY(i) * 500) + "," + Math.round(p.getZ(i) * 500); for (let i = 0; i < p.count; i++) { const k = key(i), v = M.get(k) || [0, 0, 0]; v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); M.set(k, v); } for (let i = 0; i < p.count; i++) { const v = M.get(key(i)), l = Math.hypot(...v) || 1; N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } return G;
  }
  const RV = `varying vec3 vN,vW,vO,vC;void main(){mat4 M=modelMatrix*instanceMatrix;vec4 w=M*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(M)*normal);vO=position*2.+instanceMatrix[3].xyz*3.;vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const RF = GL + LIT + `varying vec3 vN,vW,vO,vC;void main(){vec3 n=normalize(vN),a=abs(n);a/=a.x+a.y+a.z;vec4 q=texture2D(tN,vO.yz*.31)*a.x+texture2D(tN,vO.xz*.31)*a.y+texture2D(tN,vO.xy*.31)*a.z,f=texture2D(tN,vO.yz*1.7)*a.x+texture2D(tN,vO.xz*1.7)*a.y+texture2D(tN,vO.xy*1.7)*a.z;
    vec3 c=vC*(.62+.62*q.b)*(.78+.5*f.b);c=mix(c,vec3(.34,.37,.15)*(.6+.8*f.b),smoothstep(.36,.74,n.y*.65+q.b*.5)*.45);n=normalize(n+vec3(f.r-.5,0.,f.g-.5)*.9);float ao=smoothstep(-uD-.012,-uD+.035,vW.y);c*=mix(.50,1.12,ao);gl_FragColor=vec4(lit(c,n,vW,.06,0.),1.);}`;
  const WV = GL + `varying vec3 vN,vW;varying float vH,vK;attribute vec4 aB;/* Fuß x, z, Länge, Zufall */ void main(){float h=uv.y,L=aB.z,s=clamp(uFlow*1.5,.15,1.),a=1.25*s*(1.-exp(-h*2.6))+.16*sin(t*(1.1+uFlow*1.6)+aB.w*20.-h*3.4)*h;
      float x=L*(h*sin(a*.8)),y=L*h*cos(a*.8);float w=(uv.x-.5)*.020*(1.-h*.75)*(.8+aB.w*.5);vec3 p=vec3(aB.x+x+w*cos(a),-uD+y,aB.y+.05*sin(aB.w*40.+h*4.+t*.8)*h+w*.6);vW=p;vN=normalize(vec3(-.3,.5,.8));vH=h;vK=aB.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const WF = GL + LIT + `varying vec3 vN,vW;varying float vH,vK;void main(){vec3 c=mix(vec3(.10,.20,.06),mix(vec3(.30,.48,.13),vec3(.42,.50,.16),vK),vH);gl_FragColor=vec4(lit(c,vN,vW,.10,1.),1.);}`;
  /* Schwebteilchen als kurze Striche: unten langsam, oben schnell */
  const PV = GL + `attribute vec4 aB;varying float vA;varying vec3 vW;varying vec2 vQ;void main(){float y=-uD*aB.y,u=uFlow*(.42+.58*pow(1.-aB.y,.6)),w=uHW*2.6,x=mod(aB.x*w+u*t*(.95+aB.w*.1),w)-w*.5;float sz=mix(.0022,.0050,aB.w),ln=sz+u*.034;vec3 p=vec3(x+position.x*ln,y+.02*sin(t*.7+aB.w*30.)+position.y*sz,-aB.z*1.7);vW=p;vQ=position.xy;vA=.30+.5*aB.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const PF = GL + `varying float vA;varying vec3 vW;varying vec2 vQ;void main(){float a=vA*(1.-smoothstep(.3,1.,length(vQ)))*exp(-glass(vW)*.5);gl_FragColor=vec4(vec3(.93,.97,.86),a);}`;
  /* Bilder (Fliegen), Schatten, Schnur */
  const SV = `varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  /* uSoft: weiches Material (Marabou, Fell) am Bild: ab x weich, Ende des Hakens, Mittellinie, Hakenlinie; uMv: Aufgehen, Ausschlag, Phase, Rand um das Bild */
  const SF = GL + `varying vec2 vU;varying vec3 vW;uniform sampler2D tS;uniform float uA;uniform vec4 uSoft,uMv;void main(){vec2 u=vU;
    if(uMv.w>1.){u=(u-.5)*uMv.w+.5;float s=smoothstep(uSoft.x,1.,u.x),k=1.-(1.-smoothstep(uSoft.y-.05,uSoft.y+.05,u.x))*smoothstep(uSoft.w+.05,uSoft.w-.05,u.y);s*=k;
      float w=uMv.y*(s*s*.75+s*.25)*sin(u.x*6.5-uMv.z)+uMv.y*.35*s*sin(u.x*15.-uMv.z*1.7);u.y=uSoft.z+(u.y-uSoft.z-w)/(1.+uMv.x*s);u.x+=.04*s*uMv.x*step(0.,uMv.x);
      if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;}
    vec4 c=texture2D(tS,u,-.6);if(c.a<.02)discard;vec3 r=c.rgb/max(c.a,.001);if(vW.y<0.){r*=.92+.4*caus(vW.xz+vW.y*.4);r=mix(r,wc(vW.y),.06);}gl_FragColor=vec4(r,c.a*uA);}`;
  const BF = `varying vec2 vU;varying vec3 vW;uniform float uA;void main(){float d=length(vU-.5)*2.;gl_FragColor=vec4(.02,.05,.04,uA*pow(max(1.-d,0.),1.4));}`;
  const CF = GL + `varying vec2 vU;varying vec3 vW;uniform vec3 uC;uniform float uA;void main(){float e=abs(vU.y-.5)*2.;vec3 c=uC*(1.12-.45*e);if(vW.y<0.)c=mix(c,wc(vW.y),.18);gl_FragColor=vec4(c,uA*(1.-smoothstep(.72,1.,e)));}`;

  /* ---------- Bühne ---------- */
  let S = null, V = null, raf = 0, last = 0, job = null, lost = 0, lostAt = -1e9, wake = 0, turn = 0;
  const mat = (vs, fs, un, o) => new X.ShaderMaterial(Object.assign({vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({}, U, un || {}), extensions: {derivatives: true}}, o || {}));
  function init() {
    if (S) return S;
    const ren = new X.WebGLRenderer({antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false}), sc = new X.Scene(), cam = new X.PerspectiveCamera(45, 1, .05, 60);
    ren.sortObjects = true; ren.domElement.className = "uw-cv"; ren.domElement.setAttribute("role", "img"); U.tN.value = noise();
    /* Grafikspeicher verloren (Ruhezustand, Treiber, zu viele Fenster): alles verwerfen und neu aufbauen, bei Wiederholung mit längerer Pause */
    ren.domElement.addEventListener("webglcontextlost", () => {
      if (!S || S.ren !== ren) return; S = null; job = null; cancelAnimationFrame(raf); raf = 0; ren.dispose(); ren.domElement.remove(); const now = performance.now(); lost = now - lostAt < 60000 ? lost + 1 : 0; lostAt = now;
      if (V) { V.W = 0; V.up = false; V.box.classList.remove("on"); clearTimeout(wake); wake = setTimeout(() => { if (V && !document.hidden) V.go(); }, 400 * 2 ** Math.min(6, lost)); }
    });
    const rect = {value: new X.Vector4()}, q = new X.PlaneGeometry(2, 2), bg = new X.Mesh(q, mat(VS2, BG, {uRect: rect}, {depthWrite: false, depthTest: false})), ln = new X.Mesh(q, mat(VS2, LINE, {uRect: rect}, {transparent: true, depthWrite: false, depthTest: false}));
    [bg, ln].forEach(m => { m.frustumCulled = false; }); bg.renderOrder = -10; ln.renderOrder = 50; sc.add(bg, ln);
    S = {ren, sc, cam, rect, bg, ln, set: new X.Group(), kin: {}, tex: {}, rock: [3, 4, 5, 6].map(i => rockGeo(i * 131, 5)), peb: [1, 2, 3].map(i => rockGeo(i * 97, 2)), dpr: Math.min(2, window.devicePixelRatio || 1), max: Math.min(2, window.devicePixelRatio || 1), slow: 0, fast: 0, falls: 0, W: 0, H: 0};
    sc.add(S.set); return S;
  }
  /* Bilder einmal laden */
  const ready = () => job || (job = Promise.all(["kies", "berge", "baum", "gras"].map(n => img(photo("ufer_" + n + ".webp")))).then(([k, b, t, g]) => { init(); const T = new X.Texture(k); T.wrapS = T.wrapT = X.RepeatWrapping; T.generateMipmaps = true; T.minFilter = X.LinearMipmapLinearFilter; T.anisotropy = S.ren.capabilities.getMaxAnisotropy(); T.needsUpdate = true; U.tK.value = T; U.tP.value = shore(b, t, g); }).catch(e => { job = null; throw e; }));

  const drop = g => { while (g.children.length) { const c = g.children[0]; g.remove(c); if (c.userData.own) c.geometry.dispose(); if (c.material && c.material.dispose) c.material.dispose(); } };
  const none = new X.BufferGeometry();
  /* Flussgrund für diesen Abschnitt: große Steine (o.stones: [x-Anteil, z, Größe]), Kiesel, Pflanzen, Teilchen */
  function bed(v) {
    const g = S.set, o = v.o, r = rng(o.seed || 21); drop(g); const HW = v.W / 2, D = v.D, m4 = new X.Matrix4(), q = new X.Quaternion(), e = new X.Euler(), c3 = new X.Color(), PAL = ["#8a8478", "#6f7370", "#9a8f7a", "#77695a", "#a39d92", "#5f625f", "#8f7a62"];
    const put = (geo, L) => { if (!L.length) return; const m = new X.InstancedMesh(geo, mat(RV, RF), L.length); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; L.forEach((s, i) => { e.set(s[4], s[5], s[6]); q.setFromEuler(e); m4.compose(new X.Vector3(s[0], s[1], s[2]), q, new X.Vector3(...s[3])); m.setMatrixAt(i, m4); m.setColorAt(i, c3.set(s[7])); }); g.add(m); };
    const big = (o.stones || []).map(([x, z, R], i) => [x * HW, -D + R * .30, z, [R * (1.05 + r() * .3), R * (.70 + r() * .15), R * (.9 + r() * .2)], r() * .4 - .2, r() * TAU, r() * .4 - .2, PAL[(i * 3 + 1) % 7]]);
    S.rock.forEach((geo, k) => put(geo, big.filter((_, i) => i % 4 === k)));
    const small = []; for (let i = 0; i < 150; i++) { const z = -Math.pow(r(), 1.5) * 2.2 - .01, R = .009 + Math.pow(r(), 3) * .042, x = (r() * 2 - 1) * (HW * 1.15 - z * .5); small.push([x, -D + R * .22, z, [R * (1 + r() * .5), R * (.5 + r() * .3), R * (.8 + r() * .4)], r() * .5 - .25, r() * TAU, r() * .5 - .25, PAL[Math.floor(r() * 7)]]); }
    S.peb.forEach((geo, k) => put(geo, small.filter((_, i) => i % 3 === k)));
    const sh = new X.PlaneGeometry(1, 1); sh.rotateX(-PI / 2); big.forEach(b => { const m = new X.Mesh(sh, mat(SV, BF, {uA: {value: .75}}, {transparent: true, depthWrite: false})); m.position.set(b[0] + b[3][0] * .15, -D + .012, b[2]); m.scale.set(b[3][0] * 3.1, 1, b[3][2] * 2.9); m.renderOrder = 1; g.add(m); });
    const n = o.weed || 0; if (n) { const G = new X.InstancedBufferGeometry(), pl = new X.PlaneGeometry(1, 1, 1, 14); G.index = pl.index; G.setAttribute("position", pl.attributes.position); G.setAttribute("uv", pl.attributes.uv); const B = [], cl = Array.from({length: Math.ceil(n / 26)}, () => { const x = r() * 2 - 1, z = -.25 - r() * 1.5; /* vorne nur am Rand, damit der Fisch frei steht */ return [(z > -.85 ? Math.sign(x) * (.66 + Math.abs(x) * .4) : x * 1.1) * HW, z]; }); for (let i = 0; i < n; i++) { const c = cl[i % cl.length]; B.push(c[0] + (r() - .5) * .22, c[1] + (r() - .5) * .16, Math.min(D * .62, .20 + r() * .42), r()); } G.setAttribute("aB", new X.InstancedBufferAttribute(new Float32Array(B), 4)); G.instanceCount = n; const m = new X.Mesh(G, mat(WV, WF, null, {side: X.DoubleSide})); m.frustumCulled = false; m.userData.own = 1; g.add(m); }
    { const G = new X.InstancedBufferGeometry(), pl = new X.PlaneGeometry(2, 2); G.index = pl.index; G.setAttribute("position", pl.attributes.position); const B = [], k = 190; for (let i = 0; i < k; i++) B.push(r(), .03 + r() * .94, r(), r()); G.setAttribute("aB", new X.InstancedBufferAttribute(new Float32Array(B), 4)); G.instanceCount = k; const m = new X.Mesh(G, mat(PV, PF, null, {transparent: true, depthWrite: false})); m.frustumCulled = false; m.userData.own = 1; m.renderOrder = 4; g.add(m); }
    v.fish = (o.fish || []).map(f => { const un = {tS: {value: null}, uAmp: {value: .02}, uPh: {value: r() * 9}, uMo: {value: 0}, uFlap: {value: 1}, uArc: {value: 0}, uGl: {value: GLOSS[f.sp]}, uJaw: {value: new X.Vector2()}};
      const m = new X.Mesh(none, mat(FV, FF, un, {side: X.DoubleSide, transparent: true})); m.frustumCulled = false; m.renderOrder = 2; g.add(m); const s = new X.Mesh(sh, mat(SV, BF, {uA: {value: .5}}, {transparent: true, depthWrite: false})); s.renderOrder = 1; g.add(s);
      const it = Object.assign({x: 0, y: -D * .7, z: -.5, L: .35, yaw: 0, pit: 0, amp: 1, mo: 0, hz: 1.6, m, un, sh: s, ok: false}, f), wear = q => { m.geometry = q.geo; un.tS.value = q.tex; un.uJaw.value.copy(q.geo.jaw); it.ok = true; };
      /* noch nicht geladen: der Fisch erscheint, sobald Netz und Haut da sind; ohne Empfang noch ein paar Mal versuchen */
      const have = S.kin[f.sp] && S.kin[f.sp].q, need = n => kin(f.sp).then(q => { if (!v.fish.includes(it)) return; wear(q); if (V === v && !v.run) kick(); }, () => { if (n < 6) setTimeout(() => { if (S && v.fish.includes(it)) need(n + 1); }, 3000 * 2 ** n); }); if (have) wear(have); else setTimeout(need, 0, 0);
      return it; });
    v.spr = {}; (o.sprites || []).forEach(s => { const un = {tS: {value: null}, uA: {value: 1}, uSoft: {value: new X.Vector4(...(s.soft || [2, 2, .5, 0]))}, uMv: {value: new X.Vector4(0, 0, 0, s.soft ? 1.4 : 1)}}, m = new X.Mesh(new X.PlaneGeometry(1, 1), mat(SV, SF, un, {transparent: true, depthWrite: false, side: X.DoubleSide})); m.userData.own = 1; m.visible = false; m.renderOrder = s.order || 6; g.add(m); const it = Object.assign({x: 0, y: 0, z: -.12, w: .16, rot: 0, a: 1, on: true, m, un, ar: 1}, s); v.spr[s.id] = it;
      /* angehalten folgt kein weiteres Bild von selbst: nach dem Laden einmal zeichnen. Schlägt es fehl, noch ein paar Mal versuchen, solange die Szene steht */
      const need = n => tex(s.src).then(T => { un.tS.value = T; it.ar = T.image.height / T.image.width; it.ok = true; if (V === v && !v.run) kick(); }, () => { if (n < 6) setTimeout(() => { if (S && v.spr[s.id] === it) need(n + 1); }, 3000 * 2 ** n); }); need(0); });
    v.lines = [];
  }
  const tex = src => { const M = S.tex; return M[src] || (M[src] = img(src).then(i => { const T = new X.Texture(i); T.premultiplyAlpha = true; T.generateMipmaps = true; T.minFilter = X.LinearMipmapLinearFilter; T.anisotropy = 4; T.needsUpdate = true; return T; }).catch(e => { delete M[src]; throw e; })); };
  /* Schnur k durch Punkte [x, y, z], Breite in Bildpunkten */
  function line(v, k, pts, w, c, a) {
    let L = v.lines[k]; const N = 64;
    if (!L) { const G = new X.BufferGeometry(), ix = [], uv = []; G.setAttribute("position", new X.BufferAttribute(new Float32Array(N * 6), 3)); for (let i = 0; i < N; i++) { uv.push(i / N, 0, i / N, 1); if (i < N - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } G.setAttribute("uv", new X.Float32BufferAttribute(uv, 2)); G.setIndex(ix); const m = new X.Mesh(G, mat(SV, CF, {uC: {value: new X.Vector3()}, uA: {value: 1}}, {transparent: true, depthWrite: false, side: X.DoubleSide})); m.frustumCulled = false; m.userData.own = 1; m.renderOrder = 5; S.set.add(m); L = v.lines[k] = {m, G}; }
    L.m.visible = !!pts && pts.length > 1; if (!L.m.visible) return; L.m.material.uniforms.uC.value.set(...col(c || "#e9efe2")); L.m.material.uniforms.uA.value = a == null ? 1 : a;
    const cr = new X.CatmullRomCurve3(pts.map(p => new X.Vector3(p[0], p[1], p[2] == null ? -.1 : p[2])), false, "centripetal"), P = L.G.attributes.position, h = (w || 1.6) * v.px / 2; const Q = Array.from({length: N}, (_, i) => cr.getPoint(i / (N - 1)));
    for (let i = 0; i < N; i++) { const a0 = Q[Math.max(0, i - 1)], b0 = Q[Math.min(N - 1, i + 1)], dx = b0.x - a0.x, dy = b0.y - a0.y, l = Math.hypot(dx, dy) || 1, p = Q[i]; P.setXYZ(i * 2, p.x - dy / l * h, p.y + dx / l * h, p.z); P.setXYZ(i * 2 + 1, p.x + dy / l * h, p.y - dx / l * h, p.z); } P.needsUpdate = true;
  }
  /* Ausschnitt: Höhe aus Luft, Tiefe und Grundstreifen, Breite aus dem Rahmen. o.top = Anteil oben für ein zweites Bild derselben Szene (steigen.js), gezeichnet von o.over */
  function frameIt(v) {
    const w = v.box.clientWidth, h0 = v.box.clientHeight; if (!w || !h0) return false; const o = v.o, h = v.hb = Math.round(h0 * (1 - (o.top || 0))), A = o.air, B = o.foot == null ? .10 * o.D + .03 : o.foot, H = A + o.D + B, W = H * w / h;
    if (S.W !== w || S.H !== h0 || S.pr !== S.dpr) { S.ren.setPixelRatio(S.dpr); S.ren.setSize(w, h0, false); S.W = w; S.H = h0; S.pr = S.dpr; }
    v.H = H; v.px = H / h; v.y1 = A; v.y0 = -o.D - B; if (Math.abs((v.W || 0) - W) > .001 || v.D !== o.D) { v.W = W; v.D = o.D; bed(v); v.nb = true; }
    const d = H * 1.18, cy = -o.D * .20, n = .05, c = S.cam; U.uCam.value.set(0, cy, d); S.rect.value.set(-W / 2, v.y0, W / 2, v.y1); c.position.set(0, cy, d); c.rotation.set(0, 0, 0); c.updateMatrixWorld(); c.near = n; c.far = 60;
    c.projectionMatrix.makePerspective(-W / 2 * n / d, W / 2 * n / d, (v.y1 - cy) * n / d, (v.y0 - cy) * n / d, n, 60); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    U.uD.value = o.D; U.uFlow.value = o.flow; U.uRough.value = o.rough; U.uMurk.value = o.murk == null ? .30 : o.murk; U.uLit.value = o.lit == null ? 1 : o.lit; U.uWa.value.set(...col(o.wa || "#8fb8a4")); U.uWb.value.set(...col(o.wb || "#24504a")); U.uHW.value = W / 2; c.matrixWorldInverse.copy(c.matrixWorld).invert(); if (v.nb) { v.nb = false; if (o.build) o.build(v); } return true;
  }
  function paint(v, t, dt) {
    if (!frameIt(v)) return; U.t.value = t; v.t = t; v.rings.forEach(r => { r.age += dt; });
    if (v.o.frame) v.o.frame(v, t, dt);
    v.rings.forEach((r, i) => U.uRing.value[i].set(r.x, r.age, r.a, 0)); U.uMound.value.set(...(v.mound || [0, 1, 0]));
    v.fish.forEach(f => { const m = f.m; f.un.uPh.value += dt * TAU * f.hz; f.un.uAmp.value = .034 * f.amp; f.un.uMo.value = f.mo; f.un.uArc.value = f.arc || 0; m.visible = f.ok && f.on !== false; m.position.set(f.x, f.y, f.z); m.rotation.set(0, f.yaw, -f.pit, "YXZ"); m.scale.setScalar(f.L / 1.18); const h = f.y + v.D; f.sh.visible = m.visible; f.sh.position.set(f.x + h * .22, -v.D + .014, f.z); f.sh.scale.set(f.L * 1.25, 1, f.L * .5); f.sh.material.uniforms.uA.value = .55 * Math.exp(-h * 2.4); });
    for (const k in v.spr) { const s = v.spr[k]; s.m.visible = !!(s.on && s.ok && s.a > .01); if (!s.m.visible) continue; s.m.position.set(s.x, s.y, s.z); s.m.rotation.set(0, s.flip ? PI : 0, s.flip ? -s.rot : s.rot); const q = s.soft ? 1.4 : 1; s.m.scale.set(s.w * q, s.w * s.ar * q * (s.inv ? -1 : 1), 1); s.un.uA.value = s.a; if (s.soft) { const m = s.un.uMv.value; m.x = s.flare || 0; m.y = s.amp || 0; m.z = s.ph || 0; } }
    const R = S.ren; if (!v.o.top) { R.setViewport(0, 0, S.W, S.H); R.render(S.sc, S.cam); return; }
    R.setScissorTest(true); R.setViewport(0, 0, S.W, v.hb); R.setScissor(0, 0, S.W, v.hb); R.render(S.sc, S.cam); R.setViewport(0, v.hb, S.W, S.H - v.hb); R.setScissor(0, v.hb, S.W, S.H - v.hb); v.o.over(v, R, t, dt); R.setScissorTest(false);
  }
  const vis = v => v && v.box.isConnected && v.seen && !document.hidden && v.box.clientWidth > 0;
  function tick(now) {
    raf = 0; const v = V; if (!v || !S) return; if (!vis(v)) { last = 0; return; }
    const dt = last ? Math.min(.05, (now - last) / 1000) : .016, raw = last ? now - last : 16; last = now;
    if (S.ren.domElement.parentNode !== v.box) v.box.prepend(S.ren.domElement);
    const d = v.run ? dt * (v.rate || 1) : 0; v.time += d; paint(v, v.time, d); if (v.still) { v.still.remove(); v.still = null; } if (!v.up) { v.up = true; v.box.classList.add("on"); if (v.o.ready) v.o.ready(v); if (all.length > 1) setTimeout(choose, 80); }
    /* zu langsam: Auflösung senken; läuft es wieder flüssig, zurück nach oben, nach jedem Rückfall mit doppelter Wartezeit. 30 Bilder je Sekunde gelten als flüssig (Stromsparmodus) */
    if (v.run) {
      S.slow = raw > 40 ? S.slow + 1 : Math.max(0, S.slow - .25); S.fast = raw < 37 ? S.fast + 1 : Math.max(0, S.fast - 4);
      if (S.slow > 24 && S.dpr > .8) { S.dpr = Math.max(.8, S.dpr * .75); S.slow = S.fast = 0; S.falls++; }
      else if (S.dpr < S.max && S.fast > 150 * 2 ** S.falls) { S.dpr = Math.min(S.max, S.dpr / .75); S.fast = 0; }
    }
    if (v.run) kick();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  /* Es gibt nur eine Zeichenfläche. Stehen zwei Bühnen zugleich im Bild, läuft die, von der mehr zu sehen ist; die andere behält ihr letztes Bild */
  const all = [], area = v => v && v.seen && v.box.isConnected ? 1 + (v.vis || 0) : 0;
  function choose() { const b = all.reduce((a, v) => area(v) > area(a) ? v : a, null); if (!b) return; const n = V && all.find(v => v !== V && !v.up && area(v)); /* noch nie gezeichnet: ein Bild lang vor, danach entscheidet wieder die Größe */ if (n) { n.go(); return; } if (b === V) { last = 0; kick(); } else if (area(b) > area(V) * 1.15) b.go(); else if (V && area(V)) { last = 0; kick(); } }
  function freeze(v) { if (!S || !v || !v.up || v.still || !v.box.clientWidth || !v.box.isConnected || S.ren.domElement.parentNode !== v.box) return; paint(v, v.time, 0); const c = document.createElement("canvas"), d = S.ren.domElement; c.width = d.width; c.height = d.height; c.getContext("2d").drawImage(d, 0, 0); c.className = "uw-cv"; c.setAttribute("aria-hidden", "true"); v.box.prepend(v.still = c); }
  document.addEventListener("visibilitychange", () => { last = 0; if (!V || document.hidden) return; if (S) kick(); else V.go(); });
  function view(box, o) {
    const v = {box, o: Object.assign({D: 1, air: .4, flow: .4, rough: .012}, o), fish: [], spr: {}, lines: [], time: o.t0 || 3, run: !RM.matches, seen: false, vis: 0, rings: [0, 1, 2].map(() => ({x: 0, age: 99, a: 0})), nr: 0};
    v.set = n => { const keep = v.o.D === n.D && !n.fresh; Object.assign(v.o, n); if (!keep || n.fresh) v.W = 0; kick(); };
    v.play = p => { v.run = p; last = 0; kick(); }; v.kick = kick; v.paint = dt => { if (S && V === v) paint(v, v.time += dt, dt); return S && S.ren.domElement; };
    v.ring = (x, a) => { v.rings[v.nr] = {x, age: 0, a: a || .012}; v.nr = (v.nr + 1) % 3; };
    v.line = (k, pts, w, c, a) => line(v, k, pts, w, c, a);
    v.wave = x => { const f = v.o.flow * v.time; return Math.sin((x - f) * 5.1) * v.o.rough * .22 + Math.sin((x - f) * 11.3 + 1) * v.o.rough * .12; };
    /* Weltpunkt → Bildpunkt im Rahmen */
    v.project = p => { if (!S) return [-99, -99]; const q = new X.Vector3(p[0], p[1], p[2] || 0).applyMatrix4(S.cam.matrixWorldInverse).applyMatrix4(S.cam.projectionMatrix); return [(q.x + 1) / 2 * v.box.clientWidth, v.box.clientHeight - (q.y + 1) / 2 * v.hb]; };
    v.go = () => { clearTimeout(wake); const me = ++turn; return ready().then(() => Promise.race([Promise.all((v.o.fish || []).map(f => kin(f.sp))).catch(() => {}), new Promise(r => setTimeout(r, 4000))])).then(() => { if (me !== turn) return; if (V && V !== v) freeze(V); V = v; v.W = 0; last = 0; v.box.classList.remove("flat"); S.ren.domElement.setAttribute("aria-label", v.o.label || ""); kick(); }, () => { v.box.classList.add("flat"); wake = setTimeout(() => { if (v.box.isConnected) v.go(); }, 8000); }); };
    if ("IntersectionObserver" in window) { all.push(v); new IntersectionObserver(es => { const q = es[es.length - 1]; v.seen = q.isIntersecting; v.vis = q.intersectionRect.width * q.intersectionRect.height; choose(); }, {rootMargin: "60px", threshold: [0, .15, .3, .45, .6, .75, .9, 1]}).observe(box); } else { v.seen = true; v.go(); }
    if ("ResizeObserver" in window) new ResizeObserver(() => { if (V === v) kick(); }).observe(box);
    return v;
  }
  /* für eigene Körper in der Bühne (Kescher, Hände) und den Fisch am Angler (cast3d.js) */
  const solid = (hex, o) => mat(`varying vec3 vN,vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`, GL + LIT + `varying vec3 vN,vW;uniform vec3 uC;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(lit(uC,n,vW,.10,0.),1.);}`, {uC: {value: new X.Vector3(...col(hex))}}, Object.assign({side: X.DoubleSide}, o));
  const fish = sp => ready().then(() => kin(sp));
  return {parts: {U, GL, LIT, FV, SV, SF, mat, kin, tex, col, rng, HEAD}, supported, view, ready, solid, fish, SPECIES: Object.keys(GLOSS), ease, mix, clamp, get state() { return {S, V, lost}; }};
})();
