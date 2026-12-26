"use strict";
/* Die Fliege aus dem Baukasten im Fluss: gezeichnet von fly-render.js, bewegt sich aber wie am Vorfach.
   Weiche Fasern biegen sich in der Strömung und schlängeln, Jighaken schwimmen mit der Spitze nach oben, Trockenfliegen sitzen im Film.
   Maße wie im Modell: 100 = Hakenschenkel, x mit der Strömung (Öhr links), y nach oben, z zum Betrachter.
   FLYWATER.view(feld, {build, kind, move, cam, label, onstep(text), ontune(v), onready, onfail}) → {update, setMove, setCam, toggle, pause, zoomBy, reset, destroy, moves, move, cam, play, kind, about} */
window.FLYWATER = (function () {
  const T3 = THREE, R = FlyRender, FM = FlyModel, U = R.GL.U, PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ---------- Wie weich ist ein Material? 0 = steif, 1 = Marabou ---------- */
  const SOFT = { marabou: 1, rabbit: .82, fox: .72, cdc: .62, ostrich: .8, craftfur: .66, nayat: .55, ep: .42, partridge: .55, hen: .5, mallard: .45, fur: .5, zelon: .4, yarn: .42, poly: .25, flashabou: .7, krystal: .42, synthetic: .3, squirrel: .4, snowshoe: .2, bucktail: .3, calftail: .2, hackletip: .28, woodduck: .3, turkey: .12, rubber: .8, hacklefib: .16, pheasant: .2, rooster: .16, cdl: .1, microfib: .08, tippet: .14, moose: .06, elk: .06, deer: .08, biot: .06, chenille: .2, brush: .3, mop: .5, foam: 0 };

  /* ---------- Wasser: Hintergrund, Grund, Oberfläche ---------- */
  const E = {
    uEn: { value: new T3.Vector4(-900, 420, .0011, 1) }, /* Grund y, Oberfläche y, Trübung, Größe der Steine */
    uGo: { value: new T3.Vector2() }, uGl: { value: new T3.Vector3(0, 1, 0) }, uCut: { value: 0 }, /* Weg über Grund, Schnittfläche (Richtung zur Kamera x, z und Abstand) */
    uDi: { value: Array.from({ length: 20 }, () => new T3.Vector4(0, 0, 0, 20)) }, uDn: { value: 0 }, uKi: { value: null }, uPu: { value: new T3.Vector4(0, 0, 0, 9) }, uMo: { value: new T3.Vector3() }, uRa: { value: new T3.Vector4(0, 0, 9, 0) }
  };
  const WATER = R.GL.BGN + `
    uniform vec4 uEn,uRa;uniform vec2 uGo,uWo;uniform vec3 uGl;uniform float uCut;uniform vec4 uDi[20];uniform int uDn;uniform sampler2D uKi;` + R.GL.WAVE + `
    /* Farbe des Wassers in eine Richtung: unten dunkel, nach oben zum Licht hin hell */
    vec3 wc(vec3 d){float u=d.y;vec3 c=mix(vec3(.006,.030,.028),vec3(.022,.098,.088),smoothstep(-.7,.10,u));return mix(c,vec3(.110,.300,.245),smoothstep(.02,.80,u))*(1.+.25*d.x*-1.);}
    /* Ufer und Himmel */
    vec3 luft(vec3 d,float bl){float A=atan(d.x,-d.z),a=.15+asin(sin(A-.15)),y=d.y;
      float f=fb(d*7.),f2=fb(d*17.+4.),lt=smoothstep(.46,.74,fb(d*vec3(5.,4.,5.)+2.));vec3 up=mix(vec3(.010,.024,.010),vec3(.060,.105,.026),f)*(.5+f2*1.1);up+=vec3(.190,.230,.075)*lt*lt*(.3+.7*smoothstep(-.02,.25,y));
      if(bl>.5)for(int k=0;k<2;k++){float cs=k==0?.052:.030;vec4 b=bok(vec2(a,y)+float(k)*7.3,cs,k==0?.34:.26,vec2(.20,.40),float(k)*31.);up+=mix(vec3(.30,.42,.08),vec3(.75,.66,.26),b.y)*b.x*(.03+.20*b.z*b.z)*smoothstep(.004,.05,y);}
      vec3 s=mix(vec3(.72,.82,.86),vec3(.46,.66,.90),smoothstep(.2,1.,y));s+=vec3(.30,.28,.24)*smoothstep(.52,.70,fb(d*vec3(2.2,3.4,2.2)+9.));
      return mix(up,s,smoothstep(.24,.42,y+.22*(f-.5)+.10*(f2-.5)));}
    /* Kies: Bild des Grundes, zweimal gedreht gemischt, damit sich nichts wiederholt */
    vec3 kies(vec2 q,float bl){q/=1500.*uEn.w;float m=smoothstep(.35,.65,wn(q*3.1));vec3 a=texture2D(uKi,q*1.05,bl).rgb,b=texture2D(uKi,mat2(.8,.6,-.6,.8)*q*.86+.31,bl).rgb,c=mix(a,b,m);return c*c*(.55+.45*c);}
    vec3 grund(vec3 o,vec3 d,float way){float k=(uEn.x-o.y)/min(d.y,-.0008);vec3 p=o+d*k;float al=wn((p.xz+uGo)/900.+7.);
      vec3 c=kies(p.xz+uGo,clamp((k+way)/900.-.6,0.,3.5))*mix(vec3(1.),vec3(.66,.82,.38),smoothstep(.40,.80,al)*.7);float sh=way>0.?1.:shad(uKeyTex,uKeyMat,p,.8,.10,.004);
      c*=vec3(.16,.26,.24)+uKeyCol*vec3(.52,.62,.55)*sh*kau(p);float D=k+way;c*=exp(-D*.00035*vec3(2.2,.5,.8));return mix(c,wc(d),1.-exp(-D*uEn.z));}
    /* Neigung der Oberfläche: Wellen, Ring einer Störung und die Dellen, wo die Fliege den Film eindrückt */
    vec3 nrm(vec2 p){vec2 w=p+uWo,g=wave(p).yz;g+=.013*vec2(cos(dot(w,vec2(.031,.052))-uTw*2.9+2.*sin(w.y*.009)),cos(dot(w,vec2(-.044,.029))-uTw*2.4+2.*sin(w.x*.011)))+.007*vec2(cos(dot(w,vec2(.094,.036))-uTw*4.1),cos(dot(w,vec2(.052,-.101))-uTw*4.4));for(int i=0;i<20;i++){if(i>=uDn)break;vec4 t=uDi[i];vec2 e=p-t.xy;float r2=dot(e,e)/(t.w*t.w);if(r2<9.)g+=t.z*2.*e/(t.w*t.w)*exp(-r2);}
      if(uRa.z<3.){vec2 e=p-uRa.xy;float r=length(e)+.01,x=(r-uRa.z*150.)/26.;g+=e/r*cos(x*2.4)*exp(-x*x*.5)*uRa.w*exp(-uRa.z*1.3);}return normalize(vec3(-g.x,1.,-g.y));}
    vec3 strahl(vec3 o,vec3 d,vec3 c){float s=d.x*1.2+d.y*.55+o.x*.0004,b=wn(vec2(s*9.+uTw*.05,uTw*.09))*.6+wn(vec2(s*23.-uTw*.07,4.+uTw*.12))*.4;return c+vec3(.055,.150,.115)*smoothstep(.46,.86,b)*smoothstep(-.42,.30,d.y);}
    /* aus dem Wasser geschaut */
    vec3 nass(vec3 o,vec3 d){vec3 c;if(d.y<.0008)c=grund(o,d,0.);else{float k=(uEn.y-o.y)/d.y;if(k>9000.)return strahl(o,d,wc(d));vec3 p=o+d*k,n=nrm(p.xz);float fw=clamp(k/2600.,0.,1.);n=normalize(mix(n,vec3(0.,1.,0.),fw*.7));
        vec3 rf=reflect(d,n);if(rf.y>-.02)rf.y=-.02;vec3 sp=grund(p,normalize(rf),k)*.96;float ci=dot(d,n);
        /* Rand des Fensters: die Farben brechen leicht verschieden */
        vec3 F;vec3 lu=vec3(0.);for(int i=0;i<3;i++){float e=i==0?1.328:i==1?1.333:1.341,s2=e*e*(1.-ci*ci);if(s2>=1.){F[i]=1.;continue;}float ct=sqrt(1.-s2),a=(e*ci-ct)/(e*ci+ct),b=(e*ct-ci)/(e*ct+ci);F[i]=clamp(.5*(a*a+b*b),0.,1.);vec3 t=e*d+(ct-e*ci)*n;if(i==1)lu=luft(normalize(t),0.);else lu[i]=-1.;if(i==2&&lu[1]<0.)lu=vec3(0.);}
        lu=max(lu,vec3(0.));{float s2=1.777*(1.-ci*ci),ct=sqrt(max(0.,1.-s2));lu=luft(normalize(1.333*d+(ct-1.333*ci)*n),0.);}
        c=mix(lu*1.25,sp,F);c=mix(c,wc(d),1.-exp(-k*uEn.z*.8));}
      return uCut>.5?c:strahl(o,d,c);}
    /* durch die Luft geschaut: Ufer oder die Oberfläche von oben */
    vec3 trocken(vec3 o,vec3 d){if(d.y>-.0008)return luft(d,1.);float k=(uEn.y-o.y)/d.y;vec3 p=o+d*k,n=nrm(p.xz);n=normalize(mix(n,vec3(0.,1.,0.),clamp(k/5000.,0.,.75)));vec3 r=reflect(d,n);r.y=abs(r.y)+.004;float F=.02+.98*pow(1.-clamp(dot(-d,n),0.,1.),5.);
      vec3 q=refract(d,n,.75),t=mix(wc(q),grund(p,q,40.),exp(-(p.y-uEn.x)*.0016));return mix(t*.8,luft(normalize(r),0.)*.92,F)+vec3(.9,.95,.85)*pow(max(dot(normalize(r),normalize(vec3(-.58,.70,.36))),0.),240.)*1.5;}`;
  const SEA = R.GL.COMMON + WATER, HEADB = SEA + `varying vec2 vUv;uniform mat4 uInvVP;
    vec3 blick(){vec4 q=uInvVP*vec4(vUv*2.-1.,1.,1.);return normalize(q.xyz/q.w-cameraPosition);}
    vec3 scheibe(vec3 d){float t=(uGl.z-dot(cameraPosition.xz,uGl.xy))/dot(d.xz,uGl.xy);return cameraPosition+d*max(t,0.);}`;
  const VS = `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,.9999,1.);}`;
  const u = (o) => Object.assign({}, U, E, o || {});
  const bgMat = () => new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: HEADB + `
    void main(){vec3 d=blick(),c;if(uCut<.5)c=nass(cameraPosition,d);else{vec3 g=scheibe(d);float h=wave(g.xz).x*.8+uEn.y;c=g.y<h?nass(g,d):trocken(g,d);}gl_FragColor=vec4(max(c,vec3(0.)),1.);}`, uniforms: u(), depthWrite: false, depthTest: false });
  /* vordere Scheibe im Schnittbild: das Wasser vor der Fliege und die Wasserlinie */
  const glassMat = () => new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: HEADB + `
    void main(){vec3 d=blick(),g=scheibe(d);float e=g.y-(wave(g.xz).x*.8+uEn.y),w=length(g-cameraPosition)*.0016;if(e>w*3.)discard;
      float l=smoothstep(-w*2.6,-w*.6,e)*(1.-smoothstep(w*.8,w*2.6,e)),b=exp(e*.075)*step(e,0.);vec3 c=mix(vec3(.030,.130,.115),vec3(.70,.86,.82),l);gl_FragColor=vec4(c,max(l*.62,e<0.?.13+.22*b:0.));}`, uniforms: u(), transparent: true, depthWrite: false, depthTest: false });

  /* Steine: gerundete Körper, wandern mit dem Grund und kommen vorn wieder ins Bild */
  function stones() {
    const list = [], r = rng(9173), P = [], N = [], C = [], K = [], I = [], per = 2600, A = 14, B = 22; let nr = 0;
    const put = (x, z, s, sq) => { const f = [r() * 9, r() * 9, r() * 9], ro = r() * TAU, el = .7 + r() * .5, base = P.length / 3, id = r(), y0 = -.75 - r() * .35, hs = [0, 1, 2, 3].map(() => [r() * 2.6 - 1.3, r() * 2.6 - 1.3, r() * 2.6 - 1.3, r() * TAU]);
      list.push([x, z, s, el, ro]); const at = (a, b) => { const d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; let q = 1; hs.forEach((h, i) => { q += (.13 - i * .02) * Math.sin(h[0] * d[0] * 1.6 + h[1] * d[1] * 1.6 + h[2] * d[2] * 1.6 + h[3]); }); const X = d[0] * q, Z = d[2] * q * el; return [(X * Math.cos(ro) - Z * Math.sin(ro)) * s, (d[1] * q * sq + sq + y0 * sq) * s, (X * Math.sin(ro) + Z * Math.cos(ro)) * s]; };
      for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = Math.max(.001, i / A * PI * .999), b = j / B * TAU, p = at(a, b), p1 = at(a + .02, b), p2 = at(a, b + .02), e = p1.map((v, k) => v - p[k]), g = p2.map((v, k) => v - p[k]); let n = [g[1] * e[2] - g[2] * e[1], g[2] * e[0] - g[0] * e[2], g[0] * e[1] - g[1] * e[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); if (i === 0) n = [0, 1, 0]; P.push(...p); N.push(...n); C.push(x, z); K.push(id, s); }
      for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = base + i * (B + 1) + j, b = a + B + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } nr++; };
    /* hinter der Fliege große, davor nur flache kleine Steine; die Bahn der Fliege bleibt frei */
    for (let i = 0; i < 17; i++) put((i + r() * .7) / 17 * per, -170 - r() * 520, 60 + r() * 95, .62 + r() * .2);
    for (let i = 0; i < 12; i++) put((i + r() * .8) / 12 * per, -80 - r() * 60, 20 + r() * 26, .6 + r() * .2);
    for (let i = 0; i < 20; i++) put((i + r() * .8) / 20 * per, 60 + r() * 210, 14 + r() * 20, .5 + r() * .2);
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T3.Float32BufferAttribute(N, 3)); g.setAttribute("aCe", new T3.Float32BufferAttribute(C, 2)); g.setAttribute("aId", new T3.Float32BufferAttribute(K, 2)); g.setIndex(I);
    const m = new T3.Mesh(g, new T3.ShaderMaterial({ vertexShader: `attribute vec2 aCe,aId;uniform vec4 uEn;uniform vec2 uGo;varying vec3 vP,vN,vQ;varying vec2 vI;
      void main(){float k=uEn.w;vec3 p=position*k;p.x+=mod(aCe.x*k-uGo.x+${per / 2}.*k,${per}.*k)-${per / 2}.*k;p.z+=aCe.y>0.?max(aCe.y*k,aCe.y):aCe.y*max(k,1.);p.y+=uEn.x;vP=p;vN=normal;vQ=position;vI=aId;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: SEA + `varying vec3 vP,vN,vQ;varying vec2 vI;
      void main(){if(vP.y<uEn.x)discard;vec3 d=normalize(vP-cameraPosition),N=normalize(vN);float k=length(vP-cameraPosition),q=1./uEn.w;vec3 s=vQ*.05+vI.x*91.;float n1=fb(s),n2=fb(s*5.3+3.),n3=wn3(vQ*.9+vI.x*17.),n4=wn3(vQ*2.3+vI.x*7.);N=normalize(N+(vec3(wn3(vQ*.23),wn3(vQ*.23+9.),wn3(vQ*.23+19.))-.5)*.34);
        float t=fract(vI.x*7.13);vec3 c=t<.34?vec3(.150,.140,.115):t<.60?vec3(.085,.100,.110):t<.78?vec3(.200,.185,.150):t<.90?vec3(.140,.085,.060):vec3(.290,.280,.255);c*=.55+.9*n1;c*=.80+.45*n2;c=mix(c,c*.42,smoothstep(.70,.84,n3)*.8);c=mix(c,c*1.9+.02,smoothstep(.74,.90,n4)*.55);c*=mix(1.,.62,smoothstep(.06,.0,abs(fb(s*1.7+20.)-.5))*step(.5,fract(vI.x*3.7)));
        c=mix(c,vec3(.055,.070,.022)*(.6+.9*n2),smoothstep(.45,.95,N.y)*smoothstep(.38,.70,fb(vQ*.021+vI.x*31.))*.72);
        float ao=smoothstep(-.04,.30,(vP.y-uEn.x)/(vI.y*uEn.w));vec3 L=uKeyDir;float sh=shad(uKeyTex,uKeyMat,vP+N*2.,.8,.10,.004);
        vec3 o=c*(vec3(.40,.62,.56)*(.35+.65*N.y)*(.35+.65*ao)*.75+uKeyCol*vec3(.80,.92,.80)*max(dot(N,L),0.)*sh*kau(vP)*(.4+.6*ao)*1.25);
        vec3 H=normalize(L-d);o+=vec3(.16,.22,.20)*pow(max(dot(N,H),0.),26.)*sh*.35;o*=exp(-k*.00035*vec3(2.2,.5,.8));gl_FragColor=vec4(mix(o,wc(d),1.-exp(-k*uEn.z)),1.);}`, uniforms: u() }));
    m.frustumCulled = false;
    /* weicher Schatten rund um jeden Stein, sonst scheinen sie zu schweben */
    const bp = [], bc = [], bi = []; list.forEach(([x, z, s, el, ro], i) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { bp.push(a, b, s * 1.55); bc.push(x, z, el, ro); } bi.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2); });
    const h = new T3.BufferGeometry(); h.setAttribute("position", new T3.Float32BufferAttribute(bp, 3)); h.setAttribute("aCe", new T3.Float32BufferAttribute(bc, 4)); h.setIndex(bi);
    const f = new T3.Mesh(h, new T3.ShaderMaterial({ side: T3.DoubleSide, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aCe;uniform vec4 uEn;uniform vec2 uGo;varying vec3 vP;varying vec2 vI;
      void main(){float k=uEn.w,c=cos(aCe.w),s=sin(aCe.w);vec2 q=position.xy*vec2(1.,aCe.z+.12)*position.z*k;vec3 p=vec3(c*q.x-s*q.y,uEn.x+.3,s*q.x+c*q.y);p.x+=mod(aCe.x*k-uGo.x+${per / 2}.*k,${per}.*k)-${per / 2}.*k+position.z*k*.10;p.z+=aCe.y>0.?max(aCe.y*k,aCe.y):aCe.y*max(k,1.);vP=p;vI=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `precision highp float;uniform vec4 uEn;varying vec3 vP;varying vec2 vI;void main(){float a=smoothstep(1.,.45,length(vI));gl_FragColor=vec4(.004,.016,.014,a*.80*exp(-length(vP-cameraPosition)*uEn.z));}`, uniforms: u() })); f.frustumCulled = false; f.renderOrder = -5; m.blob = f; return m;
  }
  /* Schwebeteilchen treiben mit dem Wasser; daran sieht man, wie schnell die Fliege wirklich schwimmt. Zweite Sorte: aufgewirbelter Sand beim Aufsetzen */
  function motes() {
    const r = rng(311), n = 120, puff = 26, P = [], K = []; for (let i = 0; i < n + puff; i++) { P.push(r(), r(), r()); K.push(r(), i < n ? 0 : 1); }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(P, 3)); g.setAttribute("aK", new T3.Float32BufferAttribute(K, 2));
    const m = new T3.Points(g, new T3.ShaderMaterial({ vertexShader: `attribute vec2 aK;uniform vec4 uEn,uPu;uniform vec3 uMo;uniform vec2 uWo;uniform float uAsp,uH;varying float vA;varying vec3 vC;
      void main(){vec3 B=vec3(1500.,700.,1100.),p;float R;if(aK.y<.5){p=mod(position*B-vec3(uWo.x,uMo.y,uWo.y)+B*.5,B)-B*.5+vec3(0.,uMo.x,-60.);R=1.1+3.2*aK.x*aK.x;vA=(p.y>uEn.y-4.||p.y<uEn.x+2.)?0.:.16+.30*fract(aK.x*13.);vC=vec3(.55,.80,.66);}
        else{float a=uPu.w,e=1.-exp(-a*2.2);vec3 q=position*2.-1.;p=uPu.xyz+vec3(q.x*46.*e+a*46.,(.25+position.y)*40.*e-a*6.,q.z*40.*e);R=3.+20.*e*(.5+aK.x);vA=a<2.6?.20*(1.-e)*smoothstep(0.,.06,a)+.05*exp(-a*1.5)*step(.001,a):0.;vC=vec3(.42,.38,.27);}
        vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;vA*=smoothstep(60.,260.,d)*exp(-d*uEn.z*1.2);float s=(R*2.+abs(d-uMo.z)*.016)*projectionMatrix[1][1]/max(d,1.)*uH*.5;vA*=min(1.,R*R*7./max(1.,pow(R*2.+abs(d-uMo.z)*.016,2.)));gl_PointSize=clamp(s,1.,90.);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `precision highp float;varying float vA;varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vA*smoothstep(1.,.35,r);if(a<.004)discard;gl_FragColor=vec4(vC*.75,a);}`, uniforms: u({ uH: { value: 600 } }), transparent: true, depthWrite: false }));
    m.frustumCulled = false; m.renderOrder = 8; return m;
  }
  /* Vorfach: ein dünner Strich vom Öhr aus dem Bild, folgt der Fliege */
  function tippet() {
    const n = 40, g = new T3.BufferGeometry(), P = new Float32Array(n * 6), Q = new Float32Array(n * 6), S = new Float32Array(n * 2), I = []; for (let i = 0; i < n; i++) { S[i * 2] = -1; S[i * 2 + 1] = 1; if (i < n - 1) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute("position", new T3.BufferAttribute(P, 3)); g.setAttribute("aT", new T3.BufferAttribute(Q, 3)); g.setAttribute("aS", new T3.BufferAttribute(S, 1)); g.setIndex(I);
    const m = new T3.Mesh(g, new T3.ShaderMaterial({ side: T3.DoubleSide, transparent: true, depthWrite: false, vertexShader: `attribute vec3 aT;attribute float aS;uniform float uPx;varying float vS;varying vec3 vP;void main(){vec3 V=cameraPosition-position;float k=length(V);vec3 b=normalize(cross(aT,V));float w=max(.62,uPx*k*1.7);vP=position+b*aS*w*.5;vS=aS;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader: `precision highp float;varying float vS;varying vec3 vP;uniform vec4 uEn;void main(){float l=smoothstep(1.,.2,abs(vS));gl_FragColor=vec4(mix(vec3(.16,.26,.22),vec3(.72,.84,.76),l*l),.30+.45*l);}`, uniforms: u() }));
    m.frustumCulled = false; m.renderOrder = 3;
    m.lay = (a, b, c, d) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), q = 1 - t; for (let k = 0; k < 3; k++) { const v = q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * c[k] + t * t * t * d[k], w = 3 * q * q * (b[k] - a[k]) + 6 * q * t * (c[k] - b[k]) + 3 * t * t * (d[k] - c[k]); P[i * 6 + k] = P[i * 6 + 3 + k] = v; Q[i * 6 + k] = Q[i * 6 + 3 + k] = w || 1e-4; } } g.attributes.position.needsUpdate = g.attributes.aT.needsUpdate = true; };
    return m;
  }

  /* ---------- Fliege vorbereiten: wo ist jede Faser eingebunden, wie weich ist sie, wie sitzt sie im Wasser ---------- */
  const PARTK = { body: .45, thorax: .45, head: .3, hotspot: .4, case: .2, gills: .8, flash: 1 }, WORM = /^(mop|rubber|chenille)$/;
  const slotOf = (b, t) => b.slots.find(s => s.type === t && s.enabled !== false);
  /* glattes Rauschen im Raum: Nachbarfasern schlängeln ähnlich, damit Flaum an seinem Kiel bleibt */
  const RN = (() => { const r = rng(77), a = Float32Array.from({ length: 4096 }, r); return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, q = (p, o, l) => a[((i + p & 15) << 8) | ((j + o & 15) << 4) | (k + l & 15)], m = (l) => mix(mix(q(0, 0, l), q(1, 0, l), f), mix(q(0, 1, l), q(1, 1, l), f), g); return mix(m(0), m(1), h); }; })();
  function limbs(F, m, build) {
    const hk = slotOf(build, "hook") || { material: "nymph" }, at = FM.gauge(hk.material).at, line = []; for (let s = 0; s <= 100; s += 4) { const q = at(s); line.push([q.x, q.y]); }
    const straight = Math.abs(line[13][1]) < .01 && Math.abs(line[25][1]) < .01, pv = m.pivot;
    const near = (x, y) => { if (straight) return clamp(x, 0, 100); let b = 0, d = 1e9; for (let i = 0; i < 25; i++) { const a = line[i], c = line[i + 1], ex = c[0] - a[0], ey = c[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey), 0, 1), q = Math.hypot(a[0] + ex * t - x, a[1] + ey * t - y); if (q < d) { d = q; b = (i + t) * 4; } } return b; };
    const pos = s => { if (straight) return [s, 0]; const i = Math.min(24, Math.floor(s / 4)), t = s / 4 - i; return [mix(line[i][0], line[i + 1][0], t), mix(line[i][1], line[i + 1][1], t)]; };
    const cb = pv ? Math.cos(pv.a) : 1, sb = pv ? Math.sin(pv.a) : 0, nearB = (x, y) => clamp(((x - pv.x) * cb + (y - pv.y) * sb) / pv.k, 0, 100), posB = s => [pv.x + cb * s * pv.k, pv.y + sb * s * pv.k];
    const soft = part => { const s = slotOf(build, part); if (!s) return 0; const f = s.material === "dubbing_nat" ? .3 : s.material === "dubbing_syn" ? .22 : SOFT[s.material] == null ? 0 : SOFT[s.material]; return f * (part === "body" && WORM.test(s.material) ? 1 : PARTK[part] || 1); };
    const range = {}, note = (key, x, y, z, back) => { const s = back ? nearB(x, y) : near(x, y), q = back ? posB(s) : pos(s); if (Math.hypot(x - q[0], y - q[1], z) < 13) (range[key] = range[key] || []).push(s); };
    const span = key => { const l = range[key]; if (!l || !l.length) return /^tail/.test(key) ? [97, 100] : [4, 100]; if (l.length) l.sort((a, b) => a - b); return [l[Math.floor(l.length * .04)], l[Math.floor(l.length * .94)]]; };
    m.batches.forEach(b => b.s.forEach((s, k) => { const a = b.i[s] * 3, e = (k + 1 < b.s.length ? b.i[b.s[k + 1]] : b.p.length / 3) * 3 - 6, key = b.q[k] + (b.back || 0); note(key, b.p[a], b.p[a + 1], b.p[a + 2], b.back); note(key, b.p[e], b.p[e + 1], b.p[e + 2], b.back); }));
    m.solids.forEach(s => { if (!/^(rubber|fur|skin)$/.test(s.mat)) return; const p = s.geo.p, n = p.length, key = s.part + (s.back || 0); note(key, p[0], p[1], p[2], s.back); note(key, p[n - 3], p[n - 2], p[n - 1], s.back); });
    const sp = {}, spOf = key => sp[key] || (sp[key] = (() => { const q = span(key).slice(), part = key.slice(0, -1), s = slotOf(build, part); if (part === "body" && s && WORM.test(s.material)) return [Math.max(8, q[0]), Math.min(92, q[1])]; if (part === "wing" && s && s.material === "rabbit") q[1] = Math.max(q[1], 97); return q; })());
    const put = (g, p, partAt, back) => {
      const n = p.length / 3, Rr = new Float32Array(p.length), Q = new Float32Array(p.length); let last = "", f = 0, z = null, ps = 0;
      for (let i = 0; i < n; i++) { const o = i * 3, part = partAt(i); if (part !== last) { last = part; f = soft(part); z = f ? spOf(part + (back || 0)) : null; ps = (part.charCodeAt(0) * 7 + part.length * 3) % 5; }
        const x = p[o], y = p[o + 1]; if (f) { const s = clamp(back ? nearB(x, y) : near(x, y), z[0], z[1]), q = back ? posB(s) : pos(s); Rr[o] = q[0]; Rr[o + 1] = q[1]; Q[o] = f; Q[o + 1] = ps * .7 + 3.4 * RN(x / 15 + 40, y / 15 + 40, p[o + 2] / 15 + 40); } Q[o + 2] = back ? 1 : 0; }
      g.setAttribute("aR", new T3.BufferAttribute(Rr, 3)); g.setAttribute("aF", new T3.BufferAttribute(Q, 3)); };
    m.batches.forEach((b, i) => { const own = new Array(b.p.length / 3); b.s.forEach((s, k) => { const a = b.i[s], e = k + 1 < b.s.length ? b.i[b.s[k + 1]] : own.length; own.fill(b.q[k], a, e); }); put(F.meshes[i].geometry, b.p, j => own[j], b.back); });
    m.solids.forEach((s, i) => { const g = F.meshes[m.batches.length + i].geometry, w = slotOf(build, s.part), mv = s.part === "body" ? w && WORM.test(w.material) && /^(rubber|fur)$/.test(s.mat) : /^(rubber|fur|skin)$/.test(s.mat) && !/^(head|thorax|case|hotspot)$/.test(s.part); if (mv || s.back) put(g, s.geo.p, () => mv ? s.part : "-", s.back); });
    return { root: k => span(k), pos, near };
  }
  /* Punkte der Fliege, ausgedünnt: harte Teile (Haken, Perle, Augen) und Fasern mit ihrem Bauteil */
  function cloud(m) {
    const hard = [], fib = []; m.solids.forEach(s => { const st = Math.max(1, Math.floor(s.geo.p.length / 3 / 160)) * 3, h = /^(hook|bead|weight|eyes|rear)$/.test(s.part) && s.mat !== "varnish"; for (let i = 0; i < s.geo.p.length; i += st) { const q = [s.geo.p[i], s.geo.p[i + 1], s.geo.p[i + 2], s.part]; if (h) hard.push(q); fib.push(q); } });
    m.batches.forEach(b => { const st = Math.max(1, Math.floor(b.s.length / 1600)); for (let k = 0; k < b.s.length; k += st) { const a = b.i[b.s[k]] * 3, e = (k + 1 < b.s.length ? b.i[b.s[k + 1]] : b.p.length / 3) * 3 - 6, c = a + Math.floor((e - a) / 12) * 6; [a, c, e].forEach(o => fib.push([b.p[o], b.p[o + 1], b.p[o + 2], b.q[k], o === e])); } });
    return { hard, fib };
  }
  const quant = (l, q) => { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0; };
  /* Lage im Film: aufrechte Hechel steht auf den Spitzen, waagrechte Hechel und CDC tragen den Körper im Film, Emerger hängen darunter */
  function seat(build, m, C, L) {
    const hs = slotOf(build, "hackle"), w = slotOf(build, "wing"), o = slotOf(build, "body"), hk = slotOf(build, "hook") || {}, curved = /^(emerger|emshort|scud|midge|czech)$/.test(hk.material), foam = o && /^(foam|beetle|ant)$/.test(o.style || "") || o && o.material === "foam";
    const stand = hs && /^(rooster|synthetic)$/.test(hs.material) && !/^(parachute|vee|stacker|trimmed|soft|beard)$/.test(hs.style || "");
    let pit = 0, lvl = 0; const turn = p => p[0] * Math.sin(pit) + p[1] * Math.cos(pit), root = k => { const r = L.root(k), q = L.pos((r[0] + r[1]) / 2); return [q[0], q[1], (r[0] + r[1]) / 2]; };
    if (stand) {
      const h = C.fib.filter(p => p[3] === "hackle" && p[4]), y0 = quant(h.map(p => p[1]), .10), x0 = h.length ? h.reduce((a, p) => a + p[0], 0) / h.length : 25, t = C.fib.filter(p => p[3] === "tail" && p[4]), hr = L.root("hackle0"), wide = hr[1] - hr[0] > 34;
      if (t.length && !wide) { const xt = quant(t.map(p => p[0]), .6), yt = quant(t.map(p => p[1]), .35); pit = clamp(Math.atan((y0 - yt) / Math.max(30, xt - x0)), -.3, .12); }
      lvl = quant(h.map(turn), .10) + 5;
    } else if (curved && w) {
      const q = root("wing0"), a = FM.gauge(hk.material).at(q[2]).a; pit = -a + (/^(forward|stub)$/.test(w.style) ? -1.0 : hs && hs.style === "parachute" ? -.06 : -.36);
      lvl = turn([q[0], q[1] + (/^(forward|stub)$/.test(w.style) ? 9 : 5)]);
      if (/^(forward|stub)$/.test(w.style)) lvl = q[0] * Math.sin(pit) + (q[1] + 2) * Math.cos(pit) + 1;
    } else {
      const s = FM.gauge(hk.material).at(50); pit = -.05; const y = hs && /^(parachute|vee)$/.test(hs.style) ? quant(C.fib.filter(p => p[3] === "hackle" && p[4]).map(p => p[1]), .4) - 1.5 : foam ? 4.5 : 1; lvl = s.x * Math.sin(pit) + (hs && /^(parachute|vee)$/.test(hs.style) ? y : s.y + y) * Math.cos(pit); const bd = C.fib.filter(p => p[3] === "body"); if (bd.length > 8 && !(hs && /^(parachute|vee)$/.test(hs.style))) lvl = Math.max(lvl - 3, quant(bd.map(turn), foam ? .5 : .6));
    }
    return { pit, lvl, stand: !!stand, hang: !!(curved && w && !stand) };
  }
  /* Stellen, an denen die Fliege die Oberfläche berührt: dort entstehen Dellen im Film */
  function touch(m, M, max) {
    const l = [], e = M.elements, W = (p, i) => [e[0] * p[i] + e[4] * p[i + 1] + e[8] * p[i + 2] + e[12], e[1] * p[i] + e[5] * p[i + 1] + e[9] * p[i + 2] + e[13], e[2] * p[i] + e[6] * p[i + 1] + e[10] * p[i + 2] + e[14]];
    m.batches.forEach(b => { const st = Math.max(1, Math.floor(b.s.length / 900)); for (let k = 0; k < b.s.length; k += st) { const a = b.i[b.s[k]], z = k + 1 < b.s.length ? b.i[b.s[k + 1]] : b.p.length / 3; let q = W(b.p, a * 3); for (let v = a + 2; v < z; v += 2) { const r = W(b.p, v * 3); if (q[1] * r[1] < 0) { const t = q[1] / (q[1] - r[1]); l.push([mix(q[0], r[0], t), mix(q[2], r[2], t)]); break; } q = r; } } });
    if (!l.length) return []; const o = [l[0]], d = l.map(p => Math.hypot(p[0] - l[0][0], p[1] - l[0][1])); while (o.length < max) { let b = 0; d.forEach((v, i) => { if (v > d[b]) b = i; }); if (d[b] < 6) break; o.push(l[b]); l.forEach((p, i) => { d[i] = Math.min(d[i], Math.hypot(p[0] - l[b][0], p[1] - l[b][1])); }); } return o;
  }

  /* ---------- Bewegungen ----------
     S = Zustand der Fliege: x Weg über Grund, y Höhe, vx, vy, nick und roll Neigung, fl Strömung an der Fliege, amp Schlängeln, open Spreizen, line Zug an der Schnur, say Bildtext */
  const TX = {
    pull: n => T(`Zug: ${n[0]} ${n[2] ? "legen" : "legt"} sich an`, `Strip: ${n[1]} fold${n[2] ? "" : "s"} back`), rest: n => T(`Pause: ${n[0]} ${n[2] ? "öffnen" : "öffnet"} sich`, `Pause: ${n[1]} open${n[2] ? "" : "s"} up`), pull0: T("Zug: Die Fliege schießt nach vorn", "Strip: the fly darts forward"), still: n => T(`Pause: ${n[0]} ${n[2] ? "schlängeln" : "schlängelt"} weiter`, `Pause: ${n[1]} keep${n[2] ? "" : "s"} waving`), rest0: T("Pause: Die Fliege sinkt ab", "Pause: the fly sinks"),
    up: T("Rutenspitze hebt: Die Fliege steigt", "Rod tip lifts: the fly rises"), down: T("Rutenspitze senkt: Kopf voran nach unten", "Rod tip drops: head first to the bottom"), touch: T("Kurz am Grund, Hakenspitze nach oben", "Briefly on the bottom, hook point up"), touch0: T("Kurz am Grund", "Briefly on the bottom"),
    drift: T("Treibt so schnell wie das Wasser", "Drifts as fast as the water"), swing: T("Gegen die Strömung gehalten: Weiche Teile flattern", "Held against the current: soft parts flutter"), rise: T("Steigt zur Oberfläche auf", "Rises towards the surface"), sink: T("Sinkt wieder ab", "Sinks again"),
    stand: T("Steht auf den Hechelspitzen", "Stands on the hackle tips"), film: T("Der Körper liegt im Film", "The body lies in the film"), hang: T("Der Hinterleib hängt unter dem Film", "The abdomen hangs below the film"), skate: T("Kleiner Zupfer: Die Fliege rutscht über den Film", "A small twitch: the fly skids over the film"),
    mir: T("Im Spiegel: Du siehst nur, was ins Wasser ragt", "In the mirror: you only see what reaches into the water"), rim: T("Am Rand des Fensters: Flügel und Körper noch getrennt", "At the edge of the window: wing and body still apart"), win: T("Im Fenster: die ganze Fliege vor dem Himmel", "In the window: the whole fly against the sky")
  };
  /* weiche Teile, wie sie im Bildtext heißen: deutsch, englisch, Mehrzahl */
  const NAME = { marabou: ["Der Marabou", "the marabou"], rabbit: ["Das Hasenfell", "the rabbit fur"], fox: ["Das Fuchshaar", "the fox hair"], cdc: ["Das CDC", "the CDC"], ostrich: ["Der Strauß", "the ostrich herl"], craftfur: ["Das Craft Fur", "the craft fur"], nayat: ["Das Nayat-Haar", "the nayat hair"], partridge: ["Die Rebhuhn-Hechel", "the partridge hackle"], flashabou: ["Das Flashabou", "the Flashabou"], rubber: ["Die Gummibeine", "the rubber legs", 1] };
  const flow = (S, x, y, k) => { S.fl[0] += (x - S.fl[0]) * k; S.fl[1] += (y - S.fl[1]) * k; }, to = (S, n, v, k) => { S[n] += (v - S[n]) * k; };
  const MOVES = {
    strip: { n: T("Strippen", "Strip"), run(S, dt, c) { const P = 2.15, u = S.t % P, k = 1 - Math.exp(-dt * 7), pull = u < .5 ? Math.sin(u / .5 * PI) : 0; to(S, "vx", -40 - 560 * pull, k); to(S, "vy", pull * 46 - (u > .8 ? 30 : 8), 1 - Math.exp(-dt * 4)); S.y = clamp(S.y + S.vy * dt, -26, 26); to(S, "nick", u < .55 ? -.05 : c.head ? .17 : .06, 1 - Math.exp(-dt * 3)); flow(S, 1.1 * -S.vx / 260 + .10, -S.vy / 170, k); to(S, "open", u > .75 ? .34 : -.1, 1 - Math.exp(-dt * 3.2)); to(S, "amp", u < 1.1 ? .15 : .085, k); S.rate = 4 + 8 * pull + (u < 1.2 ? 4 : 0); S.pull = pull; S.say = c.soft ? (u < .75 ? TX.pull : /^(marabou|cdc|partridge|hen|mallard|fur|ostrich)$/.test(c.softId) ? TX.rest : TX.still)(c.soft) : u < .75 ? TX.pull0 : TX.rest0; } },
    jigs: { n: T("Jiggen", "Jig"), run(S, dt, c) { const P = 2.5, u = S.t % P, k = 1 - Math.exp(-dt * 6), up = u < .8 ? Math.sin(u / .8 * PI) : 0; to(S, "vy", up * 175 - (u > .8 ? 96 : 0), k); S.y = clamp(S.y + S.vy * dt, c.low + 6, 90); if (S.y <= c.low + 6.5 && S.vy < 0) S.vy = 0; to(S, "vx", -90 * up - 10, k); to(S, "nick", up > .05 ? -.42 : u < 2.2 ? .34 : .1, 1 - Math.exp(-dt * 5)); flow(S, .16 - S.vx / 260, -S.vy / 125, k); to(S, "open", u > 1 ? .25 : 0, k); to(S, "amp", .11, k); S.rate = 5; S.pull = up; S.say = up ? TX.up : TX.down; } },
    swing: { n: T("Schwingen", "Swing"), run(S, dt) { const k = 1 - Math.exp(-dt * 3); to(S, "vx", 0, k); S.y = 9 * Math.sin(S.t * .9); to(S, "nick", -.04 + .05 * Math.sin(S.t * 1.3), k); S.gier = .16 * Math.sin(S.t * .8); flow(S, .85 + .16 * Math.sin(S.t * 1.7), .06 * Math.sin(S.t * 2.3), k); to(S, "open", 0, k); to(S, "amp", .15, k); S.rate = 8.5; S.pull = .5; S.say = TX.swing; } },
    drift: { n: T("Treiben", "Drift"), run(S, dt, c) { const k = 1 - Math.exp(-dt * 2.5); to(S, "vx", 150, k); S.y = 7 * Math.sin(S.t * .8) + 4 * Math.sin(S.t * 1.9 + 1); to(S, "nick", (c.jig ? -.10 : c.bead ? .26 : .05) + .10 * Math.sin(S.t * 1.1), k); S.gier = .22 * Math.sin(S.t * .5); S.wank = .14 * Math.sin(S.t * .9 + 2); flow(S, .13 + .12 * Math.sin(S.t * 1.6), .13 * Math.sin(S.t * 1.1 + .5), k); to(S, "open", .22, k); to(S, "amp", .06, k); S.rate = 3; S.pull = .25; S.say = TX.drift; } },
    hop: { n: T("Hüpfen", "Hop"), run(S, dt, c) { const P = 2.7, u = S.t % P, up = u < .55 ? Math.sin(u / .55 * PI) : 0, k = 1 - Math.exp(-dt * 9), low = c.low; to(S, "vy", up * 330 - (u > .5 ? 92 : 0), k); S.y += S.vy * dt; const lie = S.y <= low; if (lie) { if (S.vy < -40) { S.puff = 1; } S.y = low; S.vy = Math.max(0, S.vy); } to(S, "vx", lie ? 0 : 125, 1 - Math.exp(-dt * (lie ? 12 : 3))); to(S, "nick", lie ? (c.jig ? -.06 : .22) : up > .05 ? -.62 : .30, 1 - Math.exp(-dt * 6)); flow(S, lie ? .30 : .10, -S.vy / 190, k); to(S, "open", lie ? .12 : .1, k); to(S, "amp", .06, k); S.rate = 4; S.pull = up; S.say = lie ? (c.jig ? TX.touch : TX.touch0) : S.vy > 0 ? TX.up : TX.down; } },
    rise: { n: T("Aufsteigen", "Rise"), run(S, dt, c) { const P = 5.4, u = S.t % P, up = u < 3, k = 1 - Math.exp(-dt * 3); to(S, "vy", up ? 82 : -96, k); S.y = clamp(S.y + S.vy * dt, c.low + 4, 190); to(S, "vx", up ? 40 : 130, k); to(S, "nick", up ? -.55 + .06 * Math.sin(S.t * 6) : .28, k); flow(S, up ? .5 : .1, -S.vy / 200, k); to(S, "open", 0, k); to(S, "amp", .07, k); S.rate = 5; S.pull = up ? .8 : .1; S.say = up ? TX.rise : TX.sink; } },
    dead: { n: T("Treiben", "Drift"), film: 1, run(S, dt, c) { S.vx = 0; flow(S, .02, 0, dt * 3); S.amp = .012; S.open = 0; S.rate = 2; S.nick = .02 * Math.sin(S.t * 1.7); S.gier = .20 * Math.sin(S.t * .45); S.say = c.stand ? TX.stand : c.hang ? TX.hang : TX.film; } },
    skate: { n: T("Zupfen", "Twitch"), film: 1, run(S, dt, c) { const P = 3, u = S.t % P, go = u > 1.1 && u < 1.55 ? Math.sin((u - 1.1) / .45 * PI) : 0; if (u - dt <= 1.12 && u > 1.12) S.ring = 0; to(S, "vx", -150 * go, 1 - Math.exp(-dt * 14)); flow(S, .02 + go * .3, 0, dt * 8); S.amp = .015 + .03 * go; S.open = 0; S.rate = 3 + 12 * go; to(S, "nick", -.10 * go + .02 * Math.sin(S.t * 1.7), 1 - Math.exp(-dt * 12)); S.gier = .12 * Math.sin(S.t * .45); S.say = u > 1 && u < 1.9 ? TX.skate : c.stand ? TX.stand : c.hang ? TX.hang : TX.film; } }
  };
  const movesFor = (kind, c) => kind === "film" ? ["dead", "skate"] : kind === "streamer" ? (c.jig || c.head ? ["jigs", "strip", "swing"] : ["strip", "jigs", "swing"]) : c.jig || c.bead ? ["hop", "drift", "rise"] : ["drift", "hop", "rise"];

  /* ---------- Ansicht ---------- */
  let env = null, kies = null;
  const loadKies = () => kies || (kies = new Promise(res => { const i = new Image(); i.onload = () => { const t = new T3.Texture(i); t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; E.uKi.value = t; res(); }; /* ohne Bild (offline): einfarbiger Grund mit Steinen */ i.onerror = () => { kies = null; const d = new Uint8Array(1024); for (let k = 0; k < 256; k++) { const g = 70 + (k * 73) % 60; d.set([g, g + 4, g - 8, 255], k * 4); } const t = new T3.DataTexture(d, 16, 16, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.needsUpdate = true; E.uKi.value = t; res(); }; i.src = photo("ufer_kies.webp"); }));
  const reduced = () => !!window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Auflösung, die das Gerät flüssig schafft; gilt für die nächste Ansicht weiter. Hilft weniger Auflösung nicht (Bildschirm läuft nur mit 30 Bildern), bleibt sie, wie sie war */
  let q0 = 1, qDrop = null, qFix = false;
  function view(host, o) {
    const cv = document.createElement("canvas"), v = { host, cv, on: true, play: !reduced(), cam: o.cam || "side", zoom: 1 }; cv.className = "wa"; cv.tabIndex = 0; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", o.label || ""); host.appendChild(cv);
    let raf = 0, dead = false, seen = true, F = null, m = null, C = null, L = null, c = null, seatOf = null, S = null, last = 0, n = 0, wait = 0, say = "", still = 0, drawn = false, slow = 0, gap = .016, op = 0, hold = 0, blend = 1, look = null, half = 0;
    const scene = new T3.Scene(); if (!env) env = { stones: stones(), motes: motes(), tip: tippet() }; const bg = new T3.Mesh(new T3.PlaneGeometry(2, 2), bgMat()), glass = new T3.Mesh(new T3.PlaneGeometry(2, 2), glassMat()); [bg, glass].forEach(x => { x.frustumCulled = false; }); bg.renderOrder = -10; glass.renderOrder = 20; [bg, env.stones.blob, env.stones, env.motes, env.tip, glass].forEach(x => scene.add(x));
    const M = new T3.Matrix4(), A = new T3.Matrix4(), B = new T3.Matrix4(), V = new T3.Vector3();
    const fresh = () => ({ t: 0, x: 0, y: 0, vx: 0, vy: 0, nick: 0, gier: 0, wank: 0, fl: [.1, 0], amp: .05, open: 0, rate: 3, ph: 0, pull: 0, cx: 0, wx: 0, off: 0, far: 0, ring: 9, pt: 9, puff: 0, sw: 0, sn: 0, swv: 0 });

    function make(build, kind) {
      const F0 = F; m = FM.make(build); F = R.forge(m, build); L = limbs(F, m, build); C = cloud(m);
      const on = t => slotOf(build, t), hk = on("hook") || {}, w = on("weight"), jig = /^jig/.test(hk.material) || !!(w && w.material === "dumbbell"), film = kind === "dry" && !on("bead") && !w;
      if (F0) { F0.meshes.concat(F0.mir || []).forEach(x => scene.remove(x)); (F0.mir || []).forEach(x => x.material.dispose()); R.drop(F0); }
      F.meshes.forEach(x => { x.matrixAutoUpdate = false; scene.add(x); });
      F.mir = film ? F.meshes.filter(x => x.userData.depth).map(x => { const y = new T3.Mesh(x.geometry, x.material.clone()); y.material.uniforms = Object.assign({}, x.material.uniforms, { uMi: { value: 1 } }); y.frustumCulled = false; y.matrixAutoUpdate = false; y.visible = false; scene.add(y); return y; }) : [];
      /* weichstes Teil für den Bildtext */
      let best = null; for (const t of ["tail", "wing", "hackle", "legs", "body"]) { const s = on(t), f = s ? (SOFT[s.material] || 0) * (t === "body" && !WORM.test(s.material) && s.material !== "rabbit" ? .3 : 1) : 0; if (f > .5 && (!best || f > best[0] + .05)) best = [f, s.material, t]; }
      c = { jig, film, bead: !!on("bead"), head: !!(on("bead") || w || /^(jig)/.test(hk.material)), soft: best && NAME[best[1]] || null, softId: best && best[1], kind: film ? "film" : kind === "streamer" ? "streamer" : "nymph" };
      if (film) { const s = seat(build, m, C, L); Object.assign(c, s); }
      const eye = m.eye || [0, 0, 0], q = L.pos(0), ed = [eye[0] - q[0], eye[1] - q[1], 0], el = Math.hypot(ed[0], ed[1]) || 1; c.eye = new T3.Vector3(eye[0] + ed[0] / el * (m.er || 3), eye[1] + ed[1] / el * (m.er || 3), 0); c.ed = new T3.Vector3(ed[0] / el, ed[1] / el, 0);
      const cp = L.pos(45); c.mid = [cp[0], cp[1]]; const b = m.box; c.w = b[2] - b[0]; c.h = b[3] - b[1]; c.off = [(b[0] + b[2]) / 2 - cp[0], (b[1] + b[3]) / 2 - cp[1]];
      c.rear = !!m.pivot; if (m.pivot) U.uPv.value.set(m.pivot.x, m.pivot.y, 0);
      /* Größe der Steine: an einer kleinen Fliege wirken sie größer */
      E.uEn.value.w = clamp(Math.pow(1.1, (hk.size || 14) - 14), .5, 1.45);
      v.moves = movesFor(c.kind, c).map(k => [k, MOVES[k].n]); v.kind = c.kind; v.about = { kind: c.kind, jig: c.jig, bead: c.bead, stand: c.stand, hang: c.hang }; if (!v.moves.some(x => x[0] === v.move)) { v.move = v.moves[0][0]; S = null; } if (!S) S = fresh();
      if (o.ontune) o.ontune(v);
      if (film) { pose(0); const l = touch(m, A.copy(M), 20); E.uDn.value = l.length; c.dent = l; } else E.uDn.value = 0;
      ground(); blend = 1; still = 0; if (!v.play && !S.t) ahead(); F.live = { key: new T3.Vector3(-.46, .84, .30).normalize(), amb: new T3.Vector3(.12, .97, .22).normalize(), col: new T3.Vector3(1.9, 1.95, 1.62), tint: [.95, 1.5, 1.4], mix: 1 }; F.scene = scene; F.vise = []; F.bg = bg; F.flat0 = bg.material;
    }
    /* steht die Ansicht (reduzierte Bewegung), zeigt sie einen Moment mitten in der Bewegung */
    const ahead = () => { for (let k = 0; k < 55; k++) step(1 / 50); };
    /* Abstand zum Grund: Nymphen dicht darüber, Streamer etwas höher, unter der Trockenfliege tiefes Wasser */
    function ground() { const e = E.uEn.value; if (c.film) { e.x = -620; e.y = 0; } else { e.x = c.kind === "streamer" ? -135 : -70; e.y = 520; } c.low = e.x + lowest(0) ; }
    /* wie weit reicht der harte Teil der Fliege unter ihre Mitte? */
    function lowest(nick) { let y = 0; const s = Math.sin(nick), k = Math.cos(nick), r = c.jig ? -1 : 1; for (const p of C.hard) y = Math.min(y, (p[0] - c.mid[0]) * s + (p[1] - c.mid[1]) * r * k); return -y; }
    /* Lage der Fliege: M = Verschieben · Neigen · Gieren · Rollen um die Mitte des Schenkels */
    function pose(sway) {
      const nick = (c.film ? c.pit : 0) + S.nick, x = S.x - S.cx + S.off, y = c.film ? S.y : S.y;
      if (c.film) { M.makeTranslation(x, y - c.lvl, 0); M.multiply(A.makeRotationY(S.gier * sway)).multiply(A.makeRotationZ(nick)); }
      else { M.makeTranslation(x, y, 0); M.multiply(A.makeRotationY(S.gier * sway)).multiply(A.makeRotationZ(nick)).multiply(A.makeRotationX((c.jig ? PI : 0) + S.wank * sway)).multiply(A.makeTranslation(-c.mid[0], -c.mid[1], 0)); }
    }
    const waveY = (x, z) => { const T_ = U.uTw.value, w = U.uWo.value, p = [x + w.x, z + w.y], s = (a, b, f, h) => h * Math.sin(p[0] * a + p[1] * b - T_ * f); return s(.0072, .0021, .9, 2.6) + s(.0113, -.0094, 1.3, 1.5) + s(.019, .023, 1.9, .62) + s(.041, -.017, 2.6, .26); };
    function step(dt) {
      S.t += dt; S.wank = 0; if (!MOVES[v.move].film) S.gier *= Math.exp(-dt * 2); MOVES[v.move].run(S, dt, c); S.x += S.vx * dt; S.ph += S.rate * dt; U.uTw.value += dt;
      const film = c.film, cur = film ? 60 : c.kind === "streamer" ? 90 : 150; S.wx += cur * dt; /* Weg des Wassers */
      if (film) S.x += cur * dt;
      /* Kamera folgt mit etwas Verzug */
      const lag = film ? 6 : 2.6; S.cx += (S.x + S.vx * .22 - S.cx) * (1 - Math.exp(-dt * lag)); if (film) S.cx = S.x;
      if (!film) { const y = S.y * (c.kind === "nymph" ? .62 : .8); S.cy = S.cy == null ? y : S.cy + (y - S.cy) * (1 - Math.exp(-dt * 3.6)); }
      S.ring += dt; S.pt += dt; if (S.puff) { S.puff = 0; S.pt = 0; S.px = S.x; }
      /* hinterer Haken schwingt am Gelenk nach */
      if (c.rear) { S.sw = (.10 + .34 * Math.min(1, Math.hypot(S.fl[0], S.fl[1]) * .6)) * Math.sin(S.ph * .82 - 1.1); to(S, "sn", clamp(S.fl[1] * .32, -.5, .5), 1 - Math.exp(-dt * 5)); }
      /* Blick des Fisches auf die Trockenfliege: sie treibt aus dem Spiegel ins Fenster */
      if (film && v.cam === "fish") { const D = depth(); if (hold > 0) hold -= dt; else S.far += (S.far > .02 * D ? 14 : 34 + 118 * sm(.05, 1.0, Math.abs(S.far) / D)) * dt; if (look != null) look += (aim() - look) * (1 - Math.exp(-dt * 5)); if (S.far > .14 * D) { if (!op) op = 1; } if (op) { op -= dt * 3.2; cv.style.opacity = Math.max(0, op); if (op <= 0) { S.far = -2.7 * D; op = 0; blend = 1; cv.style.opacity = ""; } } }
    }
    /* Höhenwinkel, unter dem der Fisch die Fliege sieht: Mitte zwischen dem Teil unter und dem über Wasser */
    const aim = () => { const D = depth(), x = S.far + c.off[0] * .8, r = Math.abs(x), a = mix(Math.atan2(D, r), Math.atan2(D, refr(r, 14, D)), .5); return clamp((x > 0 ? PI - a : a) - (host.clientWidth < 480 ? .06 : .02), .28, 1.75); }; /* etwas höher im Bild: unten liegen die Knöpfe */
    const depth = () => Math.max(215, (c.w + 60) * 1.45);
    /* Kamera: von der Seite, oder dort, wo der Fisch steht */
    function camera(asp) {
      const fish = v.cam === "fish", film = c.film, fov = fish && film ? 44 : 28, tn = Math.tan(fov * PI / 360), cam = new T3.PerspectiveCamera(fov, asp, 12, 7000);
      if (fish && film) {
        const D = depth(), r = Math.abs(S.far), k = 1 / v.zoom; cam.fov = clamp(mix(clamp(Math.atan((c.w * .5 + 40) / D) * 360 / PI, 35, 48), 38, sm(.3, 1.2, r / D)) * k, 14, 74); cam.position.set(0, -D, 40); if (look == null || blend === 1) look = aim(); cam.up.set(Math.sin(look), Math.cos(look), 0); cam.lookAt(-Math.cos(look) * 100, -D + Math.sin(look) * 100, 34); E.uGl.value.set(0, 1, 0);
      } else {
        const wide = c.w * (c.kind === "streamer" ? 1.7 : film ? 1.62 : 1.9), high = Math.max(c.h * 1.9, c.kind === "nymph" ? 190 : 150), dist = Math.max(wide / asp, high) / (2 * tn) / v.zoom * (fish ? c.kind === "streamer" ? .72 : .86 : 1); let yaw = -.16 + v.yaw, pit = (film ? .034 : .13) + v.pit;
        if (fish) { yaw = (c.kind === "streamer" ? .98 : .86) + v.yaw; pit = (c.kind === "streamer" ? -.24 : -.10) + v.pit; }
        const ty = film ? c.h * .10 + 6 : S.cy == null ? S.y : S.cy, tx = c.off[0] * (film ? .55 : .8) + S.off, hy = film ? 0 : c.kind === "nymph" ? 16 : 4;
        if (film) pit = clamp(pit, .02, .6); cam.position.set(tx + Math.sin(yaw) * Math.cos(pit) * dist, ty + hy + Math.sin(pit) * dist, Math.cos(yaw) * Math.cos(pit) * dist); if (!film) cam.position.y = Math.max(cam.position.y, E.uEn.value.x + 20); cam.lookAt(tx, ty + hy, 0);
        const g = [Math.sin(yaw), Math.cos(yaw)]; E.uGl.value.set(g[0], g[1], Math.min(dist * .42, 46 + c.w * .16)); E.uMo.value.z = dist;
      }
      cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return cam;
    }
    /* wo ein Punkt in Höhe h und Entfernung r durch die Oberfläche zu sehen ist (Abstand auf der Oberfläche) */
    const refr = (r, h, D) => { let a = 0, b = Math.min(r, D * 1.1339); for (let i = 0; i < 20; i++) { const s = (a + b) / 2; if (1.333 * s / Math.hypot(s, D) > (r - s) / Math.hypot(r - s, h)) b = s; else a = s; } return (a + b) / 2; };
    function frame() {
      const film = c.film, fish = v.cam === "fish", W0 = host.clientWidth, H0 = host.clientHeight; if (!W0 || !H0) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1) * q0, w = Math.max(2, Math.round(W0 * dpr)), h = Math.max(2, Math.round(H0 * dpr));
      S.off = film && fish ? S.far : 0; if (film) S.y = waveY(S.off, 0) * .8;
      U.uWo.value.set(S.cx - S.wx, 0); E.uGo.value.set(S.cx, 0); if (film && fish) { U.uWo.value.x = -S.far; E.uGo.value.x = S.wx * .35; }
      const cam = camera(w / h); pose(1); F.meshes.forEach(x => x.matrix.copy(M)); F.mir.forEach(x => { x.matrix.copy(M); x.visible = film && fish; });
      /* Strömung in die Richtungen der Fliege drehen */
      B.copy(M).invert(); V.set(S.fl[0], S.fl[1], 0).transformDirection(B).multiplyScalar(Math.hypot(S.fl[0], S.fl[1])); U.uFl.value.copy(V);
      U.uSw.value.set(1, S.ph, film && fish ? 1 : 0, 0); U.uWv.value.set(S.amp, S.amp * .55, .052, S.open); U.uRe.value.set(S.sw, S.sn);
      E.uCut.value = film && !fish ? 1 : 0; glass.visible = film && !fish; env.stones.visible = env.stones.blob.visible = !film; env.motes.material.uniforms.uH.value = h; E.uMo.value.set(film ? -160 : S.cy || 0, S.t * -4, E.uMo.value.z || 500);
      if (film) { const l = c.dent, a = S.gier, ca = Math.cos(a), sa = Math.sin(a), D = E.uDi.value; for (let i = 0; i < l.length; i++) D[i].set(ca * l[i][0] + sa * l[i][1] + S.off, ca * l[i][1] - sa * l[i][0], 5.6, 9); E.uRa.value.set(S.off + c.mid[0] - 10, 0, S.ring, .22); } else E.uRa.value.z = 9;
      E.uPu.value.set((S.px || 0) - S.cx + c.off[0] * .3, E.uEn.value.x, 0, film ? 9 : S.pt);
      /* Vorfach */
      { const e = V.copy(c.eye).applyMatrix4(M), a = [e.x, e.y, e.z], d = c.ed.clone().transformDirection(M), t = S.pull, dir = film ? [-1, 0, .10] : c.kind === "streamer" ? [-1, v.move === "jigs" ? .30 + .5 * t : .10, .03] : [-.52, .95, -.06], ln = Math.hypot(...dir), k = 900 / ln, sag = film ? 0 : (1 - t) * (c.kind === "streamer" ? -30 : 26);
        const y = film ? -1.1 : null, P = (s, o2) => { const p = [a[0] + dir[0] * k * s, a[1] + dir[1] * k * s + (o2 || 0), a[2] + dir[2] * k * s]; if (film) p[1] = y; return p; }; if (film && a[1] > 0) a[1] = Math.min(a[1], 40); env.tip.lay(a, [a[0] + d.x * 22 + dir[0] / ln * 10, film ? Math.min(a[1], a[1] * .3 + y * .7) : a[1] + d.y * 22 + dir[1] / ln * 10, a[2] + d.z * 22], P(.35, sag), P(1)); env.tip.visible = !(film && fish) || true; }
      F.c.set(c.off[0] + S.off, S.y + (film ? 0 : 0), 0); F.r = Math.max(80, Math.hypot(c.w, c.h) / 2 + 22);
      F.live.mix = blend; blend = still ? Math.max(.06, 1 / ++still) : 1 - Math.exp(-gap * 34);
      const img = R.live(F, cam, w, h, ++n); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } cv.getContext("2d").drawImage(img, 0, 0); if (!drawn) { drawn = true; if (o.onready) o.onready(); }
      let txt = S.say; if (film && fish) { const r = Math.abs(S.far + c.off[0] * .5) / depth(); txt = r > 2.3 ? TX.mir : r > 1.0 ? TX.rim : TX.win; } if (txt !== say) { say = txt; if (o.onstep) o.onstep(txt); }
    }
    function tick(t) {
      raf = 0; if (dead || !v.on || !seen || !F) return; const raw = last ? t - last : 16, dt = clamp(raw / 1000, 0, .05); last = t; gap = dt;
      try { if (v.play) { still = 0; for (let k = 0; k < 2; k++) step(dt / 2); } else if (!still) { still = 2; blend = .5; } frame();
        if (v.play && n > 14 && raw < 400 && !qFix) { half += (raw - half) * .12; if (half > 27 && ++slow > 12 && q0 > .45) { slow = 0; if (qDrop && half > qDrop[1] * .92) { q0 = qDrop[0]; qFix = true; } else { qDrop = [q0, half]; q0 *= .75; } half = 20; } else if (half <= 27) slow = 0; }
      } catch (e) { console.warn("Fliege im Wasser:", e && e.message); dead = true; if (o.onfail) o.onfail(e); return; }
      if (v.play || still < 40) raf = requestAnimationFrame(tick);
    }
    const kick = () => { if (!raf && !dead && v.on && seen && F) { raf = requestAnimationFrame(tick); } };
    v.update = (build, kind) => { clearTimeout(wait); const b = { id: build.id, slots: build.slots.map(s => ({ ...s })) }, go = () => { if (dead) return; try { make(b, kind); kick(); if (!v.play) { still = 0; blend = 1; } } catch (e) { dead = true; if (o.onfail) o.onfail(e); } }; if (F) wait = setTimeout(go, 220); else go(); };
    v.setMove = k => { v.move = k; S = Object.assign(fresh(), { cx: 0 }); if (c) ground(); blend = 1; still = 0; op = 0; cv.style.opacity = ""; S.far = c && c.film ? -2.7 * depth() : 0; if (c && !v.play) ahead(); kick(); };
    v.setCam = k => { v.cam = k; v.yaw = v.pit = 0; v.zoom = 1; look = null; blend = 1; still = 0; op = 0; cv.style.opacity = ""; if (S && c) S.far = c.film ? -2.7 * depth() : 0; kick(); };
    v.toggle = p => { v.play = p == null ? !v.play : p; last = 0; still = 0; kick(); return v.play; };
    v.pause = p => { v.on = !p; last = 0; if (!p) kick(); };
    v.zoomBy = k => { v.zoom = clamp(v.zoom * k, .6, 2.6); still = 0; kick(); };
    v.reset = () => { v.yaw = v.pit = 0; v.zoom = 1; still = 0; kick(); };
    v.destroy = () => { dead = true; clearTimeout(wait); if (raf) cancelAnimationFrame(raf); if (io) io.disconnect(); if (F) { F.mir.forEach(x => x.material.dispose()); R.drop(Object.assign({}, F, { bg })); } [bg, glass].forEach(x => x.material.dispose()); cv.remove(); };
    /* einzelnes Bild zu einer Zeit, zum Prüfen (build/flywater_test.html) */
    v.shot = (t, w) => { S = Object.assign(fresh(), { far: S.far }); if (c.film && v.cam === "fish") S.far = -2.7 * depth(); blend = 1; const p = v.play; v.play = true; for (let k = 0; k < t * 60; k++) { step(1 / 60); } op = 0; cv.style.opacity = ""; for (let k = 0; k < 14; k++) { still = k ? k + 1 : 1; if (!k) blend = 1; frame(); } v.play = p; return cv; };
    v.info = () => ({ S, c, q0, ms: Math.round(half * 10) / 10, n });
    v.yaw = v.pit = 0; v.move = o.move || "";
    /* ziehen dreht; beim Blick von unten auf die Trockenfliege zieht man sie ins Fenster hinein */
    const pts = new Map(); let pd = 0;
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
    cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const w = Math.max(320, cv.clientWidth), dx = (e.clientX - p[0]) / w, dy = (e.clientY - p[1]) / w; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { if (c && c.film && v.cam === "fish") { S.far = clamp(S.far + dx * 2.4 * depth(), -2.9 * depth(), .4 * depth()); hold = 1.4; op = 0; cv.style.opacity = ""; } else { v.yaw = clamp(v.yaw - dx * 3, -1.3, 1.3); v.pit = clamp(v.pit + dy * 2, -.4, .7); } } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) v.zoomBy(d / pd); pd = d; } still = 0; kick(); });
    const up = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { if (document.activeElement !== cv && !e.ctrlKey) return; e.preventDefault(); v.zoomBy(Math.exp(-e.deltaY * .0012)); }, { passive: false });
    cv.addEventListener("keydown", e => { const k = e.key, d = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[k]; if (d) { e.preventDefault(); if (c && c.film && v.cam === "fish") { S.far = clamp(S.far - d[0] * depth(), -2.9 * depth(), .4 * depth()); hold = 1.4; } else { v.yaw = clamp(v.yaw + d[0], -1.3, 1.3); v.pit = clamp(v.pit + d[1], -.4, .7); } still = 0; kick(); } else if (k === "+" || k === "-") { e.preventDefault(); v.zoomBy(k === "+" ? 1.15 : 1 / 1.15); } });
    const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; last = 0; if (seen) kick(); }, { rootMargin: "60px" }) : null; if (io) io.observe(host);
    loadKies().then(() => { if (dead) return; v.update(o.build, o.kind); if (c && c.film) S.far = -2.7 * depth(); }).catch(e => { if (!dead && o.onfail) o.onfail(e); });
    return v;
  }
  return { view, SOFT, MOVES };
})();
