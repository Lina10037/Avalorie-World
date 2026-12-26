/* ============================================================
   VOZ → BOCA: lê o áudio inteiro antes de tocar e descobre, a cada
   centésimo de segundo, quanto a boca abre, se fica larga ou redonda,
   e quem está falando (pelo tom da voz).
   ============================================================ */
function filtro(x, sr, f0, f1) { // passa-faixa simples (biquad)
  const c = Math.sqrt(f0 * f1), Q = c / (f1 - f0), w = TAU * c / sr, al = sin(w) / (2 * Q), a0 = 1 + al, b0 = al / a0, a1 = -2 * cos(w) / a0, a2 = (1 - al) / a0, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
}
function analisaVoz(x0, sr0) {
  const k = max(1, floor(sr0 / 16000)), sr = sr0 / k, x = new Float32Array(floor(x0.length / k)); for (let i = 0; i < x.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += x0[i * k + j]; x[i] = s / k; }
  const hop = round(sr / 100), n = floor(x.length / hop), rms = y => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; const a = max(0, i * hop - hop), b = min(y.length, i * hop + hop); for (let j = a; j < b; j++) s += y[j] * y[j]; o[i] = Math.sqrt(s / max(1, b - a)); } return o; };
  const voz = rms(filtro(x, sr, 250, 3400)), f1 = rms(filtro(x, sr, 450, 1000)), f2 = rms(filtro(x, sr, 1700, 3000)), gr = rms(filtro(x, sr, 220, 480)), ord = Float32Array.from(voz).sort(), chao = ord[floor(n * .08)] || 0, teto = ord[floor(n * .96)] || 1e-4, lim = chao + (teto - chao) * .11;
  const op = new Float32Array(n), la = new Float32Array(n), f0 = new Float32Array(n), fala = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const e = clamp((voz[i] - lim * .7) / (teto - lim * .7)); fala[i] = voz[i] > lim ? 1 : 0; const s = f1[i] + f2[i] + gr[i] + 1e-6, a = f1[i] / s, h = f2[i] / s; op[i] = e < .03 ? 0 : clamp(pow(e, .62) * (.5 + a * .95)); la[i] = clamp(1 + (h - .2) * 1.5 - max(0, gr[i] / s - .5) * 1.1, .58, 1.28); }
  // tom: autocorrelação nas partes faladas, a cada 30 ms
  const d = max(1, floor(sr / 5000)), sl = sr / d, L = filtro(x, sr, 75, 700), z = new Float32Array(floor(L.length / d)); for (let i = 0; i < z.length; i++) z[i] = L[i * d]; const jan = floor(sl * .045), a0 = floor(sl / 330), a1 = floor(sl / 78);
  for (let i = 0; i < n; i += 3) { if (!fala[i]) continue; const c = floor(i * hop / d), b = c - jan; if (b < 0 || c + jan + a1 >= z.length) continue; let e0 = 0; for (let j = b; j < c + jan; j++) e0 += z[j] * z[j]; if (e0 < 1e-7) continue; let mx = 0, best = 0; for (let g = a0; g <= a1; g++) { let s = 0, e1 = 0; for (let j = b; j < c + jan; j++) { s += z[j] * z[j + g]; e1 += z[j + g] * z[j + g]; } const r = s / Math.sqrt(e0 * e1 + 1e-12); if (r > mx * 1.04) { mx = r; best = g; } } if (mx > .55) f0[i] = f0[i + 1] = f0[i + 2] = sl / best; }
  // falas: junta o que tem pausa menor que um quarto de segundo
  const F = []; let ini = -1, sil = 0; for (let i = 0; i <= n; i++) { const v = i < n && fala[i]; if (v) { if (ini < 0) ini = i; sil = 0; } else if (ini >= 0 && (++sil > 26 || i === n)) { const fim = i - sil + 1; if (fim - ini > 12) F.push({ a: max(0, ini - 4) / 100, b: min(n, fim + 6) / 100 }); ini = -1; sil = 0; } }
  for (const s of F) { const L2 = []; for (let i = floor(s.a * 100); i < s.b * 100; i++) if (f0[i]) L2.push(f0[i]); L2.sort((a, b) => a - b); s.hz = L2.length > 5 ? L2[L2.length >> 1] : 0; }
  // separa em duas vozes: a mais grave é o Luiz, a mais aguda é a Gabriella
  const H = F.filter(s => s.hz).map(s => s.hz).sort((a, b) => a - b); let corte = 168; if (H.length > 1) { let g = 0; for (let i = 1; i < H.length; i++) { const r = H[i] / H[i - 1], m = Math.sqrt(H[i] * H[i - 1]); if (r > g && r > 1.12 && m > 130 && m < 215) { g = r; corte = m; } } } let ant = ''; for (const s of F) { s.q = s.hz ? (s.hz < corte ? 'L' : 'G') : ant || 'G'; ant = s.q; s.t = ''; }
  return { op, la, seg: F, dur: x.length / sr, corte };
}
const bocaEm = (A, t) => { const f = (t + .02) * 100, i = floor(f), k = f - i; if (!A || i < 0 || i + 1 >= A.op.length) return [0, 1]; return [lerp(A.op[i], A.op[i + 1], k), lerp(A.la[i], A.la[i + 1], k)]; };
async function abreAudio(blob) { // devolve o som em um canal só
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = AU.ctx || new OC(1, 44100, 44100), ab = await blob.arrayBuffer(), b = await new Promise((ok, no) => { const p = c.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); }), x = new Float32Array(b.length); for (let q = 0; q < b.numberOfChannels; q++) { const d = b.getChannelData(q); for (let i = 0; i < d.length; i++) x[i] += d[i] / b.numberOfChannels; } return { x, sr: b.sampleRate };
}
function paraWav(x, sr) { // gravação do celular (m4a, ogg...) vira WAV, que toca em qualquer aparelho
  const k = max(1, round(sr / 24000)), n = floor(x.length / k), r = round(sr / k), b = new DataView(new ArrayBuffer(44 + n * 2)), T = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); T(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); T(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, r, true); b.setUint32(28, r * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); T(36, 'data'); b.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; b.setInt16(44 + i * 2, clamp(s / k, -1, 1) * 32767, true); } return new Blob([b.buffer], { type: 'audio/wav' });
}
