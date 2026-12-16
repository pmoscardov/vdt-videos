// Entreno de equipo: quién viene hoy y calentamiento con activación (16/12/2026, Pablo). Se carga la última.
// La activación es un BORRADOR de Claude con práctica habitual de calentamiento; pendiente de que la revise un entrenador.
document.head.insertAdjacentHTML('beforeend', `<style>
.hoyv .lista{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.hoyv .lista button{background:var(--marino);border:1.5px solid var(--linea);border-radius:999px;color:#fff;font:700 13px Inter,sans-serif;padding:8px 12px;cursor:pointer}
.hoyv .lista button.fuera{opacity:.45;text-decoration:line-through;border-style:dashed}
.equipos{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.equipos div{background:rgba(0,0,0,.18);border-radius:12px;padding:10px}.equipos b{display:block;margin-bottom:6px}
.activa{background:rgba(232,64,60,.08);border:1px dashed rgba(232,64,60,.5);border-radius:12px;padding:10px 12px;margin-top:12px}
</style>`);

// ---------- Quién viene hoy ----------
// motes() viene de partido.js
function hoyE() { if (!S.hoy || S.hoy.f !== HOY()) S.hoy = { f:HOY(), faltan:[], base:Math.max(+S.eq.num || 0, motes().length), eq:null, cambio:{} }; return S.hoy; }
const sonHoy = () => { const H = hoyE(); return Math.max(0, H.base - H.faltan.length); };
const PREF = () => (PROBLEMAS[S.eq.problema] || { tags:[] }).tags;
// Si hoy sois menos de los que pide un ejercicio, se cambia por otro de la misma parte; si vuelven, se recupera
function ajustaHoy() { const H = hoyE(), N = sonHoy(), s = S.plan.sesiones[S.ses]; if (!s) return [];
  const hechos = [];
  s.forEach((b, i) => { const k = S.ses + '-' + i, orig = H.cambio[k], act = S.cambios[k] || b.id;
    if (orig && EJ(orig).min <= N) { S.cambios[k] = orig === b.id ? undefined : orig; if (!S.cambios[k]) delete S.cambios[k]; delete H.cambio[k]; return; }
    if (EJ(act).min <= N) return;
    const uso = s.map((bb, j) => S.cambios[S.ses + '-' + j] || bb.id), fase = EJ(act).fase;
    const alt = EJERCICIOS.filter(e => e.fase === fase && e.min <= N && !uso.includes(e.id)).sort((a, c) => c.tags.filter(t => PREF().includes(t)).length - a.tags.filter(t => PREF().includes(t)).length)[0];
    if (alt) { if (!H.cambio[k]) H.cambio[k] = act; S.cambios[k] = alt.id; hechos.push(EJ(act).nombre + ' → ' + alt.nombre); } });
  return hechos; }
function cardHoy() { const H = hoyE(), N = sonHoy(), M = motes();
  const camb = Object.keys(H.cambio).filter(k => k.startsWith(S.ses + '-'));
  return `<div class="tarjeta hoyv" style="border-color:var(--rojo)"><div class="eti rojo">¿Quién viene hoy?</div>
    <div style="display:flex;align-items:center;gap:12px;margin-top:4px"><div class="num" style="margin:0"><button data-a="hoyBase" data-v="-1" aria-label="Menos">−</button><b>${N}</b><button data-a="hoyBase" data-v="1" aria-label="Más">+</button></div><span class="gris">${N === 1 ? 'jugador' : 'jugadores'} hoy</span></div>
    ${M.length ? `<p class="peq gris" style="margin-top:10px">Toca a los que <b>faltan</b>:</p><div class="lista">${M.map(m => `<button class="${H.faltan.includes(m) ? 'fuera' : ''}" data-a="hoyFalta" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div>` : ''}
    ${H.faltan.length ? `<p style="margin-top:10px">Hoy faltan: <b>${H.faltan.map(esc).join(', ')}</b>.</p>` : ''}
    ${camb.length ? `<p class="peq" style="margin-top:8px">Ajustado a ${N}: ${camb.map(k => `«${EJ(H.cambio[k]).nombre}» pasa a «${EJ(S.cambios[k]).nombre}»`).join('; ')}.</p>` : ''}
    ${M.length - H.faltan.length >= 4 ? `<button class="mini on" data-a="hacerEquipos" style="margin-top:10px">${H.eq ? 'Hacer otros equipos' : 'Hacer dos equipos igualados'}</button>` : ''}
    ${H.eq ? `<div class="equipos">${H.eq.map((t, i) => `<div><b>${i ? 'Petos' : 'Sin petos'}</b>${t.map(esc).join(', ')}</div>`).join('')}</div>` : ''}</div>`; }
// Equipos igualados: un portero en cada uno y reparto alterno de los demás según sus rasgos
function equipos() { const H = hoyE(), J = S.eq.lista.filter(j => j.mote && !H.faltan.includes(j.mote));
  const val = j => ['rapido', 'tecnico', 'pase', 'gol', 'defiende', 'fuerte', 'resistencia', 'lider'].filter(k => j.r[k]).length - (j.r.nodefiende ? 1 : 0) + Math.random() * .9;
  const por = J.filter(j => j.r.portero), resto = J.filter(j => !j.r.portero).sort((a, b) => val(b) - val(a)), T = [[], []];
  por.forEach((j, i) => T[i % 2].push(j.mote)); resto.forEach((j, i) => T[[0, 1, 1, 0][i % 4] ^ (por.length % 2)].push(j.mote));
  return T; }
Object.assign(ACC, {
  hoyFalta(v) { const H = hoyE(), i = H.faltan.indexOf(v); i >= 0 ? H.faltan.splice(i, 1) : H.faltan.push(v); H.eq = null; ajustaHoy(); const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  hoyBase(v) { const H = hoyE(); H.base = Math.max(H.faltan.length + 2, Math.min(40, H.base + +v)); ajustaHoy(); const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  hacerEquipos() { hoyE().eq = equipos(); const y = window.scrollY; pintar(); window.scrollTo(0, y); },
});
// Pasar lista sale ya con los de hoy
const _irAsistH = ACC.irAsist;
if (_irAsistH) ACC.irAsist = function (v) { _irAsistH.call(ACC, v); if (S.asis && S.hoy && S.hoy.f === HOY()) { S.asis.quien = S.asis.quien.filter(m => !S.hoy.faltan.includes(m)); S.asis.n = sonHoy(); pintar(); } };

// ---------- Calentamiento: primero activación, luego el juego ----------
function activacion() { const ed = S.eq.edad;
  if (ed === '6-9') return { min:4, t:'Activación en forma de juego', l:['Animales: saltar como ranas, andar como cangrejos y botar como canguros.', 'Semáforo: verde corren, amarillo andan, rojo se paran en seco.', 'Al silbato, cambio de dirección y carrera corta.'] };
  if (ed === '10-11' || ed === '12-13') return { min:5, t:'Movilidad y activación', l:['Trote suave con giros de brazos y cadera.', 'Skipping, talones al glúteo y desplazamientos laterales.', 'Abrir y cerrar la cadera andando y zancadas.', '3 aceleraciones cortas y cambios de dirección.'] };
  return { min:7, t:'Movilidad y activación', l:['Trote suave y movilidad de tobillos y cadera.', 'Zancadas con giro de tronco y sentadillas sin peso.', 'Skipping, talones, desplazamientos laterales y hacia atrás.', '3 o 4 aceleraciones progresivas y cambios de dirección.'] }; }
const _semH = PANT.semana;
PANT.semana = function () { let h = _semH(); if (!S.plan || !S.plan.sesiones[S.ses]) return h; const A = activacion(), b0 = S.plan.sesiones[S.ses][0];
  h = h.replace(/(<details class="tarjeta bloque"[^>]*><summary[^]*?<\/summary>)/, `$1<div class="activa"><div class="eti rojo" style="margin:0">Primero · ${A.min} min · ${A.t}</div><ul style="margin:6px 0 0">${A.l.map(x => `<li>${x}</li>`).join('')}</ul><p class="peq gris" style="margin-top:6px">Luego, ${Math.max(4, b0.min - A.min)} min del juego de abajo. Así llegan con el cuerpo listo al ejercicio fuerte.</p></div>`);
  h = h.replace(/(<span class="eti" style="margin:0">)Calentamiento(<\/span>)/, '$1Calentamiento · activación + juego$2');
  return h.replace('<details class="tarjeta bloque"', cardHoy() + '<details class="tarjeta bloque"'); };
// Modo campo: la activación va como primer paso con su tiempo
ACC.campo = function () { const A = activacion(), s = S.plan.sesiones[S.ses];
  const L = s.map((b, i) => { const e = EJ(S.cambios[S.ses + '-' + i] || b.id); return { nombre:e.nombre, seg:(i === 0 ? Math.max(4, b.min - A.min) : b.min) * 60, sub:e.corregir[0] }; });
  L.unshift({ nombre:A.t, seg:A.min * 60, sub:A.l[0] }); abrirCampo(L); };
// Al cambiar de entreno (primero, segundo…), se ajusta a los de hoy
const _sesDiaH = ACC.sesDia; ACC.sesDia = function (v) { _sesDiaH.call(ACC, v); if (S.v === 'semana') { ajustaHoy(); pintar(); } };

// ---------- Cómo lo montas hoy: grupos con nombres, comodín y paso a paso ----------
document.head.insertAdjacentHTML('beforeend', `<style>.monta{border-top:1px solid var(--linea);margin-top:14px;padding-top:12px}.monta ol{margin:6px 0 0;padding-left:20px}.monta li{margin:6px 0}
.grupos{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:8px}.grupos div{background:rgba(0,0,0,.18);border-radius:10px;padding:8px 10px;font-size:14px}.grupos b{display:block;font-size:12px;color:var(--gris);text-transform:uppercase;letter-spacing:.06em}
.comodin{border-left:3px solid var(--rojo);padding:6px 10px;margin-top:8px;background:rgba(232,64,60,.08);border-radius:0 10px 10px 0}</style>`);
// Línea de cada jugador: la del plan (portero, defensa, medio, ataque) o, si no tiene puesto, sus rasgos
function linea(m) { const r = (S.plan.roles || []).find(x => x.mote === m), j = S.eq.lista.find(x => x.mote === m) || { r:{} };
  if (r) return { POR:'POR', DFC:'DEF', LAT:'DEF', MC:'MED', BAN:'ATA', DC:'ATA' }[r.tipo] || 'MED';
  return j.r.portero ? 'POR' : j.r.defiende ? 'DEF' : j.r.gol || j.r.rapido ? 'ATA' : 'MED'; }
const rasgos = m => (S.eq.lista.find(x => x.mote === m) || { r:{} }).r;
const presentes = () => motes().filter(m => !hoyE().faltan.includes(m));
function azar(sem) { let x = 0; for (const c of sem) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296); }
// Reparte en k equipos igualados: cada línea por turnos, con orden en serpiente
function igualar(js, k, rnd) { const T = Array.from({ length:k }, () => []), orden = ['DEF', 'ATA', 'MED', 'POR']; let t = 0, dir = 1;
  orden.forEach(l => js.filter(m => linea(m) === l).sort(() => rnd() - .5).forEach(m => { T[t].push(m); t += dir; if (t === k || t < 0) { dir = -dir; t += dir; } }));
  return T; }
const DEFENSIVO = e => e.tags.some(t => ['defensa', 'contra', 'intensidad', 'duelo', 'presion'].includes(t));
// Formato del ejercicio: «N contra M» en el nombre; si no, lo que se ve en el dibujo
function formato(e) { const m = e.nombre.match(/(\d+) contra (\d+)/), c = { A:0, B:0, C:0 }; let P = 0;
  e.dib.forEach(p => { if (p[0] === 'p') { c[p[3]] = (c[p[3]] || 0) + 1; if (p[4] === 'P') P++; } });
  if (/parejas/i.test(e.nombre + e.desc) && !m) return { tipo:'grupos', k:2, P };
  if (m) { const a = +m[1], b = +m[2]; return a === b ? { tipo:a >= 5 ? 'partido' : 'equipos', n:a, P } : { tipo:'asim', a:Math.max(a, b), b:Math.min(a, b), P }; }
  if (e.fase === 'partido' || (c.A >= 5 && c.B >= 5)) return { tipo:'partido', n:c.A, P, tres:c.C >= 3 || /tres equipos/i.test(e.nombre) };
  if (c.A && c.B && c.A !== c.B) return { tipo:'asim', a:Math.max(c.A, c.B), b:Math.min(c.A, c.B), P };
  if (c.A && c.B) return { tipo:'equipos', n:c.A, P };
  return { tipo:'grupos', k:Math.max(2, Math.min(6, c.A || 4)), P }; }
// El comodín: en ejercicios de defensa nunca el que no defiende (le toca defender); en ataque, el creativo
function comodin(js, e) { const def = DEFENSIVO(e), nod = js.filter(m => rasgos(m).nodefiende);
  const cand = js.filter(m => linea(m) !== 'POR' && !(def && rasgos(m).nodefiende)).sort((a, b) => {
    const v = m => (rasgos(m).pase ? 2 : 0) + (rasgos(m).tecnico ? 1 : 0) + (!def && rasgos(m).nodefiende ? 2 : 0) + (linea(m) === 'MED' ? 1 : 0); return v(b) - v(a); });
  const c = cand[0]; if (!c) return null;
  const pq = def ? `buen pase y aquí toca defender${nod.length ? `: ${nod.map(esc).join(' y ')} no ${nod.length > 1 ? 'son' : 'es'} comodín porque le${nod.length > 1 ? 's' : ''} cuesta bajar, y así lo trabaja${nod.length > 1 ? 'n' : ''}` : ''}` : rasgos(c).nodefiende ? 'es el que más crea y el que menos defiende: aquí suma sin descompensar' : 'el que mejor reparte el balón';
  return { m:c, pq }; }
const lst = a => a.map(esc).join(', ');
function montaje(i) { const k = S.ses + '-' + i, b = S.plan.sesiones[S.ses][i], e = EJ(S.cambios[k] || b.id), F = formato(e), M = presentes(), N = M.length ? M.length : sonHoy();
  const H = hoyE(); H.seed = H.seed || {}; const rnd = azar(HOY() + e.id + (H.seed[k] || 0)), nombres = M.length > 0;
  let js = M.slice(), por = [], grupos = [], com = null, nota = '', rota = '';
  if (F.P && nombres) { por = js.filter(m => linea(m) === 'POR').slice(0, F.P); js = js.filter(m => !por.includes(m)); }
  const n = js.length || N;
  if (F.tipo === 'partido') { const k2 = F.tres ? 3 : 2;
    if (nombres && n % k2) { com = comodin(js, e); if (com) js = js.filter(m => m !== com.m); }
    grupos = nombres ? igualar(js, k2, rnd).map((t, x) => [['Sin petos', 'Petos', 'Tercer equipo'][x], t]) : [];
    nota = `${k2} equipos de ${Math.floor(n / k2)}${n % k2 ? (nombres ? ' y un comodín' : ` (sobra${n % k2 > 1 ? 'n' : ''} ${n % k2}: comodín)`) : ''}.`;
    rota = F.tres ? 'Juegan dos equipos y el tercero espera; el que encaja, sale.' : `A mitad del bloque (${Math.round(b.min / 2)} min), cambiad a los porteros y beben agua.`; }
  else if (F.tipo === 'equipos') { const T = Math.floor(n / F.n), r = n % F.n, campos = Math.floor(T / 2);
    if (nombres) { let pool = js.slice(); if (r === 1) { com = comodin(pool, e); if (com) pool = pool.filter(m => m !== com.m); }
      grupos = igualar(pool, Math.max(1, T), rnd).map((t, x) => [`Equipo ${x + 1}`, t]); }
    nota = `${T} equipos de ${F.n}${r === 1 ? ' y un comodín' : r > 1 ? `; ${r === 2 ? 'los 2 que sobran entran en dos equipos (de ' + (F.n + 1) + ')' : 'los que sobran se reparten'}` : ''}: ${campos} ${campos === 1 ? 'campo' : 'campos'} a la vez${T % 2 ? ' y un equipo descansa' : ''}.`;
    rota = T % 2 ? 'Cada 3 minutos, el que pierde sale y entra el que descansaba.' : 'Cada 3 minutos, cambiad de rival.'; }
  else if (F.tipo === 'asim') { const u = F.a + F.b, G = Math.max(1, Math.floor(n / u)), r = n - G * u, def = DEFENSIVO(e);
    if (nombres) { const peso = m => ({ DEF:0, MED:1, ATA:2, POR:3 }[linea(m)] - (def && rasgos(m).nodefiende ? 3 : 0) + rnd() * .5), orden = js.slice().sort((x, y) => peso(x) - peso(y));
      const dfs = orden.slice(0, G * F.b), ats = orden.slice(G * F.b).sort((x, y) => peso(y) - peso(x)), sob = ats.splice(G * F.a);
      grupos = Array.from({ length:G }, (_, g) => [`Grupo ${g + 1}`, ats.slice(g * F.a, (g + 1) * F.a).map(esc).join(', ') + ` <span class="gris">contra</span> ${dfs.slice(g * F.b, (g + 1) * F.b).map(esc).join(', ')}`]);
      if (sob.length) grupos.push(['Entran rotando', sob.map(esc).join(', ')]); }
    nota = `${G} ${G === 1 ? 'grupo' : 'grupos'} de ${F.a} contra ${F.b}${r > 0 ? `; ${r === 1 ? 'el que sobra entra' : `los ${r} que sobran entran`} en el primer cambio` : ''}. Defienden ${def ? 'los defensas y quien más tiene que aprender a defender' : 'los defensas'}; atacan delanteros y extremos.`;
    rota = `Cada ${Math.max(2, Math.round(b.min / 3))} minutos, los defensores pasan a atacar y entran otros a defender.`; }
  else { const g = F.k, G = Math.floor(n / g), r = n % g;
    if (nombres) { const T = igualar(js, Math.max(1, G), rnd); grupos = T.map((t, x) => [g === 2 ? `Pareja ${x + 1}` : `Grupo ${x + 1}`, t]); }
    nota = g === 2 ? `${G} parejas${r ? ' y un trío (el que sobra se une a una pareja y rotan)' : ''}.` : `${G} grupos de ${g}${r ? `; ${r === 1 ? 'el que sobra' : 'los que sobran'} se suma${r > 1 ? 'n' : ''} a un grupo` : ''}.`;
    rota = 'Cambiad las parejas o los grupos a mitad del bloque.'; }
  const mat = e.material.filter(x => x !== 'balon_por_jugador').map(x => NOMBRE_MAT[x]).filter(Boolean);
  return `<div class="monta"><div class="eti rojo" style="margin:0">Cómo lo montas hoy · ${N} jugadores</div><ol>
    <li><b>Monta la zona</b> como en el dibujo${mat.length ? ` con ${mat.join(', ')}` : ''}. Hazlo antes de que lleguen o durante el ejercicio anterior.</li>
    <li><b>Haz los grupos:</b> ${nota}${por.length ? ` ${por.length > 1 ? 'Porteros' : 'Portero'}: ${lst(por)}.` : ''}${F.P && nombres && por.length < F.P ? (por.length ? ' Falta otro portero: en la otra portería, uno de campo que rote cada 3 minutos.' : ' No tenéis portero: rotad uno cada 3 minutos.') : ''}
      ${grupos.length ? `<div class="grupos">${grupos.map(([t, g]) => `<div><b>${t}</b>${Array.isArray(g) ? lst(g) : g}</div>`).join('')}</div>` : !nombres ? '<p class="peq gris">Pon los nombres de tus jugadores en «Equipo» y te salen los grupos ya hechos.</p>' : ''}
      ${com ? `<div class="comodin"><b>Comodín: ${esc(com.m)}</b> · juega siempre con el que tiene el balón. Por qué: ${com.pq}.</div>` : ''}
      ${grupos.length ? `<button class="mini" data-a="otrosGrupos" data-v="${k}" style="margin-top:8px">Otros grupos</button>` : ''}</li>
    <li><b>Explícalo en 30 segundos:</b> ${e.desc.split(/(?<=\.)\s/)[0]}</li>
    <li><b>Rota:</b> ${rota}</li>
    <li><b>Fíjate en:</b> ${e.corregir.slice(0, 2).join('; ').toLowerCase()}.</li></ol></div>`; }
ACC.otrosGrupos = function (v) { const H = hoyE(); H.seed = H.seed || {}; H.seed[v] = (H.seed[v] || 0) + 1; const y = window.scrollY; pintar(); window.scrollTo(0, y); };
// «Hacer dos equipos» usa el mismo reparto por líneas
equipos = () => igualar(presentes(), 2, azar(HOY() + Math.random()));
const _semM2 = PANT.semana;
PANT.semana = function () { const h = _semM2(); if (!S.plan || !S.plan.sesiones[S.ses]) return h; let i = 0;
  return h.split('<details class="tarjeta bloque"').map((seg, x) => { if (!x) return seg; const j = i++;
    return '<details class="tarjeta bloque"' + seg.replace('<div class="eti" style="margin-top:14px">Qué corregir</div>', montaje(j) + '<div class="eti" style="margin-top:14px">Qué corregir</div>'); }).join(''); };
pintar();
