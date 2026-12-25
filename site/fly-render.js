"use strict";
/* Zeichnet Fliegen aus fly-model.js wie ein Foto am Bindestock: dunkler Hintergrund, unscharfe Lichter, Fliege in den Backen.
   Steht das Bild, werden viele Teilbilder gemittelt (weiche Schatten, Tiefenunschärfe, glatte Kanten). Beim Drehen wird leichter gerechnet.
   Braucht three.js und WebGL 2; ohne das bleiben builder2d.js und builder3d.js als Ersatz */
window.FlyRender = (function () {
  const T3 = THREE, FM = FlyModel, TAU = Math.PI * 2;
  /* je Fasermaterial: Glanz, Schärfe des Glanzes, Durchlicht, Farbschimmer (1 = Pfauengras, 2 = Flash) */
  const FIB = { hackle: [0.38, 70, 0.75, 0], post: [0.35, 40, 0.8, 0], elk: [0.24, 45, 0.35, 0], fur: [0.2, 18, 0.4, 0], pt: [0.3, 30, 0.3, 0], herl: [0.38, 26, 0.08, 1], mara: [0.22, 22, 0.8, 0], chen: [0.3, 24, 0.45, 0], flash: [1.9, 34, 0.5, 2], deer: [0.22, 22, 0.35, 0] };
  const KIND = { metal: 0, thread: 1, varnish: 2, bead: 3, fur: 4, gloss: 5, floss: 6, tinsel: 7, foam: 8, rubber: 9, skin: 10, quill: 11, eye: 12, glass: 13 };
  const NOISE = `
    float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
    vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
    float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  /* Umgebung: große Lampe links oben, blaues Gegenlicht rechts hinten, warmer Widerschein von unten */
  const ENV = `
    const vec3 RIM=vec3(.7567,.3531,-.5549);
    float box(vec3 d,vec3 c,vec3 u,vec2 s,float e){float k=dot(d,c);if(k<=0.)return 0.;vec3 v=cross(c,u);vec2 q=vec2(dot(d,u),dot(d,v))/k;vec2 a=smoothstep(s+e,s-e,abs(q));return a.x*a.y;}
    vec3 env(vec3 d,float r){float e=.03+r*.7;vec3 c=mix(vec3(.030,.026,.024),vec3(.075,.085,.10),smoothstep(-.4,.7,d.y));
      c+=vec3(5.2,4.7,4.0)*box(d,normalize(vec3(-.55,.72,.42)),normalize(vec3(.8,.6,0.)),vec2(.42,.26),e);
      c+=vec3(1.5,2.0,2.7)*box(d,normalize(vec3(.75,.35,-.55)),vec3(0,1,0),vec2(.8,.2),e);
      c+=vec3(.55,.36,.2)*box(d,normalize(vec3(.4,-.5,.75)),vec3(1,0,0),vec2(.6,.2),e);return c;}
    vec3 irr(vec3 n){return mix(vec3(.046,.037,.030),vec3(.165,.17,.185),n.y*.5+.5);}`;
  const LIGHT = `
    uniform vec3 uKeyDir,uKeyCol,uAmbDir;uniform mat4 uKeyMat,uAmbMat;uniform sampler2D uKeyTex,uAmbTex;uniform float uAmbOn,uSeed;
    float shad(sampler2D tx,mat4 m,vec3 p,float bias,float k,float spread){vec4 q=m*vec4(p,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return 1.;float s=0.,a=6.283*h12(gl_FragCoord.xy+uSeed*17.3);
      for(int i=0;i<4;i++){float r=(float(i)+.5)/4.;vec2 o=vec2(cos(a),sin(a))*sqrt(r)*spread;a+=2.4;float d=texture2D(tx,c.xy+o).r;float df=(c.z-d)*600.-bias;s+=df<=0.?1.:exp(-df*k);}return s*.25;}`;
  const HEAD = `precision highp float;precision highp sampler2D;` + NOISE, COMMON = HEAD + ENV + LIGHT;
  /* Fasern sind schmale Bänder, die sich zur Kamera drehen und wie runde Haare beleuchtet werden */
  const fibVS = depth => `
    attribute vec3 aT;attribute vec4 aA;attribute float aO;attribute vec3 aC;uniform float uPx,uWid;uniform vec3 uSunDir;
    varying vec3 vP,vT,vB,vC;varying vec4 vA;varying float vO;
    void main(){vec3 wp=position;${depth ? "vec3 V=uSunDir;float mw=uPx;" : "vec3 V=normalize(cameraPosition-wp);float mw=uPx*length(cameraPosition-wp);"}
      vec3 b=cross(aT,V);float l=length(b);b=l>1e-4?b/l:normalize(cross(aT,V+vec3(.01,.02,.03)));float tw=aA.y*uWid,w=max(tw,mw);
      wp+=b*aA.x*w*.5;vP=wp;vT=aT;vB=b;vA=vec4(aA.x,aA.z,aA.w,tw/w);vC=aC;vO=aO;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
  const depthFS = HEAD + `varying vec4 vA;uniform float uSeed,uFib;void main(){if(uFib>.5&&h12(gl_FragCoord.xy+uSeed*3.7)>vA.w)discard;gl_FragColor=vec4(1.);}`;
  const fibFS = COMMON + `
    uniform vec4 uMat;varying vec3 vP,vT,vB,vC;varying vec4 vA;varying float vO;
    void main(){if(h12(gl_FragCoord.xy+uSeed*5.1+vA.z*91.)>vA.w)discard;
      vec3 V=normalize(cameraPosition-vP),T=normalize(vT),B=vB;if(dot(B,B)<1e-3)B=cross(T,V)+1e-3;B=normalize(B);vec3 Q=normalize(cross(B,T)+1e-5);if(dot(Q,V)<0.)Q=-Q;float s=clamp(vA.x,-1.,1.);vec3 N=normalize(B*s+Q*sqrt(max(0.,1.-s*s)));
      vec3 alb=clamp(vC,0.,1.)*(.86+.28*clamp(vA.z,0.,1.));vec3 L=uKeyDir;
      if(uMat.w>.5&&uMat.w<1.5){float a=dot(N,normalize(L+V))*2.2+vA.z*1.4+vA.y;vec3 ir=.5+.5*cos(6.283*(a*.55+vec3(.62,.28,.02)));alb=mix(alb,alb*.55+ir*ir*vec3(.11,.15,.065),.55);}
      if(uMat.w>1.5){float a=dot(T,V)*1.7+vA.z*2.1+vA.y*5.;vec3 ir=.5+.5*cos(6.283*(a+vec3(0.,.33,.67)));alb=mix(alb,alb*.75+ir*.22,.24);}
      float tint=mix(.75,1.12,sqrt(max(0.,1.-s*s)));
      float bi=.55,sh=shad(uKeyTex,uKeyMat,vP,bi,.30,.0011);
      float sTL=sqrt(max(0.,1.-pow(dot(T,L),2.))),dif=mix(max(dot(N,L),0.),sTL*.55,.55);
      vec3 H=normalize(L+V);vec3 T1=normalize(T+N*.10),T2=normalize(T-N*.16);
      float s1=pow(sqrt(max(0.,1.-pow(dot(T1,H),2.))),uMat.y*3.),s2=pow(sqrt(max(0.,1.-pow(dot(T2,H),2.))),uMat.y*.8);
      vec3 spec=vec3(.30)*s1*uMat.x+sqrt(alb)*.32*s2*uMat.x;float bt=pow(clamp(dot(-V,L)*.5+.5,0.,1.),3.)*sTL;vec3 tr=alb*sqrt(alb)*bt*uMat.z*1.2;
      vec3 c=uKeyCol*sh*(alb*dif*tint+spec*smoothstep(-.2,.3,dot(Q,L)+.4)+tr);
      vec3 am=irr(N);float ao=clamp(vO,0.,1.);if(uAmbOn>.5){float as=shad(uAmbTex,uAmbMat,vP,bi,.22,.0011);float sA=sqrt(max(0.,1.-pow(dot(T,uAmbDir),2.)));ao*=mix(.10,1.,as)*(.55+.65*sA)*1.12;}else ao*=.62;
      c+=am*ao*(alb*tint*(1.+.25*uMat.z)+env(reflect(-V,N),.6)*.035*uMat.x);
      float rs=sqrt(max(0.,1.-pow(dot(T,normalize(RIM+V)),2.)));c+=vec3(.50,.68,.95)*(pow(rs,30.)*.13*min(uMat.x,1.2)+alb*uMat.z*.34*pow(clamp(dot(-V,RIM)*.5+.5,0.,1.),2.))*ao;
      gl_FragColor=vec4(c,1.);}`;
  const solVS = `attribute vec2 aU;varying vec3 vP,vN;varying vec2 vU;void main(){vP=position;vN=normal;vU=aU;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  const solDepthVS = `varying vec4 vA;void main(){vA=vec4(1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  const solFS = COMMON + `
    uniform vec3 uCol;uniform int uKind;uniform float uBig,uStripe;varying vec3 vP,vN;varying vec2 vU;
    void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 L=uKeyDir;
      float st=uStripe>0.?fract(vU.x*uStripe):.5,gr=uStripe>0.?smoothstep(.0,.16,min(st,1.-st)):1.;
      if(uStripe>0.)N=normalize(N+vec3(1.,0.,0.)*(st-.5)*(uKind==7?.15:.75));
      if(uKind==8)N=normalize(N+(vec3(vn3(vP*3.1),vn3(vP*3.1+7.),vn3(vP*3.1+15.))-.5)*.34);
      if(uKind==11)N=normalize(N+vec3(0.,vn(vec2(vU.y*90.,vU.x*2.))-.5,vn(vec2(vU.y*90.+30.,vU.x*2.))-.5)*.5);
      vec3 H=normalize(L+V),R=reflect(-V,N);float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);
      float sh=shad(uKeyTex,uKeyMat,vP+N*.25,.30,.35,.0011),ao=.72;
      if(uAmbOn>.5){float as=shad(uAmbTex,uAmbMat,vP+N*.25,.30,.28,.0011);ao=as*max(dot(N,uAmbDir),0.)*2.;}
      float oc=uAmbOn>.5?mix(.40,1.,shad(uAmbTex,uAmbMat,vP+N*.3,.3,.2,.002)):.8;vec3 c;
      if(uKind==0||uKind==3||uKind==7||uKind==12){float ro=uKind==3?.035:uKind==7?.13:uKind==12?.22:.16;vec3 N2=N;
        if(uKind==0){N2=normalize(N+(vn3(vP*vec3(3.,9.,9.))-.5)*.05);if(uBig>.5){float br=vn(vec2(dot(vP,vec3(.62,-.785,0.))*.25,dot(vP,vec3(.785,.62,.4))*7.))-.5;N2=normalize(N+vec3(.785,.62,.3)*br*.16);ro=.10;}}
        vec3 F=uCol+(1.-uCol)*fr;vec3 rr=reflect(-V,N2);vec3 e=env(rr,ro);
        if(uBig<.5){e*=mix(.28,1.22,smoothstep(-.55,.45,rr.y));if(uKind!=0){float y=rr.y;e+=vec3(.50,.48,.46)*smoothstep(-.05,.95,y)+vec3(.30,.21,.14)*smoothstep(-.05,-.85,y)+vec3(.05);F=pow(F,vec3(1.18));}if(uKind==3)e*=mix(1.,.38,smoothstep(.45,.80,1.-nv)*(1.-smoothstep(.90,1.,1.-nv)))*mix(.55,1.,smoothstep(.0,.10,abs(rr.y+.06)));}
        c=F*e*oc;float sp=pow(max(dot(N2,H),0.),uKind==3?900.:uKind==7?190.:260.)*(uKind==3?7.:2.4);c+=F*uKeyCol*sp*sh;c+=uCol*uKeyCol*max(dot(N,L),0.)*sh*(uKind==7?.20:.12)+(uKind==7||uKind==3?uCol*irr(N)*ao*.55:vec3(0.));
        if(uKind==3)c*=mix(.35,1.,smoothstep(.0,.05,min(vU.x,1.-vU.x)));if(uKind==7)c*=mix(.70,1.,gr);if(uKind==12)c*=mix(.35,1.,smoothstep(.80,.96,abs(vN.z))+1.-smoothstep(.80,.84,abs(vN.z)));}
      else if(uKind==2){float sp=pow(max(dot(N,H),0.),420.)*4.;vec3 e=env(R,.06);gl_FragColor=vec4((e*(.045+.6*fr)+uKeyCol*sp*sh)*.9,1.);return;}
      else if(uKind==13){vec3 K=normalize(uCol+.12);vec3 e=env(R,.03);vec3 thr=env(normalize(refract(-V,N,.66)+vec3(0.,.25,0.)),.35)*.55+env(normalize(vec3(-N.x,-N.y*.6+.5,-N.z)),.5)*.28;float d=pow(max(dot(-N,L)*.5+.5,0.),3.);c=e*(.05+.75*fr)+K*(thr+uKeyCol*sh*(d*.55+.10)+irr(N)*ao*.6)+uKeyCol*pow(max(dot(N,H),0.),900.)*8.*sh;}
      else{vec3 a=uCol;float wr=.12;
        if(uKind==1)a*=.82+.36*h12(floor(vU*vec2(420.,3.)));
        if(uKind==6)a*=mix(.62,1.08,gr);
        if(uKind==8){a*=.90+.20*vn3(vP*5.3);wr=.22;}
        if(uKind==9)wr=.30;
        if(uKind==10){a*=.86+.28*vn(vec2(vU.x*26.,vU.y*3.));wr=.24;}
        if(uKind==11)a*=.62+.76*vn(vec2(vU.y*70.,vU.x*1.5));
        float d=max(dot(N,L),0.)*(1.-wr*1.6)+max(dot(N,L)*.5+.5,0.)*wr;c=a*(uKeyCol*sh*d+irr(N)*ao);
        if(uKind==9||uKind==10)c+=a*sqrt(a)*uKeyCol*pow(clamp(dot(-V,L)*.5+.5,0.,1.),2.)*.20*mix(.3,1.,sh);
        if(uKind==1)c+=(sqrt(a)*.5+.1)*uKeyCol*sh*pow(max(dot(N,H),0.),22.)*.22;
        if(uKind==6)c+=(sqrt(a)*.7+.1)*uKeyCol*sh*pow(max(dot(N,H),0.),26.)*.42*gr;
        if(uKind==11)c+=(sqrt(a)*.6+.05)*uKeyCol*sh*pow(max(dot(N,H),0.),18.)*.20;
        if(uKind==5)c+=env(R,.05)*(.045+.75*fr)*oc+uKeyCol*sh*pow(max(dot(N,H),0.),600.)*4.5;
        if(uKind==9)c+=env(R,.22)*(.035+.55*fr)*oc+uKeyCol*sh*pow(max(dot(N,H),0.),90.)*.35;
        if(uKind==10)c+=env(R,.10)*(.05+.65*fr)*oc+uKeyCol*sh*pow(max(dot(N,H),0.),240.)*1.6;
        c+=a*vec3(.5,.68,.95)*pow(max(0.,dot(N,RIM)),1.5)*.5;}
      gl_FragColor=vec4(c,1.);}`;
  /* Hintergrund: unscharfe Lichtpunkte, aus der Blickrichtung gerechnet, wandern also beim Drehen mit */
  const bgFS = HEAD + `
    varying vec2 vUv;uniform mat4 uInvVP;
    void main(){vec4 q4=uInvVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(q4.xyz/q4.w-cameraPosition);
      float a=atan(d.x,-d.z),y=d.y;vec3 c=mix(vec3(.010,.009,.010),vec3(.020,.024,.030),smoothstep(-.3,.35,y));c+=vec3(.040,.026,.015)*max(exp(-pow((a-.12)*3.2,2.)-pow((y+.02)*6.,2.)),.62*smoothstep(.0,-.35,y));
      vec2 g=vec2(a,y)/.075,ip=floor(g);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 id=ip+vec2(xx,yy);if(h12(id+3.1)<.62)continue;vec2 q=(g-id-h22(id+1.7))*.075;float R=.013+.020*h12(id+5.);float ds=length(q);float m=smoothstep(R,R*.86,ds)*(.75+.25*smoothstep(R*.5,R*.95,ds));vec3 t=mix(vec3(1.,.50,.18),vec3(1.,.78,.45),h12(id+9.));if(h12(id+13.)>.80)t=vec3(.30,.62,.66);c+=t*m*(.02+.11*pow(h12(id+17.),2.))*mix(.35,1.,smoothstep(-.45,-.02,y));}
      gl_FragColor=vec4(c,1.);}`;
  const outFS = HEAD + `varying vec2 vUv;uniform sampler2D uTex;uniform float uAsp;uniform vec3 uSh;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
    vec3 soft(vec3 c){vec3 k=vec3(.80);return mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));}
    void main(){vec3 c=texture2D(uTex,vUv).rgb;if(uSh.z>0.){vec2 e=uSh.xy;vec3 a=texture2D(uTex,vUv+vec2(e.x,0.)).rgb,b=texture2D(uTex,vUv-vec2(e.x,0.)).rgb,d=texture2D(uTex,vUv+vec2(0.,e.y)).rgb,f=texture2D(uTex,vUv-vec2(0.,e.y)).rgb;vec3 s=sqrt(max(c,0.)),m=(sqrt(max(a,0.))+sqrt(max(b,0.))+sqrt(max(d,0.))+sqrt(max(f,0.)))*.25;s=max(s+(s-m)*uSh.z,s*.6);c=s*s;}vec2 q=(vUv-.5)*vec2(min(uAsp,2.),1.);c=mix(aces(c*1.12),soft(c*1.2),.62)*(1.-.35*dot(q,q));c=srgb(c);c+=(h12(gl_FragCoord.xy)-.5)/255.*2.5;gl_FragColor=vec4(c,1.);}`;

  /* ---------- Bühne ---------- */
  let ren = null, W = 0, H = 0, rtM, rtP, rtA, rtB, big, small, quadCam, quadScene, quad, blendMat, outMat, F32 = true, dead = false, lost = 0;
  const cache = new Map(), depthMats = {}, sunDir = { value: new T3.Vector3() }, shPx = { value: 0 };
  const U = { uKeyDir: { value: new T3.Vector3() }, uKeyCol: { value: new T3.Vector3(2.0, 1.80, 1.52) }, uAmbDir: { value: new T3.Vector3(0, 1, 0) }, uKeyMat: { value: new T3.Matrix4() }, uAmbMat: { value: new T3.Matrix4() }, uKeyTex: { value: null }, uAmbTex: { value: null }, uAmbOn: { value: 1 }, uSeed: { value: 0 }, uPx: { value: 0 }, uInvVP: { value: new T3.Matrix4() }, uAsp: { value: 1 } };
  /* Kann dieses Gerät in Bilder mit Kommazahlen zeichnen? Einmal prüfen, bevor etwas umgebaut wird */
  let okay = null;
  function supported() {
    if (okay !== null) return okay && !dead;
    try { const g = document.createElement("canvas").getContext("webgl2"); okay = !!g && !!(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float")); if (g) { const x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } } catch (e) { okay = false; }
    return okay;
  }
  function init() {
    if (ren) return; const cv = document.createElement("canvas"); ren = new T3.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); ren.autoClear = false; ren.setPixelRatio(1); W = H = 0;
    const gl = ren.getContext(); F32 = !!gl.getExtension("EXT_color_buffer_float"); if (!F32) gl.getExtension("EXT_color_buffer_half_float");
    if (F32) { const t = new T3.WebGLRenderTarget(4, 4, { type: T3.FloatType, format: T3.RGBAFormat, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }); ren.setRenderTarget(t); F32 = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; ren.setRenderTarget(null); t.dispose(); }
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (cv !== (ren && ren.domElement)) return; ren = null; cache.clear(); for (const k in depthMats) delete depthMats[k]; if (++lost > 3) { fail(new Error("WebGL verloren")); return; } views.forEach(v => { v.n = 0; v.fin = false; }); setTimeout(kick, 400); });
    /* Schatten als Tiefenbild: braucht keine Erweiterung und keine Farbausgabe */
    const sm = z => { const t = new T3.WebGLRenderTarget(z, z, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }); t.depthTexture = new T3.DepthTexture(z, z, T3.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = T3.NearestFilter; return t; };
    big = [sm(2048), sm(2048)]; small = [sm(896), sm(896)];
    quadCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1); quadScene = new T3.Scene(); quad = new T3.Mesh(new T3.PlaneGeometry(2, 2), null); quad.frustumCulled = false; quadScene.add(quad);
    const vs = `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`, sh = (fs, u) => new T3.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    blendMat = sh(HEAD + `varying vec2 vUv;uniform sampler2D uA,uB;uniform float uF;void main(){vec3 b=texture2D(uB,vUv).rgb;if(!(b.x+b.y+b.z>=0.))b=vec3(0.);b=min(b,vec3(8.));gl_FragColor=vec4(mix(texture2D(uA,vUv).rgb,b,uF),1.);}`, { uA: { value: null }, uB: { value: null }, uF: { value: 1 } });
    outMat = sh(outFS, { uTex: { value: null }, uAsp: U.uAsp, uSh: { value: new T3.Vector3() } });
  }
  function size(w, h) {
    if (w === W && h === H) return; W = w; H = h; ren.setSize(w, h, false); [rtM, rtP, rtA, rtB].forEach(r => r && r.dispose());
    const o = { type: T3.HalfFloatType, format: T3.RGBAFormat, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter }, f = { type: F32 ? T3.FloatType : T3.HalfFloatType, format: T3.RGBAFormat, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter, depthBuffer: false };
    rtM = new T3.WebGLMultisampleRenderTarget(w, h, o); rtM.samples = 4; rtP = new T3.WebGLRenderTarget(w, h, o); rtA = new T3.WebGLRenderTarget(w, h, f); rtB = new T3.WebGLRenderTarget(w, h, f);
  }
  function geoOf(g) {
    const b = new T3.BufferGeometry(); b.setAttribute("position", new T3.Float32BufferAttribute(g.p, 3)); b.setIndex(g.i); b.setAttribute("aU", new T3.Float32BufferAttribute(g.u, 2));
    if (g.n) { b.setAttribute("normal", new T3.Float32BufferAttribute(g.n, 3)); return b; }
    b.computeVertexNormals();
    /* geschlossene Drehkörper: Naht oben glätten */
    if (g.w) { const n = b.attributes.normal.array, p = g.p; for (let k = 0; k < p.length / 3; k += g.w) { const i = k * 3, j = (k + g.w - 1) * 3; if (Math.abs(p[i] - p[j]) + Math.abs(p[i + 1] - p[j + 1]) + Math.abs(p[i + 2] - p[j + 2]) > 1e-3) continue; for (let q = 0; q < 3; q++) n[i + q] = n[j + q] = (n[i + q] + n[j + q]) / 2; } }
    return b;
  }
  function depthMat(fib) { return new T3.ShaderMaterial({ vertexShader: fib ? fibVS(true) : solDepthVS, fragmentShader: depthFS, uniforms: { uSeed: U.uSeed, uFib: { value: fib ? 1 : 0 }, uSunDir: sunDir, uPx: shPx, uWid: { value: 1 } }, side: T3.DoubleSide, colorWrite: false }); }
  function solidMesh(s, list, isBig) {
    const k = KIND[s.mat], col = Array.isArray(s.color) ? s.color : FM.lin(s.color), u = Object.assign({}, U, { uCol: { value: new T3.Vector3(...col) }, uKind: { value: k }, uBig: { value: isBig ? 1 : 0 }, uStripe: { value: s.stripe || 0 } });
    const m = new T3.Mesh(geoOf(s.geo), new T3.ShaderMaterial({ vertexShader: solVS, fragmentShader: solFS, uniforms: u, side: T3.DoubleSide, transparent: k === 2, blending: k === 2 ? T3.AdditiveBlending : T3.NoBlending, depthWrite: k !== 2 })); m.frustumCulled = false;
    if (k === 2) m.renderOrder = 5; else m.userData.depth = depthMats.solid || (depthMats.solid = depthMat(false)); list.push(m);
  }
  /* Bindestock: zwei Backen, Messingring, Spannzange */
  function viseOf(p0, list) {
    const V3 = (x, y, z) => new T3.Vector3(x, y, z), dir = V3(0.62, -0.785, 0).normalize(), up = V3(0.785, 0.62, 0), P0 = V3(p0[0] - 0.4, p0[1] + 0.6, 0), at = s => P0.clone().addScaledVector(dir, s);
    const tube = (s0, s1, rf, seg, color) => { const P = [], UV = [], I = [], sides = 40; for (let k = 0; k <= seg; k++) { const t = k / seg, p = at(s0 + (s1 - s0) * t), r = rf(t); for (let j = 0; j <= sides; j++) { const h = j / sides * TAU; P.push(p.x + up.x * Math.cos(h) * r, p.y + up.y * Math.cos(h) * r, Math.sin(h) * r); UV.push(t, j / sides); } } for (let k = 0; k < seg; k++) for (let j = 0; j < sides; j++) { const q = k * (sides + 1) + j, w = q + sides + 1; I.push(q, w, q + 1, w, w + 1, q + 1); } solidMesh({ geo: { p: P, u: UV, i: I, w: sides + 1 }, mat: "metal", color }, list, 1); };
    const jaw = s => { const P = [], UV = [], I = [], n = 40, sides = 26; for (let k = 0; k <= n; k++) { const t = k / n, p = at(t * 62), r = 3.0 + 9.5 * Math.pow(t, 0.8), z = 1.7 + 8.5 * Math.pow(t, 0.9); for (let j = 0; j <= sides; j++) { const h = j / sides * Math.PI, cx = Math.cos(h); P.push(p.x + up.x * cx * r, p.y + up.y * cx * r, s * (0.75 + Math.sin(h) * z)); UV.push(t, j / sides); } P.push(p.x - up.x * r, p.y - up.y * r, s * 0.75); UV.push(t, 1); }
      const w = sides + 2; for (let k = 0; k < n; k++) for (let j = 0; j < w - 1; j++) { const q = k * w + j, e = q + w; I.push(q, e, q + 1, e, e + 1, q + 1); } const c0 = P.length / 3, q0 = at(-0.6); P.push(q0.x, q0.y, s * 1.4); UV.push(0, 0); for (let j = 0; j < w - 1; j++) I.push(c0, j, j + 1); solidMesh({ geo: { p: P, u: UV, i: I }, mat: "metal", color: "#7d8086" }, list, 1); };
    jaw(1); jaw(-1); tube(60, 66, () => 15.5, 4, "#5b5e64"); tube(62, 190, t => 15 + 3 * t, 20, "#2c2e33"); tube(66, 72, () => 16.4, 4, "#b08a4a");
  }
  const keyOf = (b, only) => JSON.stringify([b.id || "", b.slots, only ? [...only].sort() : 0]);
  const drop = F => { F.meshes.concat(F.vise, [F.bg]).forEach(m => { m.geometry.dispose(); m.material.dispose(); if (m.userData.own) m.userData.depth.dispose(); }); };
  function fly(build, only) {
    const key = keyOf(build, only), old = cache.get(key); if (old) { cache.delete(key); cache.set(key, old); return old; }
    const m = FM.make(build, only), all = only ? FM.make(build) : m, box = all.box, scene = new T3.Scene(), meshes = [], vise = [];
    for (const b of m.batches) {
      const g = new T3.BufferGeometry(); [["position", b.p, 3], ["aT", b.t, 3], ["aA", b.a, 4], ["aO", b.b, 1], ["aC", b.c, 3]].forEach(a => g.setAttribute(a[0], new T3.Float32BufferAttribute(a[1], a[2])));
      /* Fasern in zufälliger Reihenfolge: beim Drehen reicht der Anfang der Liste als ausgedünnte Fliege */
      const rn = FM.Rng(9), st = b.s.map((q, k) => [q, k + 1 < b.s.length ? b.s[k + 1] : b.i.length]), ix = new Uint32Array(b.i.length); let z = 0;
      for (let k = st.length - 1; k > 0; k--) { const j = Math.floor(rn() * (k + 1)), t = st[k]; st[k] = st[j]; st[j] = t; }
      const share = b.n > 3000 ? Math.max(0.45, 3000 / b.n) : 1, last = Math.floor(st.length * share) - 1; let cut = b.i.length; st.forEach((q, k) => { for (let y = q[0]; y < q[1]; y++) ix[z++] = b.i[y]; if (k === last) cut = z; });
      g.setIndex(new T3.BufferAttribute(ix, 1)); g.userData = { full: z, cut, wide: Math.min(1.9, Math.pow(share, -0.5)) };
      const me = new T3.Mesh(g, new T3.ShaderMaterial({ vertexShader: fibVS(false), fragmentShader: fibFS, uniforms: Object.assign({}, U, { uMat: { value: new T3.Vector4(...(FIB[b.name] || FIB.fur)) }, uWid: { value: 1 } }), side: T3.DoubleSide })); me.frustumCulled = false; const d = depthMat(true); d.uniforms.uWid = me.material.uniforms.uWid; me.userData = { depth: d, own: true }; meshes.push(me);
    }
    m.solids.forEach(s => solidMesh(s, meshes)); viseOf(m.vise.p, vise);
    const bg = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({ vertexShader: `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,.9999,1.);}`, fragmentShader: bgFS, uniforms: U, depthWrite: false, depthTest: false })); bg.frustumCulled = false; bg.renderOrder = -10;
    meshes.concat(vise, [bg]).forEach(x => scene.add(x));
    const F = { scene, meshes, vise, bg, box, c: new T3.Vector3((box[0] + box[2]) / 2, (box[1] + box[3]) / 2, 0), r: Math.max(80, Math.hypot(box[2] - box[0], box[3] - box[1]) / 2), flat: all.flat, deep: all.deep, strands: m.strands };
    cache.set(key, F); if (cache.size > 5) { const k = cache.keys().next().value; drop(cache.get(k)); cache.delete(k); }
    return F;
  }
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const lightCam = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 601), KEY = new T3.Vector3(-0.58, 0.70, 0.36).normalize(), KA = new T3.Vector3(0, 1, 0).cross(KEY).normalize(), KB = new T3.Vector3().copy(KEY).cross(KA);
  function shadowPass(F, rt, mat, dir) {
    const R = F.r + 14, up = Math.abs(dir.y) > 0.95; lightCam.left = lightCam.bottom = -R; lightCam.right = lightCam.top = R; lightCam.position.copy(F.c).addScaledVector(dir, 300); lightCam.up.set(up ? 1 : 0, up ? 0 : 1, 0); lightCam.lookAt(F.c); lightCam.updateMatrixWorld(); lightCam.updateProjectionMatrix(); mat.multiplyMatrices(lightCam.projectionMatrix, lightCam.matrixWorldInverse); sunDir.value.copy(dir); shPx.value = 2 * R / rt.width;
    const all = F.scene.children, keep = all.map(m => m.material); all.forEach(m => { m.visible = !!m.userData.depth; if (m.visible) m.material = m.userData.depth; }); ren.setRenderTarget(rt); ren.clear(); ren.render(F.scene, lightCam); all.forEach((m, i) => { m.material = keep[i]; m.visible = true; });
  }
  /* Versatz der Teilbilder in Bildpunkten: glättet Kanten; ein ganzer Punkt macht das stehende Bild sichtbar weicher als das bewegte */
  const JIT = 0.7;
  /* Ein Teilbild; n = laufende Nummer, lo = beim Drehen */
  function pass(F, cam, n, lo) {
    const sm = lo ? small : big, rt = lo ? rtM : rtP; U.uKeyTex.value = sm[0].depthTexture; U.uAmbTex.value = sm[1].depthTexture; U.uSeed.value = n % 997;
    F.meshes.forEach(m => { const d = m.geometry.userData; if (d && d.full) { m.geometry.setDrawRange(0, lo ? d.cut : d.full); m.material.uniforms.uWid.value = lo ? d.wide : 1; } });
    const kr = Math.sqrt(halton(n, 2)) * 0.08, ka = halton(n, 3) * TAU; U.uKeyDir.value.copy(KEY).addScaledVector(KA, Math.cos(ka) * kr).addScaledVector(KB, Math.sin(ka) * kr).normalize(); shadowPass(F, sm[0], U.uKeyMat.value, U.uKeyDir.value);
    { const y = -0.55 + 1.55 * Math.sqrt(halton(n, 5)), q = Math.sqrt(Math.max(0, 1 - y * y)), h = halton(n, 7) * TAU; U.uAmbDir.value.set(q * Math.cos(h), y, q * Math.sin(h)).normalize(); shadowPass(F, sm[1], U.uAmbMat.value, U.uAmbDir.value); }
    const c2 = cam.clone(); c2.setViewOffset(W, H, (halton(n, 11) - 0.5) * JIT, (halton(n, 13) - 0.5) * JIT, W, H);
    c2.updateMatrixWorld(); c2.matrixWorldInverse.copy(c2.matrixWorld).invert(); U.uInvVP.value.multiplyMatrices(c2.projectionMatrix, c2.matrixWorldInverse).invert(); U.uAsp.value = W / H; U.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / H * 0.35;
    ren.setRenderTarget(rt); ren.setClearColor(0x000000, 1); ren.clear(); ren.render(F.scene, c2);
    blendMat.uniforms.uA.value = rtA.texture; blendMat.uniforms.uB.value = rt.texture; blendMat.uniforms.uF.value = 1 / n; quad.material = blendMat; ren.setRenderTarget(rtB); ren.render(quadScene, quadCam); const t = rtA; rtA = rtB; rtB = t;
  }
  const px = new Uint8Array(4), pf = new Float32Array(4);
  /* wartet, bis die Grafikkarte fertig ist: nur so stimmt die gemessene Zeit */
  function sync() { const gl = ren.getContext(); ren.setRenderTarget(rtA); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, pf); }
  const SHARP = 1;
  function show(sharp) { outMat.uniforms.uTex.value = rtA.texture; outMat.uniforms.uSh.value.set(1 / W, 1 / H, sharp || 0); quad.material = outMat; ren.setRenderTarget(null); ren.render(quadScene, quadCam); const gl = ren.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
  /* Bildausschnitt aus den Maßen der fertigen Fliege, auch in den Bindeschritten */
  function camera(F, asp, yaw, pit, zoom) {
    const b = F.box, bw = b[2] - b[0], bh = b[3] - b[1], lie = F.flat && pit > 0 ? 1.7 * F.deep * Math.sin(pit) : 0, h = Math.max(bh * 1.24 * (lie ? Math.cos(pit) : 1) + lie, bw * 1.2 / asp, 62) / (zoom || 1), cam = new T3.PerspectiveCamera(15, asp, 40, 4000), dist = h / 2 / Math.tan(7.5 * Math.PI / 180), x = (b[0] + b[2]) / 2 + bw * 0.012, y = (b[1] + b[3]) / 2 - bh * 0.02;
    cam.near = Math.max(10, dist - 320); cam.position.set(x + Math.sin(yaw) * Math.cos(pit) * dist, y + Math.sin(pit) * dist, Math.cos(yaw) * Math.cos(pit) * dist); cam.lookAt(x, y, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return cam;
  }
  const side = F => F.flat === 2 ? [-0.5, 0.74] : F.flat ? [-0.4, 0.36] : [-0.14, 0.06];

  /* ---------- Ansichten auf der Seite: alle teilen sich eine Bühne ---------- */
  const views = []; let cur = null, raf = 0, mvS = 1, scl = 1, slow = 0, fast = 0, runs = 0, lame = 0;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const usable = v => v.on && v.seen && v.host.isConnected && v.host.clientWidth > 0 && v.host.clientHeight > 0;
  const moving = v => v.spin && performance.now() - v.mv < 140;
  function kick() { for (let i = views.length - 1; i >= 0; i--) if (!views[i].host.isConnected) views[i].destroy(); if (!raf && !dead && views.length) raf = requestAnimationFrame(tick); }
  function fail(e) { if (dead) return; dead = true; console.warn("Fliegen-Ansicht:", e && e.message); const l = views.slice(); l.forEach(v => { v.destroy(); if (v.onfail) v.onfail(); }); }
  function tick() {
    raf = 0; let v = views.find(x => usable(x) && moving(x)) || (cur && views.includes(cur) && usable(cur) && !cur.fin ? cur : views.find(x => usable(x) && !x.fin)); if (!v) return;
    try { step(v); } catch (e) { fail(e); return; }
    kick();
  }
  function step(v) {
    init(); const mv = moving(v), dpr = Math.min(mv ? 2 : 3, window.devicePixelRatio || 1), box = v.cv.getBoundingClientRect(), snap = (a, l) => Math.max(2, Math.round((a + l) * dpr) - Math.round(a * dpr)), pw = snap(box.left, box.width || v.host.clientWidth), ph = snap(box.top, box.height || v.host.clientHeight), k = Math.min(1, 1600 / pw) * (mv ? scl : 1), w = Math.max(2, Math.round(pw * k)), h = Math.max(2, Math.round(ph * k));
    if (cur !== v || w !== v.w || h !== v.h || mv !== v.was) { cur = v; v.w = w; v.h = h; v.was = mv; v.n = 0; v.ms = 0; } if (mv) v.n = 0;
    const t0 = performance.now(); size(w, h); const F = fly(v.build, v.only), s = v.spin ? [v.yaw, v.pit] : side(F), cam = camera(F, w / h, s[0], s[1], v.spin ? v.zoom : 1), t1 = performance.now();
    if (mv) for (let i = 0; i < mvS; i++) pass(F, cam, ++v.n, true); else { const near = performance.now() - v.mv < 900 ? 9 : 16; let i = 0; do { pass(F, cam, ++v.n, false); sync(); i++; } while (v.n < v.N && i < 10 && performance.now() - t1 < near); }
    if (v.n > 3 || mv || v.drawn) { if (!mv && v.drawn && v.n < 8) return; show(mv ? 0 : SHARP); if (v.cv.width !== w || v.cv.height !== h) { v.cv.width = w; v.cv.height = h; } v.cv.getContext("2d").drawImage(ren.domElement, 0, 0); if (!v.drawn) { v.drawn = true; if (v.onready) v.onready(); } }
    const ms = performance.now() - t1;
    /* so viele Teilbilder pro Bild, wie das Gerät flüssig schafft; reicht eines nicht, wird beim Drehen kleiner gerechnet */
    if (mv) { if (ms > 18) { fast = 0; if (++slow > 1) { slow = 0; if (mvS > 1) mvS--; else if (scl > 0.5) scl *= 0.85; } } else { slow = 0; if (ms < 7 && ++fast > 6) { fast = 0; if (scl < 1) scl = Math.min(1, scl * 1.2); else if (mvS < 6) mvS++; } } }
    else { v.ms += ms; /* Grafik nur per Software: lieber die einfache Zeichnung als eine hängende Seite (die ersten Läufe zählen nicht, da werden die Programme übersetzt) */
      if (++runs > 3) { lame = ms > 700 ? lame + 1 : 0; if (lame > 2) throw new Error("zu langsam"); } if (v.n >= v.N || (v.ms > 7000 && v.n >= 28)) v.fin = true; }
  }
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { es.forEach(e => { const v = views.find(x => x.host === e.target); if (v) v.seen = e.isIntersecting; }); kick(); }, { rootMargin: "120px" }) : null;
  const ro = "ResizeObserver" in window ? new ResizeObserver(es => { es.forEach(e => { const v = views.find(x => x.host === e.target); if (v && (Math.abs(v.host.clientWidth - v.cw) > 1 || Math.abs(v.host.clientHeight - v.ch) > 1)) { v.cw = v.host.clientWidth; v.ch = v.host.clientHeight; v.fin = false; } }); kick(); }) : null;
  /* host = Element, o = {build, only, spin, N, label, onready, onfail} */
  function view(host, o) {
    const cv = document.createElement("canvas"), v = { host, cv, build: o.build, only: o.only || null, spin: !!o.spin, N: o.N || 160, yaw: 0.45, pit: 0.2, zoom: 1, mv: -1e9, n: 0, ms: 0, on: true, seen: !io, fin: false, cw: 0, ch: 0, onready: o.onready, onfail: o.onfail };
    const old = views.find(x => x.host === host); if (old) old.destroy(true);
    cv.className = v.spin ? "spin" : "still"; cv.setAttribute("role", "img"); if (o.label) cv.setAttribute("aria-label", o.label); host.appendChild(cv);
    const lim = () => { v.pit = clamp(v.pit, -0.5, 1.3); v.zoom = clamp(v.zoom, 0.7, 5); v.mv = performance.now(); v.fin = false; kick(); };
    if (v.spin) {
      cv.tabIndex = 0; const pts = new Map(); let pd = 0;
      cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
      cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const w = Math.max(320, cv.clientWidth); if (pts.size === 1) { v.yaw -= (e.clientX - p[0]) / w * 4.2; v.pit += (e.clientY - p[1]) / w * 3; } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) v.zoom *= d / pd; pd = d; } lim(); });
      const up = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
      cv.addEventListener("wheel", e => { e.preventDefault(); v.zoom *= Math.exp(-e.deltaY * 0.0012); lim(); }, { passive: false });
      cv.addEventListener("keydown", e => { const k = { ArrowLeft: [0.12, 0, 1], ArrowRight: [-0.12, 0, 1], ArrowUp: [0, 0.1, 1], ArrowDown: [0, -0.1, 1], "+": [0, 0, 1.15], "-": [0, 0, 1 / 1.15] }[e.key]; if (!k) return; e.preventDefault(); v.yaw += k[0]; v.pit += k[1]; v.zoom *= k[2]; lim(); });
    }
    let wait = 0;
    v.update = (build, only) => { clearTimeout(wait); const b = { id: build.id, slots: build.slots.map(s => ({ ...s })) }; wait = setTimeout(() => { v.build = b; v.only = only || null; v.n = 0; v.fin = false; if (cur === v) cur = null; kick(); }, 60); };
    v.pause = p => { v.on = !p; if (!p) kick(); };
    v.destroy = keep => { clearTimeout(wait); const i = views.indexOf(v); if (i >= 0) views.splice(i, 1); if (cur === v) cur = null; if (io) io.unobserve(host); if (ro) ro.unobserve(host); if (!keep) cv.remove(); };
    v.build = { id: o.build.id, slots: o.build.slots.map(s => ({ ...s })) }; views.push(v); if (io) io.observe(host); if (ro) ro.observe(host); kick(); return v;
  }
  /* Einzelbild ohne Seite, für die Vorschaubilder (build/fliegen_bilder.html) */
  async function shot(build, only, w, h, N, o) {
    o = o || {}; init(); size(w, h); const F = fly(build, only), s = side(F), cam = camera(F, w / h, o.yaw == null ? s[0] : o.yaw, o.pit == null ? s[1] : o.pit, o.zoom);
    for (let n = 1; n <= N; n++) { pass(F, cam, n, !!o.lo); if (n % 8 === 0 || n === N) { show(o.sharp == null ? SHARP : o.sharp); await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } }
    return ren.domElement;
  }
  return { supported, view, shot, views, get info() { return { mvS, scl, F32, W, H, dead, cur: cur && { n: cur.n, ms: Math.round(cur.ms), fin: cur.fin } }; } };
})();
