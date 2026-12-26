/* ============================================================
   SHOW DA VIRADA — Gabriella canta Janelas da Paz às 00:00
   Os dois são a ilustração original articulada (veja palco.js), com um
   shader na cabeça para boca, olhos e cachos.
   Os cortes de câmera seguem o tempo da música.
   ============================================================ */
// início de cada verso, em segundos (a letra é lida do próprio MP3)
const VERSOS = [13.9, 18.4, 22.9, 27.4, 32, 36, 40.2, 43.2, 46.2, 49.2, 52.2, 55.2, 69, 73.4, 77.8, 82.2, 87, 90.3, 93.5, 96.5, 99.5, 102.5, 105.500, 108.5, 112, 117.3, 122.6, 128.1, 138, 141, 144, 147, 150, 153, 163.9, 168], VOZ_FIM = 175;
const VOZ = [[13.6, 59.5], [68.7, 133.5], [137.7, 157.500], [163.6, 175.500]]; // trechos cantados
const REFRAO = [[40.2, 58.4], [93.5, 111.8], [138, 156.400]];
/* [começo, tipo, opções]
   vila: câmera na praça · geral, medio, perto, dupla, luiz: câmera no palco · publico: câmera na plateia */
const CORTES = [
  [0, 'vila', [[672, 378, 1.04], [880, 500, 2.3]]], [6, 'geral'], [10.4, 'publico'], [13.2, 'medio'], [18.3, 'dupla'], [22.7, 'perto'], [27.2, 'luiz'], [31.7, 'geral'], [35.9, 'medio'],
  [40, 'geral', 'castelo'], [44, 'publico'], [47, 'dupla', 'castelo'], [51, 'perto', 'castelo'], [54.4, 'vila', [[900, 420, 1.9], [880, 480, 2.6]]], [58.5, 'luiz'], [62, 'geral'], [65.4, 'publico'],
  [68.6, 'medio'], [73.2, 'dupla'], [77.6, 'perto'], [82, 'geral'], [86.8, 'medio'], [93.3, 'geral', 'castelo'], [97, 'publico'], [100, 'perto', 'castelo'], [104, 'dupla', 'castelo'], [108, 'vila', [[880, 480, 2.6], [860, 380, 1.4]]],
  [111.7, 'perto'], [117.2, 'dupla'], [122.4, 'dupla', 'castelo'], [128, 'perto', 'castelo'], [133, 'publico'], [137.8, 'geral', 'castelo'], [142, 'dupla', 'castelo'], [146, 'publico'], [149.4, 'medio', 'castelo'], [153, 'geral', 'castelo'],
  [157, 'luiz'], [160.4, 'dupla'], [163.6, 'perto'], [168, 'dupla', 'castelo'], [172, 'publico'], [175.8, 'vila', [[880, 470, 2.4], [760, 340, 1.02]]]
];
const BON = { // medidas em pixels dos recortes
  G: { img: 'gabi', w: 316, h: 604, mouth: [188.5, 162, 15.500, 182], teeth: 1, eyes: [168, 121, 212, 126], er: [13, 10.500], neck: [186, 190], waist: 350, topo: 74, seda: 1 },
  L: { img: 'luiz', w: 284, h: 630, mouth: [111, 131, 17, 156], teeth: 0, eyes: [80, 91, 121, 89], er: [11, 9], neck: [112, 172], waist: 400, topo: 60, seda: 0 }
};
const MG = 44; // margem do quadro, para o vestido e o cabelo poderem se mexer
const FS = `precision highp float;uniform sampler2D T;uniform vec2 S,er,neck;uniform vec4 mo,ey;uniform float larg,t,sway,head,open,blink,bun,sk,br,waist,topo,teeth;varying vec2 v;
vec4 tx(vec2 p){if(p.x<0.||p.y<0.||p.x>S.x||p.y>S.y)return vec4(0.);return texture2D(T,p/S);}
void main(){vec2 p=v*(S+${MG * 2}.)-${MG}.;float u=1.-p.y/S.y;p.x-=sway*u*(.35+u);p.y+=br*smoothstep(waist+70.,waist-90.,p.y);
p.x-=(p.x-S.x*.5)*br*.004*smoothstep(waist,waist-80.,p.y)*smoothstep(neck.y,neck.y+50.,p.y);
float w=smoothstep(neck.y+16.,neck.y-24.,p.y),a=head*w,c=cos(a),s=sin(a);vec2 q=p-neck;p=neck+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);
p.x-=bun*smoothstep(topo,0.,p.y);
float k=smoothstep(waist,S.y+60.,p.y);p.x+=k*(sin(p.y*.021-t*2.3)*sk+sin(p.y*.047-t*3.4+p.x*.02)*sk*.4);
if(sk>1.&&p.x<112.)p.x+=smoothstep(330.,520.,p.y)*smoothstep(112.,60.,p.x)*sin(p.y*.03-t*3.1)*sk*.9;
float d=p.x-mo.x,h=mo.z*larg,l=mo.y-5.*(d*d)/(h*h)*1.15,ch=mo.w;vec4 o=vec4(-1.);
if(open>.3&&abs(d)<h*2.2&&p.y>l&&p.y<ch+44.){float g=open*sqrt(max(0.,1.-(d*d)/(h*h))),dr=open*smoothstep(h*2.2,h*.4,abs(d));
if(p.y<l+g){float z=(p.y-l)/max(g,.01);vec3 m=mix(vec3(.24,.05,.07),vec3(.70,.26,.27),smoothstep(.62,1.,z)*smoothstep(h,h*.3,abs(d)));if(teeth<.5)m=mix(vec3(.95,.92,.88),m,smoothstep(.16,.3,z*open*.12+z*.3));o=vec4(m,1.);}
else if(p.y<ch+dr)p.y=l+(p.y-l-g)*(ch-l)/(ch+dr-l-g);else p.y=ch+(p.y-ch-dr)*44./(44.-dr);}
vec4 r=o.a>0.?o:tx(p);
for(int i=0;i<2;i++){vec2 e=(p-(i==0?ey.xy:ey.zw))/er;float R=dot(e,e);if(blink>.03&&R<1.){float lid=mix(-1.,.82,blink)*sqrt(1.-e.x*e.x);if(e.y<lid){vec2 f=i==0?ey.xy:ey.zw;vec4 sk2=tx(vec2(p.x,f.y-er.y*1.28+e.y*1.2));r=mix(sk2,vec4(.17,.09,.08,1.),smoothstep(lid-.3,lid-.06,e.y));}}}
gl_FragColor=r;}`;
const PUP = { gl: 0, c: null, tex: {}, u: {} };
function pupInit() {
  if (PUP.gl || PUP.bad) return; try {
    const c = PUP.c = document.createElement('canvas'), g = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) throw 0; const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}')); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw 0; g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); const at = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    for (const n of ['larg', 'S', 'er', 'neck', 'mo', 'ey', 't', 'sway', 'head', 'open', 'blink', 'bun', 'sk', 'br', 'waist', 'topo', 'teeth']) PUP.u[n] = g.getUniformLocation(pr, n);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); for (const k in BON) { const T = PUP.tex[k] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, T); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, IMG[BON[k].img]); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); }
    c.addEventListener('webglcontextlost', () => { PUP.gl = 0; PUP.bad = 1; }); PUP.gl = g;
  } catch (e) { PUP.bad = 1; PUP.gl = 0; }
}
/* desenha um dos dois; (x, y) é o canto de cima do recorte e k a escala */
function boneco(g, who, x, y, k, m) {
  const B = BON[who], I = IMG[B.img]; if (!I || !I.ok) return; pupInit(); const G1 = PUP.gl; if (!G1) { g.save(); g.translate(x + B.w * k / 2, y + B.h * k); g.rotate(m.sway * .001); g.drawImage(I, -B.w * k / 2, -B.h * k, B.w * k, B.h * k); g.restore(); return; }
  const q = clamp(k * V.k0, 1, 2.6), W = round((B.w + MG * 2) * q), H = round((B.h + MG * 2) * q); if (PUP.c.width !== W || PUP.c.height !== H) { PUP.c.width = W; PUP.c.height = H; } G1.viewport(0, 0, W, H); G1.bindTexture(G1.TEXTURE_2D, PUP.tex[who]); const u = PUP.u, f = (n, v) => G1.uniform1f(u[n], v);
  G1.uniform2f(u.S, B.w, B.h); G1.uniform2f(u.er, ...B.er); G1.uniform2f(u.neck, ...B.neck); G1.uniform4f(u.mo, ...B.mouth); G1.uniform4f(u.ey, ...B.eyes); f('t', m.t); f('sway', m.sway); f('head', m.head); f('open', m.open); f('larg', m.larg || 1); f('blink', m.blink); f('bun', m.bun); f('sk', B.seda ? m.sk : .4); f('br', m.br); f('waist', B.waist); f('topo', B.topo); f('teeth', B.teeth); G1.drawArrays(G1.TRIANGLE_STRIP, 0, 4);
  g.drawImage(PUP.c, x - MG * k, y - MG * k, (B.w + MG * 2) * k, (B.h + MG * 2) * k);
}

const SHOW = {
  on: 0, re: 0, seen: 0, parado: 0, t: 0, beat: 0, bt: 0, open_: 0, conf: [], last: -1, cap: '', loading: 0, tryAt: 0,
  now() { return this.re ? (SONG.el ? SONG.el.currentTime : this.t) : virada().t / 1000; },
  len: () => showLen() / 1000,
  async preload(force) { if (SONG.el || this.loading || (!force && performance.now() < this.tryAt)) return !!SONG.el; this.loading = 1; let ok = false; const b = await Net.showSong(); if (b) ok = await songLoad(b); if (!ok && CONFIG.SHOW_MP3) ok = await songLoad(CONFIG.SHOW_MP3); this.loading = 0; this.tryAt = performance.now() + 20000 + Math.random() * 15000; return ok; },
  sound() { AU.mood = 'show'; songPlay(this.now()); if (!SONG.el) this.preload(1).then(ok => { if (ok && phase() === 'show') songPlay(this.now()); }); },
  open() { // ao vivo
    if (phase() !== 'show') return; this.re = 0; this.start(); if (!SONG.on) this.sound(); if (!participated() && CLK.part === null) { Net.joinShow(); toast('Presença garantida! O Especial abre no fim da música.', 4200); }
  },
  async ensaio(at = 0) { // só o ADM chega aqui
    if (!souAdm()) return; stack = []; showTop(); if (G.state === 'pause') setState(G.was || 'play'); if (G.mode !== 'vila') await enterVila(); toast('Preparando o ensaio...'); await this.preload(1); audioInit(); this.re = 1; this.t = at; this.parado = 0; CL.volta = CL.force; CL.force = 'noite'; this.start(); if (!SONG.el) toast('Não achei a música. Envie o MP3 ao cofre do Supabase ou escolha o arquivo no Painel ADM.', 6000); AU.mood = 'show'; songPlay(at); $('#ent').max = floor(this.len());
  },
  start() { endTalk(); closeDlg(); G.walk = null; this.on = 1; this.seen = 1; this.last = -1; this.conf = []; G.lock = 1; releaseAll(); document.body.classList.add('show'); document.body.classList.toggle('ens', !!this.re); $('#cta').classList.remove('on'); $('#cta').dataset.t = ''; },
  close() { if (!this.on) return; this.on = 0; G.lock = 0; document.body.classList.remove('show', 'ens'); this.setCap(''); if (this.re) { this.re = 0; songStop(); AU.mood = 'vila'; CL.force = CL.volta || 'auto'; } vilaCam(1); },
  setCap(t) { if (t === this.cap) return; this.cap = t; const c = $('#cap'); c.classList.toggle('on', !!t); if (t) c.textContent = t; },
  step(dt) {
    if (this.re && !SONG.el && !this.parado) this.t += dt; const t = this.t = this.now(), L = this.len(); if (this.re && (t >= L - .3 || (SONG.el && SONG.el.ended))) return this.close(); if (!this.re && phase() !== 'show') return this.close();
    if (!this.re && SONG.el && SONG.on && !SONG.el.paused && abs(SONG.el.currentTime - t) > .4 && performance.now() > (this.syn || 0)) { this.syn = performance.now() + 4000; SONG.el.currentTime = t; }
    songLevel(t); const canta = VOZ.some(v => t > v[0] && t < v[1]), ch = this.ref = REFRAO.some(r => t >= r[0] && t < r[1]), mv = canta ? (.18 + SONG.mid * .82) * (.55 + .45 * abs(sin(t * 7.3) * cos(t * 2.9))) : 0; this.open_ = damp(this.open_, mv * 14, 20, dt); if (this.parado) return; palcoStep(t, dt, clamp(this.open_ / 14));
    this.avg = lerp(this.avg || SONG.low, SONG.low, .04); this.bt -= dt; this.beat = max(0, this.beat - dt * 3.2); if (SONG.low > this.avg * 1.09 && this.bt <= 0) { this.beat = 1; this.bt = .32; this.batida(t, ch); }
    if (ch !== this.was) { this.was = ch; if (ch) { this.chuva(130); for (let i = 0; i < 7; i++) this.fogo(i * .14, 1); } } if (chance(dt * (ch ? 16 : 3))) this.chuva(1); if (t > 176 && chance(dt * 4)) this.fogo(0, 1);
    for (const c of this.conf) { c.x += (c.vx + sin(G.t * 3 + c.p) * 26) * dt; c.y += c.vy * dt; c.vy = min(c.vy + 60 * dt, 90 + c.z * 60); c.vx *= .99; c.a += c.va * dt; } this.conf = this.conf.filter(c => c.y < V.ch + 30);
    let i = -1; for (let k = 0; k < VERSOS.length; k++) if (t >= VERSOS[k] - .15) i = k; const N = SONG.lines, fim = i < 0 ? 0 : min(i + 1 < VERSOS.length ? VERSOS[i + 1] - .1 : VOZ_FIM, VERSOS[i] + 6.4); this.setCap(i >= 0 && t < fim && N.length ? N[N.length === VERSOS.length ? i : floor(i * N.length / VERSOS.length)] : '');
    if (this.re && document.activeElement !== $('#ent')) $('#ent').value = t; if (this.re) $('#eno').textContent = floor(t / 60) + ':' + String(floor(t % 60)).padStart(2, '0');
  },
  batida(t, ch) { this.nb = (this.nb || 0) + 1; if (ch && this.nb % 2 === 0) this.fogo(0); else if (t > 58 && t < 69 && this.nb % 3 === 0) this.fogo(0, 1); else if (this.nb % 9 === 0 && t > 10) this.fogo(0); },
  fogo(r, big) { const x = rand(720, 1300), y = rand(36, 170); firework(x, y, big ? rand(.44, .68) : rand(.3, .5), { rise: .6 + r, y0: 330, snd: SONG.on && SONG.el ? .06 : .16 }); },
  chuva(n) { for (let i = 0; i < n; i++) if (this.conf.length < 260) this.conf.push({ x: rand(-40, V.cw + 40), y: n > 20 ? rand(-V.ch * .7, 0) : -20, vx: rand(-30, 30), vy: rand(60, 150), a: rand(TAU), va: rand(-5, 5), p: rand(TAU), z: rand(.5, 1.5), c: pick(CONF) }); },

  /* ---------- Imagem ---------- */
  draw(g) {
    const t = this.t; let i = 0; for (let k = 0; k < CORTES.length; k++) if (t >= CORTES[k][0]) i = k; const C = CORTES[i], fim = i + 1 < CORTES.length ? CORTES[i + 1][0] : this.len(), u = (t - C[0]) / (fim - C[0]), dpr = canvas.width / V.cw; V.k0 = dpr; this.cena(g, C, u, dpr);
    const f = t - C[0]; if (f < .7 && i) { if (!this.fx || this.fx.width !== canvas.width || this.fx.height !== canvas.height) this.fx = mk(canvas.width, canvas.height); if (this.last !== i) { this.fx.getContext('2d').drawImage(this.prev || canvas, 0, 0, this.fx.width, this.fx.height); this.last = i; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - smooth(f / .7); g.drawImage(this.fx, 0, 0); g.globalAlpha = 1; }
    if (fim - t < .2 || !this.prev) { if (!this.prev || this.prev.width !== canvas.width || this.prev.height !== canvas.height) this.prev = mk(canvas.width, canvas.height); this.prev.getContext('2d').drawImage(canvas, 0, 0); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); this.papel(g); if (t > 178) { const a = smooth((t - 178) / 2), W = V.cw, s = min(W, V.ch); g.globalAlpha = a; glow(g, W / 2, V.ch * .36, s * .5, '#0b1633', 0); drawLogo(g, W / 2, V.ch * .3, s * .12, { shine: (t * .4) % 1.7 }); g.textAlign = 'center'; g.font = `900 ${min(W * .1, 74)}px Fraunces, Georgia, serif`; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = 'rgba(8,14,44,.75)'; const y = V.ch * .3 + s * .24; g.strokeText('Feliz ' + virada().year, W / 2, y); g.fillStyle = '#ffe6a8'; g.fillText('Feliz ' + virada().year, W / 2, y); g.globalAlpha = 1; }
  },
  cena(g, C, u, dpr) {
    if (C[1] === 'vila') { const [a, b] = C[2], e = smooth(u), base = max(V.cw / PW, V.ch / PH), s = base * lerp(a[2], b[2], e), w = V.cw / s, h = V.ch / s; VC.s = s; VC.x = clamp(lerp(a[0], b[0], e), w / 2, PW - w / 2); VC.y = clamp(lerp(a[1], b[1], e), h / 2, PH - h / 2); drawVila(g, G.dt || .016); return; }
    const t = this.t, W = V.cw, H = V.ch, por = V.portrait, castelo = C[2] === 'castelo', tipo = C[1], b = batida(t), e = smooth(u); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true;
    if (tipo === 'publico') { plateiaFrente(g, W, H, b, t, 1 + u * .12); return; }
    // enquadramento: ponto olhado (x, y) e quanto cabe na tela (largura, altura), no tamanho do corpo
    const G1 = PALCO.G, L1 = PALCO.L, m = (G1.x + L1.x) / 2, Q = { geral: [26, por ? -96 : -118, lerp(por ? 330 : 640, por ? 270 : 540, e), 330], medio: [G1.x + 14, -88, lerp(210, 180, e), lerp(188, 170, e)], perto: [G1.x + 3, -114, lerp(118, 98, e), lerp(96, 84, e)], dupla: [m, por ? -84 : -92, lerp(abs(L1.x - G1.x) + (por ? 150 : 112), abs(L1.x - G1.x) + (por ? 128 : 88), e), lerp(196, 176, e)], luiz: [L1.x + 6, -92, lerp(150, 126, e), lerp(150, 130, e)] }[tipo], s = min(W / Q[2], H / Q[3]) * (1 + pulso(b, 2) * .012 + (PALCO.zoom || 0) * .06), cx = Q[0] + sin(G.t * .5) * 4, cy = Q[1] + sin(G.t * .37) * 2, py = por ? .5 : .48;
    if (castelo) { const [bx, by, bw, bh] = [560, 0, 780, 440], cv = this.bg || (this.bg = {}); if (!cv.c) { const q = mk(390, 220), mg = q.getContext('2d'); mg.imageSmoothingQuality = 'high'; mg.drawImage(IMG.noite, bx, by, bw, bh, 0, 0, 390, 220); cv.c = q; } const z = max(W / bw, H / bh) * (1.04 + u * .05), ox = W / 2 - bw * z / 2 + sin(t * .16) * 14, oy = H / 2 - bh * z / 2; g.imageSmoothingQuality = 'high'; g.drawImage(cv.c, ox, oy, bw * z, bh * z); g.save(); g.translate(ox - bx * z, oy - by * z); g.scale(z, z); drawFW(g); g.restore(); }
    g.save(); g.translate(W / 2, H * py); g.scale(s, s); g.translate(-cx, -cy); cenaPalco(g, t, b, castelo, (H * py) / s - cy); g.restore();
    if (tipo !== 'perto') plateiaCostas(g, W, H, b, t, (tipo === 'geral' ? 1.15 : 1.3) * (por ? 1.7 : 1)); const v = g.createRadialGradient(W / 2, H * .46, min(W, H) * .4, W / 2, H * .5, max(W, H) * .75); v.addColorStop(0, 'rgba(8,10,36,0)'); v.addColorStop(1, 'rgba(8,10,36,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  },
  papel(g) { for (const c of this.conf) { g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(1, cos(G.t * 5 + c.p)); g.globalAlpha = .92; g.fillStyle = c.c; rr(g, -5 * c.z, -2.6 * c.z, 10 * c.z, 5.2 * c.z, 1); g.fill(); g.restore(); } g.globalAlpha = 1; }
};
$('#ent').oninput = e => { const v = +e.target.value; if (!SHOW.re) return; SHOW.t = v; if (SONG.el) SONG.el.currentTime = v; SHOW.last = -1; FW.length = 0; }; $('#ent').onchange = e => e.target.blur();
$('#enp').onclick = () => { SHOW.parado = SHOW.parado ? 0 : 1; $('#enp').textContent = SHOW.parado ? 'Tocar' : 'Pausar'; if (SONG.el) SHOW.parado ? SONG.el.pause() : SONG.el.play().catch(() => {}); };
