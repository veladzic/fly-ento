"use strict";
/* Zeichnet Fliegen aus fly-model.js wie ein Foto am Bindestock: dunkler Hintergrund, unscharfe Lichter, Fliege in den Backen.
   Steht das Bild, werden viele Teilbilder gemittelt (weiche Schatten, Tiefenunschärfe, glatte Kanten). Beim Drehen wird leichter gerechnet.
   Braucht three.js und WebGL 2; ohne das bleibt im Baukasten das fertige Bild des Musters stehen */
window.FlyRender = (function () {
  const T3 = THREE, FM = FlyModel, TAU = Math.PI * 2;
  /* je Fasermaterial: Glanz, Schärfe des Glanzes, Durchlicht, Farbschimmer (1 = Pfauengras, 2 = Flash, 3 = Glitzer-Dubbing: verdrehte, durchscheinende Folienfasern) */
  const FIB = { hackle: [0.38, 70, 0.75, 0], post: [0.35, 40, 0.8, 0], elk: [0.24, 45, 0.35, 0], fur: [0.2, 18, 0.4, 0], pt: [0.3, 30, 0.3, 0], herl: [0.38, 26, 0.08, 1], mara: [0.22, 22, 0.8, 0], chen: [0.3, 24, 0.45, 0], flash: [1.9, 34, 0.5, 2], ice: [0.9, 40, 1.7, 3], deer: [0.22, 22, 0.35, 0] };
  const KIND = { metal: 0, thread: 1, varnish: 2, bead: 3, fur: 4, gloss: 5, floss: 6, tinsel: 7, foam: 8, rubber: 9, skin: 10, quill: 11, eye: 12, glass: 13, cuti: 14, stone: 15, memb: 16, water: 17, wing: 18, film: 19, fish: 20 }; /* 14–18 nur für insect-model.js, mit Farbe je Punkt: Chitin, Stein, dünne Haut (Kiemen), Wasserspiegel, Insektenflügel */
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
    uniform vec3 uTint;vec3 env(vec3 d,float r){float e=.03+r*.7;vec3 c=mix(vec3(.030,.026,.024),vec3(.075,.085,.10),smoothstep(-.4,.7,d.y))*uTint;
      c+=vec3(5.2,4.7,4.0)*box(d,normalize(vec3(-.55,.72,.42)),normalize(vec3(.8,.6,0.)),vec2(.42,.26),e);
      c+=vec3(1.5,2.0,2.7)*box(d,normalize(vec3(.75,.35,-.55)),vec3(0,1,0),vec2(.8,.2),e);
      c+=vec3(.55,.36,.2)*box(d,normalize(vec3(.4,-.5,.75)),vec3(1,0,0),vec2(.6,.2),e);return c;}
    vec3 irr(vec3 n){return mix(vec3(.046,.037,.030),vec3(.165,.17,.185),n.y*.5+.5)*uTint;}`;
  const LIGHT = `
    uniform vec3 uKeyDir,uKeyCol,uAmbDir;uniform mat4 uKeyMat,uAmbMat;uniform sampler2D uKeyTex,uAmbTex;uniform float uAmbOn,uSeed,uLo;
    uniform vec4 uSw;uniform float uTw;
    /* Lichtnetz unter Wasser (nur in der Wasser-Ansicht, flywater.js) */
    float kau(vec3 p){vec2 q=p.xz*.011+p.y*vec2(.005,.003);float n=1.-abs(vn(q+vec2(uTw*.21,uTw*.13))+vn(q*1.6+vec2(5.-uTw*.17,uTw*.19))-1.);return .66+1.25*pow(n,11.);}
    float shad(sampler2D tx,mat4 m,vec3 p,float bias,float k,float spread){vec4 q=m*vec4(p,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return 1.;float s=0.,a=6.283*h12(gl_FragCoord.xy+uSeed*17.3);
      for(int i=0;i<4;i++){float r=(float(i)+.5)/4.;vec2 o=vec2(cos(a),sin(a))*sqrt(r)*spread;a+=2.4;float d=texture2DLodEXT(tx,c.xy+o,0.).r;float df=(c.z-d)*600.-bias;s+=df<=0.?1.:exp(-df*k);}return s*.25;}`;
  /* Schnitt durch den Wasserspiegel (Schlupf, insect-hatch.js): uFm = Mitte und waagrechte Blickrichtung zur Kamera, uFo = an, Abstand der vorderen Schnittkante, Klarheit des Wassers beim Abtauchen (0–1).
     Unter y = 0 ist Wasser, darüber Luft. ufer(d) = unscharfes Ufer in Richtung d, auch als Spiegelbild auf der Oberfläche; tief(y) = Farbe des Wassers in der Tiefe */
  const FILM = `uniform vec4 uFm;uniform vec3 uFo;
    vec3 ufer(vec3 d){float a=atan(d.x,-d.z),y=d.y,n=vn3(vec3(a*7.,y*9.,2.)),m=vn3(vec3(a*17.,y*21.,5.)),k=vn3(vec3(a*4.1,1.,9.));vec3 c=mix(vec3(.022,.040,.016),vec3(.070,.110,.036),smoothstep(.0,.16,y))*(.5+n);c=mix(c,vec3(.170,.215,.070)*(.5+m),smoothstep(.45,.85,m)*.5*smoothstep(.0,.08,y));
      return mix(c,mix(vec3(.62,.78,.80),vec3(1.05,1.22,1.30),smoothstep(.15,.6,y)),smoothstep(.08,.24,y+.13*(k-.5)+.04*(m-.5)));}
    vec3 tief(vec3 p){float t=clamp(-p.y/90.,0.,1.)*(1.-.45*uFo.z),n=vn3(p*.013+3.),m=vn3(p*.034+9.),s=vn(vec2(p.x*.030-p.y*.012+p.z*.03,4.)),q=vn(vec2(p.x*.081-p.y*.032+p.z*.08,8.));vec3 c=mix(vec3(.085,.190,.150),vec3(.008,.026,.026),pow(t,.50));
      c+=vec3(.10,.19,.15)*pow(s*.65+q*.35,2.6)*exp(-t*2.6)*1.5;return c*(.70+.45*n+.18*m);}
    vec3 unten(float w){return mix(vec3(.030,.085,.070),vec3(.20,.36,.31),smoothstep(.38,.68,w));}
    vec3 tauch(vec3 c,vec3 p){float t=max(-p.y,0.);return mix(c*mix(vec3(1.),vec3(.70,.94,.84),min(1.,.35+t*.02)),tief(p),1.-exp(-t*.0042*(1.-.62*uFo.z)));}`;
  const HEAD = `precision highp float;precision highp sampler2D;` + NOISE, COMMON = HEAD + ENV + LIGHT + FILM;
  /* Bewegung im Wasser (nur in flywater.js, sonst ist uSw.x = 0): aR = Bindestelle am Haken, aF = Weichheit, eigener Takt, hinterer Haken.
     uFl = Strömung an der Fliege: sie drückt weiche Teile nach hinten; uWv = Schlängeln quer und hoch, Länge der Welle, Spreizen in der Pause.
     uSw = an, Takt, 1 = Blick von unten. Dann rückt alles über Wasser dorthin, wo es ein Fisch durch die Oberfläche sieht (Brechung); uMi = Spiegelbild an der Unterseite */
  const WAVE = `vec3 wave(vec2 p){p+=uWo;vec3 r=vec3(0.);
      r+=vec3(sin(dot(p,vec2(.0072,.0021))-uTw*.9),vec2(.0072,.0021)*cos(dot(p,vec2(.0072,.0021))-uTw*.9))*2.6;
      r+=vec3(sin(dot(p,vec2(.0113,-.0094))-uTw*1.3),vec2(.0113,-.0094)*cos(dot(p,vec2(.0113,-.0094))-uTw*1.3))*1.5;
      r+=vec3(sin(dot(p,vec2(.0190,.0230))-uTw*1.9),vec2(.0190,.0230)*cos(dot(p,vec2(.0190,.0230))-uTw*1.9))*.62;
      r+=vec3(sin(dot(p,vec2(.0410,-.0170))-uTw*2.6),vec2(.0410,-.0170)*cos(dot(p,vec2(.0410,-.0170))-uTw*2.6))*.26;return r;}`;
  const SWAY = depth => `
    attribute vec3 aR,aF;uniform vec4 uSw,uWv;uniform vec3 uFl,uPv;uniform vec2 uRe,uWo;uniform float uMi,uTw;varying float vH,vJ;
    ${WAVE}
    vec3 sway(vec3 p){vec3 d=p-aR;float L=length(d);
      if(aF.x>.001&&L>.4){float v=length(uFl),q=aF.x*(1.-exp(-v*1.5))*smoothstep(0.,16.,L),m=aF.x*L*(.35+.65*smoothstep(0.,60.,L));vec3 u=d/L;u.yz*=1.+uWv.w*aF.x*(1.-q);u=normalize(mix(normalize(u),uFl/max(v,1e-4),q*.8)+1e-5);p=aR+u*L;
        float h=uSw.y-L*uWv.z;p.z+=m*uWv.x*(sin(h+aF.y)+.38*sin(h*2.17+aF.y*2.6));p.y+=m*uWv.y*(sin(h*1.23+aF.y*1.4+1.3)+.3*sin(h*2.6-aF.y*2.));}
      if(aF.z>.5){d=p-uPv;float c=cos(uRe.x),s=sin(uRe.x);d=vec3(c*d.x+s*d.z,d.y,c*d.z-s*d.x);c=cos(uRe.y);s=sin(uRe.y);p=uPv+vec3(c*d.x-s*d.y,s*d.x+c*d.y,d.z);}
      return p;}
    vec3 place(vec3 p,out float h,out float j){h=-1.;j=0.;if(uSw.x<.5)return(modelMatrix*vec4(p,1.)).xyz;p=(modelMatrix*vec4(sway(p),1.)).xyz;h=p.y;${depth ? "return p;" : `
      if(uMi>.5){p.y=-p.y;return p;}
      if(uSw.z>.5&&h>0.){vec3 C=cameraPosition;float D=-C.y,r=length(p.xz-C.xz),a=0.,b=min(r,D*1.1339),s;vec2 e=(p.xz-C.xz)/max(r,1e-3);
        for(int i=0;i<11;i++){s=(a+b)*.5;if(1.333*s/sqrt(s*s+D*D)>(r-s)/sqrt((r-s)*(r-s)+h*h))b=s;else a=s;}
        s=(a+b)*.5;j=step(h*3.+3.,r-s);vec2 g=wave(C.xz+e*s).yz;vec3 q=normalize(normalize(vec3(e.x*s,D,e.y*s))+vec3(g.x,0.,g.y)*.33*smoothstep(0.,8.,h));p=C+q*(length(vec2(s,D))+length(vec2(r-s,h)));}
      return p;`}}`;
  const CUT = `uniform float uMi;varying float vH,vJ;void cut(vec3 p){if(uSw.z>.5){float y=normalize(p-cameraPosition).y;if(uMi>.5){if(vH>0.||y>.645)discard;}else if(vJ>.02&&vJ<.98)discard;}}`;
  /* Dasselbe Tier in vielen Haltungen (F.tracks): drei benachbarte Haltungen werden weich gemischt, uK = ihre Anteile. aL = Ruhelage, daran hängt die Zeichnung */
  const MORPH = fib => `
#ifdef MORPH
attribute vec3 aPa,aPb;uniform vec3 uK;
#define POS (position*uK.y+aPa*uK.x+aPb*uK.z)
${fib ? `attribute vec3 aT,aTa,aTb;
#define TAN (aT*uK.y+aTa*uK.x+aTb*uK.z)` : ""}
#else
#define POS position
${fib ? `attribute vec3 aT;
#define TAN aT` : ""}
#endif
`;
  /* Fasern sind schmale Bänder, die sich zur Kamera drehen und wie runde Haare beleuchtet werden */
  const FVAR = "centroid varying vec3 vP,vT,vB,vC;centroid varying vec4 vA;centroid varying float vO;"; /* centroid: an schmalen Kanten sonst Werte von außerhalb der Faser, das gibt grelle Punkte */
  const fibVS = depth => `
    ${MORPH(true)}attribute vec4 aA;attribute float aO;attribute vec3 aC;uniform float uPx,uWid;uniform vec3 uSunDir;${SWAY(depth)}
    ${depth ? "varying vec3 vP,vT,vB,vC;varying vec4 vA;varying float vO;" : FVAR}
    void main(){float h1,j1;vec3 wp=place(POS,vH,vJ),tg=normalize(uSw.x>.5?place(POS+TAN*.8,h1,j1)-wp:mat3(modelMatrix)*TAN);${depth ? "vec3 V=uSunDir;float mw=uPx;" : "vec3 V=normalize(cameraPosition-wp);float mw=uPx*length(cameraPosition-wp);"}
      vec3 b=cross(tg,V);float l=length(b);b=l>1e-4?b/l:normalize(cross(tg,V+vec3(.01,.02,.03)));float tw=aA.y*uWid,w=max(tw,mw);
      wp+=b*aA.x*w*.5;vP=wp;vT=tg;vB=b;vA=vec4(aA.x,aA.z,aA.w,tw/w);vC=aC;vO=aO;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
  const depthFS = HEAD + `varying vec4 vA;uniform float uSeed,uFib;void main(){if(uFib>.5&&h12(gl_FragCoord.xy+uSeed*3.7)>vA.w*(uFib>1.5?.38:1.))discard;gl_FragColor=vec4(1.);}`;
  const fibFS = COMMON + `
    uniform vec4 uMat;${FVAR}
    ${CUT}void main(){if(uLo<.5&&h12(gl_FragCoord.xy+uSeed*5.1+vA.z*91.)>vA.w)discard;cut(vP);
      if(uMat.w>2.5&&h12(gl_FragCoord.yx+uSeed*7.7+vA.z*53.+11.)>mix(.34,.88,vA.x*vA.x))discard;
      vec3 V=normalize(cameraPosition-vP),T=normalize(vT),B=vB;if(dot(B,B)<1e-3)B=cross(T,V)+1e-3;B=normalize(B);vec3 Q=normalize(cross(B,T)+1e-5);if(dot(Q,V)<0.)Q=-Q;float s=clamp(vA.x,-1.,1.);vec3 N=normalize(B*s+Q*sqrt(max(0.,1.-s*s)));
      vec3 alb=clamp(vC,0.,1.)*(.86+.28*clamp(vA.z,0.,1.));vec3 L=uKeyDir;
      if(uMat.w>.5&&uMat.w<1.5){float a=dot(N,normalize(L+V))*2.2+vA.z*1.4+vA.y;vec3 ir=.5+.5*cos(6.283*(a*.55+vec3(.62,.28,.02)));alb=mix(alb,alb*.55+ir*ir*vec3(.11,.15,.065),.55);}
      if(uMat.w>1.5&&uMat.w<2.5){float a=dot(T,V)*1.7+vA.z*2.1+vA.y*5.;vec3 ir=.5+.5*cos(6.283*(a+vec3(0.,.33,.67)));alb=mix(alb,alb*.75+ir*.22,.24);}
      float tint=mix(.75,1.12,sqrt(max(0.,1.-s*s)));
      float bi=.55,sh=shad(uKeyTex,uKeyMat,vP,bi,.30,.0011);if(uSw.x>.5&&vH<0.||uFo.x>.5&&vP.y<0.)sh*=kau(vP);
      float sTL=sqrt(max(0.,1.-pow(dot(T,L),2.))),dif=mix(max(dot(N,L),0.),sTL*.55,.55);
      vec3 H=normalize(L+V);vec3 T1=normalize(T+N*.10),T2=normalize(T-N*.16);
      float s1=pow(sqrt(max(0.,1.-pow(dot(T1,H),2.))),uMat.y*3.),s2=pow(sqrt(max(0.,1.-pow(dot(T2,H),2.))),uMat.y*.8);
      vec3 spec=(uMat.w>1.5&&uMat.w<2.5?mix(alb*.55,vec3(.30),.3):vec3(.30))*s1*uMat.x+sqrt(alb)*.32*s2*uMat.x;float bt=pow(clamp(dot(-V,L)*.5+.5,0.,1.),3.)*sTL;vec3 tr=alb*sqrt(alb)*bt*uMat.z*1.2;
      vec3 c=uKeyCol*sh*(alb*dif*tint+spec*smoothstep(-.2,.3,dot(Q,L)+.4)+tr);
      vec3 am=irr(N);float ao=clamp(vO,0.,1.);if(uAmbOn>.5){float as=shad(uAmbTex,uAmbMat,vP,bi,.22,.0011);float sA=sqrt(max(0.,1.-pow(dot(T,uAmbDir),2.)));ao*=uLo>.5?mix(.5,1.,as)*1.18:mix(.10,1.,as)*(.55+.65*sA)*1.12;}else ao*=.62;
      c+=am*ao*(alb*tint*(1.+.25*uMat.z)+env(reflect(-V,N),.6)*.035*uMat.x);
      float rs=sqrt(max(0.,1.-pow(dot(T,normalize(RIM+V)),2.)));c+=vec3(.50,.68,.95)*(pow(rs,30.)*.13*min(uMat.x,1.2)+alb*uMat.z*.34*pow(clamp(dot(-V,RIM)*.5+.5,0.,1.),2.))*ao;
      /* Glitzer-Dubbing: jede Faser ist ein verdrehter Folienstreifen. Ihre Flächen spiegeln Lampe und Gegenlicht nur in einem schmalen Winkel (Funkeln), die Farbe hängt vom Blickwinkel ab */
      if(uMat.w>2.5){float w=vA.z*43.+vA.y*(7.+16.*fract(vA.z*7.31))+2.*vn(vec2(vA.y*9.,vA.z*97.));vec3 F=normalize(Q*cos(w)+B*sin(w)+T*.8*(vn(vec2(vA.y*13.+5.,vA.z*61.))-.5));if(dot(F,V)<0.)F=-F;
        float mx=max(alb.r,max(alb.g,alb.b));vec3 ir=.5+.5*cos(6.283*(dot(F,V)*1.3+vA.z*1.9+vec3(0.,.33,.67)));vec3 tn=mix(alb/max(mx,.05),ir*ir*1.5,.45)*(.32+.68*mx);
        float oc=mix(.30,1.,sh)*(.25+.75*ao);c*=.60;c+=tn*env(reflect(-V,F),.03)*.27*oc;
        c+=(tn*1.3+.10)*uKeyCol*pow(max(dot(F,H),0.),90.)*13.*mix(.10,1.,sh);c+=(tn+.10)*vec3(.7,.85,1.)*pow(max(dot(F,normalize(RIM+V)),0.),80.)*6.*oc;}
      if(uFo.x>.5&&vP.y<0.)c=tauch(c,vP);gl_FragColor=vec4(c,uLo>.5?vA.w:1.);}`;
  /* Insekten: Farbe je Punkt (vC.rgb), vC.a = Glanz (Chitin) oder Deckkraft (Haut, Flügel), beim Stein 2 = trocken. Chitin ist nass, leicht durchscheinend und fein genarbt, mit uCol.x = 1 glatter.
     Flügel: dünne Haut, die auch dort spiegelt, wo sie klar ist, mit zartem Farbschimmer; uCol = Schimmer, Glanz, Faltentiefe, uStripe = Nummer (jeder Flügel würfelt für sich).
     Wasser: Spiegel mit Wellen, darunter unscharf der Grund, auf den das Tier seinen Schatten wirft */
  const PAINT = `float fb(vec3 p){p=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*p;float s=vn3(p);p=mat3(.6,0.,.8,.64,.6,-.48,-.48,.8,.36)*p*2.13+5.;return s*.62+vn3(p)*.38;}
  float gA=1.; /* Deckkraft: Wasserspiegel, und in Bewegung (uLo = 1) auch Haut und Flügel */
  vec3 wing(vec3 V,vec3 N){vec3 L=uKeyDir,a=vC.rgb;float dk=vC.a;
#ifdef MORPH
    a=mix(a,uNeu.rgb,uNeu.w);dk=mix(dk,.94,uNeu.w);
#endif
    float n1=vn3(vL*.16+4.),n2=vn3(vL*.9+9.);vec3 M=normalize(N+(vec3(n1,vn3(vL*.16+21.),vn3(vL*.16+37.))-.5)*uCol.z+(vec3(n2,vn3(vL*.9+23.),vn3(vL*.9+41.))-.5)*uCol.z*.35);if(dot(M,V)<.02)M=N;
    float nv=max(dot(M,V),0.),F=min(1.,(.05+.95*pow(1.-nv,5.))*1.7),sh=shad(uKeyTex,uKeyMat,vP+N*.25,.30,.12,.0011),as=uAmbOn>.5?shad(uAmbTex,uAmbMat,vP+N*.25,.30,.28,.0011):.6,bt=pow(clamp(dot(-V,L)*.5+.5,0.,1.),2.);
    vec3 ir=.5+.5*cos(6.283*((.55+n1*1.1+n2*.18)*(.55+nv)*1.25+vec3(0.,.33,.67))),R=env(reflect(-V,M),.05)*F*.55*uCol.y+uKeyCol*sh*pow(max(dot(M,normalize(L+V)),0.),110.)*.75*uCol.y;R*=mix(vec3(1.),ir*1.8,uCol.x);
    vec3 D=a*(uKeyCol*sh*(max(dot(N,L),0.)*.62+.16)+irr(N)*(uLo>.5?(.5+.5*as)*.9:as*(.35+.65*abs(dot(N,uAmbDir)))*1.3))+a*sqrt(a)*uKeyCol*sh*(.42*max(-dot(N,L),0.)+.45*bt);
    float op=1.-(1.-dk)*(1.-min(.92,max(R.r,max(R.g,R.b))));if(uLo>.5)gA=op+(h12(gl_FragCoord.xy+7.+uStripe*13.)-.5)*.24;else if(fract(h12(gl_FragCoord.xy+7.+uStripe*13.)+uSeed*(.618034+uStripe*.0917))>op)discard;return (D*dk+R)/max(op,.02);}
  vec3 water(vec3 V,vec3 N){vec3 p=vL*.021,q=vL*.060;float r=length(vL.xz-vec2(45.,0.));vec2 rg=(vL.xz-vec2(45.,0.))/max(r,1.);N=normalize(N+vec3(fb(p+3.)-.5,0.,fb(p+20.)-.5)*.20+vec3(fb(q+7.)-.5,0.,fb(q+31.)-.5)*.07+vec3(rg.x,0.,rg.y)*.035*sin(r*.17)*exp(-r*.0055));float nv=max(dot(N,V),0.),F=.02+.98*pow(1.-nv,5.);
    vec3 T=refract(-V,N,.75),b=vP+T*(52./max(.2,-T.y));float g=vn3(vec3(b.xz*.0085,1.)),h=vn3(vec3(b.xz*.019,5.)),k=smoothstep(.25,.80,h);vec3 a=mix(vec3(.022,.027,.015),vec3(.098,.090,.050),k*.65+g*.35)*(.45+1.*g);
    float s0=0.;for(int i=0;i<4;i++){float t=6.283*(h12(gl_FragCoord.xy+uSeed*3.1)+float(i)*.25);s0+=shad(uKeyTex,uKeyMat,b+vec3(cos(t),0.,sin(t))*(2.5+2.*float(i)),.3,.3,.006);}
    vec3 c=a*(uKeyCol*(s0*.25)*.40+irr(vec3(0.,1.,0.))*.9)*vec3(.82,1.,.86),R=reflect(-V,N);
    float sky=smoothstep(.52,.86,R.y+.34*(vn3(R*4.+3.)-.5)+.10*(vn3(R*11.)-.5));vec3 e=mix(vec3(.10,.15,.07),vec3(1.9,2.3,2.5),sky);float sh=shad(uKeyTex,uKeyMat,vP+vec3(0.,.2,0.),.3,.35,.0011),as=uAmbOn>.5?shad(uAmbTex,uAmbMat,vP+vec3(0.,.3,0.),.3,.28,.0011):1.;
    return c*(1.-F)+e*F*mix(.35,1.,as)+uKeyCol*sh*pow(max(dot(N,normalize(uKeyDir+V)),0.),520.)*2.6;}
  /* Wasserspiegel im Schnitt: spiegelt Ufer und Himmel, bei flachem Blick stark, von oben kaum; sonst sieht man hindurch. Vorn hört er an der Schnittkante auf, dort leuchtet ein schmaler Rand */
  vec3 film(vec3 V,vec3 N){vec2 q=vP.xz-uFm.xy;float st=1./max(abs(V.y),.05),e=dot(q,uFm.zw)-uFo.y+(vn(vec2(dot(q,vec2(-uFm.w,uFm.z))*.021,uTw*.5+3.))*1.5+vn(vec2(dot(q,vec2(-uFm.w,uFm.z))*.060,9.-uTw*.6))*.7-1.1)*st;if(e>0.)discard;float R1=length(q),am=exp(-R1*.0011);
    vec2 u=vP.xz;float w1=vn3(vec3(u*.014,uTw*.25)),w2=vn3(vec3(u.yx*.037+7.,uTw*.4)),w3=vn3(vec3(u*.014+31.,uTw*.25)),w4=vn3(vec3(u.yx*.037+57.,uTw*.4)),w5=vn3(vec3(u*.11+17.,uTw*.8));N=normalize(N+vec3((w1-.5)*.10+(w2-.5)*.07+(w5-.5)*.018,0.,(w3-.5)*.12+(w4-.5)*.09+(w5-.5)*.03)*am);
    float nv=max(dot(N,V),.02),F=.02+.98*pow(1.-nv,5.);vec3 R=reflect(-V,N);R.y=abs(R.y);float sh=shad(uKeyTex,uKeyMat,vP+vec3(0.,.2,0.),.3,.35,.0011),as=uAmbOn>.5?shad(uAmbTex,uAmbMat,vP+vec3(0.,.3,0.),.3,.28,.0011):1.;
    vec3 c=ufer(R)*.62*mix(.35,1.,uLo>.5?.6+.4*as:as),g=uKeyCol*sh*pow(max(dot(N,normalize(uKeyDir+V)),0.),420.)*1.6;gA=F;
    /* Kamera unter Wasser: die Unterseite spiegelt */if(cameraPosition.y<0.){g=vec3(0.);c=mix(unten(w1*.45+w2*.35+w5*.2),tief(vec3(vP.x,-12.,vP.z)),1.-exp(-R1*.0016));gA=1.;}
    /* Rand an der Schnittkante: oben hell, darunter ein dunkler Strich */
    float z=-e/st,hl=smoothstep(2.3,1.5,z)*smoothstep(.55,1.05,z),dk=smoothstep(.75,.35,z);c=mix(c,vec3(.55,.74,.68),hl*.75);gA=mix(gA,.85,hl);c=mix(c,vec3(.010,.030,.026),dk);gA=mix(gA,.80,dk);
    float t=max(g.r,max(g.g,g.b));c+=g/max(gA,.05);gA=clamp(gA+t*.2,0.,1.);return c;}
  vec3 paint(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;if(uKind==19)return film(V,N);if(uKind==18)return wing(V,N);if(uKind==17)return water(V,N);vec3 L=uKeyDir,a=vC.rgb,M;float gl=vC.a,dry=0.,gas=0.;
#ifdef MORPH
    /* Nymphenhaut beim Schlupf: uCol = Kopf und Beine leer (0–1), bis wohin der Körper noch drinsteckt, Körperlänge des weichen Übergangs; uStripe = Gasschicht unter der Haut, unter null: feste Haut, die kaum aufhellt. Leere Haut ist hell und durchsichtig */
    if(uKind==16&&uStripe>1.){/* Luftfilm um ein getauchtes Tier: nur unter Wasser, am Rand spiegelnd, in der Mitte klar */if(vP.y>0.)discard;float k=pow(1.-max(dot(N,V),0.),1.6),dk=(.07+.46*k)*(uStripe-1.),h=h12(gl_FragCoord.xy+uSeed*6.3+7.);if(uLo>.5)gA=dk+(h-.5)*.2;else if(h>dk)discard;a=vec3(.62,.70,.70);gas=1.5;gl=1.;}
    else if(uKind==16){float leer=max(smoothstep(-uCol.z,uCol.z,vL.x-uCol.y),uCol.x*max(1.-smoothstep(18.,30.,vL.x),smoothstep(8.5,12.,abs(vL.z))));float dk=mix(.985,vC.a,leer),h=h12(gl_FragCoord.xy+uSeed*6.3+7.);if(uLo>.5)gA=dk+(h-.5)*.24*leer;else if(h>dk)discard;a=mix(a,mix(a,a*1.35+vec3(.105,.070,.034),1.+min(uStripe,0.)),leer);gas=max(uStripe,0.)*(1.-leer);gl=.55;}
    /* frisch geschlüpft: uNeu = blasse Farbe und wie viel davon, die Zeichnung scheint noch schwach durch */
    if(uKind==14&&gl<1.5)a=mix(a,uNeu.rgb*(.60+.40*smoothstep(.0,.13,dot(a,vec3(.3,.55,.15)))),uNeu.w);
#else
    if(uKind==16&&h12(gl_FragCoord.xy+uSeed*6.3+7.)>vC.a)discard;
#endif
    if(uKind==15&&gl<.5){float s=step(.2,gl),n1=fb(vL*mix(.30,.10,s)+3.),n2=fb(vL*mix(1.1,1.9,s)+9.),n3=vn3(vL*mix(2.6,3.4,s)+5.),n4=vn3(vL*mix(5.,6.5,s)+1.);a*=(.55+.9*n1)*(.60+.8*n2);a=mix(a,a*2.1+.03,smoothstep(.70,.80,n3)*mix(.35,.8,s));a=mix(a,a*.30,smoothstep(.70,.80,n4)*mix(.5,.75,s));a=mix(a,a*vec3(1.35,.95,.70),s*smoothstep(.62,.72,vn3(vL*2.7+40.))*.7);
        N=normalize(N+(vec3(n2,fb(vL*mix(1.1,1.9,s)+27.),fb(vL*mix(1.1,1.9,s)+35.))-.5)*mix(.55,1.,s)+(vec3(n3,vn3(vL*3.4+27.),vn3(vL*3.4+35.))-.5)*mix(.25,.9,s));gl=mix(.42,.16,s);}
    else if(uKind==15){float n1=fb(vL*.028+3.),n2=fb(vL*.11+9.),n3=fb(vL*.42+5.),n4=fb(vL*1.5+1.),al=smoothstep(.40,.66,fb(vL*.035+21.)+.25*(n3-.5));a=mix(vec3(.070,.064,.052),vec3(.235,.212,.165),smoothstep(.25,.75,n1*.45+n2*.55));a*=.55+.9*n3;a*=.62+.76*n4;
        a=mix(a,vec3(.33,.31,.26),smoothstep(.66,.76,fb(vL*.62+40.))*.5);a=mix(a,vec3(.022,.020,.017),smoothstep(.64,.76,fb(vL*.80+70.))*.65);a=mix(a,vec3(.060,.066,.020)*(.6+.9*n4),al*.78);
        N=normalize(N+(vec3(n3,fb(vL*.42+27.),fb(vL*.42+35.))-.5)*1.0+(vec3(n4,fb(vL*1.5+7.),fb(vL*1.5+15.))-.5)*.75);dry=step(1.5,vC.a);a=mix(a,a*1.25+.035,dry);gl=mix(.45,.20,al)*(1.-.75*dry);}
    /* Fischhaut (fish-model.js): vC.a = Silberglanz, uStripe = Stärke der Schuppen (über 1: dunkler Rand, beim Döbel ein Netz), uCol = Schuppen längs, rundherum und ab welcher Stelle (vU.x) sie beginnen. Jede Schuppe liegt über der nächsten, ihr Hinterrand steht etwas ab */
    float sil=0.,wet=1.;
    if(uKind==20){sil=vC.a;gl=1.;float g=fb(vL*1.1),h=fb(vL*4.3+3.),k=min(uStripe,1.)*smoothstep(uCol.z,uCol.z+.05,vU.x),nz=max(uStripe-1.,0.);a*=.80+.40*fb(vL*2.3+11.);
      if(k>0.){vec2 q=vU*uCol.xy,d=vec2(0.),id=vec2(0.);float e=1.;for(int i=0;i<2;i++){float c=floor(q.x)+float(i),o=mod(c,2.)*.5,r=floor(q.y-o)+.5+o;d=vec2((q.x-c)*.62,q.y-r);float l=length(d)/.56;if(l<1.){e=l;id=vec2(c,r);break;}}
        k*=1.-smoothstep(.30,.85,max(fwidth(q.x),min(fwidth(q.y),1.)));vec3 X=normalize(vec3(1.,0.,0.)-N*N.x+1e-4),B=cross(N,X);vec2 z=h22(id+.5)-.5;float ed=smoothstep(.72,1.,e)*step(0.,d.x);
        N=normalize(N+(X*(d.x*.30+z.x*.22)+B*(d.y*.34+z.y*.22))*k);a*=1.+k*(.30*(h12(id+7.)-.5)-.34*ed);a*=1.-k*nz*smoothstep(.60,.86,e);sil*=1.+k*(.7*(h12(id+3.)-.5)-.45*ed);wet=1.-.35*k*ed;}
      else N=normalize(N+(vec3(h,fb(vL*4.3+27.),fb(vL*4.3+35.))-.5)*.16);
      M=normalize(N+(vec3(g,fb(vL*1.1+7.),fb(vL*1.1+15.))-.5)*.08);}
    bool horn=uKind==14;
#ifdef MORPH
    horn=horn||uKind==16;
#endif
    if(horn){float g=fb(vL*1.5),h=fb(vL*5.5+3.),gn=uCol.x>.9?.38:1.;a*=mix(1.,.52+.55*g+.42*h,gn);a*=1.-.35*gn*smoothstep(.60,.72,fb(vL*3.1+50.));M=normalize(N+(vec3(g,fb(vL*1.5+7.),fb(vL*1.5+15.))-.5)*.10);N=normalize(M+(vec3(h,fb(vL*5.5+27.),fb(vL*5.5+35.))-.5)*.26*gn);}else if(uKind!=20)M=N;
    vec3 H=normalize(L+V),R=reflect(-V,M);float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.),sh=shad(uKeyTex,uKeyMat,vP+N*.25,.30,uKind==16?.12:.35,.0011),ao=.72,oc=.8;
    if(uAmbOn>.5){float as=shad(uAmbTex,uAmbMat,vP+N*.25,.30,.28,.0011);ao=as*max(dot(N,uAmbDir),0.)*2.;if(uKind==16)ao=as*(.35+.65*abs(dot(N,uAmbDir)))*1.3;if(uLo>.5)ao=(.45+.55*as)*(uKind==16?.9:.53+.48*N.y);oc=mix(.35,1.,shad(uAmbTex,uAmbMat,vP+N*.3,.3,.2,.002));}
    if(uFo.x>.5&&vP.y<0.)sh*=kau(vP);if(uKind==15)sh*=mix(.92,kau(vP*vec3(2.4,1.,2.4)),dry>.5?0.:vC.a<.5?.45:1.);if(uKind==20)sh*=mix(1.,kau(vP*vec3(2.1,1.,2.1)),.45);
    float wr=uKind==16?.45:uKind==14?.20:uKind==20?.16:.08,d=max(dot(N,L),0.)*(1.-wr)+max(dot(N,L)*.5+.5,0.)*wr;vec3 c=a*(uKeyCol*sh*d+irr(N)*ao);
    float bt=pow(clamp(dot(-V,L)*.5+.5,0.,1.),2.);if(uKind==16)c+=a*sqrt(a)*uKeyCol*sh*(.30*max(-dot(N,L)*sign(dot(N,V)),0.)+.55*bt);if(uKind==14)c+=a*sqrt(a)*uKeyCol*(.10+.25*bt)*mix(.3,1.,sh)*(1.-nv*.6);
    if(uKind==20){c+=a*vec3(.34,.40,.34)*max(-N.y,0.)*.55;vec3 si=mix(vec3(.86,.92,.95),a/max(.06,max(a.r,max(a.g,a.b))),.55);c=c*(1.-.45*sil)+si*(min(env(R,.55),vec3(.9))*oc*.42+uKeyCol*sh*pow(max(dot(N,H),0.),9.)*.16+irr(N)*ao*.55)*sil;gl=.62*wet;}
    c+=env(R,uKind==15?.45:.16)*(.030+.55*fr)*oc*gl+uKeyCol*sh*(pow(max(dot(M,H),0.),uKind==15?28.:170.)*(uKind==15?.10:.62)+pow(max(dot(M,H),0.),24.)*.085)*gl;
    c+=a*vec3(.5,.68,.95)*pow(max(0.,dot(N,RIM)),1.5)*.5*oc;if(gas>0.)c+=mix(vec3(.10,.115,.10),env(R,.10),.5)*vec3(.92,1.,1.04)*gas*(.10+.55*pow(1.-nv,2.))*mix(.5,1.,sh);
    if(uFo.x>.5&&vP.y<0.)c=tauch(c,vP);return c;}`;
  const solVS = `${MORPH()}attribute vec2 aU;centroid varying vec3 vP,vN,vL;centroid varying vec2 vU;
#ifdef PAINT
attribute vec4 aC;centroid varying vec4 vC;
#endif
#ifdef MORPH
attribute vec3 aNa,aNb,aL;
#define NOR (normal*uK.y+aNa*uK.x+aNb*uK.z)
#define REST aL
#else
#define NOR normal
#define REST position
#endif
${SWAY(false)}void main(){
#ifdef PAINT
vC=aC;
#endif
vec3 q=place(POS,vH,vJ);vP=q;vL=REST;vN=mat3(modelMatrix)*NOR;if(uMi>.5)vN.y=-vN.y;vU=aU;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
  const solDepthVS = `${MORPH()}varying vec4 vA;${SWAY(true)}void main(){vA=vec4(1.);gl_Position=projectionMatrix*viewMatrix*vec4(place(POS,vH,vJ),1.);}`;
  const wingDepthVS = `${MORPH()}attribute vec4 aC;varying vec4 vA;${SWAY(true)}void main(){vA=vec4(0.,0.,0.,.10+.80*aC.a);gl_Position=projectionMatrix*viewMatrix*vec4(place(POS,vH,vJ),1.);}`;
  const solFS = COMMON + `
    uniform vec3 uCol;
/* gemalte Flächen: Material fest einsetzen, das übersetzt viel schneller als ein Programm für alle */
#ifdef KIND
    const int uKind=KIND;
#else
    uniform int uKind;
#endif
    uniform float uBig,uStripe;centroid varying vec3 vP,vN,vL;centroid varying vec2 vU;${CUT}
#ifdef MORPH
uniform vec4 uNeu;
#endif
#ifdef PAINT
centroid varying vec4 vC;${PAINT}
#endif
    void main(){cut(vP);
#ifdef PAINT
if(uKind>13){vec3 c=paint();gl_FragColor=vec4(c,gA);return;}
#endif
vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 L=uKeyDir;
      float st=uStripe>0.?fract(vU.x*uStripe):.5,gr=uStripe>0.?smoothstep(.0,.16,min(st,1.-st)):1.;
      if(uStripe>0.)N=normalize(N+vec3(1.,0.,0.)*(st-.5)*(uKind==7?.15:.75));
      if(uKind==8)N=normalize(N+(vec3(vn3(vL*3.1),vn3(vL*3.1+7.),vn3(vL*3.1+15.))-.5)*.34);
      if(uKind==11)N=normalize(N+vec3(0.,vn(vec2(vU.y*90.,vU.x*2.))-.5,vn(vec2(vU.y*90.+30.,vU.x*2.))-.5)*.5);
      vec3 H=normalize(L+V),R=reflect(-V,N);float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);
      float sh=shad(uKeyTex,uKeyMat,vP+N*.25,.30,.35,.0011),ao=.72;if(uSw.x>.5&&vH<0.)sh*=kau(vP);
      if(uAmbOn>.5){float as=shad(uAmbTex,uAmbMat,vP+N*.25,.30,.28,.0011);ao=as*max(dot(N,uAmbDir),0.)*2.;}
      float oc=uAmbOn>.5?mix(.40,1.,shad(uAmbTex,uAmbMat,vP+N*.3,.3,.2,.002)):.8;vec3 c;
      if(uKind==0||uKind==3||uKind==7||uKind==12){float ro=uKind==3?.035:uKind==7?.13:uKind==12?.22:.16;vec3 N2=N;
        if(uKind==0){N2=normalize(N+(vn3(vL*vec3(3.,9.,9.))-.5)*.05);if(uBig>.5){float br=vn(vec2(dot(vP,vec3(.62,-.785,0.))*.25,dot(vP,vec3(.785,.62,.4))*7.))-.5;N2=normalize(N+vec3(.785,.62,.3)*br*.16);ro=.10;}}
        vec3 F=uCol+(1.-uCol)*fr;vec3 rr=reflect(-V,N2);vec3 e=env(rr,ro);
        if(uBig<.5){e*=mix(.28,1.22,smoothstep(-.55,.45,rr.y));if(uKind!=0){float y=rr.y;e+=vec3(.50,.48,.46)*smoothstep(-.05,.95,y)+vec3(.30,.21,.14)*smoothstep(-.05,-.85,y)+vec3(.05);F=pow(F,vec3(1.18));}if(uKind==3)e*=mix(1.,.38,smoothstep(.45,.80,1.-nv)*(1.-smoothstep(.90,1.,1.-nv)))*mix(.55,1.,smoothstep(.0,.10,abs(rr.y+.06)));}
        c=F*e*oc;float sp=pow(max(dot(N2,H),0.),uKind==3?900.:uKind==7?190.:260.)*(uKind==3?7.:2.4);c+=F*uKeyCol*sp*sh;c+=uCol*uKeyCol*max(dot(N,L),0.)*sh*(uKind==7?.20:.12)+(uKind==7||uKind==3?uCol*irr(N)*ao*.55:vec3(0.));
        if(uKind==3)c*=mix(.35,1.,smoothstep(.0,.05,min(vU.x,1.-vU.x)));if(uKind==7)c*=mix(.70,1.,gr);if(uKind==12)c*=mix(.35,1.,smoothstep(.80,.96,abs(vN.z))+1.-smoothstep(.80,.84,abs(vN.z)));}
      else if(uKind==2){float sp=pow(max(dot(N,H),0.),420.)*4.;vec3 e=env(R,.06);gl_FragColor=vec4((e*(.045+.6*fr)+uKeyCol*sp*sh)*.9,1.);return;}
      else if(uKind==13){vec3 K=normalize(uCol+.12)*min(1.,.12+2.4*max(uCol.r,max(uCol.g,uCol.b)));vec3 e=env(R,.03);vec3 thr=env(normalize(refract(-V,N,.66)+vec3(0.,.25,0.)),.35)*.55+env(normalize(vec3(-N.x,-N.y*.6+.5,-N.z)),.5)*.28;float d=pow(max(dot(-N,L)*.5+.5,0.),3.);c=e*(.05+.75*fr)+K*(thr+uKeyCol*sh*(d*.55+.10)+irr(N)*ao*.6)+uKeyCol*pow(max(dot(N,H),0.),900.)*8.*sh;}
      else{vec3 a=uCol;float wr=.12;
        if(uKind==1)a*=.82+.36*h12(floor(vU*vec2(420.,3.)));
        if(uKind==6)a*=mix(.62,1.08,gr);
        if(uKind==8){a*=.90+.20*vn3(vL*5.3);wr=.22;}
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
  /* Hintergründe, alle gerechnet und aus der Blickrichtung, wandern also beim Drehen mit: a = Himmelsrichtung (hinten gespiegelt, damit es keine Naht gibt; A = die echte), y = Höhe, d = Richtung, c = Farbe.
     tint färbt das Umgebungslicht auf der Fliege passend zur Szene. In der Seitenansicht sind etwa a = -0,1 bis 0,4 und y = -0,19 bis 0,07 zu sehen */
  const SCENES = {
    /* Bindetisch: unscharfe Lichtpunkte */
    bench: { tint: [1, 1, 1], fs: `
      c=mix(vec3(.010,.009,.010),vec3(.020,.024,.030),smoothstep(-.3,.35,y));c+=vec3(.040,.026,.015)*max(exp(-pow((a-.12)*3.2,2.)-pow((y+.02)*6.,2.)),.62*smoothstep(.0,-.35,y));
      vec2 g=vec2(a,y)/.075,ip=floor(g);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 id=ip+vec2(xx,yy);if(h12(id+3.1)<.62)continue;vec2 q=(g-id-h22(id+1.7))*.075;float R=.013+.020*h12(id+5.);float ds=length(q);float m=smoothstep(R,R*.86,ds)*(.75+.25*smoothstep(R*.5,R*.95,ds));vec3 t=mix(vec3(1.,.50,.18),vec3(1.,.78,.45),h12(id+9.));if(h12(id+13.)>.80)t=vec3(.30,.62,.66);c+=t*m*(.02+.11*pow(h12(id+17.),2.))*mix(.35,1.,smoothstep(-.45,-.02,y));}` },
    /* Bergbach: Ufer mit Laub im Gegenlicht, Steine, glitzerndes Wasser */
    stream: { tint: [0.95, 1.12, 0.95], fs: `
      float hz=-.030+.006*sin(a*3.+1.),f=fb(d*7.),f2=fb(d*17.+4.),lt=smoothstep(.46,.74,fb(d*vec3(5.,4.,5.)+2.));
      vec3 up=mix(vec3(.008,.020,.008),vec3(.045,.080,.018),f)*(.45+f2*1.1);up+=vec3(.150,.190,.060)*lt*lt*(.3+.7*smoothstep(-.02,.25,y));
      for(int k=0;k<2;k++){float cs=k==0?.052:.030;vec4 b=bok(vec2(a,y)+float(k)*7.3,cs,k==0?.34:.26,vec2(.20,.40),float(k)*31.);up+=mix(vec3(.30,.42,.08),vec3(.75,.66,.26),b.y)*b.x*(.03+.20*b.z*b.z)*smoothstep(hz,hz+.05,y);}
      float k=max(hz-y,0.),rp=wn(vec2(a*22.,y*170.))*.6+wn(vec2(a*50.+9.,y*330.))*.4;vec3 dn=mix(vec3(.040,.066,.040),vec3(.010,.030,.032),smoothstep(0.,.20,k))*(.55+rp*.9);dn+=vec3(.090,.115,.050)*lt*(1.-smoothstep(0.,.11,k))*rp;
      for(int j=0;j<3;j++){float cs=.33+float(j)*.11,z=(a+float(j)*.19)/cs,id=floor(z),h1=hh(vec2(id,float(j)+2.)),h2=hh(vec2(id,float(j)+8.));vec2 q=vec2((fract(z)-.3-.4*h1)*cs,y-hz+.020+float(j)*.038+.012*h2);float w=.045+.045*h2,e=length(q/vec2(w,w*.34+.004))+.12*(wn(vec2(a*60.,y*90.))-.5);float st=smoothstep(1.12,.80,e);vec3 sc=mix(vec3(.016,.018,.016),vec3(.120,.125,.105),smoothstep(-.7,.9,q.y/(w*.34)+.35*(wn(vec2(a*45.,y*70.))-.5)));dn=mix(dn,sc,st);dn+=vec3(.10,.12,.11)*exp(-pow((q.y+w*.30)*130.,2.))*smoothstep(w*1.25,w*.4,abs(q.x))*(.4+.6*rp);}
      dn+=vec3(.70,.80,.66)*smoothstep(.70,.92,wn(vec2(a*64.,y*430.))*.65+wn(vec2(a*23.+4.,y*150.))*.35)*smoothstep(.35,.75,wn(vec2(a*8.,y*30.+3.)))*.42*exp(-k*7.);
      for(int j=0;j<2;j++){vec4 b=bok(vec2(a,y)+float(j)*3.1+.7,j==0?.027:.017,.30,vec2(.16,.34),50.+float(j)*9.);dn+=mix(vec3(1.,.96,.72),vec3(.60,.86,.88),b.y)*b.x*smoothstep(.50,.80,b.w)*(.05+.42*b.z*b.z)*exp(-k*6.);}
      c=mix(dn,up,smoothstep(-.008,.010,y-hz));` },
    /* Abendsprung: Sonne knapp über dem See, schlüpfende Insekten im Gegenlicht */
    dusk: { tint: [1.16, 0.92, 0.88], fs: `
      const float hz=-.066,sa=.305;float da=abs(A-sa);da=min(da,6.2832-da);float gl=exp(-da*da*2.2);float yy=y;if(y<hz)yy=2.*hz-y+(wn(vec2(a*34.,y*240.))-.5)*.020*smoothstep(0.,.05,hz-y);
      float h=yy-hz;vec3 s=mix(vec3(.62,.215,.050),vec3(.300,.095,.085),smoothstep(0.,.075,h));s=mix(s,vec3(.075,.045,.100),smoothstep(.05,.20,h));s=mix(s,vec3(.010,.014,.036),smoothstep(.16,.60,h));s*=.40+.60*gl;
      float cl=smoothstep(.50,.78,fb(vec3(a*3.2,yy*34.,1.7)));s=mix(s,vec3(.42,.120,.060)*(.25+gl),cl*.60*smoothstep(.02,.06,h)*(1.-smoothstep(.16,.32,h)));
      float r=length(vec2(da,h-.034));s+=vec3(1.05,.46,.12)*smoothstep(.0235,.0205,r)+vec3(.60,.22,.05)*exp(-r*20.)+vec3(.22,.07,.02)*exp(-r*5.);
      float m1=.030+.020*wn(vec2(a*4.,1.))+.012*wn(vec2(a*13.,2.)),m2=.012+.016*wn(vec2(a*9.+5.,3.))+.006*wn(vec2(a*42.,4.));
      s=mix(s,mix(vec3(.030,.016,.032),vec3(.170,.062,.040),gl*.8),smoothstep(.003,-.003,h-m1));s=mix(s,vec3(.012,.008,.014),smoothstep(.0025,-.0025,h-m2));c=s;
      if(y<hz){float k=hz-y,rp=wn(vec2(a*50.,y*420.));c=s*mix(.80,.34,smoothstep(0.,.20,k))+vec3(.003,.003,.008);c+=vec3(1.,.42,.11)*exp(-pow(da/(.020+k*.22),2.))*smoothstep(.42,.86,rp)*.62*exp(-k*5.);}
      for(int j=0;j<2;j++){vec4 b=bok(vec2(a,y)+float(j)*2.7,j==0?.034:.060,.40,vec2(.05,.11),20.+float(j)*7.);c+=vec3(1.,.62,.26)*b.x*(.06+.34*b.z)*smoothstep(hz-.02,hz+.02,y)*(1.-smoothstep(.02,.15,y))*(.25+.75*gl);}` },
    /* Unter Wasser: Lichtstrahlen, Kiesgrund mit Lichtnetz, Luftblasen */
    under: { tint: [0.72, 1.18, 1.20], fs: `
      c=mix(vec3(.004,.030,.034),vec3(.018,.120,.118),smoothstep(-.30,.16,y));c=mix(c,vec3(.150,.400,.340),smoothstep(.12,.75,y));
      float u=a+y*.42,r=wn(vec2(u*19.,3.))*.6+wn(vec2(u*47.,9.))*.4;c+=vec3(.050,.180,.150)*pow(smoothstep(.40,.90,r),1.4)*smoothstep(-.20,.10,y);c*=.82+.36*fb(d*5.);
      float gy=y+.118+.012*sin(a*7.)+.008*sin(a*17.+1.);if(gy<.03){vec2 p=vec2(a,y*1.9);vec3 g=vec3(.020,.040,.034);
        for(int j=0;j<2;j++){float cs=j==0?.050:.034;vec2 q=p/cs+float(j)*5.3,ip=floor(q);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 jd=ip+vec2(xx,yy),id=jd+400.,o=q-jd-.25-.5*hh2(id+float(j)*13.);float R=.40+.22*hh(id+4.),e=length(o*vec2(1.,1.15+.5*hh(id+6.)))/R;vec3 k=mix(vec3(.070,.090,.060),vec3(.150,.115,.070),hh(id+8.));if(hh(id+21.)>.72)k=vec3(.120,.150,.140);k*=(.45+.75*hh(id+11.))*(.45+.70*smoothstep(-.8,.8,o.y/R));g=mix(g,k,smoothstep(1.08,.78,e));}}
        float w=wn(vec2(a*34.,y*70.)+wn(vec2(a*21.,y*40.)+3.)*2.4),n=pow(1.-abs(w*2.-1.),7.);g*=.62+1.9*n;g=mix(g,vec3(.010,.070,.070),.30);c=mix(c,g,smoothstep(.022,-.022,gy));}
      for(int j=0;j<2;j++){float cs=j==0?.085:.046;vec2 g=vec2(a,y)/cs+float(j)*3.7,ip=floor(g);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 jd=ip+vec2(xx,yy),id=jd+400.;if(hh(id+float(j)*41.)<.70)continue;vec2 o=(g-jd-hh2(id+2.));float R=.09+.13*hh(id+5.),e=length(o)/R;float b=smoothstep(1.06,.94,e);c+=vec3(.16,.42,.38)*b*(.10+.90*pow(min(e,1.),5.))*.55+vec3(.75,1.,.95)*smoothstep(.24,.10,length(o/R-vec2(-.42,.46)))*.55;}}
      {vec4 b=bok(vec2(a,y)+1.9,.021,.30,vec2(.05,.10),77.);c+=vec3(.20,.45,.40)*b.x*b.z*.32;}` },
    /* Polarlicht: Winternacht mit Sternen, Tannen und Schnee */
    aurora: { tint: [0.80, 1.06, 1.18], fs: `
      const float hz=-.120;c=mix(vec3(.012,.026,.050),vec3(.003,.006,.020),smoothstep(-.10,.42,y));
      {vec2 g=vec2(a,y)/.016,ip=floor(g);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 jd=ip+vec2(xx,yy),id=jd+400.;float z=hh(id+3.);if(z<.72)continue;float R=.050+.070*hh(id+5.);c+=mix(vec3(.70,.84,1.),vec3(1.,.86,.68),hh(id+9.))*smoothstep(R,R*.3,length(g-jd-hh2(id+1.)))*pow(hh(id+7.),3.)*.85;}}
      for(int j=0;j<3;j++){float q=float(j),yb=-.052+q*.040+.026*sin(a*(3.+q)+q*2.1+.6)+.011*sin(a*(9.+q*2.)+q*4.),h=y-yb,s=smoothstep(-.010,.008,h)*exp(-max(h,0.)*(13.-q*2.5)),v=.35+.65*wn(vec2(a*70.+q*20.+h*9.,q)),w=smoothstep(.25,.75,wn(vec2(a*5.+q*7.+1.5,q+4.)));
        c+=mix(mix(vec3(.05,.62,.30),vec3(.06,.50,.48),q*.4),vec3(.36,.10,.56),smoothstep(.015,.135,h))*s*v*w*(.62-q*.14);}
      float gr=y-hz;if(gr<.13){for(int j=0;j<2;j++){float cs=j==0?.027:.043,z=a/cs+float(j)*.4,i0=floor(z);for(int xx=-1;xx<=1;xx++){float jd=i0+float(xx),id=jd+300.,tall=(j==0?.024:.036)+(j==0?.022:.046)*hh(vec2(id,float(j)+5.)),x=(z-jd-.5-.4*(hh(vec2(id,2.))-.5))*cs,t=clamp((gr+.006)/tall,0.,1.),sp=pow(1.-t,.85)*tall*(.21+.07*(1.-fract(t*5.+hh(vec2(id,9.))))+.12*(wn(vec2(t*17.+id*3.,x>0.?1.:7.))-.4)),tr=smoothstep(.0034,-.0024,abs(x)-sp)*step(-.02,gr)*smoothstep(1.,.96,t);vec3 k=j==0?vec3(.007,.018,.026):vec3(.003,.008,.012);k+=vec3(.012,.034,.036)*smoothstep(-.9,1.,x/max(sp,.0005))*(j==0?1.2:.9);c=mix(c,k,tr);}}
        float sn=gr+.004*sin(a*9.)+.003*sin(a*23.+2.);vec3 k=mix(vec3(.050,.090,.115),vec3(.018,.032,.055),smoothstep(0.,-.13,sn))*(.8+.4*wn(vec2(a*12.,y*46.)))+vec3(.010,.060,.034)*wn(vec2(a*6.,2.));c=mix(c,k,smoothstep(.003,-.003,sn));}
      {vec4 b=bok(vec2(a,y)+4.4,.047,.28,vec2(.06,.13),91.);c+=vec3(.55,.70,.85)*b.x*(.05+.16*b.z);}` },
    /* Skizzenbuch: Millimeterpapier mit Bleistift, Farbproben und Kaffeerand */
    sketch: { tint: [1.55, 1.48, 1.36], fs: `
      float n=wn(vec2(a,y)*420.),n2=fb(vec3(a*5.,y*5.,2.));c=vec3(.500,.450,.355)*(.93+.10*n2+.045*(n-.5));
      {const float cs=.0261799;vec2 g=vec2(a,y)/cs,e=abs(fract(g-.5)-.5)*cs,G=abs(fract(g/5.-.5)-.5)*cs*5.;float l=smoothstep(.00075,.00020,min(e.x,e.y))*.13+smoothstep(.00105,.00035,min(G.x,G.y))*.20;c=mix(c,vec3(.150,.290,.330),l*(.75+.5*n));}
      float pc=0.,gn=.45+.75*wn(vec2(a,y)*900.);vec2 q=vec2(a-.150,y+.055);float L=length(q);
      pc+=smoothstep(.0011,.0003,abs(L-.1000-.0006*sin(atan(q.y,q.x)*3.)))*.42+smoothstep(.0009,.0002,abs(L-.0620))*.28+smoothstep(.0009,.0002,abs(q.y-q.x*.012))*smoothstep(.215,.200,abs(q.x))*.34+smoothstep(.0009,.0002,abs(q.x))*smoothstep(.120,.112,abs(q.y))*.28;
      for(int j=0;j<7;j++){float w=float(j)*.4488;vec2 o=vec2(cos(w),sin(w));pc+=smoothstep(.0008,.0002,abs(dot(q,vec2(-o.y,o.x))))*smoothstep(.0930,.0980,L)*smoothstep(.1090,.1050,L)*.40;}
      {vec2 p=q-vec2(0.,-.112);pc+=smoothstep(.0009,.0002,abs(p.y))*smoothstep(.1005,.0995,abs(p.x))*.42;float x=.1-abs(p.x);pc+=smoothstep(.0009,.0002,abs(abs(p.y)-x*.32))*step(0.,x)*smoothstep(.0105,.0095,x)*.50;}
      c=mix(c,vec3(.070,.068,.070),clamp(pc,0.,1.)*gn*.80);
      {vec2 p=vec2(a+.040,y+.150);float R=length(p),w=atan(p.y,p.x),k=wn(vec2(w*2.6+9.,1.)),b=smoothstep(.0055,.0010,abs(R-.0600-.0012*sin(w*4.)))*(.30+.70*k)+smoothstep(.0022,.0004,abs(R-.0650))*.55*k+smoothstep(.0600,.0400,R)*.05;c=mix(c,c*vec3(.50,.29,.13),clamp(b,0.,1.)*.72);}
      for(int j=0;j<4;j++){vec2 p=vec2(a-.262-float(j)*.0345,y-.036-.003*sin(float(j)*5.));float R=length(p)+.0035*(fb(vec3(p*150.,float(j)))-.5)*2.,b=smoothstep(.0140,.0128,R);vec3 k=j==0?vec3(.42,.46,.16):j==1?vec3(.62,.27,.10):j==2?vec3(.36,.42,.47):vec3(.78,.60,.20);c=mix(c,c*k*1.55,b*(.55+.25*wn(p*170.+float(j)*9.)+.35*smoothstep(.0105,.0135,R)));}` },
  };
  /* wie der Bindetisch, nur ohne Lichtpunkte: für Ansichten mit engem Bildwinkel, dort stünden sie als einzelne Flecken im Bild (F.calm) */
  const CALM = SCENES.bench.fs.split("\n")[1];
  const BGN = `
    /* eigenes Rauschen mit ganzen Zahlen: das mit Kommazahlen springt durch Rundung an manchen Feldgrenzen, auf großen Flächen sieht man das */
    float hi(ivec3 i){uvec3 q=uvec3(i)*uvec3(1597334673u,3812015801u,2798796415u);uint n=q.x^q.y^q.z;n=(n^(n>>15u))*2246822519u;n=(n^(n>>13u))*3266489917u;return float(n^(n>>16u))*(1./4294967296.);}
    float hh(vec2 p){return hi(ivec3(floor(p*10.+.5),7));}vec2 hh2(vec2 p){return vec2(hh(p),hh(p+vec2(57.3,11.9)));}
    float wn(vec2 p){vec2 l=floor(p),f=p-l;f=f*f*(3.-2.*f);ivec3 i=ivec3(l,1);return mix(mix(hi(i),hi(i+ivec3(1,0,0)),f.x),mix(hi(i+ivec3(0,1,0)),hi(i+ivec3(1,1,0)),f.x),f.y);}
    float wn3(vec3 p){vec3 l=floor(p),f=p-l;f=f*f*(3.-2.*f);ivec3 i=ivec3(l);return mix(mix(mix(hi(i),hi(i+ivec3(1,0,0)),f.x),mix(hi(i+ivec3(0,1,0)),hi(i+ivec3(1,1,0)),f.x),f.y),mix(mix(hi(i+ivec3(0,0,1)),hi(i+ivec3(1,0,1)),f.x),mix(hi(i+ivec3(0,1,1)),hi(i+ivec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 p){return wn3(p)*.55+wn3(p*2.1+3.7)*.29+wn3(p*4.3+9.1)*.16;}
    /* unscharfe Scheiben in einem Raster: Helligkeit, zwei Zufallszahlen. rr = kleinster und größter Radius, dens = Anteil besetzter Felder */
    vec4 bok(vec2 p,float cs,float dens,vec2 rr,float sd){vec2 g=p/cs,ip=floor(g);vec4 o=vec4(0.);for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 jd=ip+vec2(xx,yy),id=jd+sd+400.;if(hh(id+3.1)>dens)continue;float R=mix(rr.x,rr.y,hh(id+5.)),ds=length(g-jd-hh2(id+1.7)),m=smoothstep(R,R*.84,ds)*(.75+.25*smoothstep(R*.5,R*.95,ds));if(m>o.x)o=vec4(m,hh(id+9.),hh(id+17.),wn(jd*cs*vec2(11.,26.)+sd));}return o;}`;
  const bgFS = id => HEAD + `
    varying vec2 vUv;uniform mat4 uInvVP;` + BGN + (id === "film" ? FILM : "") + `
    void main(){vec4 q4=uInvVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(q4.xyz/q4.w-cameraPosition),c;float A=atan(d.x,-d.z),a=.15+asin(sin(A-.15)),y=d.y;` + (id === "calm" ? CALM : (HIDE[id] || SCENES[id]).fs) + `
      gl_FragColor=vec4(max(c,vec3(0.)),1.);}`;
  /* gewählter Hintergrund, gilt für alle Ansichten */
  let sceneId = "bench"; const bgMats = {};
  /* Hintergründe, die nicht zur Auswahl stehen: „creek“ = unscharfer Bachgrund hinter den Insekten */
  const HIDE = { film: { tint: [0.96, 1.05, 0.95], fs: `if(cameraPosition.y<0.){vec3 o=cameraPosition;float a=dot(uFm.xy-o.xz,-uFm.zw),b=max(1e-3,dot(d.xz,-uFm.zw));vec3 p=o+d*(a/b);if(o.y+y*(a-uFo.y)/b>0.)c=ufer(d);else{p.y=min(p.y,-12.);c=tief(p);}}else if(y>0.)c=ufer(d);else{vec3 o=cameraPosition;float a=dot(uFm.xy-o.xz,-uFm.zw),b=max(1e-3,dot(d.xz,-uFm.zw)),t=a/b;vec3 p=o+d*t,q=o+d*(o.y/max(-y,1e-4));bool on=o.y+d.y*(a-uFo.y)/b>0.;vec2 w=abs(o.xz+d.xz*(o.y/max(-y,1e-4))-uFm.xy);c=mix(on?mix(vec3(.052,.118,.088),vec3(.016,.046,.040),smoothstep(.0,.55,-y))*(.62+.76*vn(q.xz*.011+4.)):tief(p),ufer(vec3(d.x,-d.y,d.z))*.62,smoothstep(2900.,3380.,max(w.x,w.y))*(.02+.98*pow(1.+y,5.)));}` },
    bank: { tint: [1.0, 1.06, 0.92], fs: `float up=smoothstep(-.75,.45,y),n=vn3(d*2.3+4.),m=vn3(d*4.7+9.),k=vn3(d*vec3(9.,3.,9.)+2.);c=mix(vec3(.018,.024,.012),vec3(.085,.120,.045),up);c*=.45+1.1*n;c=mix(c,vec3(.150,.185,.060)*(.5+m),smoothstep(.50,.80,m)*.50*(.35+.65*up));c=mix(c,vec3(.030,.052,.018),smoothstep(.52,.80,k)*.5);
      c+=vec3(.30,.36,.17)*pow(clamp(1.-abs(vn3(d*2.9+1.)+vn3(d*4.3+7.)-1.),0.,1.),12.)*.35*up;c+=vec3(.34,.40,.26)*pow(max(y,0.),1.3)*.8;` }, creek: { tint: [0.95, 1.05, 0.98], fs: `float up=smoothstep(-.9,.55,y),n=vn3(d*2.1+4.),m=vn3(d*5.3+9.),k=vn3(d*11.+2.);c=mix(vec3(.030,.034,.024),vec3(.070,.105,.082),up);c*=.55+.9*n;c=mix(c,vec3(.120,.098,.058)*(.5+m),smoothstep(.50,.78,m)*.55*(1.-up));c=mix(c,vec3(.035,.060,.028),smoothstep(.55,.85,k)*.35);
      c+=vec3(.16,.22,.17)*pow(clamp(1.-abs(vn3(d*3.4+1.)+vn3(d*5.1+7.)-1.),0.,1.),9.)*.55*(.4+.6*up);c+=vec3(.20,.29,.23)*pow(max(y,0.),1.4)*.7;` } };
  const bgMat = (id = sceneId) => bgMats[id] || (bgMats[id] = new T3.ShaderMaterial({ vertexShader: `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,.9999,1.);}`, fragmentShader: bgFS(id), uniforms: U, depthWrite: false, depthTest: false }));
  const outFS = HEAD + `varying vec2 vUv;uniform sampler2D uTex;uniform float uAsp;uniform vec3 uSh;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
    vec3 soft(vec3 c){vec3 k=vec3(.80);return mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c));}
    void main(){vec3 c=texture2D(uTex,vUv).rgb;if(uSh.z<0.){gl_FragColor=vec4(sqrt(clamp(c*.4,0.,1.)),1.);return;}if(uSh.z>0.){vec2 e=uSh.xy;vec3 a=texture2D(uTex,vUv+vec2(e.x,0.)).rgb,b=texture2D(uTex,vUv-vec2(e.x,0.)).rgb,d=texture2D(uTex,vUv+vec2(0.,e.y)).rgb,f=texture2D(uTex,vUv-vec2(0.,e.y)).rgb;vec3 s=sqrt(max(c,0.)),m=(sqrt(max(a,0.))+sqrt(max(b,0.))+sqrt(max(d,0.))+sqrt(max(f,0.)))*.25;s=max(s+(s-m)*uSh.z,s*.6);c=s*s;}vec2 q=(vUv-.5)*vec2(min(uAsp,2.),1.);c=mix(aces(c*1.12),soft(c*1.2),.62)*(1.-.35*dot(q,q));c=srgb(c);c+=(h12(gl_FragCoord.xy)-.5)/255.*2.5;gl_FragColor=vec4(c,1.);}`;

  /* ---------- Bühne ---------- */
  let ren = null, W = 0, H = 0, rtM, rtP, rtA, rtB, big, small, quadCam, quadScene, quad, blendMat, outMat, F32 = true, dead = false, lost = 0, bad = 0, eco = 1, again = 0, idle = 0;
  let made = 100; /* Rechenzeit der letzten Fliege in ms: danach richtet sich, wie oft beim Ziehen neu gerechnet wird */
  const cache = new Map(), depthMats = {}, sunDir = { value: new T3.Vector3() }, shPx = { value: 0 };
  const U = { uKeyDir: { value: new T3.Vector3() }, uKeyCol: { value: new T3.Vector3(2.0, 1.80, 1.52) }, uAmbDir: { value: new T3.Vector3(0, 1, 0) }, uKeyMat: { value: new T3.Matrix4() }, uAmbMat: { value: new T3.Matrix4() }, uKeyTex: { value: null }, uAmbTex: { value: null }, uAmbOn: { value: 1 }, uSeed: { value: 0 }, uLo: { value: 0 }, uPx: { value: 0 }, uInvVP: { value: new T3.Matrix4() }, uAsp: { value: 1 }, uTint: { value: new T3.Vector3(1, 1, 1) },
    uSw: { value: new T3.Vector4() }, uWv: { value: new T3.Vector4() }, uFl: { value: new T3.Vector3() }, uPv: { value: new T3.Vector3() }, uRe: { value: new T3.Vector2() }, uWo: { value: new T3.Vector2() }, uMi: { value: 0 }, uTw: { value: 0 }, uFm: { value: new T3.Vector4(0, 0, 0, 1) }, uFo: { value: new T3.Vector3() } };
  const moveU = { uSw: U.uSw, uWv: U.uWv, uFl: U.uFl, uPv: U.uPv, uRe: U.uRe, uWo: U.uWo, uMi: U.uMi, uTw: U.uTw };
  /* Kann dieses Gerät in Bilder mit Kommazahlen zeichnen? Einmal prüfen, bevor etwas umgebaut wird */
  let okay = null;
  function supported() {
    if (okay !== null) return okay && !dead;
    try { const g = document.createElement("canvas").getContext("webgl2"); okay = !!g && !!(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float")); if (g) { const x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } } catch (e) { okay = false; }
    return okay;
  }
  const forget = () => [depthMats, bgMats].forEach(o => { for (const k in o) delete o[k]; });
  function init() {
    if (ren) return; const cv = document.createElement("canvas"); ren = new T3.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); ren.autoClear = false; ren.setPixelRatio(1); W = H = 0;
    const gl = ren.getContext(); F32 = !!gl.getExtension("EXT_color_buffer_float"); if (!F32) gl.getExtension("EXT_color_buffer_half_float");
    if (F32) { const t = new T3.WebGLRenderTarget(4, 4, { type: T3.FloatType, format: T3.RGBAFormat, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }); ren.setRenderTarget(t); F32 = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; ren.setRenderTarget(null); t.dispose(); }
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (cv !== (ren && ren.domElement)) return; ren = null; cache.clear(); forget(); /* Grafikspeicher verloren (Ruhezustand, Treiber, zu viele Fenster): das letzte Bild bleibt stehen, danach neu aufbauen, bei Wiederholung mit längerer Pause */ rest(400 * 2 ** Math.min(6, lost++)); });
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
    if (g.c) b.setAttribute("aC", new T3.Float32BufferAttribute(g.c, 4));
    if (g.n) { b.setAttribute("normal", new T3.Float32BufferAttribute(g.n, 3)); return b; }
    b.computeVertexNormals();
    /* geschlossene Drehkörper: Naht oben glätten */
    if (g.w) { const n = b.attributes.normal.array, p = g.p; for (let k = 0; k < p.length / 3; k += g.w) { const i = k * 3, j = (k + g.w - 1) * 3; if (Math.abs(p[i] - p[j]) + Math.abs(p[i + 1] - p[j + 1]) + Math.abs(p[i + 2] - p[j + 2]) > 1e-3) continue; for (let q = 0; q < 3; q++) n[i + q] = n[j + q] = (n[i + q] + n[j + q]) / 2; } }
    return b;
  }
  function depthMat(fib, ice, wing, uK) { return new T3.ShaderMaterial({ defines: uK ? { MORPH: 1 } : {}, vertexShader: wing ? wingDepthVS : fib ? fibVS(true) : solDepthVS, fragmentShader: depthFS, uniforms: Object.assign({ uSeed: U.uSeed, uFib: { value: ice ? 2 : fib || wing ? 1 : 0 }, uSunDir: sunDir, uPx: shPx, uWid: { value: 1 } }, uK ? { uK } : {}, moveU), side: T3.DoubleSide, colorWrite: false }); }
  function fibMesh(g, name, uK) {
    const me = new T3.Mesh(g, new T3.ShaderMaterial({ defines: uK ? { MORPH: 1 } : {}, vertexShader: fibVS(false), fragmentShader: fibFS, uniforms: Object.assign({}, U, uK ? { uK } : {}, { uMat: { value: new T3.Vector4(...(FIB[name] || FIB.fur)) }, uWid: { value: 1 } }), side: T3.DoubleSide })); me.frustumCulled = false; const d = depthMat(true, name === "ice", false, uK); d.uniforms.uWid = me.material.uniforms.uWid; me.userData = { depth: d, own: true }; return me;
  }
  function solidMesh(s, list, isBig, uK) {
    const k = KIND[s.mat], col = Array.isArray(s.color) ? s.color : FM.lin(s.color), u = Object.assign({}, U, { uCol: { value: new T3.Vector3(...col) }, uKind: { value: k }, uBig: { value: isBig ? 1 : 0 }, uStripe: { value: s.stripe || 0 } }, uK ? { uK, uNeu: { value: new T3.Vector4(0, 0, 0, 0) } } : {});
    const m = new T3.Mesh(geoOf(s.geo), new T3.ShaderMaterial({ vertexShader: solVS, fragmentShader: solFS, uniforms: u, defines: Object.assign(s.geo.c ? { PAINT: 1, KIND: k } : {}, uK ? { MORPH: 1 } : {}), side: T3.DoubleSide, transparent: k === 2 || k === 19, blending: k === 2 ? T3.AdditiveBlending : k === 19 ? T3.NormalBlending : T3.NoBlending, depthWrite: k !== 2 && k !== 19 })); m.frustumCulled = false;
    if (k === 2 || k === 19) m.renderOrder = 5; if (uK) { if (k !== 19) m.userData = { depth: depthMat(false, false, k === 18 || k === 16, uK), own: true }; } else if (k === 18) m.userData.depth = depthMats.wing || (depthMats.wing = depthMat(false, false, true)); else if (k !== 17) m.userData.depth = depthMats.solid || (depthMats.solid = depthMat(false)); list.push(m);
  }
  /* Bindestock: zwei Backen, Messingring, Spannzange */
  function viseOf(p0, list) {
    const V3 = (x, y, z) => new T3.Vector3(x, y, z), dir = V3(0.62, -0.785, 0).normalize(), up = V3(0.785, 0.62, 0), P0 = V3(p0[0] - 0.4, p0[1] + 0.6, 0), at = s => P0.clone().addScaledVector(dir, s);
    const tube = (s0, s1, rf, seg, color) => { const P = [], UV = [], I = [], sides = 40; for (let k = 0; k <= seg; k++) { const t = k / seg, p = at(s0 + (s1 - s0) * t), r = rf(t); for (let j = 0; j <= sides; j++) { const h = j / sides * TAU; P.push(p.x + up.x * Math.cos(h) * r, p.y + up.y * Math.cos(h) * r, Math.sin(h) * r); UV.push(t, j / sides); } } for (let k = 0; k < seg; k++) for (let j = 0; j < sides; j++) { const q = k * (sides + 1) + j, w = q + sides + 1; I.push(q, w, q + 1, w, w + 1, q + 1); } solidMesh({ geo: { p: P, u: UV, i: I, w: sides + 1 }, mat: "metal", color }, list, 1); };
    const jaw = s => { const P = [], UV = [], I = [], n = 40, sides = 26; for (let k = 0; k <= n; k++) { const t = k / n, p = at(t * 62), r = 3.0 + 9.5 * Math.pow(t, 0.8), z = 1.7 + 8.5 * Math.pow(t, 0.9); for (let j = 0; j <= sides; j++) { const h = j / sides * Math.PI, cx = Math.cos(h); P.push(p.x + up.x * cx * r, p.y + up.y * cx * r, s * (0.75 + Math.sin(h) * z)); UV.push(t, j / sides); } P.push(p.x - up.x * r, p.y - up.y * r, s * 0.75); UV.push(t, 1); }
      const w = sides + 2; for (let k = 0; k < n; k++) for (let j = 0; j < w - 1; j++) { const q = k * w + j, e = q + w; I.push(q, e, q + 1, e, e + 1, q + 1); } const c0 = P.length / 3, q0 = at(-0.6); P.push(q0.x, q0.y, s * 1.4); UV.push(0, 0); for (let j = 0; j < w - 1; j++) I.push(c0, j, j + 1); solidMesh({ geo: { p: P, u: UV, i: I }, mat: "metal", color: "#7d8086" }, list, 1); };
    jaw(1); jaw(-1); tube(60, 66, () => 15.5, 4, "#5b5e64"); tube(62, 190, t => 15 + 3 * t, 20, "#2c2e33"); tube(66, 72, () => 16.4, 4, "#b08a4a");
  }
  /* ---------- Dasselbe Tier in Bewegung (insect-hatch.js) ----------
     m.tracks = Spuren: at(t) = Stelle in der Liste der Haltungen, lin = nur zwischen zweien mischen, mat(t) = [x, y, z, Winkel, Größe] oder 16 Zahlen für das Ganze. Jede Fläche und jedes Faserbündel nennt seine Spur
     und bringt keys = Orte und Richtungen je Haltung mit. t läuft von 0 bis 1 */
  function rig(m, meshes) {
    const T = {}, fa = (a, n, u) => new T3.BufferAttribute(a, n, u); for (const k in m.tracks) T[k] = { ...m.tracks[k], uK: { value: new T3.Vector3(0, 1, 0) }, i: -1, L: [] };
    for (const b of m.batches) { const q = T[b.track], g = new T3.BufferGeometry(), K = b.keys.map(k => ({ P: fa(k.p, 3), N: fa(k.t, 3) })); [["aA", b.a, 4], ["aO", b.b, 1], ["aC", b.c, 3]].forEach(a => g.setAttribute(a[0], fa(a[1], a[2]))); g.setIndex(fa(b.i, 1)); const me = fibMesh(g, b.name, q.uK); q.L.push({ me, g, K, n: "aT" }); meshes.push(me); }
    for (const s of m.solids) { const q = T[s.track], K = s.keys.map(k => ({ P: fa(k.p, 3), N: fa(k.n, 4, true) })), l = []; solidMesh({ mat: s.mat, color: s.color, stripe: s.stripe, geo: { p: [0, 0, 0], n: [0, 1, 0], u: [0, 0], c: [0, 0, 0, 0], i: [0, 0, 0] } }, l, 0, q.uK); const me = l[0], g = me.geometry; g.setAttribute("aU", fa(s.u, 2)); g.setAttribute("aC", fa(s.c, 4)); g.setIndex(fa(s.i, 1)); g.setAttribute("aL", s.rest == null ? K[0].P : K[s.rest].P); q.L.push({ me, g, K, n: "normal", tune: s.tune, tint: s.tint }); meshes.push(me); }
    return T;
  }
  function pose(F, t) {
    if (F.t === t) return; F.t = t; const V = new T3.Vector3(), Q = new T3.Quaternion(), Z = new T3.Vector3(0, 0, 1);
    for (const k in F.tracks) { const q = F.tracks[k], n = q.L.length ? q.L[0].K.length : 1, x = clamp(q.at(t), 0, n - 1), i = q.lin ? Math.max(0, Math.min(n - 2, Math.floor(x))) : Math.round(x), f = x - i;
      if (n < 2) q.uK.value.set(0, 1, 0); else if (q.lin) q.uK.value.set(0, 1 - f, f); else q.uK.value.set(0.5 * (0.5 - f) * (0.5 - f), 0.75 - f * f, 0.5 * (0.5 + f) * (0.5 + f)); const mt = q.mat && q.mat(t), a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      for (const o of q.L) { if (q.i !== i) { const N = o.n === "aT" ? ["aT", "aTa", "aTb"] : ["normal", "aNa", "aNb"]; [i, a, b].forEach((j, z) => { o.g.setAttribute(["position", "aPa", "aPb"][z], o.K[j].P); o.g.setAttribute(N[z], o.K[j].N); }); }
        if (mt) { o.me.matrixAutoUpdate = false; if (mt.length > 5) o.me.matrix.fromArray(mt); else o.me.matrix.compose(V.set(mt[0], mt[1], mt[2]), Q.setFromAxisAngle(Z, mt[3]), new T3.Vector3(mt[4], mt[4], mt[4])); o.me.matrixWorldNeedsUpdate = true; }
        if (o.tune) { const c = o.tune(t), u = o.me.material.uniforms; u.uCol.value.set(c[0], c[1], c[2]); if (c[3] != null) u.uStripe.value = c[3]; } if (o.tint) o.me.material.uniforms.uNeu.value.set(...o.tint(t)); }
      q.i = i; }
    if (F.frontAt) F.front = F.frontAt(t); if (F.homeAt) F.home = F.homeAt(t); if (F.clearAt) F.clear = F.clearAt(t);
    if (F.boxAt) { const b = F.box = F.boxAt(t); F.c.set((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0); }
  }
  const keyOf = (b, only) => JSON.stringify([b.id || "", b.slots, only ? [...only].sort() : 0]);
  const drop = F => { F.bg.geometry.dispose(); F.meshes.concat(F.vise).forEach(m => { m.geometry.dispose(); m.material.dispose(); if (m.userData.own) m.userData.depth.dispose(); }); };
  function fly(build, only) {
    const key = keyOf(build, only), old = cache.get(key); if (old) { cache.delete(key); cache.set(key, old); return old; }
    const t0 = performance.now(), F = forge(build.make ? build.make() : FM.make(build, only), build, only); /* build.make = eigenes Modell (insect-model.js) */
    made = performance.now() - t0; cache.set(key, F); if (cache.size > 5) { const k = cache.keys().next().value; drop(cache.get(k)); cache.delete(k); }
    return F;
  }
  function forge(m, build, only) {
    const all = only ? FM.make(build) : m, box = all.box, scene = new T3.Scene(), meshes = [], vise = [], tracks = m.tracks ? rig(m, meshes) : null;
    if (!tracks) for (const b of m.batches) {
      const g = new T3.BufferGeometry(); [["position", b.p, 3], ["aT", b.t, 3], ["aA", b.a, 4], ["aO", b.b, 1], ["aC", b.c, 3]].forEach(a => g.setAttribute(a[0], new T3.Float32BufferAttribute(a[1], a[2])));
      /* Fasern in zufälliger Reihenfolge: beim Drehen reicht der Anfang der Liste als ausgedünnte Fliege */
      const rn = FM.Rng(9), st = b.s.map((q, k) => [q, k + 1 < b.s.length ? b.s[k + 1] : b.i.length]), ix = new Uint32Array(b.i.length); let z = 0;
      for (let k = st.length - 1; k > 0; k--) { const j = Math.floor(rn() * (k + 1)), t = st[k]; st[k] = st[j]; st[j] = t; }
      const share = b.n > 3000 ? Math.max(0.45, 3000 / b.n) : 1, last = Math.floor(st.length * share) - 1; let cut = b.i.length; st.forEach((q, k) => { for (let y = q[0]; y < q[1]; y++) ix[z++] = b.i[y]; if (k === last) cut = z; });
      g.setIndex(new T3.BufferAttribute(ix, 1)); g.userData = { full: z, cut, wide: Math.min(1.9, Math.pow(share, -0.5)) };
      meshes.push(fibMesh(g, b.name));
    }
    if (!tracks) m.solids.forEach(s => solidMesh(s, meshes)); if (m.vise) viseOf(m.vise.p, vise);
    const bg = new T3.Mesh(new T3.PlaneGeometry(2, 2), bgMat()); bg.frustumCulled = false; bg.renderOrder = -10;
    meshes.concat(vise, [bg]).forEach(x => scene.add(x));
    return { pick: tracks ? null : pickOf(m), tracks, boxAt: m.boxAt, frontAt: m.frontAt, homeAt: m.homeAt, clearAt: m.clearAt, t: -1, tw: 0, skip: 0, scene, meshes, vise, bg, box, c: new T3.Vector3((box[0] + box[2]) / 2, (box[1] + box[3]) / 2, 0), r: m.reach || Math.max(80, Math.hypot(box[2] - box[0], box[3] - box[1]) / 2), flat: all.flat, deep: all.deep, strands: m.strands, sc: m.scene, home: m.home, lim: m.lim };
  }
  /* ---------- Welches Bauteil liegt wo? ----------
     Punkte aller Fasern und Flächen in ein grobes Raster werfen: je Feld das vorderste Teil und eine Liste aller Teile dort */
  function pickOf(m) {
    const names = [], id = n => { let i = names.indexOf(n); if (i < 0) i = names.push(n) - 1; return i; }, lines = [], pts = [];
    for (const b of m.batches) b.s.forEach((s, k) => { const a = b.i[s], e = k + 1 < b.s.length ? b.i[b.s[k + 1]] : b.p.length / 3, l = []; for (let v = a; v < e; v += 2) l.push(b.p[v * 3], b.p[v * 3 + 1], b.p[v * 3 + 2]); lines.push([id(b.q[k]), new Float32Array(l)]); });
    for (const s of m.solids) if (s.mat !== "varnish") pts.push([id(s.part), new Float32Array(s.geo.p), s.geo.i]);
    return { names, lines, pts };
  }
  const CELL = 3;
  function rasterize(K, cam, w, h) {
    const gw = Math.ceil(w / CELL), gh = Math.ceil(h / CELL), z = new Float32Array(gw * gh).fill(9), top = new Uint8Array(gw * gh).fill(255), all = new Uint32Array(gw * gh);
    const e = new T3.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, o = [0, 0, 0];
    const proj = (p, i) => { const x = p[i], y = p[i + 1], q = p[i + 2], d = e[3] * x + e[7] * y + e[11] * q + e[15]; o[0] = ((e[0] * x + e[4] * y + e[8] * q + e[12]) / d * 0.5 + 0.5) * gw; o[1] = (0.5 - (e[1] * x + e[5] * y + e[9] * q + e[13]) / d * 0.5) * gh; o[2] = (e[2] * x + e[6] * y + e[10] * q + e[14]) / d; };
    const put = (x, y, d, n) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= gw || y >= gh) return; const c = y * gw + x; all[c] |= 1 << n; if (d < z[c]) { z[c] = d; top[c] = n; } };
    const seg = (x0, y0, d0, x1, y1, d1, n) => { const k = Math.min(400, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))) || 1; for (let j = 0; j <= k; j++) { const t = j / k; put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, d0 + (d1 - d0) * t, n); } };
    for (const [n, p] of K.lines) { let x = 0, y = 0, d = 0; for (let i = 0; i < p.length; i += 3) { proj(p, i); if (i) seg(x, y, d, o[0], o[1], o[2], n); x = o[0]; y = o[1]; d = o[2]; } }
    for (const [n, p, ix] of K.pts) { const q = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { proj(p, i); q[i] = o[0]; q[i + 1] = o[1]; q[i + 2] = o[2]; }
      for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, s = Math.min(24, Math.ceil(Math.max(Math.abs(q[a] - q[b]), Math.abs(q[a + 1] - q[b + 1]), Math.abs(q[a] - q[c]), Math.abs(q[a + 1] - q[c + 1])))) || 1; for (let u = 0; u <= s; u++) { const t = u / s; seg(q[a] + (q[b] - q[a]) * t, q[a + 1] + (q[b + 1] - q[a + 1]) * t, q[a + 2] + (q[b + 2] - q[a + 2]) * t, q[a] + (q[c] - q[a]) * t, q[a + 1] + (q[c + 1] - q[a + 1]) * t, q[a + 2] + (q[c + 2] - q[a + 2]) * t, n); } } }
    return { gw, gh, top, all, names: K.names };
  }
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const lightCam = new T3.OrthographicCamera(-1, 1, 1, -1, 1, 601), KEY = new T3.Vector3(-0.58, 0.70, 0.36).normalize(), KA = new T3.Vector3(0, 1, 0).cross(KEY).normalize(), KB = new T3.Vector3().copy(KEY).cross(KA);
  function shadowPass(F, rt, mat, dir) {
    const R = F.r + 14, up = Math.abs(dir.y) > 0.95; lightCam.left = lightCam.bottom = -R; lightCam.right = lightCam.top = R; lightCam.position.copy(F.c).addScaledVector(dir, 300); lightCam.up.set(up ? 1 : 0, up ? 0 : 1, 0); lightCam.lookAt(F.c); lightCam.updateMatrixWorld();
    /* Schattenbild auf ganze Punkte einrasten: sonst flimmern die Schatten, wenn der Ausschnitt mitwandert */
    if (F.tracks) { const e = lightCam.matrixWorld.elements, q = 2 * R / rt.width; for (const k of [0, 4]) { const x = F.c.x * e[k] + F.c.y * e[k + 1] + F.c.z * e[k + 2], d = Math.round(x / q) * q - x; lightCam.position.x += e[k] * d; lightCam.position.y += e[k + 1] * d; lightCam.position.z += e[k + 2] * d; } lightCam.updateMatrixWorld(); }
    lightCam.updateProjectionMatrix(); mat.multiplyMatrices(lightCam.projectionMatrix, lightCam.matrixWorldInverse); sunDir.value.copy(dir); shPx.value = 2 * R / rt.width;
    const all = F.scene.children, keep = all.map(m => m.material), seen = all.map(m => m.visible); all.forEach((m, i) => { m.visible = seen[i] && !!m.userData.depth; if (m.visible) m.material = m.userData.depth; }); ren.setRenderTarget(rt); ren.clear(); ren.render(F.scene, lightCam); all.forEach((m, i) => { m.material = keep[i]; m.visible = seen[i]; });
  }
  /* Versatz der Teilbilder in Bildpunkten: glättet Kanten; ein ganzer Punkt macht das stehende Bild sichtbar weicher als das bewegte */
  const JIT = 0.7;
  /* mir = -1: von der Rückseite gesehen (Bindemodus, Öhr rechts wie bei den Techniken), das Hauptlicht kommt mit herum */
  let mir = 1;
  /* feste Lichtrichtungen für bewegte Tiere: Versatz der Lampe, Richtung des Himmels */
  const CALM_DIR = [[0, 0, 0.22, 0.94, 0.26], [0.05, 0.03, -0.62, 0.62, 0.48], [-0.05, 0.03, 0.66, 0.60, -0.45], [0, -0.06, -0.30, 0.70, -0.65]];
  /* Ein Teilbild; n = laufende Nummer, lo = beim Drehen */
  function pass(F, cam, n, lo) {
    /* Schnitt durch den Wasserspiegel: die vordere Kante steht quer zum Blick. Von oben gibt es keinen Schnitt, dann reicht das Wasser bis vorn */
    const film = F.sc === "film", tw = U.uTw.value; U.uFo.value.x = film ? 1 : 0; if (film) { const p = cam.position, dx = p.x - F.c.x, dz = p.z, l = Math.hypot(dx, dz) || 1, e = clamp((Math.atan2(p.y, l) - 0.34) / 0.4, 0, 1); U.uFm.value.set(F.c.x, 0, dx / l, dz / l); U.uFo.value.y = (F.front || 47) + 600 * e * e; U.uFo.value.z = F.clear || 0; U.uTw.value = F.tw; }
    const sm = lo ? small : big, rt = lo ? rtM : rtP; U.uKeyTex.value = sm[0].depthTexture; U.uAmbTex.value = sm[1].depthTexture; U.uSeed.value = n % 997;
    F.meshes.forEach(m => { const d = m.geometry.userData; if (d && d.full) { m.geometry.setDrawRange(0, lo ? d.cut : d.full); m.material.uniforms.uWid.value = lo ? d.wide : 1; } });
    const kr = Math.sqrt(halton(n, 2)) * 0.08, ka = halton(n, 3) * TAU; U.uKeyDir.value.copy(KEY).addScaledVector(KA, Math.cos(ka) * kr).addScaledVector(KB, Math.sin(ka) * kr).normalize(); U.uKeyDir.value.z *= mir; const live = F.live; if (live) U.uKeyDir.value.copy(live.key);
    /* Schlupf in Bewegung: Licht, Rauschen und Schatten bleiben von Bild zu Bild gleich und nichts scheint nach, sonst wackelt und verschmiert es. skip: von den zwei Schatten ist nur einer dran (1 = Himmel, 2 = Lampe) */
    const calm = !!(lo && F.tracks), skip = calm ? F.skip || 0 : 0; U.uLo.value = calm ? 1 : 0; F.meshes.forEach(m => { m.material.alphaToCoverage = calm && !m.material.transparent; }); if (calm) { const q = CALM_DIR[(n - 1) % CALM_DIR.length]; U.uKeyDir.value.copy(KEY).addScaledVector(KA, q[0]).addScaledVector(KB, q[1]).normalize(); }
    if (skip !== 1) shadowPass(F, sm[0], U.uKeyMat.value, U.uKeyDir.value);
    { const y = -0.55 + 1.55 * Math.sqrt(halton(n, 5)), q = Math.sqrt(Math.max(0, 1 - y * y)), h = halton(n, 7) * TAU; U.uAmbDir.value.set(q * Math.cos(h), y, q * Math.sin(h)).normalize(); if (live) U.uAmbDir.value.copy(live.amb); if (calm) { const d = CALM_DIR[(n - 1) % CALM_DIR.length]; U.uAmbDir.value.set(d[2], d[3], d[4]).normalize(); } if (skip !== 2) shadowPass(F, sm[1], U.uAmbMat.value, U.uAmbDir.value); }
    F.bg.material = F.flat0 || bgMat(F.sc || (F.calm && sceneId === "bench" ? "calm" : sceneId)); U.uTint.value.set(...(live ? live.tint : (HIDE[F.sc] || SCENES[F.sc || sceneId]).tint));
    const c2 = cam.clone(); c2.setViewOffset(W, H, (halton(n, 11) - 0.5) * JIT, (halton(n, 13) - 0.5) * JIT, W, H);
    c2.updateMatrixWorld(); c2.matrixWorldInverse.copy(c2.matrixWorld).invert(); U.uInvVP.value.multiplyMatrices(c2.projectionMatrix, c2.matrixWorldInverse).invert(); U.uAsp.value = W / H; U.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / H * 0.35;
    ren.setRenderTarget(rt); ren.setClearColor(0x000000, 1); ren.clear(); ren.render(F.scene, c2); U.uTw.value = tw;
    blendMat.uniforms.uA.value = rtA.texture; blendMat.uniforms.uB.value = rt.texture; blendMat.uniforms.uF.value = live ? live.mix : 1 / n; quad.material = blendMat; ren.setRenderTarget(rtB); ren.render(quadScene, quadCam); const t = rtA; rtA = rtB; rtB = t;
  }
  const px = new Uint8Array(4), pf = new Float32Array(4);
  /* wartet, bis die Grafikkarte fertig ist: nur so stimmt die gemessene Zeit */
  function sync() { const gl = ren.getContext(); ren.setRenderTarget(rtA); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, pf); }
  const SHARP = 1;
  function show(sharp) { outMat.uniforms.uTex.value = rtA.texture; outMat.uniforms.uSh.value.set(1 / W, 1 / H, sharp || 0); quad.material = outMat; ren.setRenderTarget(null); ren.render(quadScene, quadCam); const gl = ren.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
  /* Bildausschnitt aus den Maßen der fertigen Fliege, auch in den Bindeschritten */
  function camera(F, asp, yaw, pit, zoom, look) {
    const b = F.box, bw = b[2] - b[0], bh = b[3] - b[1], lie = F.flat && pit > 0 ? 1.7 * F.deep * Math.sin(pit) : 0, h = Math.max(bh * 1.24 * (lie ? Math.cos(pit) : 1) + lie, bw * 1.2 / asp, 62) / (zoom || 1), cam = new T3.PerspectiveCamera(15, asp, 40, F.sc === "film" ? 9000 : 4000), dist = h / 2 / Math.tan(7.5 * Math.PI / 180), x = look ? look[0] : (b[0] + b[2]) / 2 + bw * 0.012, y = look ? look[1] : (b[1] + b[3]) / 2 - bh * 0.02, z = look ? look[2] : 0;
    cam.near = Math.max(10, dist - 320); cam.position.set(x + Math.sin(yaw) * Math.cos(pit) * dist, y + Math.sin(pit) * dist, z + Math.cos(yaw) * Math.cos(pit) * dist); cam.lookAt(x, y, z); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return cam;
  }
  /* Blickwinkel einer Ansicht: die Seitenansicht hängt von der Fliege ab, erst beim Drehen wird sie zum eigenen Winkel */
  const angle = (v, F) => { if (v.home || !v.spin) { const s = side(F).slice(); if (v.flip) s[0] = Math.PI - s[0]; v.yaw = s[0]; v.pit = s[1]; return s; } return [v.yaw, v.pit]; };
  const side = F => F.home ? F.home : F.flat === 2 ? [-0.5, 0.74] : F.flat ? [-0.4, 0.36] : [-0.14, 0.06];

  /* ---------- Ansichten auf der Seite: alle teilen sich eine Bühne ---------- */
  const views = []; let cur = null, raf = 0, runN = 1, runK = 1, runT = 0, runC = 0, /* bewegte Tiere: Teilbilder je Bild, Auflösung, geglättete Rechenzeit, Bilder seit der letzten Änderung */ mvS = 1, scl = 1, slow = 0, fast = 0, runs = 0, lame = 0; /* eco = Auflösung des stehenden Bilds, kleiner auf langsamen Geräten */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const usable = v => v.on && v.seen && v.host.isConnected && v.host.clientWidth > 0 && v.host.clientHeight > 0;
  const moving = v => v.spin && (!!v.run || performance.now() - v.mv < 140);
  function kick() { for (let i = views.length - 1; i >= 0; i--) if (!views[i].host.isConnected) views[i].destroy(); if (!raf && !dead && !idle && views.length) raf = requestAnimationFrame(tick); }
  /* Pause, dann alle Ansichten von vorn */
  function rest(ms) { views.forEach(v => { v.n = 0; v.fin = false; v.grid = null; }); cur = null; clearTimeout(idle); idle = setTimeout(() => { idle = 0; kick(); }, ms); }
  /* Fehler beim Zeichnen: zweimal mit frischer Bühne neu versuchen, erst dann aufgeben */
  function trip(e) { if (++bad > 2) { fail(e); return; } console.warn("Fliegen-Ansicht, neuer Versuch:", e && e.message); if (ren) { try { ren.dispose(); ren.forceContextLoss(); } catch (x) {} } ren = null; cache.clear(); forget(); rtM = rtP = rtA = rtB = null; rest(700 * bad); }
  function revive() { dead = false; okay = null; bad = lost = lame = 0; ren = null; cache.clear(); forget(); rtM = rtP = rtA = rtB = null; }
  function fail(e) { if (dead) return; dead = true; console.warn("Fliegen-Ansicht:", e && e.message); const l = views.slice(); l.forEach(v => { v.destroy(); if (v.onfail) v.onfail(); }); }
  function tick() {
    raf = 0; let v = views.find(x => usable(x) && moving(x)) || (cur && views.includes(cur) && usable(cur) && !cur.fin ? cur : views.find(x => usable(x) && !x.fin)); if (!v) return;
    try { step(v); } catch (e) { trip(e); return; }
    kick();
  }
  function step(v) {
    init(); const mv = moving(v), dpr = Math.min(mv ? 2 : 3, window.devicePixelRatio || 1), box = v.cv.getBoundingClientRect(), snap = (a, l) => Math.max(2, Math.round((a + l) * dpr) - Math.round(a * dpr)), pw = snap(box.left, box.width || v.host.clientWidth), ph = snap(box.top, box.height || v.host.clientHeight), tr = !!(v.F && v.F.tracks), k = Math.min(1, 1600 / pw) * (mv ? Math.min(tr ? runK : scl, eco) : eco), w = Math.max(2, Math.round(pw * k)), h = Math.max(2, Math.round(ph * k));
    const neu = cur !== v || w !== v.w || h !== v.h || mv !== v.was; if (neu) { cur = v; v.w = w; v.h = h; v.was = mv; v.n = 0; v.ms = 0; } if (mv) v.n = 0;
    const t0 = performance.now(); size(w, h); mir = v.flip ? -1 : 1; const F = fly(v.build, v.only); if (v.F !== F) { v.F = F; if (v.onfly) v.onfly(); }
    if (F.tracks) { const q = v.run, now = performance.now(); if (q) { const d = Math.min(90, now - q.z); q.v = q.v ? q.v + (d - q.v) * 0.25 : Math.min(d, 34); q.d += q.v; q.z = now; const f = Math.min(1, q.d / q.ms); v.time = q.a + (q.b - q.a) * f; if (f >= 1) v.run = null; v.tw = (v.tw || 0) + q.v * 0.0012; if (v.ontime) v.ontime(v.time, !v.run); } F.tw = v.tw || 0; F.skip = neu || runN > 1 ? 0 : 3 - (F.skip || 1); pose(F, v.time || 0); }
    const s = angle(v, F), cam = camera(F, w / h, s[0], s[1], v.spin ? v.zoom : 1, v.look), t1 = performance.now();
    if (mv) for (let i = F.tracks ? runN : mvS; i > 0; i--) pass(F, cam, ++v.n, true); else { const near = performance.now() - v.mv < 900 ? 9 : 16; let i = 0; do { pass(F, cam, ++v.n, false); sync(); i++; } while (v.n < v.N && i < 10 && performance.now() - t1 < near); }
    if (v.n > 3 || mv || v.drawn) { if (!mv && v.drawn && v.n < 8) return; show(mv ? 0 : SHARP); if (v.cv.width !== w || v.cv.height !== h) { v.cv.width = w; v.cv.height = h; } v.cv.getContext("2d").drawImage(ren.domElement, 0, 0); if (!v.drawn) { v.drawn = true; if (v.onready) v.onready(); } }
    const ms = performance.now() - t1;
    /* so viele Teilbilder pro Bild, wie das Gerät flüssig schafft; reicht eines nicht, wird beim Drehen kleiner gerechnet */
    if (mv && F.tracks) { runT = neu ? ms : runT + (ms - runT) * 0.2; if (++runC > 8) { if (runT > 30) { runC = 0; if (runN > 1) runN--; else if (runK > 0.62) runK *= 0.88; } } }
    else if (mv) { if (ms > 18) { fast = 0; if (++slow > 1) { slow = 0; if (mvS > 1) mvS--; else if (scl > 0.5) scl *= 0.85; } } else { slow = 0; if (ms < 7 && ++fast > 6) { fast = 0; if (scl < 1) scl = Math.min(1, scl * 1.2); else if (mvS < 6) mvS++; } } }
    else { v.ms += ms; /* Grafik nur per Software oder gerade ausgelastet: kleiner und mit weniger Teilbildern rechnen statt die Seite aufzuhalten (die ersten Läufe zählen nicht, da werden die Programme übersetzt) */
      if (++runs > 3) { lame = ms > 350 ? lame + 1 : 0; if (lame > 2 && eco > 0.4) { eco = Math.max(0.4, eco * 0.7); lame = 0; cur = null; return; } } if (v.n >= v.N || (v.ms > 7000 && v.n >= (eco < 1 ? 10 : 28))) { v.fin = true; bad = lost = 0; /* war das Gerät nur kurz ausgelastet: noch einmal in voller Schärfe */ if (eco < 1 && ms < 90 && again < 4) { again++; eco = 1; lame = 0; v.fin = false; cur = null; } } }
  }
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { es.forEach(e => { const v = views.find(x => x.host === e.target); if (v) v.seen = e.isIntersecting; }); kick(); }, { rootMargin: "120px" }) : null;
  const ro = "ResizeObserver" in window ? new ResizeObserver(es => { es.forEach(e => { const v = views.find(x => x.host === e.target); if (v && (Math.abs(v.host.clientWidth - v.cw) > 1 || Math.abs(v.host.clientHeight - v.ch) > 1)) { v.cw = v.host.clientWidth; v.ch = v.host.clientHeight; v.fin = false; } }); kick(); }) : null;
  /* host = Element, o = {build, only, spin, side (Start in der Seitenansicht), flip (von hinten, Öhr rechts), N, label, onready, onfail, onpick(x, y), onmove(dreht)} */
  function view(host, o) {
    const cv = document.createElement("canvas"), v = { host, cv, build: o.build, only: o.only || null, spin: !!o.spin, flip: !!o.flip, N: o.N || 160, yaw: 0.45, pit: 0.2, zoom: 1, home: !!o.side, mv: -1e9, n: 0, ms: 0, on: true, seen: !io, fin: false, cw: 0, ch: 0, onready: o.onready, onfail: o.onfail, onfly: o.onfly, F: null };
    const old = views.find(x => x.host === host); if (old) old.destroy(true);
    cv.className = v.spin ? "spin" : "still"; cv.setAttribute("role", "img"); if (o.label) cv.setAttribute("aria-label", o.label); host.appendChild(cv);
    const lim = () => { const m = (v.F && v.F.lim) || [-0.5, 1.3]; v.pit = clamp(v.pit, m[0], m[1]); v.zoom = clamp(v.zoom, 0.7, 5); v.mv = performance.now(); v.fin = false; v.grid = null; if (o.onmove) o.onmove(); kick(); };
    if (v.spin) {
      cv.tabIndex = 0; const pts = new Map(); let pd = 0, way = 0;
      cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; way = pts.size > 1 ? 99 : 0; });
      cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; way += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); if (way < 6) return; v.home = false; const w = Math.max(320, cv.clientWidth); if (pts.size === 1) { v.yaw -= (e.clientX - p[0]) / w * 4.2; v.pit += (e.clientY - p[1]) / w * 3; } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) v.zoom *= d / pd; pd = d; } lim(); });
      const up = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener("pointerup", e => { const tap = pts.size === 1 && way < 6; up(e); if (tap && o.onpick) o.onpick(e.clientX, e.clientY); }); cv.addEventListener("pointercancel", up);
      /* Mausrad erst nach einem Klick ins Bild (oder mit Strg), sonst soll die Seite weiterrollen */
      cv.addEventListener("wheel", e => { if (document.activeElement !== cv && !e.ctrlKey) return; e.preventDefault(); v.zoom *= Math.exp(-e.deltaY * 0.0012); lim(); }, { passive: false });
      cv.addEventListener("keydown", e => { const k = { ArrowLeft: [0.12, 0, 1], ArrowRight: [-0.12, 0, 1], ArrowUp: [0, 0.1, 1], ArrowDown: [0, -0.1, 1], "+": [0, 0, 1.15], "-": [0, 0, 1 / 1.15] }[e.key]; if (!k) return; e.preventDefault(); v.home = false; v.yaw += k[0]; v.pit += k[1]; v.zoom *= k[2]; lim(); });
    }
    /* bewegte Modelle: zu einer Stelle springen oder dorthin laufen (ms = Dauer), ontime(t, fertig) meldet den Stand */
    v.time = o.time || 0; v.ontime = o.ontime; v.seek = t => { v.run = null; v.time = clamp(t, 0, 1); lim(); }; v.play = (to, ms) => { /* mehr Schärfe oder mehr Teilbilder nur zwischen zwei Läufen, sonst springt das Bild */ if (runK < 1 && runT < 16) runK = Math.min(1, runK * 1.15); else if (runC > 20 && runT < 8 && runN < CALM_DIR.length) runN++; runC = 0; v.run = ms > 0 && to !== v.time ? { a: v.time, b: clamp(to, 0, 1), ms, d: 0, z: performance.now() } : null; v.fin = false; kick(); }; v.halt = () => { v.run = null; v.fin = false; kick(); };
    v.turn = (yaw, pit) => { v.home = false; v.yaw += yaw; v.pit += pit || 0; lim(); };
    v.zoomBy = k => { v.zoom *= k; lim(); };
    v.reset = () => { v.home = true; v.zoom = 1; v.look = null; lim(); };
    /* Fliege, die gerade gezeigt wird, und ihr Weg ins Bild: pick = Fasern und Flächen je Teil, px(x, y, z) = Punkt im Rahmen */
    v.space = () => { const w = host.clientWidth, h = host.clientHeight, F = v.F; if (!F || !w || !h) return null; const s = angle(v, F), c = camera(F, w / h, s[0], s[1], v.spin ? v.zoom : 1, v.look), q = new T3.Vector3(); return { pick: F.pick, build: v.build, w, h, px: (x, y, z) => { q.set(x, y, z || 0).project(c); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; } }; };
    /* Raster der Teile für die jetzige Ansicht: bleibt, bis sich Blickwinkel, Größe oder Fliege ändern */
    v.parts = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h || !ren) return null; if (v.grid && v.grid.w === w && v.grid.h === h) return v.grid; const F = fly(v.build, v.only), s = angle(v, F); v.grid = Object.assign(rasterize(F.pick, camera(F, w / h, s[0], s[1], v.spin ? v.zoom : 1, v.look), w, h), { w, h }); return v.grid; };
    /* Blick auf eine Stelle (look = Punkt oder null für die Mitte), für geführte Fahrten zu einem Merkmal */
    v.aim = (yaw, pit, zoom, look) => { v.home = false; v.yaw = yaw; v.pit = pit; v.zoom = zoom; v.look = look || null; lim(); };
    v.pose = () => { const s = v.F ? angle(v, v.F) : [v.yaw, v.pit]; return { yaw: s[0], pit: s[1], zoom: v.zoom, look: v.look || null, box: v.F && v.F.box }; };
    /* Teile in der Nähe eines Punkts, das wahrscheinlichste zuerst */
    v.pickAt = (cx, cy) => { const g = v.parts(); if (!g) return []; const b = host.getBoundingClientRect(), x = (cx - b.left) / CELL, y = (cy - b.top) / CELL, sc = new Map(), R = 5; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = Math.floor(x) + i, q = Math.floor(y) + j, d = i * i + j * j; if (d > R * R || u < 0 || q < 0 || u >= g.gw || q >= g.gh) continue; const c = q * g.gw + u, f = 1 / (1 + d * 1.6); if (g.top[c] !== 255) sc.set(g.top[c], (sc.get(g.top[c]) || 0) + f); if (g.all[c] && d < 5) for (let n = 0; n < g.names.length; n++) if (g.all[c] >>> n & 1) sc.set(n, (sc.get(n) || 0) + f * 0.12); }
      return [...sc].sort((a, c) => c[1] - a[1]).map(e => g.names[e[0]]); };
    let wait = 0, due = 0;
    v.update = (build, only) => { clearTimeout(wait); const b = { id: build.id, slots: build.slots.map(s => ({ ...s })) }; const now = performance.now(); if (!due) due = now + Math.max(180, made * 2.5); wait = setTimeout(() => { due = 0; v.build = b; v.only = only || null; v.n = 0; v.fin = false; v.grid = null; if (cur === v) cur = null; kick(); }, clamp(due - now, 0, 60)); };
    v.pause = p => { v.on = !p; if (!p) kick(); };
    v.destroy = keep => { v.F = null; clearTimeout(wait); const i = views.indexOf(v); if (i >= 0) views.splice(i, 1); if (cur === v) cur = null; if (io) io.unobserve(host); if (ro) ro.unobserve(host); if (!keep) cv.remove(); };
    v.build = { id: o.build.id, slots: (o.build.slots || []).map(s => ({ ...s })), make: o.build.make }; views.push(v); if (io) io.observe(host); if (ro) ro.observe(host); kick(); return v;
  }
  /* Hintergrund wechseln: alle Ansichten neu zeichnen; das alte Bild bleibt stehen, bis das neue ruhig genug ist */
  function scene(id) { if (!SCENES[id] || id === sceneId) return; sceneId = id; views.forEach(v => { v.n = 0; v.fin = false; }); cur = null; kick(); }
  /* Einzelbild ohne Seite, für die Vorschaubilder (build/fliegen_bilder.html) */
  async function shot(build, only, w, h, N, o) {
    o = o || {}; mir = 1; sceneId = SCENES[o.scene] ? o.scene : "bench"; init(); size(w, h); const F = fly(build, only); if (F.tracks) { F.skip = 0; pose(F, o.time || 0); } const s = side(F), all = F.meshes.concat(F.vise), cam = camera(F, w / h, o.yaw == null ? s[0] : o.yaw, o.pit == null ? s[1] : o.pit, o.zoom, o.look);
    if (o.bare) all.forEach(m => F.scene.remove(m));
    /* zum Freistellen: ohne Bindestock vor einer gleichmäßigen Fläche (o.flat = Helligkeit), Ausgabe ohne Bildanpassung */
    if (o.flat != null) { F.vise.forEach(m => F.scene.remove(m)); F.flat0 = new T3.ShaderMaterial({ vertexShader: `void main(){gl_Position=vec4(position.xy,.9999,1.);}`, fragmentShader: `void main(){gl_FragColor=vec4(vec3(${o.flat.toFixed(4)}),1.);}`, depthWrite: false, depthTest: false }); o.sharp = -1; }
    for (let n = 1; n <= N; n++) { pass(F, cam, n, !!o.lo); if (n % 8 === 0 || n === N) { show(o.sharp == null ? SHARP : o.sharp); await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } }
    if (o.bare) all.forEach(m => F.scene.add(m));
    if (o.flat != null) { F.vise.forEach(m => F.scene.add(m)); F.flat0 = null; }
    return ren.domElement;
  }
  /* Bühne für andere Motive (knot3d.js, tie3d.js): F = {scene, meshes, vise, bg, c, r} zeichnen, count Teilbilder ab Nummer n; immer vor dem Bindetisch.
     F.flat0 = eigener Hintergrund, F.raw = Ausgabe ohne Bildanpassung (zum Freistellen, build/bilder3d.js) */
  function stage(F, cam, w, h, n, count, lo) {
    const s = sceneId; sceneId = "bench"; cur = null;
    try { init(); size(w, h); for (let i = 0; i < count; i++) pass(F, cam, ++n, lo); show(F.raw ? -1 : lo ? 0 : SHARP); } finally { sceneId = s; }
    return ren.domElement;
  }
  /* Bewegte Szene (flywater.js): ein Bild je Aufruf. Das vorige scheint noch durch (F.live.mix < 1): glättet das Rauschen und wirkt wie Bewegungsunschärfe.
     F.live = {key, amb Lichtrichtungen, col Farbe der Lampe, tint, mix} */
  function live(F, cam, w, h, n) {
    cur = null; const k0 = U.uKeyCol.value, was = w !== W || h !== H, L = F.live, mx = L.mix; U.uKeyCol.value = L.col; if (was || !ren) L.mix = 1;
    try { init(); size(w, h); mir = 1; pass(F, cam, n, true); show(0.45); } finally { U.uKeyCol.value = k0; U.uSw.value.set(0, 0, 0, 0); L.mix = mx; }
    return ren.domElement;
  }
  const backdrop = () => { const b = new T3.Mesh(new T3.PlaneGeometry(2, 2), bgMat()); b.frustumCulled = false; b.renderOrder = -10; return b; };
  return { supported, revive, view, shot, scene, stage, live, forge, drop, backdrop, GL: { U, HEAD, COMMON, BGN, WAVE }, KIT: { fib: fibMesh, solid: solidMesh, vise: viseOf }, SCENES: Object.keys(SCENES), views, get info() { return { mvS, runN, runK, runT, scl, eco, F32, W, H, dead, cur: cur && { n: cur.n, ms: Math.round(cur.ms), fin: cur.fin } }; } };
})();
