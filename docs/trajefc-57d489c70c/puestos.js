// Puestos de banquillo y relevo cada 15 minutos (16/12/2026, Pablo).
// Varios del banquillo apuntan a la vez, cada uno una parte del juego (4-6 botones), y todo
// se junta en un solo partido. Cada 15 minutos la app avisa del relevo: el móvil pasa a otro.
// Así nadie se cansa y el que apunta aprende a fijarse en el juego.
const PUESTOS = [['todo', 'Todo en uno', 'eq_medio'], ['ataque', 'Ataque nuestro', 'pu_ataque'], ['defensa', 'Defensa nuestra', 'pu_defensa'], ['rival', 'Rival', 'pu_rival']];
const TRAMO = 15 * 60000;
const tramoDe = V => (V.parte - 1) * 3 + Math.min(2, Math.floor((Date.now() - (V.iniP || Date.now())) / TRAMO));
const txtTramo = t => `${t < 3 ? '1.ª' : '2.ª'} parte, min ${(t % 3) * 15}-${(t % 3) * 15 + 15}`;

// Tramos de 15 minutos en cada partido (alimentan las gráficas)
const _sumaP = ACC.suma, _deshP = ACC.deshacer, _parteP = ACC.parte;
ACC.suma = function (v) { const V = S.vivo; if (!V.iniP) V.iniP = Date.now(); const t = tramoDe(V);
  V.tr = V.tr || {}; const T = V.tr[t] = V.tr[t] || {}; T[v] = (T[v] || 0) + 1;
  if (v === 'gbp') T.gf = (T.gf || 0) + 1; if (v === 'gcbp') T.gc = (T.gc || 0) + 1;
  (V.htr = V.htr || []).push(t); _sumaP.call(ACC, v); };
ACC.deshacer = function () { const V = S.vivo, k = V.h[V.h.length - 1], t = (V.htr || []).pop();
  if (k && V.tr && V.tr[t]) { V.tr[t][k]--; if (k === 'gbp') V.tr[t].gf--; if (k === 'gcbp') V.tr[t].gc--; } _deshP.call(ACC); };
ACC.parte = function () { _parteP.call(ACC); S.vivo.iniP = Date.now(); pintar(); };
ACC.relevo = function () { S.vivo.relevoVisto = tramoDe(S.vivo); pintar(); };
['empezarPartido', 'apEmpezar'].forEach(k => { const f = ACC[k]; ACC[k] = function (v) { f.call(ACC, v); if (S.vivo && !S.vivo.iniP) { S.vivo.iniP = Date.now(); S.vivo.relevoVisto = 0; pintar(); } }; });
setInterval(() => { const V = S.vivo; if (S.v === 'datos' && V && !V.fin && (V.relevoVisto || 0) < tramoDe(V) && !document.querySelector('.relevo')) pintar(); }, 20000);

// Juntar en un partido lo que llega de cada puesto
function fundir(P, V) {
  const add = (a, b) => { for (const k in b || {}) a[k] = (a[k] || 0) + b[k]; };
  add(P.c, V.c); P.p = P.p || { 1:{}, 2:{} }; add(P.p[1], (V.p || {})[1]); add(P.p[2], (V.p || {})[2]);
  P.q = P.q || {}; for (const k in V.q || {}) { P.q[k] = P.q[k] || {}; add(P.q[k], V.q[k]); }
  P.tr = P.tr || {}; for (const t in V.tr || {}) { P.tr[t] = P.tr[t] || {}; add(P.tr[t], V.tr[t]); }
  if (V.pu) P.pu = (P.pu || []).concat(V.pu);
}
(function () { const V = S.vivo; if (!V || !V.deFuera || !V.mid) return;
  const P = S.partidos.find(p => p.mid === V.mid); if (!P) return;
  fundir(P, V); S.recibidos.push(V.id); S.vivo = null;
  S.aviso = `Datos de «${V.pu || 'otra persona'}» añadidos al partido${P.rival ? ' contra ' + esc(P.rival) : ''}.`; })();

const _pDatosPu = PANT.datos;
PANT.datos = function () {
  let h = _pDatosPu(); const V = S.vivo;
  if (V && !V.fin) {
    const t = tramoDe(V);
    if (DATOS[V.nivel] && V.nivel.startsWith('pu_')) h = h.replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${DATOS[V.nivel].t}</h1>`);
    const banner = (V.relevoVisto || 0) < t ? `<div class="tarjeta relevo" style="border-color:var(--rojo)"><div class="eti rojo">Relevo · ${txtTramo(t)}</div><p>Pasa el móvil al siguiente del banquillo. El que entra sigue apuntando lo mismo.</p><button class="mini on" data-a="relevo">Hecho</button></div>` : '';
    h = h.replace('</h1>', `</h1><p class="peq gris">${txtTramo(t)}</p>${banner}`);
  }
  if (V && V.fin && V.deFuera && V.pu) h = h.replace('Partido apuntado por', `${esc(V.pu)} · apuntado por`);
  return h;
};

const _apIntroPu = PANT.apIntro;
PANT.apIntro = function () { const d = S.ap;
  return _apIntroPu().replace('</h1>', `</h1>${d.pu ? `<p class="chips"><span>Tu puesto: ${esc(d.pu)}</span></p>` : ''}<p class="peq gris" style="margin-top:6px">Cada 15 minutos la app te avisa del relevo: pasa el móvil a otro y que siga.</p>`); };

// El entrenador elige cuántos apuntan y qué apunta cada uno
const _invPu = ACC.apInvitar;
ACC.apInvitar = function () {
  if (S.rama !== 'entrenador') return _invPu.call(ACC);
  if (!S.pro && S.partidos.filter(p => p.ent).length >= GRATIS_PARTIDOS) return ACC.pro();
  const i = $('#rivalNom'); S.apRival = (i && i.value.trim()) || ''; S.apMid = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  S.apSel = ['todo']; S.v = 'apInv'; pintar(true);
};
ACC.apPuesto = function (v) { let s = S.apSel || ['todo'];
  if (v === 'todo') s = ['todo']; else { s = s.filter(x => x !== 'todo'); s = s.includes(v) ? s.filter(x => x !== v) : s.concat(v); if (!s.length) s = ['todo']; }
  S.apSel = s; pintar(); };
const linkPuesto = ([id, t, k]) => apBase() + '#ap=' + apEnc({ k, e:1, r:S.apRival || '', n:S.eq.nombre || '', l:S.eq.lista.filter(j => j.mote).map(j => j.mote), i:S.apMid + '-' + id, m:S.apMid, pu:id === 'todo' ? undefined : t });
const _apInvPu = PANT.apInv;
PANT.apInv = function () {
  if (S.rama !== 'entrenador') return _apInvPu();
  const sel = S.apSel || ['todo'];
  return cab(true) + `<div class="eti">Apuntar desde el banquillo</div><h1>¿Quién <span class="rojo">apunta</span>?</h1>
  <p class="gris" style="margin-top:8px">Cada uno apunta una parte del juego desde su móvil y todo se junta en un solo partido.</p>
  <div style="margin-top:12px">${PUESTOS.map(([id, t]) => `<button class="mini${sel.includes(id) ? ' on' : ''}" data-a="apPuesto" data-v="${id}">${t}</button>`).join('')}</div>
  <p class="peq gris" style="margin-top:8px">Pequeños: «Todo en uno». Infantil y cadete: Ataque y Defensa. Juvenil: los tres. Cada 15 minutos la app avisa del relevo y el móvil pasa a otro: nadie se cansa y todos aprenden a fijarse en el juego.</p>
  ${PUESTOS.filter(([id]) => sel.includes(id)).map(P => `<div class="tarjeta"><div class="eti rojo">${P[1]}</div><p class="peq gris">${DATOS[P[2]].b.map(x => x[1]).join(' · ')}</p>
    <div style="margin-top:10px">${apBotones(linkPuesto(P), `¿Me apuntas «${P[1]}» del partido${S.apRival ? ' contra ' + S.apRival : ''} en Traje FC? Abre esto, toca cada vez que pase y al final me mandas los datos:`)}</div>
    <a class="mini" href="${esc(linkPuesto(P))}" target="_blank" rel="noopener" style="display:inline-block;margin-top:8px;text-decoration:none">Ver cómo lo ve él</a></div>`).join('')}`;
};
pintar(true);
