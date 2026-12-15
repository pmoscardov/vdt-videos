// Once, formación, reloj y cambios (16/12/2026, Pablo).
// Antes del partido: formación y once en el campo (tocar y colocar). Durante: tres pantallas
// (Equipo · Reloj · Datos) con el reloj pequeño arriba en todas. Cambios en dos toques con su
// minuto; al final, minutos jugados por cada uno (solo para el entrenador, sin rankings).
document.head.insertAdjacentHTML('beforeend', `<style>
.vtabs{position:sticky;top:0;z-index:5;display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:6px;align-items:center;background:var(--azul2);padding:8px 0 10px;margin:0 0 6px}
.vtabs .mr{font-family:Anton;font-size:20px;background:var(--marino);border:1.5px solid var(--linea);border-radius:10px;padding:6px 10px;min-width:74px;text-align:center}
.vtabs .mr.on{border-color:var(--rojo)}.vtabs .mr.pau{color:var(--gris)}
.vtabs button{background:var(--marino);border:1.5px solid var(--linea);border-radius:10px;color:#fff;font:inherit;font-weight:800;font-size:14px;height:42px;cursor:pointer}
.vtabs button.on{background:var(--rojo);border-color:var(--rojo)}
.rjg{font-family:Anton;font-size:84px;line-height:1;text-align:center;margin:18px 0 4px;letter-spacing:1px}
.rjg small{font-size:30px;color:var(--rojo)}
.cancha svg{width:100%;max-width:360px;display:block;margin:0 auto}.cancha g{cursor:pointer}
.banco{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.banco button{background:var(--marino);border:1.5px solid var(--linea);border-radius:10px;color:#fff;font-family:Anton;font-size:17px;min-width:48px;height:42px;padding:0 10px;cursor:pointer}
.banco button.on{background:var(--rojo);border-color:var(--rojo)}.banco button.ya{color:var(--gris)}
.cambio{display:flex;justify-content:space-between;font-size:14px;padding:6px 0;border-bottom:1px solid var(--linea)}.cambio:last-child{border:0}
</style>`);

const DUR_DEF = { sala:20, f7:30, f11:45 };
const sisDe = () => SISTEMAS[S.eq.modalidad || 'f7'];
const convocados = () => (S.conv ? motes().filter(m => S.conv.quien.includes(m)) : motes());
function onceIni() {
  if (S.once && sisDe()[S.once.sis]) return S.once;
  const sis = S.plan && sisDe()[S.plan.sistema] ? S.plan.sistema : Object.keys(sisDe())[0];
  const en = S.plan && S.plan.sistema === sis ? S.plan.roles.map(r => r.mote || null) : sisDe()[sis].map(() => null);
  return S.once = { sis, en, dur:DUR_DEF[S.eq.modalidad] || 30, nivel:'eq_medio', sel:null };
}

// ---------- Reloj ----------
const ahora = () => Date.now();
const elP = R => R.estado === 'juego' ? ((R.pausa || ahora()) - R.t0) / 60000 : 0;           // minutos de la parte en curso
const tLinea = R => R.estado === 'antes' ? 0 : R.estado === 'descanso' ? R.f1 : R.estado === 'fin' ? R.f1 + R.f2 : (R.parte === 1 ? 0 : R.f1) + elP(R);
function txtReloj(R) {
  if (R.estado === 'antes') return '00:00'; if (R.estado === 'descanso') return 'Descanso'; if (R.estado === 'fin') return 'Final';
  const e = elP(R), base = (R.parte - 1) * R.dur;
  if (e < R.dur) { const s = Math.floor((base + e) * 60); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  return `${base + R.dur}+${Math.floor(e - R.dur) + 1}'`;
}
function minEvento(R) { if (R.estado !== 'juego') return R.estado === 'antes' ? "0'" : R.estado === 'descanso' ? `${R.dur}'` : `${2 * R.dur}'`;
  const e = elP(R), base = (R.parte - 1) * R.dur; return e < R.dur ? `${Math.floor(base + e) + 1}'` : `${base + R.dur}+${Math.floor(e - R.dur) + 1}'`; }
setInterval(() => { const V = S.vivo; if (!V || !V.rj || S.v !== 'datos') return; document.querySelectorAll('[data-rj]').forEach(x => { x.textContent = txtReloj(V.rj); }); }, 1000);

// ---------- Minutos jugados ----------
function minutos(V) {
  const R = V.rj, T = tLinea(R), m = {}, dentro = {};
  V.once.forEach(x => { if (x) dentro[x] = 0; });
  (V.camb || []).forEach(c => { if (c.sale in dentro) { m[c.sale] = (m[c.sale] || 0) + c.t - dentro[c.sale]; delete dentro[c.sale]; } dentro[c.entra] = c.t; });
  for (const x in dentro) m[x] = (m[x] || 0) + T - dentro[x];
  for (const x in m) m[x] = Math.round(m[x]);
  return m;
}
const posiciones = V => { const a = V.once.slice(); (V.camb || []).forEach(c => { const i = a.indexOf(c.sale); if (i >= 0) a[i] = c.entra; }); return a; };
const enCampo = V => posiciones(V).filter(Boolean);

// ---------- Pantalla previa: formación y once ----------
function cancha(slots, en, sel, accion) {
  let o = '<rect x="4" y="4" width="92" height="122" rx="2" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><line x1="4" y1="65" x2="96" y2="65" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><circle cx="50" cy="65" r="11" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><rect x="28" y="108" width="44" height="18" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><rect x="28" y="4" width="44" height="18" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".7"/>';
  slots.forEach((s, i) => { const [tipo, x, y] = s, m = en[i], gk = tipo === 'POR', on = sel === 's' + i;
    o += `<g data-a="${accion}" data-v="s${i}">${on ? `<circle cx="${x}" cy="${y}" r="9.4" fill="none" stroke="#fff" stroke-width="1.2"/>` : ''}
      <circle cx="${x}" cy="${y}" r="7.2" fill="${m ? (gk ? '#fff' : '#E8403C') : 'rgba(16,28,64,.7)'}" stroke="${m ? '#101c40' : '#b9c3dc'}" stroke-width=".8"${m ? '' : ' stroke-dasharray="2 1.5"'}/>
      <text x="${x}" y="${y + 2.1}" font-size="${m && m.length > 3 ? 4.4 : 5.8}" text-anchor="middle" font-family="Anton" fill="${m ? (gk ? '#101c40' : '#fff') : '#b9c3dc'}">${m ? esc(m.slice(0, 5)) : '+'}</text></g>`; });
  return `<div class="cancha"><svg viewBox="0 0 100 130" role="img" aria-label="Once en el campo">${o}</svg></div>`;
}
PANT.once = function () {
  const O = onceIni(), slots = sisDe()[O.sis], C = convocados(), puestos = O.en.filter(Boolean).length, banco = C.filter(m => !O.en.includes(m));
  if (!C.length) return cab(true) + `<div class="eti">Día de partido</div><h1>Once y <span class="rojo">reloj</span></h1><p class="gris" style="margin-top:10px">Primero añade a tus jugadores en la pestaña «Equipo».</p>`;
  return cab(true) + `<div class="eti">Día de partido · paso 1 de 2</div><h1>Tu <span class="rojo">once</span></h1>
  <div style="margin-top:10px">${Object.keys(sisDe()).map(k => `<button class="mini${O.sis === k ? ' on' : ''}" data-a="onceSis" data-v="${k}">${k}</button>`).join('')}</div>
  ${cancha(slots, O.en, O.sel, 'onceToca')}
  <p class="peq gris" style="text-align:center">${O.sel ? 'Ahora toca a un jugador del banquillo o a otro puesto para cambiarlos.' : 'Toca un puesto y luego a quién pones. Tocar dos puestos los intercambia.'}</p>
  <div class="tarjeta"><div class="eti">Banquillo · ${banco.length}</div><div class="banco">${banco.length ? banco.map(m => `<button class="${O.sel === 'b' + m ? 'on' : ''}" data-a="onceToca" data-v="b${esc(m)}">${esc(m)}</button>`).join('') : '<span class="peq gris">Todos los convocados están en el campo.</span>'}</div></div>
  <div class="tarjeta"><div class="eti">Cada parte dura</div>${[15, 20, 25, 30, 35, 40, 45].map(k => `<button class="mini${O.dur === k ? ' on' : ''}" data-a="onceDur" data-v="${k}">${k} min</button>`).join('')}</div>
  <div class="tarjeta"><div class="eti">Qué datos apuntáis</div>${['eq_facil', 'eq_medio', 'eq_completo'].map(k => `<button class="mini${O.nivel === k ? ' on' : ''}" data-a="onceNivel" data-v="${k}">${DATOS[k].t}</button>`).join('')}<p class="peq gris" style="margin-top:6px">${DATOS[O.nivel].d}</p></div>
  <input id="rivalNom" maxlength="30" placeholder="Rival (opcional)" value="${esc(S.onceRival || '')}" style="width:100%;margin-top:14px;background:var(--marino);border:1.5px solid var(--linea);border-radius:14px;color:#fff;font:inherit;padding:14px">
  <p class="peq gris" style="margin-top:8px">${puestos} de ${slots.length} puestos ocupados${puestos < slots.length ? ' · puedes empezar igual' : ''}. Los convocados salen de la convocatoria.</p>`
  + pie('<button class="btn" data-a="onceEmpezar">Ir al partido</button>');
};

// ---------- Partido en directo: Equipo · Reloj · Datos ----------
const barraVivo = V => `<div class="vtabs"><div class="mr${V.rj.estado === 'juego' ? (V.rj.pausa ? ' pau' : ' on') : ''}" data-rj>${txtReloj(V.rj)}</div>${[['equipo', 'Equipo'], ['reloj', 'Reloj'], ['datos', 'Datos']].map(([k, t]) => `<button class="${V.tab === k ? 'on' : ''}" data-a="vtab" data-v="${k}">${t}</button>`).join('')}</div>`;
function pEquipoVivo(V) {
  const dentro = enCampo(V), fuera = convocados().filter(m => !dentro.includes(m)), mins = minutos(V), sal = V.saleSel;
  return `${sal ? '' : cancha(sisDe()[V.sis], posiciones(V), null, 'saleSlot')}<div class="tarjeta"><div class="eti">${sal ? `Sale ${esc(sal)} · ¿quién entra?` : 'Cambio: toca a quien sale (en el campo o aquí)'}</div>
    <div class="banco">${(sal ? fuera : dentro).map(m => `<button class="${sal ? '' : 'on'}" data-a="${sal ? 'entra' : 'sale'}" data-v="${esc(m)}">${esc(m)}<span class="peq" style="font-family:Inter;opacity:.75"> ${mins[m] || 0}'</span></button>`).join('') || '<span class="peq gris">No queda nadie en el banquillo.</span>'}</div>
    ${sal ? '<button class="mini" data-a="sale" data-v="">Cancelar</button>' : ''}</div>
  ${sal ? '' : `<div class="tarjeta"><div class="eti">Banquillo</div><div class="banco">${fuera.map(m => `<button class="ya" disabled>${esc(m)}<span class="peq" style="font-family:Inter"> ${mins[m] || 0}'</span></button>`).join('') || '<span class="peq gris">Vacío</span>'}</div></div>`}
  <div class="tarjeta"><div class="eti">Cambios · ${(V.camb || []).length}</div>${(V.camb || []).length ? V.camb.map(c => `<div class="cambio"><b>${c.min}</b><span>sale ${esc(c.sale)} · entra <b class="rojo">${esc(c.entra)}</b></span></div>`).join('') + '<button class="mini" data-a="deshacerCambio">Deshacer el último cambio</button>' : '<p class="peq gris">Aún no hay cambios. El número junto a cada uno son los minutos que lleva.</p>'}</div>`;
}
function pRelojVivo(V) {
  const R = V.rj, bt = { antes:['pitaInicio', 'Pitar el inicio'], juego:R.parte === 1 ? ['descanso', 'Descanso'] : ['finalRj', 'Final del partido'], descanso:['segunda', 'Empezar la 2.ª parte'] }[R.estado];
  return `<div class="eti" style="text-align:center;margin-top:10px">${R.estado === 'juego' ? (R.parte === 1 ? '1.ª parte' : '2.ª parte') : R.estado === 'descanso' ? 'Descanso' : 'Antes de empezar'} · ${R.dur} min cada parte</div>
  <div class="rjg" data-rj>${txtReloj(R)}</div>
  ${R.estado === 'juego' ? `<p style="text-align:center"><span class="peq gris">Añadido anunciado</span><br><button class="mini" data-a="anadido" data-v="-1">−</button><b style="font-family:Anton;font-size:26px;margin:0 12px">+${R.add[R.parte] || 0}</b><button class="mini" data-a="anadido" data-v="1">+</button></p>
    <p class="peq gris" style="text-align:center">Al llegar al minuto ${R.parte * R.dur} el reloj sigue contando el añadido (${R.parte * R.dur}+1, +2…).</p>` : ''}
  <div style="text-align:center;margin-top:12px">${R.estado === 'juego' ? `<button class="mini" data-a="pausaRj">${R.pausa ? 'Seguir el reloj' : 'Parar el reloj'}</button>` : ''}</div>
  <p class="peq gris" style="text-align:center;margin-top:10px">${S.eq.modalidad === 'sala' ? 'En fútbol sala se para el reloj con cada interrupción si vuestra liga lo hace así.' : 'En fútbol 7 y 11 el reloj no se para: solo si el árbitro detiene el partido.'}</p>`
  + pie(`<button class="btn" data-a="${bt[0]}">${bt[1]}</button>`);
}
function pFinVivo(V) {
  const m = minutos(V), T = Math.max(1, Math.round(tLinea(V.rj))), L = Object.keys(m).sort((a, b) => convocados().indexOf(a) - convocados().indexOf(b));
  const goles = (V.ev || []).filter(e => ['gf', 'gc', 'gbp', 'gcbp'].includes(e.k));
  return `${goles.length ? `<div class="tarjeta"><div class="eti">Goles</div>${goles.map(e => `<div class="cambio"><b>${e.min}</b><span>${['gf', 'gbp'].includes(e.k) ? 'Gol nuestro' : 'Gol de ellos'}${e.k.includes('bp') ? ' a balón parado' : ''}</span></div>`).join('')}</div>` : ''}
  <div class="tarjeta"><div class="eti">Minutos jugados · de ${T}</div>${L.map(x => `<div class="hbar"><span>${esc(x)}</span><i><u style="width:${Math.round(100 * m[x] / T)}%"></u></i><b>${m[x]}</b></div>`).join('')}
  <p class="peq gris" style="margin-top:8px">Solo lo ves tú. A cada jugador le llegan solo sus minutos.</p></div>
  ${(V.camb || []).length ? `<div class="tarjeta"><div class="eti">Cambios</div>${V.camb.map(c => `<div class="cambio"><b>${c.min}</b><span>sale ${esc(c.sale)} · entra <b class="rojo">${esc(c.entra)}</b></span></div>`).join('')}</div>` : ''}`;
}
const _pDatosOnce = PANT.datos;
PANT.datos = function () {
  const V = S.vivo;
  if (!V || !V.rj) { let h = _pDatosOnce();
    if (!V && S.rama === 'entrenador' && !MODO_AP) h = h.replace('<input id="rivalNom"', `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Nuevo</div><b>Partido con once, reloj y cambios</b><p class="peq gris" style="margin-top:4px">Formación, titulares, reloj con añadido y minutos de cada jugador.</p><button class="mini on" data-a="irOnce" style="margin-top:8px">Preparar el once</button></div><p class="peq gris" style="margin-top:14px">O apunta solo los datos:</p><input id="rivalNom"`);
    return h; }
  if (V.fin) return _pDatosOnce().replace('</h1>', '</h1>' + pFinVivo(V).replace(/^/, ''));
  if (V.tab === 'datos') return barraVivo(V) + _pDatosOnce().replace(/<div class="cab">[\s\S]*?<\/div><\/div>/, '').replace(/<button class="mini on" data-a="parte">[\s\S]*?<\/button>/, '').replace(/<div class="pie">[\s\S]*$/, '')
    .replace(/<div class="tarjeta"><div class="eti">¿Quién\? \(opcional\)<\/div><div>[\s\S]*?<\/div><\/div>/, V.pide ? `<div class="tarjeta"><div class="eti">¿Quién? (opcional)</div><div>${enCampo(V).map(m => `<button class="mini" data-a="quien" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div></div>` : '');
  const cabeza = `<div class="eti">${V.rival ? 'Contra ' + esc(V.rival) : 'Partido'} · <b>${V.c.gf || 0} - ${V.c.gc || 0}</b></div>`;
  return barraVivo(V) + cabeza + (V.tab === 'equipo' ? pEquipoVivo(V) : pRelojVivo(V));
};

Object.assign(ACC, {
  irOnce() { onceIni(); const i = $('#rivalNom'); if (i && i.value.trim()) S.onceRival = i.value.trim(); S.vuelveOnce = S.v; S.v = 'once'; pintar(true); },
  onceSis(v) { const O = S.once, antes = O.en.filter(Boolean), slots = sisDe()[v], gk = antes.find((m, i) => sisDe()[O.sis][O.en.indexOf(m)][0] === 'POR');
    const resto = antes.filter(m => m !== gk); O.sis = v; O.en = slots.map(s => s[0] === 'POR' ? (gk || null) : (resto.shift() || null)); O.sel = null; pintar(); },
  onceToca(v) { const O = S.once, a = O.sel; const y = window.scrollY;
    if (!a) { O.sel = v; return (pintar(), window.scrollTo(0, y)); }
    if (a === v) { O.sel = null; return (pintar(), window.scrollTo(0, y)); }
    const slot = [a, v].find(x => x[0] === 's'), otro = a === slot ? v : a;
    if (!slot) { O.sel = v; return (pintar(), window.scrollTo(0, y)); }                // dos del banquillo: cambia la selección
    const i = +slot.slice(1);
    if (otro[0] === 's') { const j = +otro.slice(1); [O.en[i], O.en[j]] = [O.en[j], O.en[i]]; }
    else O.en[i] = otro.slice(1);
    O.sel = null; pintar(); window.scrollTo(0, y); },
  onceDur(v) { S.once.dur = +v; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  onceNivel(v) { S.once.nivel = v; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  onceEmpezar() { const O = S.once, i = $('#rivalNom'); S.onceRival = (i && i.value.trim()) || ''; S.v = 'datos';
    ACC.empezarPartido(O.nivel); const V = S.vivo; if (!V) return;
    if (S.onceRival) V.rival = S.onceRival;
    Object.assign(V, { rj:{ estado:'antes', parte:1, dur:O.dur, add:{}, f1:0, f2:0 }, once:O.en.slice(), sis:O.sis, camb:[], ev:[], tab:'reloj' }); pintar(true); },
  vtab(v) { S.vivo.tab = v; S.vivo.saleSel = null; pintar(true); },
  pitaInicio() { const V = S.vivo; Object.assign(V.rj, { estado:'juego', parte:1, t0:ahora() }); V.parte = 1; V.iniP = V.rj.t0; V.relevoVisto = 0; pintar(); },
  descanso() { const R = S.vivo.rj; R.f1 = elP(R); R.pausa = null; R.estado = 'descanso'; pintar(); },
  segunda() { const V = S.vivo; Object.assign(V.rj, { estado:'juego', parte:2, t0:ahora(), pausa:null }); V.parte = 2; V.iniP = V.rj.t0; V.relevoVisto = 3; pintar(); },
  finalRj() { const R = S.vivo.rj; R.f2 = elP(R); R.pausa = null; R.estado = 'fin'; ACC.finPartido(); },
  pausaRj() { const R = S.vivo.rj; if (R.pausa) { const d = ahora() - R.pausa; R.t0 += d; S.vivo.iniP += d; R.pausa = null; } else R.pausa = ahora(); pintar(); },
  anadido(v) { const R = S.vivo.rj; R.add[R.parte] = Math.max(0, (R.add[R.parte] || 0) + +v); pintar(); },
  sale(v) { S.vivo.saleSel = v || null; pintar(); },
  saleSlot(v) { const m = posiciones(S.vivo)[+v.slice(1)]; if (m) ACC.sale(m); },
  entra(v) { const V = S.vivo; V.camb.push({ sale:V.saleSel, entra:v, t:tLinea(V.rj), min:minEvento(V.rj) }); V.saleSel = null; pintar(); },
  deshacerCambio() { S.vivo.camb.pop(); pintar(); },
});
const _sumaOnce = ACC.suma, _deshOnce = ACC.deshacer;
ACC.suma = function (v) { const V = S.vivo; if (V && V.rj) V.ev.push({ k:v, min:minEvento(V.rj), t:tLinea(V.rj) }); _sumaOnce.call(ACC, v); };
ACC.deshacer = function () { const V = S.vivo; if (V && V.rj && V.h.length) V.ev.pop(); _deshOnce.call(ACC); };
const _guardarOnce = ACC.guardarPartido;
ACC.guardarPartido = function () { const V = S.vivo; _guardarOnce.call(ACC);
  if (V && V.rj) { Object.assign(S.partidos[S.partidos.length - 1], { min:minutos(V), once:V.once, sis:V.sis, camb:V.camb, ev:V.ev, dur:V.rj.dur }); guardar(); } };
const _atrasOnce = ACC.atras;
ACC.atras = function () { if (S.v === 'once') { S.once.sel = null; S.v = 'datos'; return pintar(true); } _atrasOnce.call(ACC); };
pintar(true);
