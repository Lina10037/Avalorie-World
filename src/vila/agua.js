/* ============================================================
   ÁGUA REALISTA (WebGL): o lago reflete o castelo e as luzes, as
   ondas nascem nas cachoeiras, e a queda acelera como na vida real.
   fluxo.webp guarda onde há água e o caminho de cada queda.
   Sem WebGL, a vila usa o desenho simples de mapa.js.
   ============================================================ */
const AGB = { x: 640, y: 290, w: 704, h: 350 };
const AGFS = `precision highp float;varying vec2 v;uniform sampler2D A,B,C,M,N;uniform vec4 W;uniform float t,chuva,vento;uniform vec3 barco;
const vec2 R=vec2(704.,350.);
float n1(vec2 p){return texture2D(N,p/64.).r;}
float fbm(vec2 p){return n1(p)*.5+n1(p*2.03+7.3)*.26+n1(p*4.1+1.7)*.15+n1(p*8.3+3.1)*.09;}
vec3 cena(vec2 p){vec2 q=clamp(p/R,.001,.999);return texture2D(A,q).rgb*W.x+texture2D(B,q).rgb*W.y+texture2D(C,q).rgb*W.z;}
float onda(vec2 w){vec2 q=w*vec2(1.15,2.7);float a=n1(q*1.0+vec2(t*.10,-t*.55)),b=n1(q*1.9+vec2(-t*.16+5.,-t*.70)),c=n1(vec2(q.x*2.6+q.y*.5,q.y*3.3)+vec2(t*.22,-t*1.0)),d=n1(q*6.3+vec2(-t*.3,-t*1.25));return a*.62+b*.36+c*.2+d*.085;}
float anel(vec2 w,vec2 c,float f){float d=length((w-c)*vec2(1.,.9));return sin(d*7.5-t*5.2)*exp(-d*f);}
void main(){vec2 p=v*R;vec4 m=texture2D(M,vec2(v.x,v.y*.5)),k=texture2D(M,vec2(v.x,.5+v.y*.5));float lago=m.r,q=m.g;vec3 luz=vec3(.62,.74,.98)*W.x+vec3(1.12,1.,.84)*W.y+vec3(.66,.74,.82)*W.z;vec3 cor=vec3(0.);float al=0.;
if(lago>.01){float y=p.y-143.,z=60./(y+16.);float kx=.012+z*.026;vec2 w=vec2((p.x-400.)*kx,z*3.1);vec2 c1=vec2(-.42,11.),c2=vec2(2.8,11.);
float perto=exp(-length((p-vec2(412.,158.))*vec2(.022,.055)));float amp=.55+vento*.012+perto*1.3+chuva*.35;
vec2 e=vec2(.09,0.);float h=onda(w),hx=onda(w+e),hz=onda(w+e.yx);float r0=anel(w,c1,.42)+anel(w,c2,.42),rx=anel(w+e,c1,.42)+anel(w+e,c2,.42),rz=anel(w+e.yx,c1,.42)+anel(w+e.yx,c2,.42);
if(barco.z>.02){vec2 b=vec2((barco.x-400.)*(.012+60./(barco.y-127.)*.026),60./(barco.y-127.)*3.1);r0+=anel(w,b,1.1)*barco.z*2.;rx+=anel(w+e,b,1.1)*barco.z*2.;rz+=anel(w+e.yx,b,1.1)*barco.z*2.;}
vec2 g=vec2((hx-h)*.8,(hz-h)*1.05)*amp*2.1+vec2(rx-r0,rz-r0)*.34;float esc=clamp((y+18.)/60.,.35,1.7);
float beira=p.x<460.?165.:p.x<530.?mix(168.,190.,(p.x-460.)/70.):190.;vec2 rp=vec2(p.x+g.x*26.*esc,beira-(p.y-beira)*1.18+g.y*30.*esc);rp.y=min(rp.y,beira-1.);
vec3 ref=(cena(rp)+cena(rp+vec2(2.5,-5.))+cena(rp+vec2(-2.5,5.)))/3.;vec3 fundo=mix(vec3(.05,.13,.24),vec3(.06,.23,.31),clamp(y/150.,0.,1.))*(W.x*.95+W.y*1.75+W.z*1.15);vec3 pint=cena(p+g*vec2(9.,6.)*esc);
float fr=clamp(.34+.5*exp(-y*.012)-g.y*1.7,.12,.88);cor=mix(mix(fundo,pint,.38),ref*1.04,fr);
float cr=smoothstep(.05,.5,g.y);cor=mix(cor,fundo*.8,cr*.42);cor+=luz*smoothstep(.12,.5,-g.y)*.10;
vec3 no=normalize(vec3(g.x*3.4,1.,g.y*3.4)),hv=normalize(vec3(-.18,1.,.36));float sp=pow(max(dot(no,hv),0.),140.);cor+=luz*sp*(.55*W.x+0.8*W.y+.4*W.z);float cin=smoothstep(.80,.99,n1(w*vec2(5.,11.)+vec2(t*.5,-t*1.1)))*smoothstep(.10,.42,-g.y);cor+=luz*cin*(.20+.35*W.y);
float es=fbm(w*vec2(2.2,1.5)+vec2(t*.12,-t*.5)+g);float bo=smoothstep(.62-perto*.62,.86-perto*.4,es)*smoothstep(.04,.5,perto);cor=mix(cor,luz*1.02,clamp(bo*.85,0.,.92));
if(chuva>.03){vec2 cel=floor(w*vec2(5.,3.)),fr2=fract(w*vec2(5.,3.))-.5;float s=fract(sin(dot(cel,vec2(12.9,78.2)))*437.5),u=fract(t*1.1+s);float d=abs(length(fr2)-u*.45);cor+=luz*smoothstep(.05,.0,d)*(1.-u)*chuva*.28;}al=lago;}
if(q>.01){float f=m.b,u=k.r,id=k.g*4.25,s=sqrt(f+.015);float ac=t*(1.25+id*.07);vec2 o=vec2(id*13.1,id*5.7);float dv=(n1(vec2(u*3.+id*9.,s*2.-t*.8))-.5)*.16;float uu=u+dv*(.3+f);
float cort=fbm(vec2(uu*7.,s*3.2-ac)*vec2(1.,1.)+o),fio=fbm(vec2(uu*24.,(s*4.2-ac*1.25)*1.3)+o.yx),fino=n1(vec2(uu*58.,(s*6.-ac*1.5)*2.)+o);float d=cort*.55+fio*.4+fino*.22;
float bord=smoothstep(0.,.17+.12*cort,u)*smoothstep(1.,.83-.12*cort,u);float ladeira=smoothstep(.2,.29,f)*smoothstep(.44,.3,f)*step(id,1.6);d+=ladeira*.16+smoothstep(.78,1.,f)*.24-(1.-bord)*.3;
vec3 rocha=cena(p)*.55,sombra=vec3(.30,.39,.46),claro=vec3(.97,.99,1.);vec3 a=mix(sombra,vec3(.62,.73,.80),smoothstep(.30,.50,d));a=mix(a,claro,smoothstep(.46,.70,d));a*=mix(luz,vec3(dot(luz,vec3(.34))),.45)*1.12*(.94+.12*sin(u*3.14));float op=smoothstep(.16,.46,d+bord*.22);a=mix(rocha,a,clamp(op,0.,1.));float mq=q*smoothstep(-.02,.13,bord+cort*.2-.05);cor=mix(cor,a,mq);al=max(al,mq);}
float nv=0.;for(int i=0;i<4;i++){vec2 b=i==0?vec2(396.,158.):i==1?vec2(427.,158.):i==2?vec2(321.,122.):vec2(17.,112.);float f0=i==3?.55:1.;vec2 d=(p-b)/vec2(46.*f0,30.*f0);d.x-=vento*.004*max(0.,-d.y);float c=exp(-dot(d*vec2(1.,d.y>0.?2.4:.8),d));nv+=c*f0*smoothstep(.22,.78,fbm(vec2(p.x*.055+float(i)*4.-t*.10,p.y*.07+t*.55)));}
nv*=1.-smoothstep(104.,121.,p.y)*smoothstep(150.,166.,p.x)*(1.-smoothstep(362.,382.,p.x));nv=clamp(nv*.78,0.,.82);cor=mix(cor,mix(luz,vec3(dot(luz,vec3(.34))),.3),nv/(max(nv+al*(1.-nv),.001)));al=nv+al*(1.-nv);
gl_FragColor=vec4(cor*al,al);}`;
const AGL = { gl: null, bad: 0, u: {} };
function aguaInit() {
  if (AGL.gl || AGL.bad || !(IMG.noite.ok && IMG.sol.ok && IMG.chuva.ok && IMG.fluxo && IMG.fluxo.ok)) return; try {
    const c = AGL.c = document.createElement('canvas'), g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) throw 0; if (g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT).precision < 20) throw 0;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, AGFS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw 0; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const at = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    const T = (i, src, n, rep) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, rep ? g.REPEAT : g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, rep ? g.REPEAT : g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.uniform1i(g.getUniformLocation(p, n), i); };
    const pedaco = k => { const q = mk(AGB.w, AGB.h); q.getContext('2d').drawImage(IMG[k], AGB.x, AGB.y, AGB.w, AGB.h, 0, 0, AGB.w, AGB.h); return q; }; T(0, pedaco('noite'), 'A'); T(1, pedaco('sol'), 'B'); T(2, pedaco('chuva'), 'C'); T(3, IMG.fluxo, 'M');
    const N = 256, d = new Uint8Array(N * N * 3), R = rng(77), base = Float32Array.from({ length: 64 * 64 }, () => R()), S = q => q * q * (3 - 2 * q); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / 4, Y = y / 4, i = floor(X), j = floor(Y), a = S(X - i), b = S(Y - j), at2 = (m, n) => base[(n & 63) * 64 + (m & 63)], h = lerp(lerp(at2(i, j), at2(i + 1, j), a), lerp(at2(i, j + 1), at2(i + 1, j + 1), a), b); d[(y * N + x) * 3] = d[(y * N + x) * 3 + 1] = d[(y * N + x) * 3 + 2] = h * 255; }
    g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, N, N, 0, g.RGB, g.UNSIGNED_BYTE, d); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT]]) g.texParameteri(g.TEXTURE_2D, a, b); g.uniform1i(g.getUniformLocation(p, 'N'), 4);
    for (const n of ['W', 't', 'chuva', 'vento', 'barco']) AGL.u[n] = g.getUniformLocation(p, n); g.enable(g.SCISSOR_TEST); c.addEventListener('webglcontextlost', () => { AGL.gl = null; AGL.bad = 1; }); AGL.gl = g;
  } catch (e) { AGL.bad = 1; AGL.gl = null; AGL.err = String(e && e.message || e); }
}
/* pinta só o pedaço que aparece na câmera; devolve false se não der */
function drawAguaViva(g, t, cam) {
  aguaInit(); const G1 = AGL.gl; if (!G1) return false; const s = clamp(cam.s * (canvas.width / V.cw), .75, V.q < .7 ? 1.35 : 2), W = round(AGB.w * s), H = round(AGB.h * s), w = V.cw / cam.s, h = V.ch / cam.s, x0 = clamp(floor((cam.x - w / 2 - AGB.x) * s) - 2, 0, W), x1 = clamp(ceil((cam.x + w / 2 - AGB.x) * s) + 2, 0, W), y0 = clamp(floor((cam.y - h / 2 - AGB.y) * s) - 2, 0, H), y1 = clamp(ceil((cam.y + h / 2 - AGB.y) * s) + 2, 0, H); if (x1 - x0 < 4 || y1 - y0 < 4) return true;
  if (AGL.c.width !== W || AGL.c.height !== H) { AGL.c.width = W; AGL.c.height = H; } G1.viewport(0, 0, W, H); G1.scissor(x0, H - y1, x1 - x0, y1 - y0); G1.clearColor(0, 0, 0, 0); G1.clear(G1.COLOR_BUFFER_BIT); const u = AGL.u, c = CL.w, q = c.noite + c.sol + c.chuva || 1; G1.uniform4f(u.W, c.noite / q, c.sol / q, c.chuva / q, 0); G1.uniform1f(u.t, t % 3600); G1.uniform1f(u.chuva, CL.rain); G1.uniform1f(u.vento, VENTO); const b = P.barco && G.mode === 'vila'; G1.uniform3f(u.barco, b ? P.x - AGB.x : 0, b ? P.y - AGB.y + 2 : 0, b ? clamp(hypot(P.wx, P.wy) / 60) : 0); G1.drawArrays(G1.TRIANGLE_STRIP, 0, 4);
  g.drawImage(AGL.c, x0, y0, x1 - x0, y1 - y0, AGB.x + x0 / s, AGB.y + y0 / s, (x1 - x0) / s, (y1 - y0) / s); return true;
}
/* gotas finas que saltam do pé das quedas */
function gotinhas(g, t) {
  const c = CL.w.sol > .5 ? '255,253,246' : '222,238,252'; g.fillStyle = `rgb(${c})`; for (const [x, y, n, f] of [[1036, 447, 46, 1], [1067, 447, 40, 1], [961, 410, 26, .9], [657, 402, 14, .7], [947, 344, 12, .5], [1017, 353, 12, .5]]) for (let i = 0; i < n; i++) { const v = .9 + (i % 7) * .13, k = t * v + i * .377, u = k % 1, q = floor(k), h = (i * 73 + q * 37) % 100 / 100, d = (i * 41 + q * 59) % 100 / 50 - 1; if (x < 1000 && x > 900 && y > 400 && d < -.2 && u > .55) continue; g.globalAlpha = (1 - u) * (.35 + h * .5); circ(g, x + d * (6 + u * 17 * f), y - (sin(u * PI) * (5 + h * 19) - u * 3) * f, .28 + h * .55); g.fill(); } g.globalAlpha = 1;
}
