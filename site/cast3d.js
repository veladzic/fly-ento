"use strict";
/* Wurf-Szene in 3D (three.js, erst bei Bedarf geladen): Angler, Rute und Schnur am Fluss.
   Bewegung und Schnurform kommen unverändert aus cast-anim.js (o.rod, o.line), hier wird nur gezeichnet.
   Wurfdaten: x quer (+ rechts), y zum Ziel, z Höhe, 1 Einheit = etwa 1 m; three.js: (x, z, -y).
   Bilder: fotos/ufer_*.webp (build/ufer.html). Person: PERSON.geo("none") aus person3d.js.
   Es gibt eine einzige Bühne; sie wandert in den Rahmen, der gerade gezeichnet wird.
   CAST3D.view(box, o) → {cast(c), draw(t, w), go(Ansicht, sofort), turn(dx, dy), home(), size(), still()}
   still() lässt das letzte Bild als Standbild im Rahmen stehen, bevor die Bühne weiterwandert.
   c.bare = nur Angler, Rute und Weg der Spitze (Spickzettel): c.sweep = bis hier gelb gepunktet, danach orange */
window.CAST3D = (function () {
  const X = window.THREE, PI = Math.PI, RAD = PI / 180, YF = 25, YT = 28;
  const P = p => new X.Vector3(p[0], p[2], -p[1]), mix = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u);
  const RM = matchMedia("(prefers-reduced-motion: reduce)"), rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const SUN = new X.Vector3(0.50, 0.72, 0.48).normalize();
  let ok = null, stage = null;
  const supported = () => { if (ok == null) { const g = document.createElement("canvas").getContext("webgl2"); ok = !!g; const x = g && g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } return ok; };

  /* kachelbares Rauschen: RG Steigung, B Höhe, A Zellen (Lichtnetz) */
  function noise() {
    const S = 256, r = rng(90210), H = new Float32Array(S * S), W = new Float32Array(S * S), wr = (a, n) => ((a % n) + n) % n, sm = f => f * f * (3 - 2 * f), D = new Uint8Array(S * S * 4), c8 = v => Math.max(0, Math.min(255, Math.round(v * 255)));
    [[8, 0.5], [16, 0.27], [32, 0.15], [64, 0.08]].forEach(([n, a]) => { const G = Float32Array.from({length: n * n}, r); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * n, v = y / S * n, i = Math.floor(u), j = Math.floor(v), f = sm(u - i), g = sm(v - j), q = (p, o) => G[wr(o, n) * n + wr(p, n)]; H[y * S + x] += a * ((q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g); } });
    const C = 9, Q = Array.from({length: C * C}, () => [r(), r()]); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * C, v = y / S * C, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9; for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const p = Q[wr(j + k, C) * C + wr(i + l, C)], d = Math.hypot(i + l + p[0] - u, j + k + p[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } W[y * S + x] = Math.pow(1 - Math.min(1, b - a), 2.2); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, h = (u, v) => H[wr(v, S) * S + wr(u, S)]; D[k * 4] = c8(0.5 + (h(x + 1, y) - h(x - 1, y)) * 7); D[k * 4 + 1] = c8(0.5 + (h(x, y + 1) - h(x, y - 1)) * 7); D[k * 4 + 2] = c8(H[k]); D[k * 4 + 3] = c8(W[k]); }
    const t = new X.DataTexture(D, S, S, X.RGBAFormat); t.wrapS = t.wrapT = X.RepeatWrapping; t.magFilter = X.LinearFilter; t.minFilter = X.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  /* erste Baumreihe am anderen Ufer, je 3 m ein Baum: Art, Höhe, Versatz; die Spiegelung im Wasser rechnet mit denselben Zahlen */
  const ROW = (() => { const r = rng(77); return Array.from({length: 128}, () => { const k = r(); return [k < 0.34 ? 0 : k < 0.62 ? 1 : k < 0.84 ? 2 : 3, 0.35 + 0.65 * r(), r()]; }); })();
  const rowTex = () => { const D = new Uint8Array(128 * 4); ROW.forEach((q, i) => { D[i * 4] = q[0] * 64 + 32; D[i * 4 + 1] = q[1] * 255; D[i * 4 + 2] = q[2] * 255; D[i * 4 + 3] = 255; }); const t = new X.DataTexture(D, 128, 1, X.RGBAFormat); t.needsUpdate = true; return t; };
  const GL = `
    uniform sampler2D berge,baum,kies,gras,rau,reihe;uniform float t,yb;uniform vec3 cam,sun;uniform vec2 fl;uniform vec4 zug;uniform vec4 ring[3];
    const vec3 HAZE=vec3(.66,.76,.77);const float XE=78.;
    vec3 sky(vec3 d){float e=asin(clamp(d.z,-1.,1.))*57.2958;return texture2D(berge,vec2(atan(d.x,d.y)*.159155+.5,clamp((e+3.)/45.,.004,.996))).rgb;}
    float shore(vec2 p){return yb+.22*(texture2D(rau,p.xx*vec2(.021,.0)+vec2(0.,.31)).b-.5)+.05*(texture2D(rau,vec2(p.x*.11,.7)).b-.5)+smoothstep(5.,26.,abs(p.x))*3.4*smoothstep(.36,.76,texture2D(rau,vec2(p.x*.0125+.18,.55)).b);}
    float ende(vec2 p){return XE-abs(p.x)-.95*p.y-9.*(texture2D(rau,vec2(p.y*.03,.43)).b-.5);}
    float depth(vec2 p){float a=p.y-shore(p),b=${YF}.-p.y-2.8*smoothstep(.35,.7,texture2D(rau,vec2(p.x*.013,.11)).b);return min(min(min(.24*a,.34*b),.55+.12*a),.25*ende(p));}
    /* Tempo quer über den Fluss (zug: Mitte und halbe Breite der schnellen Zunge, Grundtempo, Zuschlag), 0 = überall gleich */
    float tempo(float y){return zug.z>0.?(zug.z+zug.w*exp(-pow((y-zug.x)/zug.y,2.)))/.55:1.;}
    float fog(float d){return 1.-exp(-d*d*.000028);}`;
  /* w = Lage in der Landschaft (S.nat); sie kann gedreht sein, wenn der Fluss auf dich zu statt quer fließt (c.src.along). dir = Himmelskugel um die Kamera */
  const VS = `varying vec3 w;void main(){w=vec3(position.x,-position.z,position.y);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`, VS_SKY = `uniform vec3 cam;varying vec3 w;void main(){w=vec3(position.x,-position.z,position.y)+cam;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
  const F_SKY = GL + `varying vec3 w;void main(){gl_FragColor=vec4(sky(normalize(w-cam)),1.);}`;
  const F_LAND = GL + `varying vec3 w;void main(){vec2 p=w.xy;float a=shore(p)-p.y,n=texture2D(rau,p*.09).b,n2=texture2D(rau,p*.41+.3).b;if(p.y>12.)a=yb>12.?max(a,p.y-${YF}.):p.y-${YF}.;a=max(a,-ende(p));
    vec3 k=texture2D(kies,p/3.).rgb,g=texture2D(gras,p/4.).rgb*.62+texture2D(gras,p.yx/9.7+.3).rgb*.42;k*=.86+.3*texture2D(rau,p*.13+.5).b;k*=mix(.55,1.,smoothstep(-.02,.22,a));
    float m=smoothstep(1.15,1.75,a+1.5*(n-.5)+.55*(n2-.5));vec3 c=mix(k,g*(.80+.42*n),m);c*=mix(1.,.80,smoothstep(2.,0.,abs(a-1.5))*.0);float d=distance(cam,w);gl_FragColor=vec4(mix(c,HAZE*.92,fog(d)),1.);}`;
  const F_WATER = GL + `varying vec3 w;
    vec4 adv(vec2 p,vec2 v,float s,float T,float k){float a=fract(t/T+k),b=fract(a+.5),q=abs(1.-2.*a);return mix(texture2D(rau,(p-v*(a-.5)*T)*s),texture2D(rau,(p-v*(b-.5)*T)*s+vec2(.37,.71)),q);}
    void main(){vec2 p=w.xy;float d=depth(p);if(d<0.)discard;vec3 V=normalize(cam-w);float far=distance(cam,w),fa=1./(1.+far*.018);float tm=tempo(p.y);vec2 v=fl*tm*(.35+.65*smoothstep(0.,.5,d));
      vec4 a=adv(p,v,.19,4.6,0.),b=adv(p*vec2(1.,1.25),v,.55,3.1,.2),c=adv(p,v*1.1+vec2(.05,.09),1.45,2.,.6);
      vec2 n=(a.rg*2.-1.)*.075+(b.rg*2.-1.)*.075+(c.rg*2.-1.)*.060;n*=fa*smoothstep(0.,.10,d+.02)*(zug.z>0.?.55+.45*tm:1.);
      for(int i=0;i<3;i++){vec4 r=ring[i];if(r.z<=0.)continue;vec2 q=p-r.xy;float l=length(q),R=r.z*.55,e=exp(-pow((l-R)/.07,2.))+.6*exp(-pow((l-R*.62)/.06,2.));n+=q/max(l,.01)*e*.34*r.w*cos((l-R)*42.);}
      vec3 N=normalize(vec3(n,1.)),R=reflect(-V,N);R.z=abs(R.z)+.004;R=normalize(R);vec3 s=sky(R);
      /* Bäume am anderen Ufer spiegeln sich */
      if(R.y>.02){float k=(${YT}.-p.y)/R.y,h=R.z*k,x=p.x+R.x*k;for(int j=-1;j<=1;j++){float i=floor(x/3.)+float(j);vec4 q=texture2D(reihe,vec2((mod(i,128.)+.5)/128.,.5));float H=8.+7.*q.g,wd=H*.75,u=(x-(i+.5+(q.b-.5)*.7)*3.)/wd+.5;if(u>0.&&u<1.&&h<H){vec4 tt=texture2D(baum,vec2((floor(q.r*3.99)+clamp(u,.01,.99))*.25,h/H));s=mix(s,tt.rgb*.80,smoothstep(.25,.6,tt.a)*.94);}}}
      float cs=max(dot(N,V),0.),F=.022+.978*pow(1.-cs,5.);
      vec2 of=-V.xy/max(V.z,.35)*d*.55+n*d*1.3;float path=d*(1.+.6/max(V.z,.30));vec3 g=texture2D(kies,(p+of)/3.).rgb;float ca=min(texture2D(rau,(p+of)*.62+n+v*t*.02).a,texture2D(rau,(p+of)*.53-n+vec2(.3,.6)).a);g*=(.92+.42*smoothstep(.30,.90,ca)*(1.-smoothstep(.15,.8,d)))*mix(.72,1.,smoothstep(0.,.05,d));
      vec3 ab=exp(-path*vec3(1.75,.62,.88)),dp=mix(vec3(.125,.285,.245),vec3(.060,.190,.190),smoothstep(.2,1.2,d));vec3 col=g*ab+dp*(1.-ab);col=mix(col,s,clamp(F*1.06,0.,1.));
      vec3 Hh=normalize(sun+V);col+=vec3(1.,.96,.86)*pow(max(dot(N,Hh),0.),420.)*.85;
      /* feine Schaumfäden zeigen, wohin das Wasser zieht */
      float len=length(fl);if(len>.3){vec4 f=adv(p,v,.42,3.4,.35);vec4 f2=adv(p*vec2(.45,2.4),v*vec2(.45,2.4),.17,3.4,.1);col=mix(col,vec3(.93,.96,.95),smoothstep(.63,.80,f2.b+.16*(f.a-.4)+.10*(c.b-.5))*(zug.z>0.?clamp(.05+.26*tm,.05,.60):.22)*smoothstep(.05,.3,d));}
      float edge=smoothstep(0.,.045,d);col=mix(mix(g*.80,vec3(.9,.93,.92),.25*smoothstep(.4,.7,b.b)),col,edge);
      gl_FragColor=vec4(mix(col,HAZE*.90,fog(far)*.85),1.);}`;
  /* Bäume: stehen immer zur Kamera gedreht; was zwischen Kamera und Angler steht, verschwindet */
  const V_TREE = `attribute vec4 ip;attribute vec3 it;uniform vec3 cam,mid;uniform float hold;varying vec2 u;varying vec3 q;varying float k;
    void main(){vec3 b=ip.xyz;vec2 d=cam.xy-b.xy;float l=length(d);vec2 r=vec2(-d.y,d.x)/max(l,.01);vec2 m=mid.xy-cam.xy;float L=length(m),s=dot(b.xy-cam.xy,m)/max(L*L,.01),o=length(b.xy-cam.xy-m*clamp(s,0.,1.));float sc=s>-.2&&s<.92&&o<7.5?0.:1.;sc=max(sc,hold);if(cam.z>8.&&hold<.5&&l<13.)sc=0.;
      float H=ip.w*sc,W=H*.75*it.y;vec3 p=b+vec3(r*(position.x*W),(position.y+.5)*H-.012*H);u=vec2((it.x+clamp(position.x+.5,.004,.996))*.25,position.y+.5);q=vec3(it.z);k=l;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p.x,p.z,-p.y,1.);}`;
  const F_TREE = `uniform sampler2D baum;varying vec2 u;varying vec3 q;varying float k;void main(){vec4 c=texture2D(baum,u);float a=clamp((c.a-.45)/max(fwidth(c.a),.02)+.5,0.,1.);if(a<.5)discard;gl_FragColor=vec4(mix(c.rgb*q,vec3(.66,.76,.77),1.-exp(-k*k*.000045)),1.);}`;

  /* Schlauch, dessen Verlauf sich in jedem Bild ändert */
  function tube(n, m, mat) {
    const g = new X.BufferGeometry(), pos = new Float32Array(n * m * 3), nor = new Float32Array(n * m * 3), idx = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m; idx.push(a, b, c, b, d, c); }
    g.setAttribute("position", new X.BufferAttribute(pos, 3).setUsage(X.DynamicDrawUsage)); g.setAttribute("normal", new X.BufferAttribute(nor, 3).setUsage(X.DynamicDrawUsage)); g.setIndex(idx);
    const o = new X.Mesh(g, mat), T = new X.Vector3(), A = new X.Vector3(), B = new X.Vector3(), N = new X.Vector3(); o.frustumCulled = false;
    /* q = n Punkte (Vector3), rad(i, Punkt) = Halbmesser */
    o.set = (q, rad) => {
      A.set(0, 0, 0);
      for (let i = 0; i < n; i++) { T.subVectors(q[Math.min(n - 1, i + 1)], q[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-12) T.set(0, 1, 0); T.normalize();
        if (A.lengthSq() < 0.5) A.set(Math.abs(T.x) < 0.9 ? 1 : 0, Math.abs(T.x) < 0.9 ? 0 : 1, 0); A.addScaledVector(T, -A.dot(T)); if (A.lengthSq() < 1e-6) A.set(T.y, -T.x, 0.01); A.normalize(); B.crossVectors(T, A);
        const r = rad(i, q[i]); for (let j = 0; j < m; j++) { const a = j / m * 2 * PI, k = (i * m + j) * 3; N.set(0, 0, 0).addScaledVector(A, Math.cos(a)).addScaledVector(B, -Math.sin(a)); nor[k] = N.x; nor[k + 1] = N.y; nor[k + 2] = N.z; pos[k] = q[i].x + N.x * r; pos[k + 1] = q[i].y + N.y * r; pos[k + 2] = q[i].z + N.z * r; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    };
    return o;
  }
  /* glatte Kurve durch wenige Punkte (zentripetal, ohne Überschwinger) */
  const track = pts => new X.CatmullRomCurve3(pts, false, "centripetal"), curve = (pts, n) => { const c = new X.CatmullRomCurve3(pts, false, "centripetal"); return Array.from({length: n}, (_, i) => c.getPoint(i / (n - 1))); };
  const std = (hex, o) => new X.MeshStandardMaterial(Object.assign({color: new X.Color(hex), roughness: 0.7, metalness: 0.02}, o || {}));
  const flat = (hex, op, o) => new X.MeshBasicMaterial(Object.assign({color: new X.Color(hex)}, op < 1 ? {transparent: true, opacity: op, depthWrite: false} : {}, o || {}));

  /* ---------- Bühne: einmal aufbauen ---------- */
  function build(src) {
    const ren = new X.WebGLRenderer({antialias: true, powerPreference: "high-performance"}), scene = new X.Scene(), cam = new X.PerspectiveCamera(27, 1, 0.3, 900), cam2 = new X.PerspectiveCamera(27, 1, 0.3, 900), cv = ren.domElement;
    ren.shadowMap.enabled = true; ren.shadowMap.type = X.PCFSoftShadowMap; cv.className = "c3-gl";
    const an = Math.min(8, ren.capabilities.getMaxAnisotropy()), load = (f, rep) => { const x = new X.Texture(); x.wrapS = rep ? X.RepeatWrapping : f === "berge" ? X.RepeatWrapping : X.ClampToEdgeWrapping; x.wrapT = rep ? X.RepeatWrapping : X.ClampToEdgeWrapping; x.anisotropy = an; return new Promise((res, no) => { const i = new Image(); i.onload = () => { x.image = i; x.needsUpdate = true; res(x); }; i.onerror = no; i.src = src(f); }); };
    const U = {t: {value: 0}, yb: {value: 0.8}, cam: {value: new X.Vector3()}, mid: {value: new X.Vector3(0, 1, 1)}, sun: {value: new X.Vector3(SUN.x, -SUN.z, SUN.y)}, fl: {value: new X.Vector2()}, zug: {value: new X.Vector4(0, 1, 0, 0)}, ring: {value: [0, 1, 2].map(() => new X.Vector4())}, rau: {value: noise()}, reihe: {value: rowTex()}, kies: {value: null}, gras: {value: null}, baum: {value: null}, berge: {value: null}};
    const sh = (vs, fs, o) => new X.ShaderMaterial(Object.assign({uniforms: U, vertexShader: vs, fragmentShader: fs}, o || {})), add = (g, m) => { const o = new X.Mesh(g, m); scene.add(o); return o; }, nat = new X.Group(); scene.add(nat);
    /* Boden mit Uferböschung und Flussbett; Wasser als Fläche bei z = 0 */
    const dome = add(new X.SphereGeometry(420, 48, 32), sh(VS_SKY, F_SKY, {side: X.BackSide, depthWrite: false})); nat.add(dome); dome.renderOrder = -5; dome.frustumCulled = false;
    const ys = [-260, -90, -40, -20, -12, -8, -5, -3, -2, -1.4, -0.9, -0.5, -0.25, 0, 0.3, 0.8, 2, 5], land = new X.BufferGeometry(), lp = [], li = [], zs = d => d < 0 ? 0.045 + Math.min(1, -d / 3) * 0.05 + Math.max(0, -d - 9) * 0.035 : -0.24 * d;
    const strip = (yy, zz) => { const b0 = lp.length / 3, xs = Array.from({length: 25}, (_, i) => Math.sign(i - 12) * Math.pow(Math.abs(i - 12) / 12, 2.2) * 260); yy.forEach((y, j) => xs.forEach(x => lp.push(x, zz(y), -y))); for (let j = 0; j < yy.length - 1; j++) for (let i = 0; i < 24; i++) { const a = b0 + j * 25 + i, b = a + 25; li.push(a, a + 1, b, a + 1, b + 1, b); } };
    let yb = 0.8; strip(ys.map(y => y + yb), y => { const d = y - yb; return d < 0 && d > -0.9 ? 0.035 * Math.min(1, -d / 0.35) : zs(d); }); strip([YF - 3, YF - 0.4, YF, YF + 1.5, YF + 6, 80, 260], y => y < YF ? -0.3 : 0.05 + Math.min(1.4, (y - YF) * 0.22));
    [-1, 1].forEach(s => { const b0 = lp.length / 3; [[46, -0.03], [80, -0.03], [110, 0.35], [260, 0.9]].forEach(([x, z]) => [-1, YF + 2].forEach(y => lp.push(s * x, z, -y))); for (let i = 0; i < 3; i++) { const a = b0 + i * 2; li.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    land.setAttribute("position", new X.Float32BufferAttribute(lp, 3)); land.setIndex(li); const ground = add(land, sh(VS, F_LAND, {side: X.DoubleSide})); nat.add(ground); ground.frustumCulled = false;
    const wg = new X.PlaneGeometry(520, YF + 3, 1, 1); wg.rotateX(-PI / 2); wg.translate(0, 0, -(YF + 3) / 2 + 0.6); const water = add(wg, sh(VS, F_WATER)); nat.add(water); water.frustumCulled = false;
    /* Bäume */
    const quad = new X.PlaneGeometry(1, 1), forest = (list, hold) => { const g = new X.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute("position", quad.attributes.position); g.setAttribute("ip", new X.InstancedBufferAttribute(new Float32Array(list.flatMap(q => q.slice(0, 4))), 4)); g.setAttribute("it", new X.InstancedBufferAttribute(new Float32Array(list.flatMap(q => q.slice(4))), 3)); g.instanceCount = list.length; const u = Object.assign({}, U, {hold: {value: hold}}), o = add(g, new X.ShaderMaterial({uniforms: u, vertexShader: V_TREE, fragmentShader: F_TREE, side: X.DoubleSide})); nat.add(o); o.frustumCulled = false; return o; };
    const L = [], r = rng(4242); for (let i = -64; i < 64; i++) { const q = ROW[((i % 128) + 128) % 128]; L.push([(i + 0.5 + (q[2] - 0.5) * 0.7) * 3, YT, 0.4, 8 + 7 * q[1], q[0], 1, 0.94]); }
    for (let k = 1; k < 5; k++) for (let i = -46; i < 46; i++) L.push([(i + r()) * (4 + k), YT + k * 5 + r() * 4, 0.6 + k * 0.5, 9 + r() * 7 + k, Math.floor(r() * 4), 0.95 + 0.2 * r(), 0.90 - k * 0.05]);
    for (let i = 0; i < 230; i++) { const x = (r() * 2 - 1) * 95, y = -11 - Math.pow(r(), 1.4) * 62; if (Math.abs(x) < 11 && y > -34) continue; L.push([x, y, 0.1 + Math.max(0, -y - 9) * 0.03, 6 + r() * 8, Math.floor(r() * 4), 0.95 + 0.25 * r(), 0.88 + 0.16 * r()]); }
    for (let i = 0; i < 150; i++) L.push([(r() < 0.5 ? -1 : 1) * 1, -14 + r() * 46, 0.05, 8 + r() * 8, Math.floor(r() * 4), 0.95 + 0.25 * r(), 0.84 + 0.14 * r()]);
    L.forEach(q => { if (Math.abs(q[0]) === 1 && q[2] === 0.05) q[0] *= 84 - 0.95 * q[1] + Math.pow(r(), 1.3) * 45; });
    for (let i = 0; i < 90; i++) L.push([(r() * 2 - 1) * 75, YF + 1.6 + r() * 5, -0.75, 3 + r() * 2.6, r() < 0.5 ? 1 : 3, 1.25 + 0.4 * r(), 0.72 + 0.2 * r()]);
    forest(L, 0);
    /* Grasbüschel und Ufersteine: hängen an der Uferlinie */
    const bank = new X.Group(); nat.add(bank);
    const bg = new X.BufferGeometry(), bp = [], bc = [], b1 = new X.Color("#4c6a24"), b2 = new X.Color("#a9b75a"); for (let i = 0; i < 7; i++) { const a = r() * 6.28, e = 0.02 * r(), x = Math.cos(a) * e, z = Math.sin(a) * e, h = 0.6 + 0.4 * r(), lx = (r() - 0.5) * 0.7, lz = (r() - 0.5) * 0.7, wx = -Math.sin(a) * 0.045, wz = Math.cos(a) * 0.045; bp.push(x - wx, 0, z - wz, x + wx, 0, z + wz, x + lx, h, z + lz); [b1, b1, b2].forEach(c => bc.push(c.r, c.g, c.b)); } bg.setAttribute("position", new X.Float32BufferAttribute(bp, 3)); bg.setAttribute("color", new X.Float32BufferAttribute(bc, 3));
    const M = new X.Matrix4(), Q = new X.Quaternion(), E3 = new X.Euler(), place = (im, i, x, y, z, sx, sy, sz, a) => { Q.setFromEuler(E3.set(0, a, 0)); M.compose(new X.Vector3(x, z, -y), Q, new X.Vector3(sx, sy, sz)); im.setMatrixAt(i, M); };
    const tuft = new X.InstancedMesh(bg, new X.MeshBasicMaterial({vertexColors: true, side: X.DoubleSide}), 1500), tc = new X.Color(); for (let i = 0; i < 1500; i++) { const x = (r() * 2 - 1) * (4 + 20 * r()), y = -1.35 - Math.pow(r(), 1.7) * 9, s = 0.07 + 0.16 * r() * (y > -2 ? 1.25 : 0.8); place(tuft, i, x, Math.abs(x) < 0.6 && y > -2.4 ? y - 2 : y, 0.08, s * 1.3, s * (0.9 + r()), s * 1.3, r() * 6); const g = 0.78 + 0.35 * r(); tuft.setColorAt(i, tc.setRGB(g * (r() < 0.2 ? 1.25 : 1), g, g * 0.85)); } bank.add(tuft);
    const sg = new X.IcosahedronGeometry(1, 2), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const a = sp.getX(i), b = sp.getY(i), c = sp.getZ(i), k = 1 + 0.10 * Math.sin(a * 3.1 + b * 2.3) + 0.08 * Math.sin(c * 4.7 + a * 1.9); sp.setXYZ(i, a * k, b * k * 0.72, c * k); } sg.computeVertexNormals();
    const rock = new X.InstancedMesh(sg, std("#ffffff", {roughness: 0.95}), 90); for (let i = 0; i < 90; i++) { const x = (r() * 2 - 1) * (3 + 22 * r()), s = 0.05 + 0.20 * Math.pow(r(), 2.2), y0 = (r() - 0.55) * 1.0, y = Math.abs(x) < 3.6 ? -Math.abs(y0) - 0.1 : y0; place(rock, i, Math.abs(x) < 0.7 ? x + 1.4 : x, y, y > 0 ? -0.2 * y : 0.03, s, s * (0.6 + 0.4 * r()), s * (0.7 + 0.5 * r()), r() * 6); const g = 0.44 + 0.26 * r(); rock.setColorAt(i, tc.setRGB(g * 1.02, g, g * (0.88 + 0.1 * r()))); } bank.add(rock); bank.position.z = -yb;
    /* Licht und Schatten */
    scene.add(new X.HemisphereLight(0xeaf3f7, 0x6f7a54, 0.72)); const key = new X.DirectionalLight(0xfff3dc, 0.78); key.position.copy(SUN).multiplyScalar(12); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, {left: -3.4, right: 3.4, top: 3.6, bottom: -2.4, near: 2, far: 24}); key.shadow.bias = -0.002; key.shadow.normalBias = 0.02; scene.add(key);
    const sg2 = new X.PlaneGeometry(9, 9); sg2.rotateX(-PI / 2); const sm = new X.ShadowMaterial({opacity: 0.34}); sm.depthWrite = false; sm.polygonOffset = true; sm.polygonOffsetFactor = -4; const catcher = add(sg2, sm); catcher.position.y = 0.05; catcher.receiveShadow = true; catcher.renderOrder = 2;
    /* Angler: Körper aus ROD3D, Arme und Hände folgen der Rute */
    const skin = new X.MeshStandardMaterial({vertexColors: true, roughness: 0.86, metalness: 0}), man = new X.Mesh(window.PERSON.geo("none"), skin); man.rotation.y = PI / 2; man.castShadow = true; man.receiveShadow = true; const body = new X.Group(); body.add(man); scene.add(body);
    const shirt = std("#4f7c86", {roughness: 0.88}), haut = std("#b98f72", {roughness: 0.75}), cork = std("#d2a878", {roughness: 0.9}), dark = std("#2b3033", {roughness: 0.35, metalness: 0.35}), metal = std("#aeb6bb", {roughness: 0.3, metalness: 0.5});
    const cast = o => { o.castShadow = true; scene.add(o); return o; }, arms = [0, 1].map(() => cast(tube(16, 12, shirt))), hands = [0, 1].map(() => { const g = new X.SphereGeometry(1, 16, 12); return cast(new X.Mesh(g, haut)); });
    const blank = cast(tube(34, 8, std("#39443a", {roughness: 0.32, metalness: 0.1}))), grip = cast(tube(6, 12, cork)), reel = new X.Group(); { const c = (r0, h, m, z) => { const o = new X.Mesh(new X.CylinderGeometry(r0, r0, h, 28), m); o.rotation.x = PI / 2; o.position.z = z; o.castShadow = true; reel.add(o); }; c(0.046, 0.030, std("#e3c23b"), 0); c(0.056, 0.005, dark, -0.018); c(0.056, 0.005, dark, 0.018); c(0.016, 0.05, metal, 0); } scene.add(reel);
    /* Schnur, Vorfach, Fliege, Spur, Anker, Schatten auf dem Wasser */
    const line = tube(94, 7, std("#ffe13a", {emissive: new X.Color("#c9a400"), emissiveIntensity: 0.55, roughness: 0.5})), lead = tube(30, 6, flat("#f7fbf7", 0.92)), run = tube(12, 6, std("#ffe13a", {emissive: new X.Color("#c9a400"), emissiveIntensity: 0.5})), deep = tube(24, 6, flat("#fff6c0", 0.75, {depthTest: false})), trail = tube(60, 6, flat("#ff8a2a", 0.9)), anchor = tube(16, 10, flat("#3fd07a", 0.5)), shade = tube(60, 6, flat("#06201f", 0.30));
    /* Euronymphen-Vorfach (c.src.rig): dünnes Mono, zweifarbiger Sighter, zweite Nymphe */
    const mono = tube(64, 6, flat("#f4f7ee", 0.94)), sig = [tube(9, 7, flat("#ff4f9a", 1)), tube(9, 7, flat("#d8f03a", 1))], fly2 = add(new X.SphereGeometry(1, 14, 10), std("#ff6b35", {emissive: new X.Color("#a82f08"), emissiveIntensity: 0.6})); fly2.renderOrder = 12;
    [shade, anchor, trail, line, lead, run, deep, mono].concat(sig).forEach((o, i) => { o.renderOrder = 3 + i; scene.add(o); }); lead.castShadow = false; line.castShadow = true;
    const fly = add(new X.SphereGeometry(1, 14, 10), std("#ff6b35", {emissive: new X.Color("#a82f08"), emissiveIntensity: 0.6})); fly.renderOrder = 12;
    const hoop = add(new X.TorusGeometry(0.36, 0.022, 10, 56), std("#ff7a3c", {emissive: new X.Color("#a03a10"), emissiveIntensity: 0.5})); hoop.rotation.x = PI / 2;
    const arrow = new X.Group(); { const s = new X.Shape(); s.moveTo(-0.5, -0.05); s.lineTo(0.22, -0.05); s.lineTo(0.22, -0.17); s.lineTo(0.55, 0); s.lineTo(0.22, 0.17); s.lineTo(0.22, 0.05); s.lineTo(-0.5, 0.05); const g = new X.ShapeGeometry(s), m = flat("#ffffff", 0.88); [0, 1, 2].forEach(i => { const o = new X.Mesh(g, m); o.rotation.x = -PI / 2; o.position.x = i * 1.5; arrow.add(o); }); } arrow.renderOrder = 2; scene.add(arrow);
    /* Zeichen für das Werf-Lexikon: Wurfwinkel als Fächer, Weg der Hand, Lagen der Spitze in gleichen Zeitabständen, Wind, weitere Ziele, Maßband, Schlaufen in der Schnurhand */
    const fan = add(new X.BufferGeometry(), flat("#ffd54a", 0.30, {side: X.DoubleSide})); { fan.geometry.setAttribute("position", new X.BufferAttribute(new Float32Array(150), 3)); const ix = []; for (let i = 0; i < 24; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); fan.geometry.setIndex(ix); fan.frustumCulled = false; fan.renderOrder = 3; }
    const htrail = tube(24, 6, flat("#ffffff", 0.95)), coils = [0, 1].map(() => tube(22, 6, line.material)); [htrail].concat(coils).forEach(o => { o.renderOrder = 6; scene.add(o); });
    const dots = new X.InstancedMesh(new X.SphereGeometry(1, 12, 8), flat("#ffffff", 0.96), 14); dots.frustumCulled = false; dots.renderOrder = 11; scene.add(dots);
    const wind = new X.Group(); { const g = arrow.children[0].geometry, m = flat("#ffffff", 0.85, {side: X.DoubleSide}); for (let i = 0; i < 6; i++) { const o = new X.Group(), a = new X.Mesh(g, m), b = new X.Mesh(g, m); b.rotation.x = -PI / 2; o.add(a, b); wind.add(o); } } wind.renderOrder = 4; scene.add(wind);
    /* Spickzettel: ganzer Weg blass, Anfang als weißer Punkt, gelbe Punkte bis zum Schwung. Spey-Grundlagen: Anker-Box auf dem Wasser */
    const ghost = tube(110, 5, flat("#ffffff", 0.42)), start = add(new X.SphereGeometry(1, 16, 12), flat("#ffffff", 1)), pdots = new X.InstancedMesh(new X.SphereGeometry(1, 10, 8), flat("#ffe13a", 1), 90); pdots.frustumCulled = false; [ghost, start, pdots].forEach((o, i) => { o.renderOrder = 4 + i; scene.add(o); });
    const abox = new X.Group(); { const f = new X.Mesh(new X.PlaneGeometry(1, 1), flat("#46d07f", 0.20)); f.rotation.x = -PI / 2; const e = flat("#5df095", 0.9); abox.add(f); for (let i = 0; i < 4; i++) abox.add(new X.Mesh(new X.BoxGeometry(1, 0.012, 1), e)); abox.renderOrder = 3; } scene.add(abox);
    const marks = [0, 1, 2, 3].map(() => { const o = add(hoop.geometry, std("#ffffff", {emissive: new X.Color("#8a8f86"), emissiveIntensity: 0.5})); o.rotation.x = PI / 2; return o; });
    const tape = new X.Group(); { const b = new X.Mesh(new X.BoxGeometry(1, 0.012, 0.05), std("#fff3b0", {emissive: new X.Color("#6a5f20"), emissiveIntensity: 0.5})), k = [0, 1].map(() => new X.Mesh(new X.ConeGeometry(0.14, 0.34, 20), std("#ff7a2c"))); tape.add(b, ...k); } scene.add(tape);
    /* 180-Grad-Regel: gestrichelte Linien auf dem Wasser (rule) */
    const rule = new X.InstancedMesh(new X.BoxGeometry(1, 0.01, 1), flat("#ffffff", 0.9), 60); rule.frustumCulled = false; rule.renderOrder = 3; scene.add(rule);
    /* Hindernisse je Wurf: Baum hinten, Ast über dem Wasser, Stein */
    const tree = forest([[0, 0, 0.05, 5, 1, 1, 1]], 1), stone = add(sg, std("#8b877c", {roughness: 0.95})), bough = new X.Group(); scene.add(bough);
    S.ready = Promise.all([load("kies", 1), load("gras", 1), load("baum"), load("berge")]).then(q => { ["kies", "gras", "baum", "berge"].forEach((k, i) => { U[k].value = q[i]; }); });
    /* über 12 = Wiese: ebener Boden, kein Wasser, keine Ufersteine */
    const setBank = y => { if (y === yb) return; const a = land.attributes.position, wi = y > 12; for (let i = 0; i < ys.length * 25; i++) { const d = ys[Math.floor(i / 25)], Y = d + y; a.setZ(i, -Y); a.setY(i, wi && d < 0 ? 0.03 + Math.max(0, -Y - 9) * 0.035 : d < 0 && d > -0.9 ? 0.035 * Math.min(1, -d / 0.35) : zs(d)); } a.needsUpdate = true; water.visible = bank.visible = !wi; yb = y; U.yb.value = y; bank.position.z = -y; };
    return Object.assign(S, {ren, scene, cam, cam2, cv, U, body, arms, hands, blank, grip, reel, line, lead, run, deep, trail, anchor, shade, fly, hoop, arrow, fan, htrail, coils, dots, wind, marks, tape, ghost, start, pdots, abox, tree, stone, bough, rule, setBank, dome, r, nat, mono, sig, fly2});
  }
  const S = {owner: null, ready: null};

  /* Ast mit Blättern von (y1 + 1,5; z + 2,6) hinunter nach (y0; z) */
  function branch(b) {
    const G = S.bough; while (G.children.length) { const c = G.children.pop(); c.geometry.dispose(); }
    G.visible = !!b; if (!b) return; const [y0, y1, z, dx = 0] = b, r = rng(9), main = curve([P([0.9 - dx * 1.6, y1 + 1.5, z + 2.6]), P([0.7 - dx * 0.4, y1 + 0.8, z + 1.2]), P([0.4 + dx * 0.4, (y0 + y1) / 2 + 0.5, z + 0.35]), P([0.2 + dx, y0, z])], 40), wood = std("#5b4836", {roughness: 0.95}), t = tube(40, 8, wood); t.set(main, i => 0.055 * (1 - i / 44)); G.add(t);
    const lg = new X.PlaneGeometry(0.11, 0.055), im = new X.InstancedMesh(lg, new X.MeshLambertMaterial({color: 0xffffff, side: X.DoubleSide}), 620), M = new X.Matrix4(), q = new X.Quaternion(), e = new X.Euler(), c = new X.Color();
    for (let k = 0; k < 5; k++) { const a = main[6 + k * 7], tw = curve([a, a.clone().add(new X.Vector3((r() - 0.5) * 1.1, -0.1 - 0.25 * r(), (r() - 0.5) * 0.8)), a.clone().add(new X.Vector3((r() - 0.5) * 2, -0.3 - 0.35 * r(), (r() - 0.5) * 1.6))], 14), o = tube(14, 6, wood); o.set(tw, i => 0.016 * (1 - i / 16)); G.add(o); for (let i = 0; i < 68; i++) { const p = tw[Math.floor(r() * 14)]; leaf(k * 68 + i, p); } }
    function leaf(i, p) { e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e); const s = 0.8 + 0.9 * r(); M.compose(new X.Vector3(p.x + (r() - 0.5) * 0.22, p.y + (r() - 0.5) * 0.2, p.z + (r() - 0.5) * 0.22), q, new X.Vector3(s, s, s)); im.setMatrixAt(i, M); const g = 0.26 + 0.26 * r(); im.setColorAt(i, c.setRGB(g * 0.80, g, g * 0.36)); }
    for (let i = 340; i < 620; i++) leaf(i, main[Math.floor(r() * 40)]); im.frustumCulled = false; G.add(im);
  }

  /* Blickrichtung je Ansicht: Winkel um den Angler (0 = von hinten, 90 = von rechts), Höhe in Grad.
     Seiten „Drift“ und „Anhieb, Drill & Landung“ (fuehren.js): c.cam = eigene Blickrichtung und c.fit = Punkte für den Ausschnitt, beides je Ansicht; c.inn = Ecke für das kleine Bild;
     rod() darf zusätzlich face (Blickrichtung des Körpers, im Bogenmaß nach rechts), lh (Schnurhand), slack (lose Schnur an der Schnurhand), wade (Wassertiefe am Standplatz), lean (Vorbeugen), free (Schnurhand hält etwas anderes) und rod: false (ohne Rute) liefern;
     c.prop = {build(THREE) → Körper, draw(Körper, t, Lagen)} für Fisch und Kescher.
     Seite „Drift“ (drift.js) außerdem: line() mit beliebig vielen Punkten, c.lead(t) = Anteil des Vorfachs, src.zug = Tempo der Strömung quer über den Fluss, src.rise = [Zeit, x, y] Ring des steigenden Fisches,
     src.fk = Größe der Fliege, src.str = false: ohne Pfeile „Strömung“, lab mit p = fester Punkt und c = Klasse */
  const VIEWS = {seite: [84, 6], hinten: [7, 14], oben: [0, 84], stromab: [-90, 8]};
  function view(box, o) {
    const lab = document.createElement("div"), labels = {}; lab.className = "c3-labs"; lab.setAttribute("aria-hidden", "true");
    let c = null, vn = "seite", W = 1, H = 1, HT = 1, nah = [], sb = null, q = 1, off = [0, 0], from = null, cur = null, ct = 1, ct0 = 0, pts = [], lands = [], sub = null, sg = null, cnt = 0, sum = 0, ref = 0, fix = false, stamp = 0, lt = 0, lw = 0;
    /* o.duo() = Handy: das Bild ist geteilt, oben der ganze Wurf, im Rahmen o.inset() darunter Angler und Rute groß */
    const duo = () => !!(o.duo && o.duo() && o.inset && o.inset());
    const me = {}, bank = () => c && c.src && c.src.shore != null ? c.src.shore : o.bank, along = () => !!(c && c.src && c.src.along);
    /* wie weit ein Punkt vom Ufer im Wasser liegt (< 0 = Land); Punkt in three-Koordinaten */
    const off0 = p => (along() ? p.x : -p.z) - bank();
    const label = (k, txt, p, dx, dy, cls, nb) => { let e = labels[k]; if (!e) { e = labels[k] = document.createElement("span"); lab.appendChild(e); e._w = 0; } if (e._t !== txt || e._c !== cls) { e._t = txt; e.textContent = txt; e._c = cls; e.className = cls || ""; e.style.display = ""; e._w = e.offsetWidth; e._h = e.offsetHeight; } e._on = true; const v = p.clone().project(nb ? S.cam2 : S.cam), y0 = nb ? nb.y : 0, h1 = nb ? nb.h : H, x = (v.x + 1) / 2 * W + dx, y = y0 + (1 - v.y) / 2 * h1 + dy; e._x = Math.max(4, Math.min(W - e._w - 4, x - e._w / 2)); e._y = Math.max(y0 + 4, Math.min(y0 + h1 - e._h - 4, y - e._h / 2)); e.style.transform = `translate(${e._x.toFixed(1)}px,${e._y.toFixed(1)}px)`; e.style.opacity = v.z < 1 && !(c.fit && (x < -8 || x > W + 8 || y < -8 || y > H + 8)) ? 1 : 0; };
    const size = () => { const w = box.clientWidth, h = box.clientHeight; if (w < 2 || h < 2) return; W = w; HT = h; H = duo() ? Math.max(40, o.inset().offsetTop) : h; if (S.owner !== me || !S.ren) return; S.ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2) * q); S.ren.setSize(w, h, false); S.cam.aspect = w / H; S.cam.updateProjectionMatrix(); cur = sg = null; if (c) layout(); };
    function own() {
      if (S.owner === me) return; if (!S.ren) build(o.src); S.owner = me; const k = box.querySelector(".c3-still"); if (k) k.remove(); box.prepend(S.cv); box.appendChild(lab); setup(); size();
    }
    /* Ausschnitt: alle Lagen von Spitze und Schnur dazu Angler und Ziel passen ins Bild */
    function goal(vn, off, cam, W, H, near) {
      /* Fluss neben dir: der Wurf reicht weit nach vorne und hinten, im schmalen Bild deshalb schräger von hinten */
      const PT = near ? nah : c.fit && c.fit[vn] || pts, quer = duo() && vn === "oben" && breit(), [a0, e0] = c.cam && c.cam[vn] ? c.cam[vn] : vn === "seite" && along() ? (W / H < 1.25 ? [58, 11] : [76, 8]) : quer ? [90, 84] : VIEWS[vn], sn = c.mir ? -1 : 1, az = (a0 * (vn === "seite" || quer ? 1 : sn) + off[0]) * RAD, el = Math.max(2, Math.min(88, e0 + off[1])) * RAD, d = [Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)], R = [Math.cos(az), Math.sin(az), 0], V = [-Math.sin(az) * Math.sin(el), Math.cos(az) * Math.sin(el), Math.cos(el)];
      const dot = (p, b) => p[0] * b[0] + p[1] * b[1] + p[2] * b[2], ty = Math.tan(cam.fov * RAD / 2), tx = ty * W / H, mx = 0.92, top = near ? 0.9 : duo() ? Math.max(0.2, 1 - 98 / H) : vn === "oben" && along() && H > 220 ? Math.max(0.5, Math.min(0.86, 1 - 148 / H)) : 0.86, bot = near ? 0.93 : vn === "oben" ? 0.86 : 0.80; const q = PT.map(p => [dot(p, R), dot(p, V), dot(p, d)]);
      /* kleinster Abstand, bei dem alle Punkte zwischen den Rändern liegen; waagerecht mittig, senkrecht unten ausgerichtet */
      const fit = D => { let l = -99, r = 99, u = -99, b = 99; q.forEach(([x, y, z]) => { const k = D - z; l = Math.max(l, x - mx * tx * k); r = Math.min(r, x + mx * tx * k); u = Math.max(u, y - top * ty * k); b = Math.min(b, y + bot * ty * k); }); return [l <= r && u <= b, (l + r) / 2, b, u]; };
      let lo = Math.max(...q.map(p => p[2])) + 1.2, hi = 90; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (fit(m)[0]) hi = m; else lo = m; }
      const [, cx, b1, u1] = fit(hi), cy = quer ? (b1 + u1) / 2 : b1; return {az, el, D: hi, cx, cy};
    }
    /* liegt der Wurf von oben gesehen eher längs (vor und zurück)? Dann im flachen Bild quer zeigen, vorne ist rechts wie in der Seitenansicht */
    const breit = () => { let x = 0, y = 0; pts.forEach(p => { x = Math.max(x, Math.abs(p[0])); y = Math.max(y, Math.abs(p[1])); }); return y > x * 1.2; };
    const main = () => goal(vn, off, S.cam, W, H);
    /* Kleines Bild in die Ecke, in der am wenigsten vom Wurf liegt; Strömungspfeile dorthin, wo sie ganz zu sehen sind */
    function layout() {
      const g = main(), ce = Math.cos(g.el), se = Math.sin(g.el), sa = Math.sin(g.az), ca = Math.cos(g.az), ty = Math.tan(S.cam.fov * RAD / 2), tx = ty * W / H;
      const at = p => { const z = Math.max(0.3, g.D - (p[0] * sa * ce - p[1] * ca * ce + p[2] * se)); return [(p[0] * ca + p[1] * sa - g.cx) / z / tx, (-p[0] * sa * se + p[1] * ca * se + p[2] * ce - g.cy) / z / ty]; };
      const e = o.inset && o.inset(); let box = null;
      if (e && e.offsetWidth && !duo()) {
        const w = (e.offsetWidth + 22) / W * 2, h = (e.offsetHeight + 22) / H * 2, dn = o.bar(W) / H * 2, C = {tr: [1 - w, 1 - dn - h, 1, 1 - dn], bl: [-1, -1, -1 + w, -1 + h], br: [1 - w, -1, 1, -1 + h], tl: [-1, 1 - 104 / H - h, -1 + w, 1 - 104 / H]}, q = (c.fit && c.fit[vn] || pts).map(at);
        let best = null, n0 = 1e9; for (const k in C) { const b = C[k], n = q.filter(p => p[0] > b[0] && p[0] < b[2] && p[1] > b[1] && p[1] < b[3]).length + (k === "tr" ? 0 : 4); if (n < n0) { n0 = n; best = k; } }
        if (c.inn && vn !== "oben") best = c.inn; box = C[best]; e.dataset.c = best;
      }
      if (c.s) { const s = Math.sign(c.s), ok = p => { const q = at(p); return Math.abs(q[0]) < 0.94 && q[1] > -0.93 && q[1] < 0.8 && !(box && q[0] > box[0] && q[0] < box[2] && q[1] > box[1] && q[1] < box[3]); };
        let hit = null; if (along()) for (const x of [2.8, 3.8, 2, 5, 6.5]) { for (let y = 8; y > -3 && !hit; y -= 0.3) if (ok([x, y, 0]) && ok([x, y - 4, 0])) hit = [x, y - 0.5]; if (hit) break; } else for (const y of c.src?.flow ? [3.5, 3.2, 2.9, 2.6] : c.fit && vn !== "oben" ? [3.4, 2.8, 2.3, 1.9] : [2.6, 3.6, 1.7, 5]) { for (let x = 9; x > -4 && !hit; x -= 0.3) if (ok([-s * x, bank() + y, 0]) && ok([-s * (x - 4 * (c.src?.flow || 1)), bank() + y, 0])) hit = [-s * (x - 0.5), bank() + y]; if (hit) break; }
        S.arrow.position.set(...(hit ? [hit[0], 0.03, -hit[1]] : along() ? [2.8, 0.03, -3] : [-s * 3, 0.03, -(bank() + 2.6)])); }
    }
    const same = () => { const h = main(); if (!cur) return h; let a = h.az; while (a - cur.az > PI) a -= 2 * PI; while (a - cur.az < -PI) a += 2 * PI; h.az = a; return h; };
    let to = null;
    function camera(now) {
      if (!cur) { cur = to = main(); ct = 1; }
      if (ct < 1) { ct = Math.min(1, (now - ct0) / 750); const e = ease(ct); cur = {}; for (const k in to) cur[k] = mix(from[k], to[k], e); }
      aim(S.cam, cur);
    }
    function aim(cam, g) {
      const {az, el, D, cx, cy} = g, ce = Math.cos(el), se = Math.sin(el), sa = Math.sin(az), ca = Math.cos(az), m = [cx * ca - cy * sa * se, cx * sa + cy * ca * se, cy * ce], e = [m[0] + D * sa * ce, m[1] - D * ca * ce, m[2] + D * se]; if (e[2] < 0.35) e[2] = 0.35;
      cam.position.copy(P(e)); cam.up.set(0, 1, 0); if (el > 80 * RAD) cam.up.copy(P([-sa, ca, 0])); cam.lookAt(P(m)); cam.updateMatrixWorld(); const l = along() ? [-e[1], e[0], e[2]] : e; S.U.cam.value.set(...l); S.U.mid.value.set(0, 0, 1); S.dome.position.copy(P(l));
    }
    const go = (v, quick) => { vn = v; off = [0, 0]; if (S.owner === me && c) layout(); if (o.onturn) o.onturn(false); if (S.owner !== me || !cur || !c) { cur = null; return; } from = cur; to = same(); ct = 0; ct0 = performance.now(); if (quick || RM.matches) { cur = to; ct = 1; } };
    const turn = (dx, dy) => { off = [off[0] + dx, Math.max(-30, Math.min(80, off[1] + dy))]; const g = main(); g.D = Math.max(g.D, 6); cur = to = g; ct = 1; if (o.onturn) o.onturn(true); };
    function setup() {
      if (!c || S.owner !== me) return; S.setBank(bank()); extras(); const f = c.s ? 0.55 * Math.sign(c.s) : 0.16; S.U.fl.value.set(f, 0); S.U.zug.value.set(...(c.src && c.src.zug || [0, 1, 0, 0])); S.arrow.visible = !!c.s && c.src?.str !== false; S.arrow.scale.setScalar(c.src?.flow || 1); S.arrow.rotation.y = along() ? -PI / 2 : c.s < 0 ? PI : 0;
      /* Fluss neben dir, er kommt auf dich zu: die ganze Landschaft dreht sich um 90 Grad */
      S.nat.rotation.y = along() ? -PI / 2 : 0; S.U.sun.value.set(...(along() ? [SUN.z, SUN.x, SUN.y] : [SUN.x, -SUN.z, SUN.y])); { const g = !!(c.src && c.src.rig); S.run.material.color.set(g ? "#f4f7ee" : "#ffe13a"); S.run.material.emissive.set(g ? "#8d9288" : "#c9a400"); }
      const T = c.target; S.hoop.position.set(T[0], 0.03, -T[1]); S.tree.visible = !!c.tree; if (c.tree) { const [y, w, h] = c.tree, a = S.tree.geometry.attributes; a.ip.setXYZW(0, 0, y, 0.05, h); a.it.setXYZ(0, 1, w / h / 0.60, 1); a.ip.needsUpdate = a.it.needsUpdate = true; }
      S.stone.visible = !!c.rock; if (c.rock) { const [x, y, r0] = c.rock; S.stone.position.set(x, r0 * 0.10, -y); S.stone.scale.set(r0 * 1.15, r0 * 1.05, r0); } branch(c.branch); layout(); cur = sg = null;
    }
    /* feste Zeichen je Wurf */
    function extras() {
      const e = c.bare ? {} : c.src || {}, ms = e.marks || [], tp = e.tape, bx = e.abox; S.hoop.visible = e.hoop !== false && !c.bare;
      S.abox.visible = !!bx; if (bx) { const [x1, y1, x2, y2] = bx, w = x2 - x1, l = y2 - y1, k = S.abox.children, q = 0.035; S.abox.position.set((x1 + x2) / 2, 0.022, -(y1 + y2) / 2); k[0].scale.set(w, l, 1); [[0, l / 2, w, q], [0, -l / 2, w, q], [w / 2, 0, q, l], [-w / 2, 0, q, l]].forEach(([x, z, a, b], i) => { k[i + 1].position.set(x, 0, z); k[i + 1].scale.set(a, 1, b); }); }
      S.marks.forEach((m, i) => { m.visible = !!ms[i]; if (ms[i]) m.position.set(ms[i][0], 0.03 + (ms[i][1] < bank() ? 0.07 : 0), -ms[i][1]); });
      S.tape.visible = !!tp; if (tp) { const [a, b] = tp, l = Math.hypot(b[0] - a[0], b[1] - a[1]), T = S.tape.children; T[0].scale.x = l; T[0].position.set((a[0] + b[0]) / 2, 0.11, -(a[1] + b[1]) / 2); T[0].rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); [a, b].forEach((p, i) => T[i + 1].position.set(p[0], 0.24, -p[1])); }
      const RL = e.rule || e.dash; S.rule.visible = !!RL; if (RL) { const m4 = new X.Matrix4(), q4 = new X.Quaternion(), ey = new X.Euler(), co = new X.Color(); let n = 0; RL.forEach(([x0, y0, x1, y1, col]) => { const l = Math.hypot(x1 - x0, y1 - y0), k = Math.round(l / 0.55); q4.setFromEuler(ey.set(0, Math.atan2(y1 - y0, x1 - x0), 0)); for (let i = 0; i < k && n < 60; i++, n++) { const u = (i + 0.5) / k; S.rule.setMatrixAt(n, m4.compose(new X.Vector3(mix(x0, x1, u), 0.035, -mix(y0, y1, u)), q4, new X.Vector3(l / k * 0.6, 1, 0.055))); S.rule.setColorAt(n, co.set(col || "#ffffff")); } }); S.rule.count = n; S.rule.instanceMatrix.needsUpdate = true; if (S.rule.instanceColor) S.rule.instanceColor.needsUpdate = true; }
      S.wind.visible = !!e.wind; if (e.wind) S.wind.rotation.y = Math.atan2(e.wind.d[1], e.wind.d[0]);
    }
    /* bewegte Zeichen: gibt zurück, woran Beschriftungen hängen können */
    function signs(t, w, un, hR, lh) {
      const e = c.src || {}, at = {hand: hR, lh}, A = (e.arcs || []).filter(a => t > a[0] + 0.02 && t < a[2]).pop(); S.fan.visible = !!A; S.htrail.visible = !!A && !!e.hand;
      if (A) {
        const b = Math.min(t, A[1]), g = S.fan.geometry.attributes.position; for (let i = 0; i <= 24; i++) { const q = o.rod(c, mix(A[0], b, i / 24)), h = P(q.hand), p = P(q.tip).lerp(h, 0.04); g.setXYZ(i * 2, h.x, h.y, h.z); g.setXYZ(i * 2 + 1, p.x, p.y, p.z); if (i === 12) at.arc = p.clone().lerp(h, 0.42); } g.needsUpdate = true;
        if (e.hand) S.htrail.set(Array.from({length: 24}, (_, i) => P(o.rod(c, mix(A[0], b, i / 23)).hand)), () => un * 1.7);
      }
      const D = e.dots, m4 = new X.Matrix4(); S.dots.visible = !!D && t > D[0] && t < D[3]; if (S.dots.visible) for (let i = 0; i < 14; i++) { const u = mix(D[0], D[1], i / (D[2] - 1)), p = P(o.rod(c, u).tip), z = i < D[2] && u <= t ? un * 3.1 : 0; m4.makeScale(z, z, z).setPosition(p); S.dots.setMatrixAt(i, m4); S.dots.instanceMatrix.needsUpdate = true; }
      if (e.wind) { const p = e.wind.p; S.wind.position.copy(P(p)); at.wind = S.wind.position; S.wind.children.forEach((q, i) => { const u = ((w * 0.45 + i * 0.37) % 1), k = i % 3; q.position.set((u - 0.5) * 3.4, (k - 1) * 0.5, (i % 2 - 0.5) * 0.7); q.scale.setScalar(0.85 * Math.sin(u * PI)); }); }
      const co = e.coil && t < e.coil; S.coils.forEach((q, i) => { q.visible = !!co; if (co) { const d = 0.62 + i * 0.16, x = 0.10 + i * 0.05; q.set(curve([lh, lh.clone().add(new X.Vector3(-x, -d * 0.6, -0.02)), lh.clone().add(new X.Vector3(0, -d, 0.02 * i)), lh.clone().add(new X.Vector3(x, -d * 0.6, 0.02)), lh], 22), () => Math.max(0.005, un * 0.9)); } });
      return at;
    }
    me.cast = k => {
      if (c === k) return; c = k;
      if (c.bare) { pts = [[-0.35, -0.2, 0], [0.45, 0.4, 0], [0, 0, 1.95]]; lands = []; for (let t = 0; t <= c.f + 0.01; t += 0.03) pts.push(o.rod(c, t).tip); nah = pts; if (S.owner === me) setup(); cur = null; return; }
      nah = [[-0.45, -0.2, 0], [0.45, 0.4, 0], [0, 0, 1.95]];
      pts = [[-0.35, -0.2, 0], [0.45, 0.4, 0], [0, 0, 1.95], [c.target[0], c.target[1] + 0.35, 0], [c.target[0] + (c.s || 0) * 0.6, c.target[1], 0]]; { const e = c.src || {}; (e.marks || []).forEach(m => pts.push([m[0], m[1] + 0.35, 0])); if (e.wind) [-1, 1].forEach(d => pts.push([e.wind.p[0] + d * 1.4 * Math.abs(e.wind.d[0]), e.wind.p[1] + d * 1.4 * Math.abs(e.wind.d[1]), e.wind.p[2] + 0.5])); } lands = []; const end = Math.min(c.dur, c.e < 90 ? c.e + 0.9 : c.dur); let was = 1;
      for (let t = 0; t <= c.dur; t += 0.05) { const L = o.line(c, t), r = o.rod(c, t); if (t <= end) { pts.push(r.tip); nah.push(r.tip, r.hand); L.forEach(p => pts.push(p)); } const z = L[L.length - 1][2]; if (was > 0.12 && z <= 0.12) { let u = t; while (u < c.dur && o.line(c, u).slice(-1)[0][2] > 0.02) u += 0.02; lands.push(u); } was = z; }
      if (S.owner === me) setup(); cur = null;
    };
    const IK = (sh, hd, a, b, pole) => { const v = hd.clone().sub(sh), l = Math.min(v.length(), a + b - 0.004); v.normalize(); const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), n = pole.clone().addScaledVector(v, -pole.dot(v)).normalize(); return [sh.clone().addScaledVector(v, x).addScaledVector(n, h), sh.clone().addScaledVector(v, l)]; };
    /* Weg der Spitze ohne Schnur: ganzer Weg blass, bis sweep gelb gepunktet, danach orange */
    function way(t, un) {
      [S.run, S.deep, S.anchor, S.fan, S.htrail, S.dots].concat(S.coils).forEach(x => { x.visible = false; }); S.U.ring.value.forEach(v => v.set(0, 0, 0, 0));
      const at = u => P(o.rod(c, u).tip), sw = c.sweep || 0, b = Math.min(t, c.f); S.ghost.set(Array.from({length: 110}, (_, i) => at(c.f * i / 109)), () => un * 1.1);
      S.start.position.copy(at(0)); S.start.scale.setScalar(un * 4.2);
      const D = []; if (sw) { let d = 0, q = at(0); for (let u = 0; u <= sw && D.length < 90; u += 0.012) { const p = at(u); d += p.distanceTo(q); q = p; if (d > un * 10) { d = 0; D.push([p, u]); } } }
      const m4 = new X.Matrix4(); for (let i = 0; i < 90; i++) { const z = D[i] && D[i][1] <= t ? un * 2.6 : 0; m4.makeScale(z, z, z); if (D[i]) m4.setPosition(D[i][0]); S.pdots.setMatrixAt(i, m4); } S.pdots.instanceMatrix.needsUpdate = true;
      S.trail.visible = b > sw + 0.02; if (S.trail.visible) { S.trail.set(Array.from({length: 60}, (_, i) => at(mix(sw, b, i / 59))), i => un * mix(1.1, 1.8, i / 59)); S.trail.material.opacity = 0.95; }
    }
    function pose(t, w, cam, H, text) {
      const r = o.rod(c, t), bare = !!c.bare, L = bare ? null : o.line(c, t), hand = P(r.hand), tip = P(r.tip), ctl = P(r.c), dir = ctl.clone().sub(hand).normalize(), px = p => { return cam.position.distanceTo(p) * 2 * Math.tan(cam.fov * RAD / 2) / H; }, un = px(P([0, 2, 1]));
      /* Körper lehnt sich etwas mit */
      const lean = r.lean != null ? r.lean : Math.max(-0.06, Math.min(0.10, (r.hand[1] - 0.12) * 0.22)), noRod = r.rod === false; const fa = r.face || 0, fc = Math.cos(fa), fs = Math.sin(fa), at0 = r.at || [0, 0], fr = p => new X.Vector3(p[0] * fc + p[1] * fs + at0[0], p[2], -(p[1] * fc - p[0] * fs + at0[1])), po = p => fr(p).sub(fr([0, 0, 0])), wade = r.wade || 0; S.body.rotation.set(-lean, -fa, 0, "YXZ"); S.body.position.set(at0[0], 0.035 - wade, -at0[1]);
      const sh = s => { const p = fr([s * 0.195, -0.005 + 1.4 * Math.sin(lean), 1.455 * (r.lean != null ? Math.cos(lean) : 1) - wade]); return p; };
      const arm = (i, s, target, pole) => { const a = sh(s), [e, h] = IK(a, target, 0.30, 0.285, pole), m = curve([a.clone().add(new X.Vector3(-s * 0.05, 0.01, 0)), a.clone().lerp(e, 0.5), e, e.clone().lerp(h, 0.55), h], 16); S.arms[i].set(m, k => k === 0 ? 0.030 : mix(0.054, 0.034, k / 15)); const H2 = S.hands[i]; H2.position.copy(h); H2.scale.set(0.038, 0.046, 0.038); return h; };
      const hR = arm(0, 1, hand, po([0.35, -0.25, -1])); let lh = null;
      if (c.hl) { const u = o.num(c.hl, t, 1); lh = P([mix(r.hand[0] - 0.24, -0.30, u), mix(r.hand[1] + 0.06, 0.10, u), mix(r.hand[2] - 0.22, 0.86, u)]); } else lh = r.lh ? P(r.lh) : fr([-0.10, 0.27, 1.02 - wade]);
      lh = arm(1, -1, lh, po([-0.5, -0.3, -1]));
      /* Rute: Griff, Rolle, Blank mit Mindestbreite auf dem Bildschirm */
      const bz = new X.QuadraticBezierCurve3(hR, ctl.clone().add(hR).sub(hand), tip), B = Array.from({length: 34}, (_, i) => bz.getPoint(i / 33)); S.blank.set(B, (i, p) => Math.max(mix(0.0105, 0.0035, i / 33), un * mix(1.7, 0.85, i / 33)));
      S.grip.set([-0.13, -0.1, -0.03, 0.05, 0.12, 0.15].map(k => hR.clone().addScaledVector(dir, k)), i => Math.max([0.014, 0.019, 0.0175, 0.0185, 0.016, 0.010][i], un * 1.9)); const side = new X.Vector3().crossVectors(dir, new X.Vector3(0, 0, -1)); const dn = Math.abs(dir.y) > 0.97 ? new X.Vector3(0, 0, -1) : new X.Vector3(0, -1, 0).addScaledVector(dir, dir.y).normalize(); if (r.d[1] < 0) dn.set(0, 0, -1).addScaledVector(dir, dir.z).normalize(); S.reel.position.copy(hR).addScaledVector(dir, -0.10).addScaledVector(dn, 0.072); side.crossVectors(dir, dn); S.reel.quaternion.setFromRotationMatrix(new X.Matrix4().makeBasis(dn, dir, side.negate()));
      [S.line, S.lead, S.fly, S.shade].forEach(x => { x.visible = !bare; }); [S.ghost, S.start, S.pdots].forEach(x => { x.visible = bare; });
      const rig = !bare && c.src && c.src.rig; [S.mono, S.fly2].concat(S.sig).forEach(x => { x.visible = !!rig; }); if (rig) S.line.visible = false;
      if (S.propC !== c) { if (S.prop) S.scene.remove(S.prop); S.propC = c; S.prop = c.prop ? c._prop || (c._prop = c.prop.build(X)) : null; if (S.prop) S.scene.add(S.prop); }
      if (bare) { way(t, un); return; }
      S.run.visible = !!c.hl || !!r.lh && !r.free; if (c.hl) S.run.set(curve([lh, lh.clone().lerp(B[7], 0.5), B[7]], 12), () => un * 0.8);
      /* Einstrippen: Schnur vom Leitring über den Finger der Rutenhand zur Schnurhand, der Rest hängt lose herab */
      else if (r.lh && !r.free) { const f = hR.clone().addScaledVector(dir, 0.05).addScaledVector(dn, 0.02); S.run.set(curve([lh, lh.clone().lerp(f, 0.55), f, f.clone().lerp(B[7], 0.6), B[7]], 12), () => un * 0.9); }
      /* Schnur: ab der Spitze glatt durch die Stützpunkte, das letzte Stück ist das Vorfach */
      const TR = track([tip].concat(L.map(p => P([p[0], p[1], c.deep ? p[2] : Math.max(p[2], 0.018)])))), Q = TR.getSpacedPoints(122), at = i => TR.getPoint(i / 5), kv = c.lead ? Math.max(12, Math.min(118, Math.round(122 * (1 - c.lead(t))))) : 93; if (!c.deep) Q.forEach(p => { const f = Math.max(0.018, un * 1.3) + 0.05 * Math.max(0, Math.min(1, (0.05 - off0(p)) / 0.3)); if (p.y < f) p.y = f; });
      S.line.set(c.lead ? Array.from({length: 94}, (_, i) => Q[Math.round(kv * i / 93)]) : Q.slice(0, 94), i => Math.max(0.006, un * mix(1.4, 1.0, i / 93))); S.lead.set(c.lead ? Array.from({length: 30}, (_, i) => Q[Math.round(mix(kv, 122, i / 29))]) : Q.slice(93), () => un * 0.72); const fp = Q[122]; S.fly.position.copy(fp); S.fly.scale.setScalar(Math.max(0.022, un * 3.4) * (c.src?.fk || 1));
      if (rig) { const [a, b, d] = rig, m = (a + b) / 2, sp = (o, n, i, j, w) => o.set(Array.from({length: n}, (_, k) => Q[Math.round(mix(i, j, k / (n - 1)))]), () => w); sp(S.mono, 64, 0, a, un * 0.85); sp(S.sig[0], 9, a, m, Math.max(0.006, un * 1.75)); sp(S.sig[1], 9, m, b, Math.max(0.006, un * 1.75)); S.lead.set(Array.from({length: 30}, (_, i) => Q[Math.round(mix(b, 122, i / 29))]), () => un * 0.62); S.fly2.position.copy(Q[d]); S.fly2.scale.setScalar(Math.max(0.018, un * 2.6)); S.fly2.material.depthTest = !(c.deep && Q[d].y < -0.02); }
      S.deep.visible = !!c.deep && fp.y < -0.02; if (S.deep.visible) { let k = 122; while (k > 60 && Q[k].y < 0.01) k--; S.deep.set(Array.from({length: 24}, (_, i) => Q[Math.round(mix(k, 122, i / 23))]), () => un * 0.9); S.fly.material.depthTest = false; } else S.fly.material.depthTest = true;
      const gz = p => off0(p) > 0 ? 0.012 : 0.075; S.shade.set(Array.from({length: 60}, (_, i) => { const p = Q[Math.round(i / 59 * 122)]; return new X.Vector3(p.x, gz(p), p.z); }), () => un * 1.1);
      /* Spur der Spitze und Anker */
      const a0 = c.tr || 0, b0 = Math.max(a0 + 0.02, Math.min(t, c.f)); S.trail.visible = t > a0 + 0.03; if (S.trail.visible) { S.trail.set(Array.from({length: 60}, (_, i) => P(o.rod(c, mix(a0, b0, i / 59)).tip)), i => un * mix(0.6, 1.25, i / 59)); S.trail.material.opacity = t > c.e ? 0.18 : 0.88; }
      const az = c.src && c.src.az, an = az ? t >= az[0] && t <= az[1] : t >= c.a && t <= c.f; S.anchor.visible = an; if (an) { const a1 = c.src?.ab || 4; S.anchor.material.color.set(c.src?.bad ? "#ff5a45" : "#3fd07a"); S.anchor.set(Array.from({length: 16}, (_, i) => at(a1 + (5 - a1) * i / 15).setY(0.03)), () => Math.max(0.05, un * 4.2)); }
      /* Ringe, wo die Fliege aufsetzt */
      let k = 0; S.U.ring.value.forEach(v => v.set(0, 0, 0, 0)); lands.forEach(u => { const g = t - u; if (g > 0 && g < 1.6 && k < 3) { const p = o.line(c, u).slice(-1)[0]; if (off0(P(p)) > 0) S.U.ring.value[k++].set(along() ? -p[1] : p[0], along() ? p[0] : p[1], 0.05 + g, Math.pow(1 - g / 1.6, 1.5)); } }); if (c.src?.rise) { const [u, x, y] = c.src.rise, g = t - u; if (g > 0 && g < 1.8 && k < 3) S.U.ring.value[k++].set(x, y, 0.05 + g, 1.5 * Math.pow(1 - g / 1.8, 1.3)); }
      const spot = signs(t, w, un, hR, lh); [S.blank, S.grip, S.reel].forEach(x => { x.visible = !noRod; }); if (noRod) [S.line, S.lead, S.fly, S.shade, S.run, S.deep].forEach(x => { x.visible = false; });
      if (S.prop) c.prop.draw(S.prop, t, {X, P, hand: hR, lh, fly: fp, w, un});
      if (r.slack) { const g = off0(lh) > -0.05 ? 0.02 : 0.07, q = lh.clone().add(po([0.02, 0.10, 0])).setY(g), k = Math.min(1, r.slack / 2.5), R0 = 0.10 + 0.16 * k; S.coils[0].visible = true; S.coils[0].set(curve([lh, lh.clone().lerp(q, 0.45).add(po([-0.05, 0.01, 0])), q.clone().setY(g + 0.05)].concat(Array.from({length: 9}, (_, i) => { const a = i / 8 * 4.4 * PI * (0.25 + 0.75 * k); return q.clone().add(new X.Vector3(Math.cos(a) * R0 * (1 + 0.12 * i / 8) - R0, 0.004 * i, Math.sin(a) * R0 * 0.8)); })), 22), () => Math.max(0.004, un * 0.8)); }
      if (!text) return;
      /* Beschriftung; bei geteiltem Bild steht alles, was an Rute und Hand hängt, in der Nahaufnahme */
      const two = duo(), text2 = f => (c.lab || []).forEach((l, i) => { if (t < l.t[0] || t > l.t[1] || (l.only && l.only !== vn) || two && f !== !(l.p || l.i)) return; const p = l.p ? P(l.p) : l.at ? spot[l.at] : l.i ? at(l.i) : tip, q = l.o || [l.i || l.at ? 0 : 30, l.i || l.at ? 20 : -20]; if (p) label("l" + i, l.txt, p, q[0], q[1], l.c || "c3-y", f && two ? text : null); });
      if (text !== true) { text2(true); for (const e in labels) labels[e].style.display = labels[e]._on ? "" : "none"; return; }
      for (const e in labels) labels[e]._on = false; const N = o.names, d2 = at(2); if (S.hoop.visible) label("ziel", N.ziel, S.hoop.position, 0, vn === "oben" ? -22 : -18, "c3-t"); if (S.arrow.visible) label("str", N.str, S.arrow.position.clone().add(along() ? new X.Vector3(0.45, 0, 0) : new X.Vector3((c.s < 0 ? -1.5 : 1.5) * (c.src?.flow || 1), 0, 0)), along() && vn !== "seite" ? 34 : 0, along() && vn !== "seite" ? 0 : 17, "c3-t"); if (an) label("anker", az ? az[2] : N.anker, fp, 0, 20, c.src?.bad ? "c3-r" : "c3-g"); if (c.d && t > c.d - 0.15 && t < c.d + 0.3) label("dl", N.dl, d2, 34, 0, "c3-y"); text2(false);
      /* „Strömung“ nicht unter das kleine Bild schieben */
      { const l = labels.str, e = o.inset && o.inset(); if (l && l._on && e && e.offsetWidth) { const x = e.offsetLeft, y = e.offsetTop, h = e.offsetHeight; if (l._x < x + e.offsetWidth && l._x + l._w > x && l._y < y + h && l._y + l._h > y) { if (y + h + 5 + l._h > H - 4) l._x = x + e.offsetWidth + 6; else l._y = y + h + 5; l.style.transform = `translate(${l._x.toFixed(1)}px,${l._y.toFixed(1)}px)`; } } }
      if (c.src?.abox) label("abox", N.box, P([(c.src.abox[0] + c.src.abox[2]) / 2, c.src.abox[3], 0.02]), 0, vn === "oben" ? -14 : -16, "c3-t");
      if (c.src?.rule) { const u = c.src.rule[0]; label("rule", "180°", P([u[0], mix(u[1], u[3], 0.36), 0.03]), vn === "oben" ? 24 : 0, vn === "oben" ? 0 : 16, "c3-t"); }
      if (c.src) { (c.src.marks || []).forEach((m, i) => { if (m[2]) label("m" + i, m[2], S.marks[i].position, 0, -18, "c3-t"); }); if (c.src.wind) label("wind", T("Wind", "Wind"), S.wind.position, 0, c.src.wind.dy || -34, "c3-t"); }
      const vis = Object.values(labels).filter(e => e._on);
      /* „Strömung“ und „Ziel“ weichen, wenn sie eine andere Beschriftung verdecken würden */
      ["str", "ziel"].forEach(k => { const e = labels[k]; if (e && e._on && vis.some(b => b !== e && (b._c !== "c3-t" || k === "str") && e._x < b._x + b._w + 4 && b._x < e._x + e._w + 4 && e._y < b._y + b._h + 2 && b._y < e._y + e._h + 2)) e.style.opacity = 0; });
      if (!two) for (const e in labels) labels[e].style.display = labels[e]._on ? "" : "none";
    }
    /* t = Zeit im Wurf, w = Zeit fürs Wasser */
    me.draw = (t, w) => {
      if (!c) return; own(); lt = t; lw = w; const now = performance.now();
      if (stamp && now - stamp < 200 && !fix) { sum += now - stamp; if (++cnt === 40) { const m = sum / cnt; if (ref && m > ref * 0.85) { q /= 0.75; size(); fix = true; } else if (m > 30 && q > 0.5) { ref = m; q *= 0.75; size(); } else ref = 0; cnt = sum = 0; } } stamp = now;
      const R = S.ren, two = duo(); R.setScissorTest(two); R.setScissor(0, HT - H, W, H); R.setViewport(0, HT - H, W, H); R.shadowMap.autoUpdate = true;
      camera(now); S.U.t.value = w; pose(t, w, S.cam, H, true); R.render(S.scene, S.cam);
      /* kleines Zweitbild: Rahmen o.inset(), Ansicht o.second(Hauptansicht) */
      const e = o.inset && o.inset(); if (!e || !e.offsetWidth) return;
      const x = e.offsetLeft + (two ? 0 : 2), y = e.offsetTop + (two ? 0 : 2), iw = e.offsetWidth - (two ? 0 : 4), ih = two ? HT - y : e.offsetHeight - 4, v2 = two ? vn === "oben" ? o.second(vn) : vn : o.second(vn), o2 = two && vn !== "oben" ? off : [0, 0], k = [v2, iw, ih, c.id, c.mir, two, o2].join();
      if (sub !== k || !sg) { sb = sub && ct < 1 ? sg : null; sub = k; S.cam2.aspect = iw / ih; S.cam2.updateProjectionMatrix(); sg = goal(v2, o2, S.cam2, iw, ih, two); }
      let g2 = sg; if (sb && ct < 1) { const u = ease(ct); g2 = {}; for (const i in sg) g2[i] = mix(sb[i], sg[i], u); }
      aim(S.cam2, g2); pose(t, w, S.cam2, two ? ih : ih * 1.25, two ? {y: y + 3, h: ih - 3} : false); R.setScissorTest(true); R.setScissor(x, HT - y - ih, iw, ih); R.setViewport(x, HT - y - ih, iw, ih); R.shadowMap.autoUpdate = false; R.render(S.scene, S.cam2); R.setScissorTest(false);
    };
    me.still = () => { if (S.owner !== me || !S.ren || !c) return; me.draw(lt, lw); const k = document.createElement("canvas"); k.width = S.cv.width; k.height = S.cv.height; k.className = "c3-gl c3-still"; k.getContext("2d").drawImage(S.cv, 0, 0); const a = box.querySelector(".c3-still"); if (a) a.remove(); box.insertBefore(k, lab); };
    Object.assign(me, {go, turn, size, breit: () => breit(), home: () => go(vn), moving: () => ct < 1, ready: () => { own(); return S.ready; }, get cv() { return S.cv; }});
    return me;
  }
  return {supported, view, VIEWS, state: S};
})();
