"use strict";
/* Unterwasser-Bühne in 3D (three.js, erst bei Bedarf geladen): Schnitt durch den Fluss vom Grund bis über die Oberfläche.
   Eine Bühne für „Fischarten“, „Lebenszyklen“ und „Technik nach Stadium“; sie wandert in den Rahmen, der gerade gezeigt wird.
   Welt in Metern: x mit der Strömung nach rechts, y nach oben (0 = Oberfläche, -D = Grund), z vom Betrachter weg negativ (0 = Schnittfläche).
   Fische schauen nach links, gegen die Strömung. Fische sind gerechnete Körper mit gemalter Haut, Kies und Bäume kommen aus fotos/ufer_*.webp,
   Fliegen sind freigestellte Bilder aus dem Baukasten (fliegen/uw_*.webp, build/fliegen_bilder.html).
   o.bed = [[x-Anteil, Höhe über dem tiefsten Punkt], …] macht aus dem ebenen Grund ein Längsprofil (Gumpen); v.bed(x) = Höhe des Grunds an der Stelle x.
   UW.view(box, o) → {fish, spr, set(o), project(p), ring(x, a), line(punkte), box, W} · o.frame(v, t, dt) bewegt alles */
window.UW = (function () {
  const X = window.THREE, PI = Math.PI, TAU = PI * 2, RM = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, col = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  let ok = null;
  const supported = () => { if (ok == null) { const g = document.createElement("canvas").getContext("webgl2"); ok = !!g; const x = g && g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } return ok; };

  /* ---------- Gemeinsame Formeln ---------- */
  const U = {t: {value: 0}, uD: {value: 1}, uFlow: {value: 0.4}, uRough: {value: 0.01}, uMurk: {value: 0.32}, uCam: {value: new X.Vector3()}, uWa: {value: new X.Vector3()}, uWb: {value: new X.Vector3()}, uRing: {value: [0, 1, 2].map(() => new X.Vector4(0, 99, 0, 0))}, tN: {value: null}, tK: {value: null}, tP: {value: null}, uHW: {value: 2}, uLit: {value: 1}, uAir: {value: new X.Vector4(1, 1, 1, 0)}, uBn: {value: 0}, uBed: {value: Array.from({length: 10}, () => new X.Vector2())}};
  const GL = `
    uniform float t,uD,uFlow,uRough,uMurk,uHW,uLit;uniform vec3 uCam,uWa,uWb;uniform vec4 uRing[3];uniform sampler2D tN;
    /* Wellen: treiben mit der Strömung; dazu Ringe, wo ein Fisch steigt (x, Alter, Stärke) */
    float wav(float x,float z){float f=uFlow*t;return((texture2D(tN,vec2((x-f)*.21,z*.19+t*.017)).b-.5)*1.5+(texture2D(tN,vec2((x-f*1.06)*.83,z*.71-t*.03)).b-.5)*.62)*uRough;}
    float ring(float x){float s=0.;for(int i=0;i<3;i++){vec4 r=uRing[i];float a=r.y,d=abs(x-r.x-uFlow*a*.8);s+=r.z*exp(-a*1.5)*cos((d-a*.42)*34.)*exp(-pow((d-a*.42)/.11,2.));}return s;}
    /* Längsprofil des Grunds: Höhe über -uD, glatt zwischen den Stützpunkten */
    uniform float uBn;uniform vec2 uBed[10];
    float bd(float x){if(uBn<.5)return 0.;float y=uBed[0].y;for(int i=0;i<9;i++){if(float(i)+1.5>uBn)break;vec2 a=uBed[i],b=uBed[i+1];y=mix(y,b.y,smoothstep(a.x,b.x,x));}return y;}
    vec3 wc(float y){float d=clamp(-y/max(uD,.6),0.,1.);return mix(uWa,uWb,smoothstep(-.06,1.,d));}
    float caus(vec2 q){float a=texture2D(tN,q*.62+vec2(t*.021,t*.013)).a,b=texture2D(tN,q*.55+vec2(-t*.017,t*.019)+.37).a;return pow(min(a,b)*1.28,2.6);}
    float glass(vec3 p){return length(p-uCam)*max(-p.z,0.)/max(uCam.z-p.z,.01);}
    vec3 dim(vec3 c,vec3 p,float L){return c*exp(-(L*.75+max(-p.y,0.)*.30)*vec3(.44,.12,.20));}
    vec3 murk(vec3 c,vec3 p,float L){return mix(dim(c,p,L),wc(p.y),1.-exp(-L*uMurk));}`;
  const VS2 = `varying vec2 vP;uniform vec4 uRect;void main(){vP=mix(uRect.xy,uRect.zw,position.xy*.5+.5);gl_Position=vec4(position.xy,.9999,1.);}`;
  const BG = GL + `
    varying vec2 vP;uniform sampler2D tK,tP;uniform vec4 uAir;
    vec3 stones(vec2 q){float m=smoothstep(.35,.65,texture2D(tN,q*.11).b);vec3 a=texture2D(tK,q*.92).rgb,b=texture2D(tK,mat2(.8,.6,-.6,.8)*q*.71+.31).rgb;return mix(a,b,m);}
    void main(){float h=wav(vP.x,0.)+ring(vP.x);
      if(vP.y>h){vec3 d=vec3(vP-uCam.xy,-uCam.z);float k=9./uCam.z;vec2 q=uCam.xy+d.xy*(1.+k);vec3 c=texture2D(tP,vec2(q.x/17.+.5,clamp(q.y/6.4,.002,.998)),2.2).rgb*mix(.94,1.04,uLit);gl_FragColor=vec4(mix(c,vec3(dot(c,vec3(.3,.6,.1))),uAir.w)*uAir.rgb,1.);return;}
      float yb=-uD+bd(vP.x)+(texture2D(tN,vec2(vP.x*.9,.3)).b-.5)*.05+(texture2D(tN,vec2(vP.x*3.1,.7)).b-.5)*.03;
      if(vP.y<yb){float e=yb-vP.y;vec3 c=texture2D(tK,vP*1.35+.2).rgb;c*=(uBn>.5?mix(.74,.30,smoothstep(0.,.45,e)):mix(.72,.20,smoothstep(0.,.16,e)))*vec3(1.,.93,.80);c*=smoothstep(-.004,.012,e)*.6+.4;gl_FragColor=vec4(c,1.);return;}
      vec3 o=vec3(vP,0.),d=normalize(o-uCam),c;float K=-1.,sl=1.;
      /* Grund mit Gefälle: am Sehstrahl entlang bis zum Boden tasten, dann genau eingrenzen */
      if(uBn>.5){float a=0.,b=0.;for(int i=1;i<=30;i++){b=11.*pow(float(i)/30.,1.8);vec3 p=o+d*b;float wob=(texture2D(tN,p.xz*.35).b-.5)*.10*min(1.,b);if(p.y<-uD+bd(p.x+wob*1.6)+wob){K=b;break;}a=b;}
        if(K>0.){for(int i=0;i<6;i++){float m=(a+b)*.5;vec3 p=o+d*m;float wob=(texture2D(tN,p.xz*.35).b-.5)*.10*min(1.,m);if(p.y<-uD+bd(p.x+wob*1.6)+wob)b=m;else a=m;}K=b;float x=o.x+d.x*K,g=(bd(x+.03)-bd(x-.03))/.06;sl=clamp(dot(normalize(vec3(-g,1.,0.)),vec3(.35,.94,0.)),.25,1.);}
        else if(d.y<-.0005)K=11.;}
      else if(d.y<-.0005)K=(yb-vP.y)/d.y;
      if(K>=0.){float k=K;vec3 p=o+d*k;vec2 q=p.xz;float al=texture2D(tN,q*.23+.6).b;vec3 g=stones(q)*mix(vec3(1.),vec3(.80,.86,.52),smoothstep(.42,.74,al)*.75);
        g*=sl*(.92+uLit*(.16+1.25*caus(q*1.25)*exp(-k*.55)));float f=1.-exp(-k*uMurk);if(uBn>.5)f=max(f,pow(smoothstep(.4,6.5,k),.8));c=mix(dim(g,p,min(k,9.)),wc(vP.y),f);}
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
     Umriss je Art: [Lage von der Schnauze (0) bis zur Schwanzwurzel (1), oben, unten, halbe Breite] in Anteilen der Länge */
  const SP = {
    trout: {b: [[0, .004, -.006, .004], [.012, .020, -.022, .018], [.05, .046, -.046, .036], [.11, .068, -.068, .050], [.2, .092, -.094, .062], [.36, .114, -.114, .068], [.52, .106, -.108, .062], [.7, .078, -.078, .046], [.84, .052, -.052, .028], [.93, .044, -.044, .017], [1, .050, -.050, .010]],
      back: "#4d4526", side: "#a98a45", low: "#e0c274", belly: "#f3e6c0", eye: "#d8b45a", gl: .34, eyeS: .072, eyeV: .34, mouth: .115, tail: {l: .17, h: .135, f: .10}, dors: [.40, .56, .105, .10], adi: 1, anal: [.72, .82, .085], pel: [.52, .60, .085], pec: [.21, .135], fin: ["#8a7440", "#c9a65e"], sp: 6},
    rainbow: {b: [[0, .004, -.006, .004], [.012, .020, -.022, .018], [.05, .046, -.046, .036], [.11, .068, -.070, .050], [.2, .094, -.098, .062], [.36, .120, -.122, .068], [.52, .110, -.114, .062], [.7, .078, -.080, .045], [.84, .052, -.052, .028], [.93, .044, -.044, .017], [1, .052, -.052, .010]],
      back: "#46563f", side: "#a9b3a2", low: "#d9ddd6", belly: "#f6f6f2", eye: "#d6cfa0", gl: .62, eyeS: .070, eyeV: .34, mouth: .105, tail: {l: .18, h: .145, f: .24}, dors: [.40, .56, .105, .10], adi: 1, anal: [.72, .82, .085], pel: [.52, .60, .08], pec: [.21, .13], fin: ["#7f8b76", "#b9c0ad"], sp: 6},
    grayling: {b: [[0, .000, -.012, .004], [.012, .016, -.022, .015], [.05, .044, -.040, .031], [.11, .074, -.058, .044], [.2, .108, -.076, .056], [.32, .128, -.086, .060], [.5, .110, -.086, .054], [.7, .072, -.066, .040], [.84, .044, -.044, .025], [.93, .036, -.036, .015], [1, .042, -.042, .009]],
      back: "#5a625c", side: "#a7aeb0", low: "#cfd3d2", belly: "#f3f1ea", eye: "#cdb878", gl: .72, eyeS: .070, eyeV: .40, mouth: .048, tail: {l: .20, h: .150, f: .42}, dors: [.27, .55, .165, .185], adi: 1, anal: [.72, .82, .08], pel: [.44, .52, .10], pec: [.20, .125], fin: ["#7a6a6e", "#9c8272"], sp: 26, sc: 1},
    barbel: {b: [[0, -.030, -.046, .010], [.014, -.008, -.054, .022], [.05, .022, -.060, .036], [.11, .054, -.066, .048], [.2, .084, -.074, .060], [.34, .104, -.080, .066], [.5, .092, -.082, .062], [.7, .062, -.070, .046], [.84, .040, -.048, .030], [.93, .034, -.040, .019], [1, .040, -.044, .010]],
      back: "#5c5230", side: "#a88f50", low: "#d6bd82", belly: "#f2e8cf", eye: "#c59b45", gl: .42, eyeS: .078, eyeV: .30, mouth: .040, tail: {l: .20, h: .150, f: .50}, dors: [.38, .50, .13, .11], adi: 0, anal: [.75, .82, .115], pel: [.44, .52, .10], pec: [.20, .15], fin: ["#9a6a3a", "#c96f42"], sp: 9, sc: 2, bar: 1},
    chub: {b: [[0, .010, -.012, .010], [.012, .028, -.030, .028], [.05, .052, -.050, .046], [.11, .072, -.070, .060], [.2, .092, -.090, .070], [.36, .110, -.108, .074], [.52, .104, -.104, .068], [.7, .078, -.078, .051], [.84, .054, -.054, .033], [.93, .048, -.048, .020], [1, .054, -.054, .011]],
      back: "#48503c", side: "#a59a6c", low: "#d4c99a", belly: "#f4eed8", eye: "#d9c069", gl: .66, eyeS: .072, eyeV: .34, mouth: .100, tail: {l: .19, h: .150, f: .26}, dors: [.46, .58, .12, .115], adi: 0, anal: [.70, .81, .11], pel: [.46, .54, .10], pec: [.21, .14], fin: ["#6d5a40", "#c05a3c"], sp: 9, sc: 3},
    /* Huchen: sehr gestreckt, fast drehrund, großer flacher Kopf, Maul bis hinter das Auge, große Fettflosse */
    huchen: {b: [[0, .002, -.008, .006], [.014, .014, -.022, .022], [.06, .034, -.040, .038], [.13, .054, -.056, .050], [.22, .070, -.070, .058], [.38, .082, -.082, .062], [.54, .078, -.080, .058], [.7, .062, -.064, .044], [.84, .043, -.044, .028], [.93, .036, -.037, .016], [1, .042, -.042, .009]],
      back: "#4a4636", side: "#8f7058", low: "#c3a187", belly: "#f1e9dd", eye: "#c9ab5c", gl: .46, eyeS: .080, eyeV: .28, mouth: .135, er: .0092, hd: 1.26, tail: {l: .16, h: .125, f: .26}, dors: [.44, .55, .088, .085], adi: 1.45, anal: [.73, .81, .075], pel: [.55, .62, .070], pec: [.245, .115], fin: ["#7b6452", "#a97a62"], sp: 11},
    /* Bachsaibling: helle Schlangenlinien auf dem Rücken, rote Punkte mit blauem Hof, orange Flossen mit weißem Rand */
    char: {b: [[0, .004, -.006, .004], [.012, .020, -.022, .018], [.05, .048, -.046, .037], [.11, .072, -.070, .052], [.2, .098, -.098, .064], [.36, .122, -.122, .070], [.52, .112, -.114, .063], [.7, .080, -.080, .046], [.84, .054, -.054, .028], [.93, .046, -.046, .017], [1, .052, -.052, .010]],
      back: "#39412c", side: "#7d7c4e", low: "#b98e55", belly: "#e8a05c", eye: "#d8b45a", gl: .38, eyeS: .074, eyeV: .32, mouth: .122, tail: {l: .16, h: .135, f: .08}, dors: [.40, .54, .100, .095], adi: 1, anal: [.72, .82, .090], pel: [.52, .60, .092], pec: [.21, .140], fin: ["#6f6a42", "#d86a35"], sp: 6},
    /* Marmorierte Forelle: großer Kopf, netzartige Marmorierung, keine roten Punkte */
    marble: {b: [[0, .004, -.008, .005], [.012, .020, -.024, .021], [.05, .044, -.046, .039], [.12, .066, -.068, .053], [.22, .088, -.090, .063], [.38, .102, -.104, .067], [.54, .094, -.097, .060], [.7, .070, -.072, .045], [.84, .049, -.050, .028], [.93, .042, -.042, .017], [1, .048, -.048, .010]],
      back: "#4b4a2c", side: "#94895a", low: "#c4b482", belly: "#efe5c8", eye: "#d2ae58", gl: .38, eyeS: .078, eyeV: .30, mouth: .134, er: .0108, hd: 1.18, tail: {l: .16, h: .130, f: .05}, dors: [.42, .56, .098, .092], adi: 1.1, anal: [.72, .81, .082], pel: [.53, .60, .080], pec: [.235, .130], fin: ["#7c7144", "#b3a066"], sp: 6},
    /* Rapfen: silbern, stromlinienförmig, großes Maul bis unter das Auge, tief gegabelter Schwanz */
    asp: {b: [[0, .012, -.010, .005], [.012, .022, -.030, .018], [.05, .038, -.050, .032], [.11, .056, -.068, .043], [.2, .078, -.086, .052], [.36, .096, -.102, .056], [.52, .088, -.096, .051], [.7, .062, -.066, .037], [.84, .041, -.042, .023], [.93, .035, -.035, .014], [1, .042, -.042, .008]],
      back: "#46554f", side: "#a9b6b6", low: "#dbe0dc", belly: "#fafaf6", eye: "#d9d2a4", gl: .82, eyeS: .076, eyeV: .30, mouth: .088, er: .0108, tail: {l: .21, h: .155, f: .52}, dors: [.47, .57, .135, .115], adi: 0, anal: [.70, .82, .105], pel: [.43, .50, .090], pec: [.205, .130], fin: ["#5d6660", "#a08474"], sp: 9, sc: 1},
    /* Hecht: walzenförmig, Entenschnabel, Rücken- und Afterflosse weit hinten, helle Flecken in Reihen */
    pike: {b: [[0, -.002, -.010, .014], [.02, .008, -.018, .024], [.07, .016, -.028, .029], [.125, .026, -.040, .033], [.19, .046, -.054, .041], [.28, .062, -.066, .048], [.44, .072, -.076, .052], [.6, .071, -.074, .049], [.74, .062, -.063, .040], [.86, .042, -.042, .026], [.94, .032, -.032, .015], [1, .037, -.037, .009]],
      back: "#3c4524", side: "#6f7a38", low: "#a3a65e", belly: "#f1ecd2", eye: "#d9c25a", gl: .46, eyeS: .134, eyeV: .19, mouth: .112, er: .0112, hd: 1.62, tail: {l: .16, h: .125, f: .34}, dors: [.715, .845, .100, .062], adi: 0, anal: [.74, .85, .088], pel: [.50, .57, .078], pec: [.285, .105], fin: ["#7d6a35", "#a87a3e"], sp: 6},
    /* Beutefisch: Koppe und kleine Fische als einfache Form */
    minnow: {b: [[0, .004, -.010, .006], [.03, .034, -.034, .030], [.12, .062, -.058, .048], [.3, .086, -.080, .052], [.55, .076, -.070, .044], [.8, .044, -.040, .024], [1, .036, -.036, .010]],
      back: "#5b5a3a", side: "#a9a06e", low: "#d8d0a6", belly: "#f3efdc", eye: "#e4d48a", gl: .6, eyeS: .085, eyeV: .38, mouth: .05, tail: {l: .19, h: .13, f: .32}, dors: [.48, .58, .10, .09], adi: 0, anal: [.64, .73, .08], pel: [.46, .52, .06], pec: [.24, .10], fin: ["#8d865c", "#b7ae80"], sp: 7}
  };
  const prof = (b, s) => { let i = 0; while (i < b.length - 2 && s > b[i + 1][0]) i++; const p0 = b[Math.max(0, i - 1)], p1 = b[i], p2 = b[i + 1], p3 = b[Math.min(b.length - 1, i + 2)], h = p2[0] - p1[0], u = clamp((s - p1[0]) / h, 0, 1);
    return [1, 2, 3].map(k => { const sl = (p2[k] - p1[k]) / h, m = (a, c) => { const e = (a[k] - c[k]) / ((a[0] - c[0]) || 1); return e; }, l = i ? m(p1, p0) : sl, r = i < b.length - 2 ? m(p3, p2) : sl, lim = (x, y) => x * y <= 0 ? 0 : 2 * x * y / (x + y), m1 = i ? lim(l, sl) : sl, m2 = i < b.length - 2 ? lim(sl, r) : sl, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * h * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * h * m2; }); };
  const HEAD = .42; /* Drehpunkt: so weit hinter der Schnauze */

  /* Haut: oben der Körper abgewickelt (u = Länge, v = Rücken → Bauch), unten die Flossen (Rücken, Schwanz, übrige, Fettflosse) */
  function skin(id) {
    const S = SP[id], W = 1024, B = 384, c = document.createElement("canvas"); c.width = W; c.height = 640; const g = c.getContext("2d"), r = rng(id.length * 7919 + 13), hAt = s => { const p = prof(S.b, s); return p[0] - p[1]; }, H = W * (S.hd || 1); /* H: Kopflänge, beim Hecht deutlich größer */
    const rgba = (h, a) => { const q = col(h).map(v => Math.round(v * 255)); return `rgba(${q},${a})`; };
    let l = g.createLinearGradient(0, 0, 0, B); [[0, S.back], [.14, S.back], [.38, S.side], [.62, S.low], [.82, S.belly], [1, S.belly]].forEach(([p, h]) => l.addColorStop(p, h)); g.fillStyle = l; g.fillRect(0, 0, W, B);
    /* feine Körnung */
    for (let i = 0; i < 5200; i++) { const x = r() * W, y = r() * B, a = r(); g.fillStyle = a < .5 ? `rgba(20,18,8,${.05 + r() * .07})` : `rgba(255,250,220,${.04 + r() * .06})`; g.fillRect(x, y, 1 + r() * 3, 1 + r() * 2); }
    /* Schuppen: große mit dunklem Rand (Döbel, Barbe, Äsche), sonst nur ein Schimmer */
    const big = S.sc || 0, sw = big ? [0, 12, 15, 21][big] : 7, sh = big ? [0, 15, 19, 27][big] : 9, al = big ? [0, .24, .22, .42][big] : .07;
    for (let j = 0, y = 16; y < B - 20; y += sh * .62, j++) for (let x = H * .175 + (j % 2) * sw / 2; x < W; x += sw) { g.strokeStyle = `rgba(28,26,14,${al * (y < B * .72 ? 1 : .35)})`; g.lineWidth = big === 3 ? 2 : 1.2; g.beginPath(); g.ellipse(x, y, sw * .52, sh * .50, 0, -1.2, 1.2); g.stroke(); if (big) { g.fillStyle = `rgba(255,252,230,${al * .34})`; g.beginPath(); g.ellipse(x - sw * .1, y, sw * .24, sh * .26, 0, 0, TAU); g.fill(); } }
    /* Seitenlinie */
    g.strokeStyle = "rgba(40,34,16,.30)"; g.lineWidth = 2; g.beginPath(); g.moveTo(H * .18, B * .40); g.quadraticCurveTo(W * .35, B * .50, W, B * .50); g.stroke();
    const dot = (s, v, rad, f, k) => { const h = hAt(s); g.fillStyle = f; g.beginPath(); g.ellipse(s * W, v * B, rad * W, rad / h * B * (k || 1), r() * .8 - .4, 0, TAU); g.fill(); };
    if (id === "trout") {
      const put = []; const free = (s, v, d) => put.every(q => Math.hypot(q[0] - s, (q[1] - v) * .22) > d);
      for (let i = 0; i < 900 && put.length < 74; i++) { const s = .10 + r() * .86, v = .05 + Math.pow(r(), 1.25) * .60; if (!free(s, v, .025)) continue; put.push([s, v]); const red = v > .36 && v < .64 && s > .24 && r() < .55, q = .0052 + r() * .0036; dot(s, v, q * 1.7, "rgba(226,196,124,.34)"); dot(s, v, q * 1.32, "rgba(240,216,154,.36)"); dot(s, v, q, red ? "#b5321c" : "rgba(34,24,14,.92)"); }
      l = g.createLinearGradient(0, B * .6, 0, B * .86); l.addColorStop(0, "rgba(222,168,60,0)"); l.addColorStop(.6, "rgba(222,168,60,.34)"); l.addColorStop(1, "rgba(222,168,60,0)"); g.fillStyle = l; g.fillRect(W * .15, B * .6, W * .85, B * .26);
    }
    if (id === "rainbow") {
      l = g.createLinearGradient(0, B * .30, 0, B * .66); l.addColorStop(0, "rgba(206,74,92,0)"); l.addColorStop(.5, "rgba(206,74,92,.62)"); l.addColorStop(1, "rgba(206,74,92,0)"); g.fillStyle = l; g.fillRect(W * .08, B * .30, W * .92, B * .36);
      for (let i = 0; i < 330; i++) { const s = .05 + r() * .95, v = .03 + Math.pow(r(), 1.5) * .62; dot(s, v, .0024 + r() * .0022, "rgba(24,26,20,.86)"); }
    }
    if (id === "grayling") { l = g.createLinearGradient(0, B * .15, 0, B * .7); l.addColorStop(0, "rgba(120,96,140,0)"); l.addColorStop(.5, "rgba(134,108,150,.26)"); l.addColorStop(1, "rgba(120,140,150,0)"); g.fillStyle = l; g.fillRect(W * .16, 0, W * .84, B); for (let i = 0; i < 26; i++) dot(.20 + r() * .26, .20 + r() * .36, .0030 + r() * .0016, "rgba(26,24,26,.80)"); for (let k = 0; k < 9; k++) { g.fillStyle = "rgba(50,46,50,.10)"; g.fillRect(W * .2, B * (.16 + k * .062), W * .8, 3); } }
    const worm = (s, v, n, len, w, f) => { let x = s * W, y = v * B, a = r() * TAU; g.strokeStyle = f; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (r() - .5) * 2.2; const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len * 1.5; g.quadraticCurveTo(x + (r() - .5) * len, y + (r() - .5) * len, x1, y1); x = x1; y = y1; } g.stroke(); };
    if (id === "char") {
      l = g.createLinearGradient(0, B * .52, 0, B); l.addColorStop(0, "rgba(214,104,42,0)"); l.addColorStop(.55, "rgba(218,104,40,.50)"); l.addColorStop(.86, "rgba(226,120,58,.45)"); l.addColorStop(1, "rgba(240,214,180,.30)"); g.fillStyle = l; g.fillRect(W * .16, B * .5, W * .84, B * .5);
      for (let i = 0; i < 330; i++) worm(.10 + r() * .9, .01 + r() * .27, 3, 9, 3.2, "rgba(186,186,112,.62)");
      const put = []; for (let i = 0; i < 900 && put.length < 86; i++) { const s = .19 + r() * .78, v = .29 + r() * .36; if (!put.every(q => Math.hypot(q[0] - s, (q[1] - v) * .22) > .019)) continue; put.push([s, v]); const red = put.length % 4 === 0; if (red) { dot(s, v, .0098, "rgba(108,140,190,.72)"); dot(s, v, .0044, "#cf3a24"); } else dot(s, v, .0044 + r() * .0030, "rgba(226,208,130,.82)"); }
    }
    if (id === "marble") {
      for (let i = 0; i < 620; i++) { const v = Math.pow(r(), 1.15) * .74; worm(.05 + r() * .95, v, 4, 15, 4 + r() * 5, `rgba(52,46,24,${(.66 * (1 - v * .7)).toFixed(2)})`); }
      for (let i = 0; i < 260; i++) worm(.08 + r() * .92, .04 + r() * .60, 3, 11, 2.6, "rgba(214,202,142,.36)");
    }
    if (id === "huchen") {
      l = g.createLinearGradient(0, B * .22, 0, B * .74); l.addColorStop(0, "rgba(176,92,62,0)"); l.addColorStop(.5, "rgba(184,98,68,.40)"); l.addColorStop(1, "rgba(200,130,100,0)"); g.fillStyle = l; g.fillRect(W * .12, B * .2, W * .88, B * .56);
      for (let i = 0; i < 175; i++) { const s = .06 + r() * .92, v = .04 + Math.pow(r(), 1.35) * .56, q = 3.6 + r() * 3.6, a = r() * 1.2; g.strokeStyle = "rgba(28,22,18,.80)"; g.lineWidth = 2.6; g.beginPath(); for (const t of [a, a + 1.5]) { g.moveTo(s * W - Math.cos(t) * q, v * B - Math.sin(t) * q * 1.5); g.lineTo(s * W + Math.cos(t) * q, v * B + Math.sin(t) * q * 1.5); } g.stroke(); }
    }
    if (id === "asp") { l = g.createLinearGradient(0, B * .10, 0, B * .55); l.addColorStop(0, "rgba(96,132,142,.40)"); l.addColorStop(1, "rgba(200,214,216,0)"); g.fillStyle = l; g.fillRect(W * .15, B * .08, W * .85, B * .5); }
    if (id === "pike") {
      for (let j = 0; j < 8; j++) for (let i = 0; i < 30; i++) { const v = .07 + j * .078 + (r() - .5) * .030, s = .27 + (i + (j % 2) * .5) * .0245 + (r() - .5) * .010; if (s > .985 || r() < .08) continue; g.fillStyle = `rgba(222,220,146,${(.80 - Math.abs(j - 4) * .05).toFixed(2)})`; g.beginPath(); g.ellipse(s * W, v * B, 7.5 + r() * 3.5, 5.6 + r() * 2.4, (r() - .5) * .5, 0, TAU); g.fill(); }
      for (let i = 0; i < 26; i++) worm(.14 + r() * .11, .28 + r() * .42, 3, 9, 4, "rgba(214,212,140,.55)");
    }
    if (id === "minnow") { g.fillStyle = "rgba(48,46,26,.55)"; for (let i = 0; i < 15; i++) dot(.2 + i * .055, .44 + r() * .04, .012 + r() * .006, "rgba(48,46,26,.5)", .7); }
    /* Kopf: glatter, Kiemendeckel, Maul, Auge */
    l = g.createLinearGradient(0, 0, H * .22, 0); l.addColorStop(0, rgba(S.back, .55)); l.addColorStop(.75, rgba(S.back, .18)); l.addColorStop(1, rgba(S.back, 0)); g.fillStyle = l; g.fillRect(0, 0, H * .22, B * .52);
    l = g.createRadialGradient(H * .135, B * .55, 6, H * .135, B * .55, H * .075); l.addColorStop(0, rgba(id === "rainbow" ? "#c9606c" : S.low, .75)); l.addColorStop(1, rgba(S.low, 0)); g.fillStyle = l; g.fillRect(H * .05, B * .2, H * .17, B * .7);
    g.lineCap = "round"; const gill = (dx, a, w) => { g.strokeStyle = `rgba(30,22,10,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(H * (.158 + dx), B * .20); g.bezierCurveTo(H * (.198 + dx), B * .32, H * (.206 + dx), B * .62, H * (.150 + dx), B * .86); g.stroke(); };
    gill(.004, .16, 20); gill(0, .55, 5); g.strokeStyle = "rgba(255,246,214,.28)"; g.lineWidth = 3; g.beginPath(); g.moveTo(H * .152, B * .24); g.bezierCurveTo(H * .188, B * .36, H * .194, B * .60, H * .146, B * .82); g.stroke();
    g.strokeStyle = "rgba(40,28,14,.32)"; g.lineWidth = 3; g.beginPath(); g.moveTo(H * .118, B * .30); g.quadraticCurveTo(H * .134, B * .56, H * .116, B * .76); g.stroke();
    g.strokeStyle = "rgba(34,20,12,.85)"; g.lineWidth = 5; g.beginPath(); if (id === "barbel") { g.moveTo(W * .006, B * .86); g.quadraticCurveTo(W * .022, B * .92, W * S.mouth, B * .90); } else { g.moveTo(0, B * .50); g.quadraticCurveTo(W * S.mouth * .5, B * .56, W * S.mouth, B * (.62 + (S.mouth > .09 ? .07 : 0))); } g.stroke();
    if (S.mouth > .09) { g.strokeStyle = rgba(S.side, .8); g.lineWidth = 9; g.beginPath(); g.moveTo(W * .03, B * .49); g.quadraticCurveTo(W * .07, B * .53, W * S.mouth, B * .64); g.stroke(); }
    const eh = hAt(S.eyeS), ex = S.eyeS * W, ey = S.eyeV * B, er = (id === "minnow" ? .019 : id === "grayling" ? .0145 : S.er || .0128) * W, ek = B / eh / W, eye = (k, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(ex, ey, er * k, er * k * ek, 0, 0, TAU); g.fill(); };
    eye(1.22, "rgba(30,24,14,.55)"); eye(1.04, S.eye); l = g.createRadialGradient(ex, ey, 1, ex, ey, er); l.addColorStop(.5, "rgba(60,40,12,.55)"); l.addColorStop(1, "rgba(60,40,12,0)"); eye(1, l); eye(.52, "#0b0b0c"); g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.ellipse(ex - er * .2, ey - er * .26 * ek, er * .15, er * .15 * ek, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(24,18,10,.7)"; g.beginPath(); g.ellipse(W * S.eyeS * .42, B * (S.eyeV + .02), 5, 7, 0, 0, TAU); g.fill();
    /* Flossen: u quer zu den Strahlen, v vom Ansatz (0) zum Rand (1) */
    const cell = (k, f) => { g.save(); g.beginPath(); g.rect(k * 256, B, 256, 256); g.clip(); g.translate(k * 256, B); g.clearRect(0, 0, 256, 256); f(); g.restore(); };
    const web = (a, b, n, al) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, rgba(a, .96)); q.addColorStop(.6, rgba(b, al)); q.addColorStop(1, rgba(b, al * .8)); g.fillStyle = q; g.fillRect(0, 0, 256, 256); for (let i = 0; i <= n; i++) { const x = 4 + i / n * 248; g.strokeStyle = rgba(a, .85); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); g.strokeStyle = "rgba(255,246,214,.25)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 3, 0); g.lineTo(x + 3, 256); g.stroke(); } };
    const spots = (n, f, rad) => { for (let i = 0; i < n; i++) { g.fillStyle = f; g.beginPath(); g.ellipse(r() * 256, 10 + r() * 226, rad * (.7 + r() * .6), rad * (.7 + r() * .6), 0, 0, TAU); g.fill(); } };
    cell(0, () => { web(S.fin[0], id === "grayling" ? "#8d6f78" : S.fin[0], 13, .72); if (id === "trout") spots(20, "rgba(36,24,14,.85)", 8); if (id === "rainbow") spots(44, "rgba(26,26,20,.85)", 6); if (id === "char") for (let i = 0; i < 26; i++) { g.strokeStyle = "rgba(28,26,14,.62)"; g.lineWidth = 7; g.beginPath(); const x = r() * 256, y = 12 + r() * 220; g.moveTo(x, y); g.quadraticCurveTo(x + 16, y + 12, x + 30, y - 4 + r() * 14); g.stroke(); } if (id === "pike") spots(16, "rgba(38,32,14,.72)", 15); if (id === "grayling") { for (let k = 0; k < 6; k++) for (let i = 0; i < 12; i++) { g.fillStyle = k % 2 ? "rgba(168,62,58,.50)" : "rgba(48,36,56,.62)"; g.beginPath(); g.ellipse(14 + i * 21, 26 + k * 36, 7, 8, 0, 0, TAU); g.fill(); } g.fillStyle = "rgba(196,62,54,.75)"; g.fillRect(0, 236, 256, 20); } });
    cell(1, () => { const fu = g.fillRect.bind(g); web(id === "chub" ? "#4a4236" : S.fin[0], id === "chub" ? "#5c4f3e" : id === "barbel" ? "#a9683c" : id === "huchen" ? "#a26a54" : id === "char" ? "#a8623a" : id === "pike" ? "#96683a" : S.fin[0], 19, .80); { const q = g.createLinearGradient(0, 0, 0, 256), e = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, rgba(S.side, 1)); q.addColorStop(.10, rgba(S.side, .9)); q.addColorStop(.34, rgba(S.side, 0)); g.fillStyle = q; fu(0, 0, 256, 96); e.addColorStop(0, rgba(S.back, .8)); e.addColorStop(.3, rgba(S.back, 0)); g.globalCompositeOperation = "source-atop"; g.fillStyle = e; fu(0, 0, 256, 40); g.globalCompositeOperation = "source-over"; } if (id === "rainbow") spots(60, "rgba(26,26,20,.85)", 6); if (id === "pike") spots(20, "rgba(38,32,14,.70)", 14); if (id === "char") spots(22, "rgba(30,26,16,.45)", 9); if (id === "trout") { g.fillStyle = "rgba(176,66,34,.35)"; g.fillRect(0, 0, 18, 256); g.fillRect(238, 0, 18, 256); } });
    cell(2, () => { web(S.fin[1], S.fin[1], 9, .70); if (id === "trout" || id === "rainbow" || id === "char") { const q = id === "char" ? 24 : 16; g.fillStyle = "rgba(255,252,240,.96)"; g.fillRect(0, 0, q, 256); g.fillStyle = id === "char" ? "rgba(20,14,10,.85)" : "rgba(40,30,20,.5)"; g.fillRect(q, 0, id === "char" ? 13 : 9, 256); } if (id === "pike") spots(11, "rgba(38,32,14,.55)", 14); });
    cell(3, () => { g.fillStyle = S.side; g.fillRect(0, 0, 256, 256); if (id === "trout") { g.fillStyle = "rgba(196,64,30,.85)"; g.fillRect(0, 150, 256, 106); } if (id === "rainbow") spots(8, "rgba(26,26,20,.85)", 18); });
    const T = new X.CanvasTexture(c); T.generateMipmaps = true; T.minFilter = X.LinearMipmapLinearFilter; T.anisotropy = 4; T.flipY = false; return T;
  }
  /* Körper und Flossen als ein Netz */
  function fishGeo(id) {
    const S = SP[id], P = [], UV = [], IX = [], FN = [], NS = 46, NR = 22, VB = 384 / 640;
    for (let i = 0; i <= NS; i++) { const s = Math.pow(i / NS, 1.35), [a, b, w] = prof(S.b, s), m = (a + b) / 2, h = (a - b) / 2; for (let j = 0; j < NR; j++) { const f = j / NR * TAU, cy = Math.cos(f), sz = Math.sin(f); P.push(s - HEAD, m + h * cy, w * Math.sign(sz) * Math.pow(Math.abs(sz), .86)); UV.push(s, clamp((1 - cy) / 2, .012, .985) * VB); FN.push(0); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b = i * NR + (j + 1) % NR, c = a + NR, d = b + NR; IX.push(a, b, c, b, d, c); }
    /* Flosse: Ansatz A→B, Rand C→D mit gebogener Kante; aus = Neigung nach außen */
    const fin = (cell, A, B, C, D, bow, fork, out, z0, nu) => { nu = nu || 12; const nv = 6, o = P.length / 3; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const p = u / nu, q = v / nv, ax = mix(A[0], B[0], p), ay = mix(A[1], B[1], p), dx = mix(C[0], D[0], p), dy = mix(C[1], D[1], p), e = q * (1 + bow * Math.sin(p * PI) - fork * Math.sin(p * PI)); P.push(ax + (dx - ax) * e - HEAD, ay + (dy - ay) * e, z0 + out * q); UV.push((cell + .02 + .96 * p) / 4, VB + (1 - VB) * (.01 + .98 * q)); FN.push(1); } for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = o + v * (nu + 1) + u; IX.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } };
    const top = s => prof(S.b, s)[0], bot = s => prof(S.b, s)[1], wid = s => prof(S.b, s)[2];
    const [d0, d1, dh, dl] = S.dors, gy = id === "grayling"; { const nu = 14, nv = 6, o = P.length / 3; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const p = u / nu, q = v / nv, s = mix(d0, d1, p), hh = gy ? dh * (.62 + .38 * Math.sin(clamp(p * 1.15, 0, 1) * PI * .75)) * Math.min(1, .35 + p * 5) : dh * (1 - .52 * p) * Math.min(1, .5 + p * 6), sw = dl * (gy ? .35 + .75 * p : .75 - .25 * p); P.push(s + sw * q - HEAD, top(s) - .006 + hh * q * (1 - .12 * q), 0); UV.push((.02 + .96 * p) / 4, VB + (1 - VB) * (.01 + .98 * q)); FN.push(1); } for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = o + v * (nu + 1) + u; IX.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
    const t = S.tail; fin(1, [.955, top(.955) - .002], [.955, bot(.955) + .002], [1 + t.l, t.h], [1 + t.l, -t.h], .06, t.f, 0, 0, 20);
    fin(2, [S.anal[0], bot(S.anal[0]) + .006], [S.anal[1], bot(S.anal[1]) + .006], [S.anal[0] + .05, bot(S.anal[0]) - S.anal[2]], [S.anal[1] + .035, bot(S.anal[1]) - S.anal[2] * .45], .06, 0, 0, 0);
    if (S.adi) { const k = S.adi - 1; fin(3, [.825 - k * .02, top(.825 - k * .02) - .004], [.858, top(.858) - .004], [.862, top(.83) + .036 * S.adi], [.888 + k * .02, top(.86) + .024 * S.adi], .25, 0, 0, 0, 6); }
    [1, -1].forEach(k => { const p = S.pel, c = S.pec; fin(2, [p[0], bot(p[0]) + .012], [p[1], bot(p[1]) + .014], [p[0] + .055, bot(p[0]) - p[2] * .62], [p[1] + .04, bot(p[1]) - p[2] * .22], .08, 0, k * .035, k * wid(p[0]) * .55); fin(2, [c[0], bot(c[0]) * .52], [c[0] + .012, bot(c[0]) * .74], [c[0] + c[1], bot(c[0]) * .74 - .012], [c[0] + c[1] * .72, bot(c[0]) - c[1] * .30], .10, 0, k * .055, k * wid(c[0]) * .93); });
    if (S.bar) [[.012, .05], [.034, .065]].forEach(([s, l]) => [1, -1].forEach(k => { const o = P.length / 3, y = bot(s) + .010, z = k * wid(s) * .8; for (let i = 0; i <= 6; i++) { const q = i / 6, w = .0042 * (1 - q * .7); [-1, 1].forEach(e => { P.push(s + l * q * .55 - HEAD + e * w * .4, y - l * q * (1 - .35 * q) + e * w, z + k * .014 * q); UV.push(.3, VB * .70); FN.push(0); }); } for (let i = 0; i < 6; i++) { const a = o + i * 2; IX.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }));
    const G = new X.BufferGeometry(); G.setAttribute("position", new X.Float32BufferAttribute(P, 3)); G.setAttribute("uv", new X.Float32BufferAttribute(UV, 2)); G.setAttribute("fin", new X.Float32BufferAttribute(FN, 1)); G.setIndex(IX); G.computeVertexNormals(); return G;
  }
  const FV = `varying vec2 vU;varying vec3 vN,vW;varying float vF;attribute float fin;uniform float uAmp,uPh,uMo,uFlap;
    void main(){vec3 p=position,n=normal;float s=clamp(p.x+${HEAD},0.,1.3),k=mix(.06,1.,s*s),q=s*5.6-uPh;float z=uAmp*k*sin(q),dz=uAmp*(k*5.6*cos(q)+2.*s*sin(q));
      if(fin>.5&&abs(p.z)>.001)p.z*=1.+uFlap*.6*sin(uPh*.7+s*3.);p.z+=z;n=normalize(vec3(n.x-dz*n.z,n.y,n.z+dz*n.x));p.y-=uMo*smoothstep(.10,.0,s)*step(uv.y,.6)*smoothstep(.30,.36,uv.y);
      vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vU=uv;vF=fin;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const FF = GL + LIT + `varying vec2 vU;varying vec3 vN,vW;varying float vF;uniform sampler2D tS;uniform float uGl;void main(){vec4 c=texture2D(tS,vU);if(c.a<.05)discard;vec3 r=lit(c.rgb,normalize(vN),vW,vF>.5?.05:uGl,vF);gl_FragColor=vec4(r,vF>.5?c.a*.92:1.);}`;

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
  let S = null, V = null, raf = 0, last = 0, job = null, lost = 0, lostAt = -1e9, wake = 0;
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
    S = {ren, sc, cam, rect, bg, ln, set: new X.Group(), geo: {}, skins: {}, tex: {}, rock: [3, 4, 5, 6].map(i => rockGeo(i * 131, 5)), peb: [1, 2, 3].map(i => rockGeo(i * 97, 2)), dpr: Math.min(2, window.devicePixelRatio || 1), max: Math.min(2, window.devicePixelRatio || 1), slow: 0, fast: 0, falls: 0, W: 0, H: 0};
    sc.add(S.set); return S;
  }
  /* Bilder einmal laden */
  const ready = () => job || (job = Promise.all(["kies", "berge", "baum", "gras"].map(n => img(photo("ufer_" + n + ".webp")))).then(([k, b, t, g]) => { init(); const T = new X.Texture(k); T.wrapS = T.wrapT = X.RepeatWrapping; T.generateMipmaps = true; T.minFilter = X.LinearMipmapLinearFilter; T.anisotropy = S.ren.capabilities.getMaxAnisotropy(); T.needsUpdate = true; U.tK.value = T; U.tP.value = shore(b, t, g); }).catch(e => { job = null; throw e; }));

  const drop = g => { while (g.children.length) { const c = g.children[0]; g.remove(c); if (c.userData.own) c.geometry.dispose(); if (c.material && c.material.dispose) c.material.dispose(); } };
  /* Flussgrund für diesen Abschnitt: große Steine (o.stones: [x-Anteil, z, Größe]), Kiesel, Pflanzen, Teilchen */
  function bed(v) {
    const g = S.set, o = v.o, r = rng(o.seed || 21); drop(g); const HW = v.W / 2, D = v.D, m4 = new X.Matrix4(), q = new X.Quaternion(), e = new X.Euler(), c3 = new X.Color(), PAL = ["#8a8478", "#6f7370", "#9a8f7a", "#77695a", "#a39d92", "#5f625f", "#8f7a62"];
    const gy = v.bed, put = (geo, L) => { if (!L.length) return; const m = new X.InstancedMesh(geo, mat(RV, RF), L.length); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; L.forEach((s, i) => { e.set(s[4], s[5], s[6]); q.setFromEuler(e); m4.compose(new X.Vector3(s[0], s[1], s[2]), q, new X.Vector3(...s[3])); m.setMatrixAt(i, m4); m.setColorAt(i, c3.set(s[7])); }); g.add(m); };
    const big = (o.stones || []).map(([x, z, R], i) => [x * HW, gy(x * HW) + R * .30, z, [R * (1.05 + r() * .3), R * (.70 + r() * .15), R * (.9 + r() * .2)], r() * .4 - .2, r() * TAU, r() * .4 - .2, PAL[(i * 3 + 1) % 7]]);
    S.rock.forEach((geo, k) => put(geo, big.filter((_, i) => i % 4 === k)));
    const small = []; for (let i = 0; i < 150; i++) { const z = -Math.pow(r(), 1.5) * 2.2 - .01, R = .009 + Math.pow(r(), 3) * .042, x = (r() * 2 - 1) * (HW * 1.15 - z * .5); small.push([x, gy(x) + R * .22, z, [R * (1 + r() * .5), R * (.5 + r() * .3), R * (.8 + r() * .4)], r() * .5 - .25, r() * TAU, r() * .5 - .25, PAL[Math.floor(r() * 7)]]); }
    S.peb.forEach((geo, k) => put(geo, small.filter((_, i) => i % 3 === k)));
    const sh = new X.PlaneGeometry(1, 1); sh.rotateX(-PI / 2); big.forEach(b => { const m = new X.Mesh(sh, mat(SV, BF, {uA: {value: .75}}, {transparent: true, depthWrite: false})); m.position.set(b[0] + b[3][0] * .15, gy(b[0]) + .012, b[2]); m.scale.set(b[3][0] * 3.1, 1, b[3][2] * 2.9); m.renderOrder = 1; g.add(m); });
    const n = o.weed || 0; if (n) { const G = new X.InstancedBufferGeometry(), pl = new X.PlaneGeometry(1, 1, 1, 14); G.index = pl.index; G.setAttribute("position", pl.attributes.position); G.setAttribute("uv", pl.attributes.uv); const B = [], cl = Array.from({length: Math.ceil(n / 26)}, () => { const x = r() * 2 - 1, z = -.25 - r() * 1.5; /* vorne nur am Rand, damit der Fisch frei steht */ return [(z > -.85 ? Math.sign(x) * (.66 + Math.abs(x) * .4) : x * 1.1) * HW, z]; }); for (let i = 0; i < n; i++) { const c = cl[i % cl.length]; B.push(c[0] + (r() - .5) * .22, c[1] + (r() - .5) * .16, Math.min(D * .62, .20 + r() * .42), r()); } G.setAttribute("aB", new X.InstancedBufferAttribute(new Float32Array(B), 4)); G.instanceCount = n; const m = new X.Mesh(G, mat(WV, WF, null, {side: X.DoubleSide})); m.frustumCulled = false; m.userData.own = 1; g.add(m); }
    { const G = new X.InstancedBufferGeometry(), pl = new X.PlaneGeometry(2, 2); G.index = pl.index; G.setAttribute("position", pl.attributes.position); const B = [], k = 190; for (let i = 0; i < k; i++) B.push(r(), .03 + r() * .94, r(), r()); G.setAttribute("aB", new X.InstancedBufferAttribute(new Float32Array(B), 4)); G.instanceCount = k; const m = new X.Mesh(G, mat(PV, PF, null, {transparent: true, depthWrite: false})); m.frustumCulled = false; m.userData.own = 1; m.renderOrder = 4; g.add(m); }
    v.fish = (o.fish || []).map(f => { const geo = S.geo[f.sp] || (S.geo[f.sp] = fishGeo(f.sp)), tx = S.skins[f.sp] || (S.skins[f.sp] = skin(f.sp)), un = {tS: {value: tx}, uAmp: {value: .02}, uPh: {value: r() * 9}, uMo: {value: 0}, uFlap: {value: 1}, uGl: {value: SP[f.sp].gl}};
      const m = new X.Mesh(geo, mat(FV, FF, un, {side: X.DoubleSide, transparent: true})); m.frustumCulled = false; m.renderOrder = 2; g.add(m); const s = new X.Mesh(sh, mat(SV, BF, {uA: {value: .5}}, {transparent: true, depthWrite: false})); s.renderOrder = 1; g.add(s);
      return Object.assign({x: 0, y: -D * .7, z: -.5, L: .35, yaw: 0, pit: 0, amp: 1, mo: 0, hz: 1.6, m, un, sh: s}, f); });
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
  /* Ausschnitt: Höhe aus Luft, Tiefe und Grundstreifen, Breite aus dem Rahmen */
  function frameIt(v) {
    const w = v.box.clientWidth, h = v.box.clientHeight; if (!w || !h) return false; const o = v.o, A = o.air, B = o.foot == null ? .10 * o.D + .03 : o.foot, H = A + o.D + B, W = H * w / h;
    if (S.W !== w || S.H !== h || S.pr !== S.dpr) { S.ren.setPixelRatio(S.dpr); S.ren.setSize(w, h, false); S.W = w; S.H = h; S.pr = S.dpr; }
    v.H = H; v.px = H / h; v.y1 = A; v.y0 = -o.D - B; if (Math.abs((v.W || 0) - W) > .001 || v.D !== o.D) { v.W = W; v.D = o.D; bed(v); v.nb = true; }
    const d = H * 1.18, cy = -o.D * .20, n = .05, c = S.cam; U.uCam.value.set(0, cy, d); S.rect.value.set(-W / 2, v.y0, W / 2, v.y1); c.position.set(0, cy, d); c.rotation.set(0, 0, 0); c.updateMatrixWorld(); c.near = n; c.far = 60;
    c.projectionMatrix.makePerspective(-W / 2 * n / d, W / 2 * n / d, (v.y1 - cy) * n / d, (v.y0 - cy) * n / d, n, 60); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    U.uD.value = o.D; U.uFlow.value = o.flow; U.uRough.value = o.rough; U.uMurk.value = o.murk == null ? .30 : o.murk; U.uLit.value = o.lit == null ? 1 : o.lit; U.uAir.value.set(...(o.sky || [1, 1, 1, 0])); U.uWa.value.set(...col(o.wa || "#8fb8a4")); U.uWb.value.set(...col(o.wb || "#24504a")); U.uHW.value = W / 2; U.uBn.value = o.bed ? o.bed.length : 0; if (o.bed) o.bed.forEach((p, i) => U.uBed.value[i].set(p[0] * W / 2, p[1])); c.matrixWorldInverse.copy(c.matrixWorld).invert(); if (v.nb) { v.nb = false; if (o.build) o.build(v); } return true;
  }
  function paint(v, t, dt) {
    if (!frameIt(v)) return; U.t.value = t; v.t = t; v.rings.forEach((r, i) => { r.age += dt; U.uRing.value[i].set(r.x, r.age, r.a, 0); });
    if (v.o.frame) v.o.frame(v, t, dt);
    v.fish.forEach(f => { const m = f.m; f.un.uPh.value += dt * TAU * f.hz; f.un.uAmp.value = .034 * f.amp; f.un.uMo.value = f.mo * .030; m.visible = f.on !== false; m.position.set(f.x, f.y, f.z); m.rotation.set(0, f.yaw, -f.pit, "YXZ"); m.scale.setScalar(f.L / 1.18); const h = f.y - v.bed(f.x); f.sh.visible = m.visible; f.sh.position.set(f.x + h * .22, v.bed(f.x + h * .22) + .014, f.z); f.sh.scale.set(f.L * 1.25, 1, f.L * .5); f.sh.material.uniforms.uA.value = .55 * Math.exp(-h * 2.4); });
    for (const k in v.spr) { const s = v.spr[k]; s.m.visible = !!(s.on && s.ok && s.a > .01); if (!s.m.visible) continue; s.m.position.set(s.x, s.y, s.z); s.m.rotation.set(0, s.flip ? PI : 0, s.flip ? -s.rot : s.rot); const q = s.soft ? 1.4 : 1; s.m.scale.set(s.w * q, s.w * s.ar * q * (s.inv ? -1 : 1), 1); s.un.uA.value = s.a; if (s.soft) { const m = s.un.uMv.value; m.x = s.flare || 0; m.y = s.amp || 0; m.z = s.ph || 0; } }
    S.ren.render(S.sc, S.cam);
  }
  const vis = v => v && v.box.isConnected && v.seen && !document.hidden && v.box.clientWidth > 0;
  function tick(now) {
    raf = 0; const v = V; if (!v || !S) return; if (!vis(v)) { last = 0; return; }
    const dt = last ? Math.min(.05, (now - last) / 1000) : .016, raw = last ? now - last : 16; last = now;
    if (S.ren.domElement.parentNode !== v.box) v.box.prepend(S.ren.domElement);
    if (v.run) v.time += dt; paint(v, v.time, v.run ? dt : 0); if (!v.up) { v.up = true; v.box.classList.add("on"); if (v.o.ready) v.o.ready(v); }
    /* zu langsam: Auflösung senken; läuft es wieder flüssig, zurück nach oben, nach jedem Rückfall mit doppelter Wartezeit. 30 Bilder je Sekunde gelten als flüssig (Stromsparmodus) */
    if (v.run) {
      S.slow = raw > 40 ? S.slow + 1 : Math.max(0, S.slow - .25); S.fast = raw < 37 ? S.fast + 1 : Math.max(0, S.fast - 4);
      if (S.slow > 24 && S.dpr > .8) { S.dpr = Math.max(.8, S.dpr * .75); S.slow = S.fast = 0; S.falls++; }
      else if (S.dpr < S.max && S.fast > 150 * 2 ** S.falls) { S.dpr = Math.min(S.max, S.dpr / .75); S.fast = 0; }
    }
    if (v.run) kick();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  document.addEventListener("visibilitychange", () => { last = 0; if (!V || document.hidden) return; if (S) kick(); else V.go(); });
  function view(box, o) {
    const v = {box, o: Object.assign({D: 1, air: .4, flow: .4, rough: .012}, o), fish: [], spr: {}, lines: [], time: o.t0 || 3, run: !RM.matches, seen: true, rings: [0, 1, 2].map(() => ({x: 0, age: 99, a: 0})), nr: 0};
    v.set = n => { const keep = v.o.D === n.D && !n.fresh; Object.assign(v.o, n); if (!keep || n.fresh) v.W = 0; kick(); };
    v.play = p => { v.run = p; last = 0; kick(); }; v.kick = kick; v.paint = dt => { if (S && V === v) paint(v, v.time += dt, dt); return S && S.ren.domElement; };
    v.ring = (x, a) => { v.rings[v.nr] = {x, age: 0, a: a || .012}; v.nr = (v.nr + 1) % 3; };
    v.line = (k, pts, w, c, a) => line(v, k, pts, w, c, a);
    /* Höhe des Grunds an der Stelle x, wie bd() im Shader */
    v.bed = x => { const b = v.o.bed; if (!b) return -v.o.D; const u = x / ((v.W || 2) / 2); let y = b[0][1]; for (let i = 0; i < b.length - 1; i++) y = mix(y, b[i + 1][1], ease((u - b[i][0]) / (b[i + 1][0] - b[i][0]))); return y - v.o.D; };
    v.wave = x => { const f = v.o.flow * v.time; return Math.sin((x - f) * 5.1) * v.o.rough * .22 + Math.sin((x - f) * 11.3 + 1) * v.o.rough * .12; };
    /* Weltpunkt → Bildpunkt im Rahmen */
    v.project = p => { if (!S) return [-99, -99]; const q = new X.Vector3(p[0], p[1], p[2] || 0).applyMatrix4(S.cam.matrixWorldInverse).applyMatrix4(S.cam.projectionMatrix); return [(q.x + 1) / 2 * v.box.clientWidth, (1 - q.y) / 2 * v.box.clientHeight]; };
    v.go = () => { clearTimeout(wake); return ready().then(() => { V = v; v.W = 0; last = 0; v.box.classList.remove("flat"); S.ren.domElement.setAttribute("aria-label", v.o.label || ""); kick(); }, () => { v.box.classList.add("flat"); wake = setTimeout(() => { if (v.box.isConnected) v.go(); }, 8000); }); };
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { v.seen = es[es.length - 1].isIntersecting; if (!v.seen) return; if (V === v) { last = 0; kick(); } else v.go(); }, {rootMargin: "60px"}).observe(box); else v.go();
    if ("ResizeObserver" in window) new ResizeObserver(() => { if (V === v) kick(); }).observe(box);
    return v;
  }
  /* für eigene Körper in der Bühne (Kescher, Hände) und den Fisch am Angler (cast3d.js) */
  const solid = (hex, o) => mat(`varying vec3 vN,vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`, GL + LIT + `varying vec3 vN,vW;uniform vec3 uC;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=vec4(lit(uC,n,vW,.10,0.),1.);}`, {uC: {value: new X.Vector3(...col(hex))}}, Object.assign({side: X.DoubleSide}, o));
  const fish = sp => ({geo: fishGeo(sp), tex: skin(sp)});
  return {supported, view, ready, solid, fish, SPECIES: Object.keys(SP), ease, mix, clamp, get state() { return {S, V, lost}; }};
})();
