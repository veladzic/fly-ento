/* „Steigende Fische lesen“ auf der Seite „Technik nach Stadium“: sechs Steigformen als bewegte Szene.
   Unten die Bühne aus uw.js (Schnitt durchs Wasser), oben derselbe Moment vom Ufer aus: Wasserfläche mit Ringen, Wölbung, Spritzern, Blasen und dem Fisch, soweit er herausschaut.
   Jede Form F: Wasser (D Tiefe, air Luft, flow, rough), P Dauer, T Zeitpunkt der Aufnahme, st Standbild bei wenig Bewegung, Wege für den Fisch und die Beute, Ereignisse an der Oberfläche.
   Texte stehen in wissen.js (RISES, RMOVE), Rahmen und Karte in wasser.js. Lädt mit uw.js nach */
window.STEIGEN = (function () {
  const X = window.THREE, { U, GL, LIT, FV, mat, tex } = UW.parts, { mix, clamp, ease } = UW, TAU = Math.PI * 2, bump = (a, b, x) => x <= a || x >= b ? 0 : Math.pow(Math.sin(Math.PI * (x - a) / (b - a)), 2);

  /* Weg durch Stützpunkte [Zeit, x, y, Neigung, Biegung, Maul, Ausschlag, Schläge je s]: glatt, ohne Überschwingen */
  function way(K, t) {
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), p = K[Math.max(0, i - 1)], n = K[Math.min(K.length - 1, i + 2)], out = [];
    for (let k = 1; k < 8; k++) { const d = (b[k] - a[k]) / h, sl = (q, r, s) => { const l = (r[k] - q[k]) / ((r[0] - q[0]) || 1), m = (s[k] - r[k]) / ((s[0] - r[0]) || 1); return l * m <= 0 ? 0 : 2 * l * m / (l + m); }, m0 = i ? sl(p, a, b) : 0, m1 = i < K.length - 2 ? sl(a, b, n) : 0, u2 = u * u, u3 = u2 * u; out.push(a[k] * (2 * u3 - 3 * u2 + 1) + (b[k] * (3 * u2 - 2 * u3)) + h * (m0 * (u3 - 2 * u2 + u) + m1 * (u3 - u2))); if (!isFinite(d)) out[k - 1] = a[k]; }
    return out;
  }
  const SC = .42 / 1.18; /* Schnauze bis Drehpunkt, je Länge */
  const snout = (q, L) => [q[0] - SC * L * Math.cos(q[2]), q[1] + SC * L * Math.sin(q[2])];

  /* ---------- Die sechs Formen ---------- */
  const F = [
    /* Kopf, Rücken, Schwanz: rollt langsam durch den Film, nimmt liegende Spinner */
    {k: "ht", D: .38, air: .14, foot: .05, flow: .15, rough: .005, L: .42, P: 7, T: 2.35, st: 2.95, prey: "b_spinner", pw: .115, py: .25, n: 3, gap: .34, weed: 40, stones: [[-.95, -.9, .13], [.9, -1.1, .16], [-.2, -1.5, .15]],
      K: [[0, .13, -.27, .04, 0, 0, .6, 1.2], [1.1, .12, -.235, .20, 0, 0, .7, 1.4], [2.05, .08, -.090, .42, 0, .15, .7, 1.4], [2.35, .06, -.058, .37, .05, .65, .5, 1.3], [2.55, .035, -.036, .26, .18, .10, .5, 1.3], [2.95, -.02, -.012, -.02, .34, 0, .5, 1.3], [3.40, -.075, -.032, -.31, .30, 0, .6, 1.4], [3.80, -.105, -.088, -.44, .12, 0, .7, 1.5], [4.5, -.10, -.21, -.24, 0, 0, .6, 1.3], [5.7, .04, -.27, .02, 0, 0, .6, 1.2], [7, .13, -.27, .04, 0, 0, .6, 1.2]],
      ring: [[2.42, -.10, .008], [3.0, -.06, .005], [3.75, .12, .007]], bub: [2.5, 2, -.10], mound: t => [mix(-.05, .02, ease((t - 2.4) / 1.2)), .16, .006 * bump(2.4, 3.6, t)]},
    /* Wölbung: nimmt knapp unter dem Film, der Rücken hebt das Wasser */
    {k: "bulge", D: .38, air: .14, foot: .05, flow: .16, rough: .005, L: .42, P: 6.4, T: 2.3, st: 2.75, prey: "b_emer", pw: .095, py: .5, sub: -.038, n: 3, gap: .36, weed: 40, stones: [[-.9, -1.1, .15], [.95, -.9, .13]],
      K: [[0, .10, -.27, .03, 0, 0, .6, 1.2], [1.1, .10, -.24, .18, 0, 0, .7, 1.4], [2.0, .06, -.125, .34, 0, .2, .7, 1.4], [2.3, .045, -.100, .32, .05, .7, .5, 1.3], [2.5, .02, -.082, .18, .14, .05, .5, 1.3], [2.85, -.03, -.066, -.04, .22, 0, .5, 1.3], [3.3, -.08, -.095, -.24, .12, 0, .7, 1.4], [4.0, -.09, -.19, -.22, 0, 0, .7, 1.4], [5.2, .03, -.265, .02, 0, 0, .6, 1.2], [6.4, .10, -.27, .03, 0, 0, .6, 1.2]],
      ring: [[2.95, -.03, .007], [3.35, -.05, .005]], mound: t => [mix(.03, -.06, ease((t - 2.3) / 1)), .15, .021 * bump(2.1, 3.7, t)]},
    /* Platscher: schießt hinter einem flüchtenden Tier her */
    {k: "splash", D: .43, air: .19, foot: .05, flow: .42, rough: .015, L: .38, P: 6, T: 2.6, st: 2.68, prey: "b_sedge", pw: .10, py: .80, n: 1, gap: 1, skate: 1, weed: 0, stones: [[-.8, -.8, .15], [.35, -1.3, .18], [1, -.8, .13], [-.2, -.7, .09]],
      K: [[0, .16, -.35, .02, 0, 0, .8, 2.0], [2.12, .16, -.35, .06, 0, 0, .9, 2.4], [2.32, .12, -.26, .62, 0, 0, 1.3, 6], [2.5, .06, -.125, .86, 0, .5, 1.2, 7], [2.6, .02, -.055, .84, 0, 1, 1.0, 7], [2.72, -.02, -.002, .52, .10, .2, 1.0, 6], [2.86, -.05, -.004, .06, .22, 0, 1.2, 6], [3.02, -.06, -.07, -.42, .14, 0, 1.4, 6], [3.3, .02, -.22, -.60, 0, 0, 1.3, 5], [3.75, .14, -.34, -.12, 0, 0, .9, 3], [6, .16, -.35, .02, 0, 0, .8, 2.0]],
      yaw: t => .85 * bump(2.75, 3.7, t), ring: [[2.6, -.10, .024], [2.85, -.02, .020], [3.0, .05, .014]], spray: [[2.56, -.10, 44, 1.45], [2.80, .02, 40, 1.35]], foam: [2.6, -.05, 1], bub: [2.66, 9, -.06], mound: t => [-.06, .13, .020 * bump(2.48, 2.8, t)]},
    /* Tailing: kopfüber am Grund in flachem Wasser */
    {k: "tail", D: .245, air: .13, foot: .05, flow: .13, rough: .004, L: .42, P: 7.5, T: 3.3, st: 3.2, prey: "b_gamm", pw: .046, py: .5, bottom: 1, n: 3, gap: 1, weed: 26, stones: [[-.95, -.7, .07], [.92, -.9, .09], [.30, -1.1, .08]],
      K: [[0, .06, -.155, -.05, 0, 0, .6, 1.1], [1.2, .04, -.145, -.34, 0, 0, .8, 1.2], [2.0, .02, -.128, -.60, -.10, .3, 1.0, 1.1], [2.6, .005, -.122, -.68, -.12, .1, 1.2, 1.1], [3.25, -.005, -.126, -.62, -.12, .5, 1.2, 1.1], [3.9, -.02, -.121, -.70, -.12, .1, 1.3, 1.1], [4.6, -.02, -.127, -.60, -.10, .4, 1.1, 1.1], [5.4, .0, -.140, -.34, 0, 0, .8, 1.2], [6.4, .05, -.155, -.05, 0, 0, .6, 1.1], [7.5, .06, -.155, -.05, 0, 0, .6, 1.1]],
      ring: [[2.1, .22, .0045], [2.8, .21, .0045], [3.5, .20, .005], [4.2, .20, .0045], [4.9, .21, .004]], silt: [2.0, 5.0]},
    /* Schlürfen: steht dicht unter dem Film und hebt nur den Kopf */
    {k: "sip", D: .36, air: .13, foot: .05, flow: .13, rough: .0035, L: .42, P: 4.6, T: 2.3, st: 2.34, prey: "b_mueck", pw: .055, py: .84, n: 5, gap: .20, weed: 40, stones: [[-.95, -.9, .14], [.85, -1.2, .16]],
      K: [[0, .055, -.125, .08, 0, 0, .55, 1.2], [1.2, .055, -.118, .16, 0, 0, .5, 1.1], [2.1, .045, -.074, .46, -.04, .10, .4, 1.0], [2.32, .042, -.071, .47, -.04, .28, .4, 1.0], [2.6, .040, -.082, .34, 0, 0, .5, 1.1], [3.1, .040, -.112, -.02, .10, 0, .6, 1.3], [3.6, .050, -.130, -.08, 0, 0, .6, 1.3], [4.6, .055, -.125, .08, 0, 0, .55, 1.2]],
      ring: [[2.34, -.095, .0042, 1.7]], bub: [2.4, 1, -.095], mound: t => [.02, .13, .0055 * bump(2.6, 3.7, t)]},
    /* Sprung: ganz aus dem Wasser */
    {k: "jump", D: .54, air: .42, foot: .05, flow: .34, rough: .011, L: .50, P: 6.6, T: 2.31, st: 2.72, prey: "b_pup", pw: .085, py: .5, up: 1, n: 1, gap: 1, weed: 0, ty: .15, stones: [[-.8, -.9, .18], [.5, -1.4, .20], [.95, -.8, .14]],
      K: [[0, .30, -.40, .02, 0, 0, .8, 1.8], [1.95, .30, -.40, .06, 0, 0, .9, 2.4], [2.18, .25, -.34, .80, 0, .1, 1.3, 7], [2.36, .17, -.10, 1.08, 0, .9, 1.2, 8], [2.46, .13, .06, 1.02, .03, .8, 1.0, 8], [2.60, .055, .22, .58, .12, .1, .9, 7], [2.72, -.015, .27, .02, .16, 0, .9, 6], [2.84, -.085, .22, -.54, .12, 0, .9, 6], [2.98, -.155, .06, -.95, .04, 0, 1.0, 6], [3.10, -.20, -.12, -1.0, 0, 0, 1.2, 6], [3.4, -.22, -.34, -.58, 0, 0, 1.1, 4], [4.0, -.10, -.39, -.10, 0, 0, .9, 2.4], [5.6, .28, -.40, .02, 0, 0, .8, 1.8], [6.6, .30, -.40, .02, 0, 0, .8, 1.8]],
      ring: [[2.42, .10, .020], [3.0, -.26, .026], [3.12, -.24, .020]], spray: [[2.33, .08, 34, 1.45], [2.99, -.25, 46, 1.7]], foam: [3.0, -.25, 1], bub: [3.05, 8, -.24], mound: t => [.12, .12, .018 * bump(2.26, 2.5, t)]}
  ];

  /* ---------- Wasserfläche von oben ---------- */
  const HGT = `
    uniform vec4 uR[5];uniform float uRk[5];uniform vec4 uMd;uniform vec4 uFo;uniform vec3 uTC,uTX,uTY,uTZ;
    float hgt(vec2 q){float f=uFlow*t,s=wav(q.x,q.y)*.9+(texture2D(tN,vec2((q.x-f*1.02)*2.3,q.y*1.9+t*.05)).b-.5)*uRough*.22;
      for(int i=0;i<5;i++){vec4 r=uR[i];if(r.w==0.)continue;float a=r.z,k=uRk[i],d=length(q-vec2(r.x+uFlow*a*.8,r.y)),e=(d-a*.42/sqrt(k))*k;s+=r.w*exp(-a*1.25)*cos(e*34.)*exp(-e*e/.0125);}
      vec2 m=(q-uMd.xy)/vec2(uMd.z,uMd.z*.62);return s+uMd.w*exp(-dot(m,m));}
    vec3 nrm(vec2 q,float h){float e=.007;return normalize(vec3((h-hgt(q+vec2(e,0.)))/e,1.,(h-hgt(q+vec2(0.,e)))/e));}`;
  const TV = `varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,.9999,1.);}`;
  const TF = GL + HGT + `varying vec2 vP;uniform sampler2D tK;
    vec3 stones(vec2 q){float m=smoothstep(.35,.65,texture2D(tN,q*.11).b);vec3 a=texture2D(tK,q*.92).rgb,b=texture2D(tK,mat2(.8,.6,-.6,.8)*q*.71+.31).rgb;return mix(a,b,m);}
    void main(){vec3 d=normalize(uTZ+uTX*vP.x+uTY*vP.y);float k=-uTC.y/d.y,h=0.;vec3 p=uTC+d*k;for(int i=0;i<3;i++){h=hgt(p.xz);k=(h-uTC.y)/d.y;p=uTC+d*k;}
      vec3 n=nrm(p.xz,h);float nv=max(dot(n,-d),0.),F=.03+.97*pow(1.-nv,5.);vec3 R=reflect(d,n);
      /* Spiegelbild: heller Himmel über dunklen Bäumen */
      float el=R.y+(texture2D(tN,vec2(R.x*.5+.2,.3)).b-.5)*.30;vec3 re=mix(vec3(.12,.20,.11),vec3(.80,.89,.92),smoothstep(.36,.56,el));
      vec3 T=refract(d,n,.752);float kb=(uD+h)/max(-T.y,.2);vec3 b=p+T*kb;vec3 g=stones(b.xz)*(.78+1.05*caus(b.xz*1.25)*exp(-uD));vec3 c=mix(g*exp(-kb*vec3(1.25,.42,.62)),wc(-uD*.42)*.80,1.-exp(-kb*(uMurk*3.4+.35)));
      c=mix(c,re,clamp(F*4.2,0.,.94));vec3 S=normalize(vec3(.30,.62,-.72));c+=vec3(1.,.98,.90)*(pow(max(dot(R,S),0.),260.)*1.3+pow(max(dot(R,S),0.),40.)*.10);
      /* Schaumflecken treiben mit; Schaum nach dem Platschen */
      float fl=texture2D(tN,vec2((p.x-uFlow*t)*1.9,p.z*4.6)).b*texture2D(tN,vec2((p.x-uFlow*t)*6.3,p.z*9.7)).b;c=mix(c,vec3(.93,.97,.96),smoothstep(.40,.50,fl)*.55*smoothstep(.006,.014,uRough));
      if(uFo.w>0.){vec2 q=p.xz-vec2(uFo.x+uFlow*uFo.z*.8,uFo.y);float r=length(q*vec2(1.,1.25))/(.10+uFo.z*.13),no=texture2D(tN,q*5.2+uFo.z*.05).b*.6+texture2D(tN,q*15.-uFo.z*.1).b*.4;c=mix(c,vec3(.95,.985,.98),uFo.w*smoothstep(.40,.62,no+.34*(1.-r)-uFo.z*.15)*smoothstep(1.35,.55,r)*exp(-uFo.z*.9)*.9);}
      gl_FragColor=vec4(c,1.);}`;
  /* Fisch in diesem Bild: über Wasser nass und klar, darunter vom Wasser gefärbt und nur ein Stück weit zu sehen */
  const FT = GL + LIT + HGT + `varying vec2 vU;varying vec3 vN,vW;varying vec2 vK;uniform sampler2D tS;uniform float uGl;void main(){float k=floor(vK.x+.5);bool fin=k>.5&&k<2.5;vec4 c=texture2D(tS,vU);if(c.a<.05)discard;vec3 n=normalize(vN),V=normalize(uTC-vW);if(dot(n,V)<0.)n=-n;
      vec3 S=normalize(vec3(.32,.86,.42)),H=normalize(S+V);vec3 r=c.rgb*(mix(vec3(.36,.36,.30),vec3(.72,.80,.84),n.y*.5+.5)+vec3(.92,.88,.76)*max(dot(n,S)*.75+.25,0.))+vec3(1.)*(fin?.10:.42)*pow(max(dot(n,H),0.),38.);
      if(!fin&&k<.5&&vK.y>.02)r=mix(r,mix(wc(-.2),vec3(.86,.94,.95),smoothstep(-.4,.7,reflect(-V,n).y))*(.45+.8*dot(c.rgb,vec3(.3,.55,.15))),vK.y*.35);
      float h=hgt(vW.xz),e=vW.y-h,a=fin?mix(.45,1.,c.a):1.;
      if(e<0.){float s=-e/max(V.y,.25);r=mix(r*exp(-s*vec3(2.2,.7,1.)),wc(-.25)*.8,1.-exp(-s*3.2));a*=exp(-s*(2.6+uMurk*3.))*.92;}
      r=mix(r,vec3(.93,.98,.97),(1.-smoothstep(0.,.0026,abs(e)))*.5);gl_FragColor=vec4(r,a);}`;
  /* Beute auf dem Wasser */
  const PT = GL + HGT + `varying vec2 vU;varying vec3 vW;uniform sampler2D tS;uniform float uA;void main(){vec4 c=texture2D(tS,vU,-.5);if(c.a<.02)discard;vec3 r=c.rgb/max(c.a,.001);float e=vW.y-hgt(vW.xz),a=c.a*uA;if(e<-.012){float s=-e/.45;r=mix(r,wc(-.2)*.8,1.-exp(-s*4.));a*=exp(-s*5.);}gl_FragColor=vec4(r,a);}`;
  /* Tropfen, Blasen, Gischt, Schlamm: aP = Ort und Größe, aQ = Deckkraft und Art */
  const DV = `attribute vec4 aP;attribute vec2 aQ;varying vec2 vQ;varying vec2 vA;varying vec3 vW;uniform vec3 uRi,uUp;void main(){vQ=position.xy;vA=aQ;vec3 p=aP.xyz+(uRi*position.x+uUp*position.y)*aP.w;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const DF = GL + `varying vec2 vQ;varying vec2 vA;varying vec3 vW;void main(){float d=length(vQ);if(d>1.||vA.x<.01)discard;float hi=exp(-dot(vQ-vec2(-.35,.4),vQ-vec2(-.35,.4))*14.);vec3 c;float a;
      if(vA.y<.5){c=mix(vec3(.74,.86,.86),vec3(1.),hi+.35*smoothstep(-.2,.9,vQ.y));a=.85*(1.-smoothstep(.75,1.,d));}
      else if(vA.y<1.5){float r=smoothstep(.55,.86,d)*(1.-smoothstep(.90,1.,d));c=mix(vec3(.80,.93,.90),vec3(1.),hi);a=clamp(r*.85+hi*1.1+.10,0.,1.);}
      else if(vA.y<2.5){float n=texture2D(tN,vQ*.35+vA.x*3.+vW.xy).b;c=vec3(.94,.98,.98);a=(1.-smoothstep(.1,1.,d))*smoothstep(.28,.62,n)*.85;}
      else{c=vec3(.42,.36,.26);a=(1.-smoothstep(0.,1.,d))*.40;}
      gl_FragColor=vec4(c,a*vA.x);}`;
  const ND = 140;
  function dots() { const G = new X.InstancedBufferGeometry(), q = new X.PlaneGeometry(2, 2); G.index = q.index; G.setAttribute("position", q.attributes.position); const P = new X.InstancedBufferAttribute(new Float32Array(ND * 4), 4), Q = new X.InstancedBufferAttribute(new Float32Array(ND * 2), 2); P.usage = Q.usage = X.DynamicDrawUsage; G.setAttribute("aP", P); G.setAttribute("aQ", Q); G.instanceCount = 0; return {G, P, Q}; }
  const h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- Ansicht ---------- */
  function view(box, i0, o) {
    o = o || {}; let f = F[i0 || 0], t0 = null, D = null, up = null, ph = -1; const Z = .30, W0 = -.16; /* Fisch steht etwas hinter der Schnittfläche */
    const uT = {uR: {value: [0, 1, 2, 3, 4].map(() => new X.Vector4())}, uRk: {value: [1, 1, 1, 1, 1]}, uMd: {value: new X.Vector4(0, 0, 1, 0)}, uFo: {value: new X.Vector4()}, uTC: {value: new X.Vector3()}, uTX: {value: new X.Vector3()}, uTY: {value: new X.Vector3()}, uTZ: {value: new X.Vector3()}};
    const opts = () => ({D: f.D, air: f.air, foot: f.foot, flow: f.flow, rough: f.rough, murk: .20, lit: 1, weed: f.weed, stones: f.stones, seed: 33, top: .47, fresh: 1, fish: [{sp: "trout", L: f.L, x: f.K[0][1], y: f.K[0][2], z: W0}],
      sprites: Array.from({length: f.n}, (_, i) => ({id: "p" + i, src: UWK.cut(f.prey), w: f.pw, on: false})), build, frame, over, label: o.label || ""});
    /* zweite Szene: nach jedem Neuaufbau der Bühne neu, denn sie teilt Fisch, Beute und Tropfen mit ihr */
    function build(v) {
      const S = UW.state.S; D = dots(); const side = new X.Mesh(D.G, mat(DV, DF, {uRi: {value: new X.Vector3(1, 0, 0)}, uUp: {value: new X.Vector3(0, 1, 0)}}, {transparent: true, depthWrite: false})); side.frustumCulled = false; side.renderOrder = 8; side.userData.own = 1; S.set.add(side);
      const sc = new X.Scene(), cam = new X.PerspectiveCamera(30, 1, .05, 30), fs = v.fish[0], wa = new X.Mesh(new X.PlaneGeometry(2, 2), mat(TV, TF, uT, {depthWrite: false, depthTest: false})); wa.frustumCulled = false; wa.renderOrder = -5; sc.add(wa);
      const un = Object.assign({}, uT, fs.un), pre = new X.Mesh(fs.m.geometry, mat(FV, FT, un, {side: X.DoubleSide, colorWrite: false})), fi = new X.Mesh(fs.m.geometry, mat(FV, FT, un, {side: X.DoubleSide, transparent: true, depthFunc: X.LessEqualDepth})); pre.renderOrder = 1; fi.renderOrder = 2; [pre, fi].forEach(m => { m.frustumCulled = false; m.matrixAutoUpdate = false; sc.add(m); });
      const pr = Object.values(v.spr).map(s => { const m = new X.Mesh(s.m.geometry, mat(UW.parts.SV, PT, Object.assign({}, uT, s.un), {transparent: true, depthWrite: false, side: X.DoubleSide})); m.renderOrder = 4; m.frustumCulled = false; sc.add(m); return {m, s}; });
      const dm = new X.Mesh(D.G, mat(DV, DF, {uRi: {value: new X.Vector3(1, 0, 0)}, uUp: {value: new X.Vector3(0, 1, 0)}}, {transparent: true, depthWrite: false})); dm.frustumCulled = false; dm.renderOrder = 6; sc.add(dm);
      up = {sc, cam, pre, fi, pr, dm};
    }
    function frame(v, t) {
      if (t0 == null) t0 = t - (v.run ? 0 : f.st); let tau = (t - t0) % f.P; if (tau < 0) tau += f.P; v.tau = tau; const fi = v.fish[0], q = way(f.K, tau), L = f.L;
      fi.x = q[0]; fi.y = q[1]; fi.pit = q[2]; fi.arc = q[3]; fi.mo = q[4]; fi.amp = q[5]; fi.hz = q[6]; fi.yaw = f.yaw ? f.yaw(tau) : 0; fi.z = W0;
      const T = f.T, at = snout(way(f.K, T), L), al = ease(tau / .35) * (1 - ease((tau - f.P + .45) / .4)), n = [];
      for (let i = 0; i < f.n; i++) { const s = v.spr["p" + i]; let x, y, rot = 0, a = al, on = true; s.z = W0;
        if (f.bottom) { const j = [[0, 0], [-.075, .5], [.085, 1.1]][i], sn = snout(way(f.K, T), L); x = sn[0] - .012 + j[0] + .012 * Math.sin(tau * 1.3 + i * 2) * (i ? 1 : .4); y = -f.D + .022; rot = .1 * Math.sin(tau * 5 + i); s.flip = i === 2; if (!i) a *= 1 - ease((tau - T + .04) / .07); }
        else if (f.up) { const u = clamp(tau / T, 0, 1); x = at[0] + (tau - T) * .06 + .012 * Math.sin(tau * 5); y = mix(-f.D + .10, at[1] - .004, Math.pow(u, 1.35)); rot = -.5 + .12 * Math.sin(tau * 9); a *= 1 - ease((tau - T + .03) / .06); }
        else { x = at[0] - .004 + (tau - T) * f.flow - i * f.gap; const w = v.wave(x); if (f.skate) { x = at[0] + (tau - T) * f.flow * .8 + .035 * Math.sin(tau * 6.2) * clamp(T - tau, 0, 1); y = w + (.5 - f.py) * -f.pw * .23 + Math.abs(Math.sin(tau * 7.5)) * .016 * clamp((T - tau) * 3, 0, 1); rot = .10 * Math.sin(tau * 15); }
          else y = f.sub ? f.sub + .004 * Math.sin(tau * 2 + i) : w + (f.py - .5) * f.pw * .31; rot += .05 * Math.sin(tau * 1.7 + i); if (!i) a *= 1 - ease((tau - T + .03) / .07); s.flip = false; }
        s.x = x; s.y = y; s.rot = rot; s.a = a; s.on = on && a > .01 && Math.abs(x) < v.W * .62; }
      /* Ringe: im Schnitt drei, von oben fünf */
      const R = f.ring.map(r => [r[1], tau - r[0], r[2], r[3] || 1]).filter(r => r[1] >= 0 && r[1] < 3.4); v.rings.forEach((r, i) => { const s = R[R.length - 1 - i]; r.x = s ? s[0] : 0; r.age = s ? s[1] : 99; r.a = s ? s[2] : 0; });
      for (let i = 0; i < 5; i++) { const s = R[R.length - 1 - i]; uT.uR.value[i].set(s ? s[0] : 0, W0, s ? s[1] : 0, s ? s[2] * 1.15 : 0); uT.uRk.value[i] = s ? s[3] : 1; }
      const m = f.mound ? f.mound(tau) : [0, 1, 0]; v.mound = m; uT.uMd.value.set(m[0], W0, m[1], m[2]); const fo = f.foam, fa = fo ? tau - fo[0] : -1; uT.uFo.value.set(fo ? fo[1] : 0, W0, Math.max(0, fa), fa > 0 && fa < 3.6 ? fo[2] : 0);
      drops(v, tau); const p = o.cap ? o.cap.findIndex((c, i) => tau < (f.K && phases(f)[i + 1] || 1e9)) : -1; if (p !== ph && o.onphase) { ph = p; o.onphase(p); }
    }
    /* Zeitpunkte für die Beschriftung: Anstieg, Aufnahme, danach */
    const phases = g => [0, g.T - (g.k === "splash" || g.k === "jump" ? .12 : .35), g.k === "tail" ? 5.2 : g.T + (g.k === "ht" ? 1.75 : g.k === "bulge" ? 1.35 : g.k === "jump" ? .85 : .75)];
    function drops(v, tau) {
      let n = 0; const P = D.P.array, Q = D.Q.array, put = (x, y, z, r, a, k) => { if (n >= ND || a < .01) return; P.set([x, y, z, r], n * 4); Q.set([a, k], n * 2); n++; };
      (f.spray || []).forEach(([t1, x0, m, sp], j) => { const a = tau - t1; if (a < 0 || a > 1) return; for (let i = 0; i < m; i++) { const s = j * 97 + i, w = h1(s) * TAU, vh = (.18 + .62 * h1(s + 31)) * sp * .75, vy = (.75 + 1.15 * h1(s + 57)) * sp, de = h1(s + 71) * .06, u = a - de; if (u < 0) continue; const y = .004 + vy * u - 4.9 * u * u; if (y < -.004) continue;
        const soft = i % 5 === 0; put(x0 + Math.cos(w) * (.03 + vh * u), y, W0 + Math.sin(w) * (.03 + vh * u) * .8, soft ? .026 + .075 * u : .0034 + .0068 * Math.pow(h1(s + 13), 2), soft ? (1 - u * 2.2) * .7 : 1, soft ? 2 : 0); } });
      if (f.bub) { const [t1, m, x0] = f.bub, a = tau - t1; if (a > 0) for (let i = 0; i < m; i++) { const l = 1.3 + 1.5 * h1(i + 5), w = h1(i + 9) * TAU, r = m > 3 ? .02 + .09 * h1(i + 17) : .012 * i; if (a > l) continue; const x = x0 + Math.cos(w) * r + f.flow * a * .8; put(x, .003, W0 + Math.sin(w) * r, (m > 3 ? .0045 : .0062) + .0045 * h1(i + 23), ease(a / .12), 1); if (m > 3 && a < 1.1) put(x0 + Math.cos(w) * r * .7 + f.flow * a * .4, -.10 * h1(i + 3) - .05 + a * .13, W0 + .02, .003 + .004 * h1(i + 41), (1 - a / 1.1) * .9, 1); } }
      if (f.silt) for (let i = 0; i < 16; i++) { const l = 1.5, a = ((tau - f.silt[0] - i * .19) % (l * 2) + l * 2) % (l * 2), b = tau - a; if (a > l || b < f.silt[0] || b > f.silt[1]) continue; const s = snout(way(f.K, Math.min(tau, f.silt[1])), f.L); put(s[0] + (h1(i) - .5) * .06 + f.flow * a * .5, -f.D + .012 + a * .028 * (.4 + h1(i + 7)), W0 + (h1(i + 3) - .5) * .05, .014 + a * .028, (1 - a / l) * ease(a / .2) * .8, 3); }
      D.G.instanceCount = n; D.P.needsUpdate = D.Q.needsUpdate = true;
    }
    function over(v, R) {
      if (!up) return; const w = v.box.clientWidth, h = v.box.clientHeight - v.hb, el = .42, dist = 2.7, hw = v.W / 2 * 1.02, c = up.cam, ty = f.ty || .055, C = new X.Vector3(0, ty + Math.sin(el) * dist, W0 - .02 + Math.cos(el) * dist), Tz = new X.Vector3(0, -Math.sin(el), -Math.cos(el)), Ty = new X.Vector3(0, Math.cos(el), -Math.sin(el));
      c.position.copy(C); c.up.copy(Ty); c.lookAt(C.clone().add(Tz)); c.aspect = w / h; c.fov = 2 * Math.atan(hw * h / w / dist) * 180 / Math.PI; c.updateProjectionMatrix(); c.updateMatrixWorld();
      uT.uTC.value.copy(C); uT.uTZ.value.copy(Tz).multiplyScalar(dist); uT.uTX.value.set(hw, 0, 0); uT.uTY.value.copy(Ty).multiplyScalar(hw * h / w); const fs = v.fish[0];
      [up.pre, up.fi].forEach(m => { m.geometry = fs.m.geometry; m.visible = fs.m.visible; m.matrix.copy(fs.m.matrix.compose(fs.m.position, fs.m.quaternion, fs.m.scale)); m.matrixWorldNeedsUpdate = true; });
      up.pr.forEach(({m, s}) => { m.visible = s.m.visible; m.position.copy(s.m.position); m.scale.copy(s.m.scale); m.rotation.set(-el * .9, s.flip ? Math.PI : 0, s.flip ? -s.rot : s.rot); }); up.dm.material.uniforms.uUp.value.copy(Ty); R.render(up.sc, c);
    }
    const v = UW.view(box, opts());
    v.pick = i => { f = F[i]; t0 = null; ph = -1; up = null; v.set(opts()); }; v.again = () => { t0 = null; ph = -1; v.kick(); }; v.phases = () => phases(f);
    return v;
  }
  return {view, FORMS: F.map(f => f.k)};
})();
