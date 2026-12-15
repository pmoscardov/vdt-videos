// Traje FC · convocatoria y reparto de minutos (16/12/2026). Se carga antes de pro.js.
// El reparto es una regla sencilla propia (igualar partes jugadas), sin validar.
const ORD = ['1.ª', '2.ª', '3.ª', '4.ª'];
function rotacion(C, partes) {
  const n = TAM[S.eq.modalidad] || 7, gks = S.eq.lista.filter(j => j.r.portero && C.includes(j.mote)).map(j => j.mote), jug = {}, out = [];
  C.forEach(m => { jug[m] = 0; });
  for (let p = 0; p < partes; p++) {
    const gk = gks.length ? gks[Math.floor(p * gks.length / partes)] : null, pool = C.filter(m => m !== gk), k = pool.length || 1;
    const orden = pool.map((m, i) => [m, jug[m], (i - p * 2 + k * 8) % k]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
    const juegan = orden.slice(0, n - (gk ? 1 : 0)), set = new Set(juegan);
    juegan.forEach(m => { jug[m]++; }); if (gk) jug[gk]++;
    out.push({ gk, juegan:C.filter(m => set.has(m)), descansan:C.filter(m => m !== gk && !set.has(m)) });
  }
  return { partes:out, jug, n };
}
const motes = () => S.eq.lista.filter(j => j.mote).map(j => j.mote);
PANT.convoca = function () {
  const todos = motes(), A = S.conv, C = todos.filter(m => A.quien.includes(m)), pp = proxPartido(), R = rotacion(C, A.partes), d = m => `<span class="d">${esc(m)}</span>`;
  const txt = `*${S.eq.nombre} · convocatoria${pp ? ' ' + fechaTxt(pp) : ''}*\nVienen: ${C.join(', ')}\n` + R.partes.map((x, i) => `${ORD[i]} parte: ${[x.gk ? x.gk + ' (portero)' : null].concat(x.juegan).filter(Boolean).join(', ')}${x.descansan.length ? ' · descansan ' + x.descansan.join(', ') : ''}`).join('\n');
  if (!todos.length) return cab(true) + `<div class="eti">Día de partido</div><h1>Convocatoria</h1><p class="gris" style="margin-top:10px">Primero añade a tus jugadores en la pestaña «Equipo».</p><button class="btn" style="margin-top:16px" data-a="tab" data-v="equipo">Ir a Equipo</button>`;
  return cab(true) + `<div class="eti">Día de partido${pp ? ' · ' + fechaTxt(pp) : ''}</div><h1>Convocatoria y <span class="rojo">minutos</span></h1>
  <p class="gris" style="margin-top:8px">Toca a quien <b>no</b> viene.</p><div class="lista">${todos.map(m => `<button class="${A.quien.includes(m) ? 'on' : ''}" data-a="convQuien" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div>
  <p class="peq gris" style="margin-top:10px">Vienen ${C.length} · juegan ${Math.min(R.n, C.length)} a la vez${C.length < R.n ? ' · os falta gente para completar el equipo' : ''}</p>
  <div class="tarjeta"><div class="eti">¿En cuántas partes se juega?</div>${[2, 3, 4].map(k => `<button class="mini ${A.partes === k ? 'on' : ''}" data-a="convPartes" data-v="${k}">${k} partes</button>`).join('')}</div>
  ${C.length > R.n ? `<div class="eti sec">Quién juega cada parte</div>${R.partes.map((x, i) => `<div class="tarjeta conv"><div class="eti">${ORD[i]} parte</div><div>${x.gk ? `<span class="d gk">${esc(x.gk)}</span>` : ''}${x.juegan.map(d).join('')}</div>${x.descansan.length ? `<p class="peq gris" style="margin-top:8px">Descansan: ${x.descansan.map(esc).join(', ')}</p>` : ''}${!x.gk && i === 0 ? '<p class="peq gris" style="margin-top:6px">No hay portero marcado: que rote uno distinto cada parte.</p>' : ''}</div>`).join('')}
  <div class="eti sec">Partes que juega cada uno</div><div class="tarjeta">${C.map(m => `<div class="hbar"><span>${esc(m)}</span><i><u style="width:${Math.round(100 * R.jug[m] / A.partes)}%"></u></i><b>${R.jug[m]}</b></div>`).join('')}<p class="peq gris" style="margin-top:8px">Reparto automático para que todos jueguen parecido. Es un punto de partida: el que decide eres tú.</p></div>`
    : `<div class="tarjeta"><p>${C.length ? 'Con los que vienen no hay cambios que repartir: juegan todos, todo el partido.' : 'Marca al menos a un jugador.'}</p></div>`}`
  + pie(`<button class="btn" data-a="tab" data-v="partidos">Apuntar el partido</button><a class="btn sec" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">WhatsApp</a>`);
};
const _atras4 = ACC.atras; ACC.atras = function () { if (S.v === 'convoca') { S.v = 'panel'; return pintar(true); } _atras4.call(ACC); };
Object.assign(ACC, {
  irConv() { const t = motes(); if (!S.conv) S.conv = { quien:t.slice(), partes:S.eq.modalidad === 'f11' ? 2 : 4, vistos:t.slice() }; else { t.forEach(m => { if (!S.conv.vistos.includes(m)) { S.conv.vistos.push(m); S.conv.quien.push(m); } }); } S.v = 'convoca'; pintar(true); },
  convQuien(v) { const q = S.conv.quien, i = q.indexOf(v); if (i >= 0) q.splice(i, 1); else q.push(v); const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  convPartes(v) { S.conv.partes = +v; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
});
