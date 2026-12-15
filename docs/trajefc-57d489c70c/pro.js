// Traje FC · plantilla y ficha de jugador, biblioteca de ejercicios, ajustes, logros y ejercicios por posición (16/12/2026).
// Se carga el último.

// ---------- Ejercicios por posición, adaptados de sesiones de grupo ----------
const ADAPT = (o, ayuda, src) => Object.assign(o, { ayuda, fuente:'media', src:'Adaptado a uno o dos jugadores de: ' + src });
INDIVIDUALES.push(
  ADAPT(CAMPO('n_desmarque_tiro', 'Pide, recibe en carrera y tira', ['tiro','control'], ['campo'], 45, ['delantero'], 'Con un ayudante a unos quince metros y un cono en la frontal que hace de defensor. Arrancas hacia el cono, tu ayudante te la pone por delante, al pie bueno, y con el primer toque sales por dentro o por fuera del cono. El segundo toque ya es el tiro.', ['Arranca cuando tu ayudante levanta la cabeza: ni antes ni después', 'Recibe sin frenarte', 'Dos toques: control y tiro', 'Prueba a tirar con el pie contrario al del control'], [['g',92,22,20],['c',66,32],['p',40,44,'A',''],['p',22,26,'B',''],['a',24,28,58,38,'pase'],['a',42,42,60,38,'carrera'],['a',64,38,90,30,'pase']]), true, 'FIFA, finalización: ofrecerse para recibir y marcar (11/02/2025)'),
  ADAPT(CAMPO('n_separa_gira', 'Sepárate, recibe y tira rápido', ['tiro','regate'], ['campo'], 45, ['delantero'], 'Un cono en la frontal hace de central y tú empiezas pegado a él. Con una carrera corta te separas, tu ayudante te pasa, recibes con el cuerpo abierto y tiras cuanto antes. Alterna un lado y otro.', ['Sepárate con dos pasos rápidos, no con una carrera larga', 'Cuerpo abierto para ver la portería al recibir', 'El primer toque va hacia delante, no hacia un lado'], [['g',92,22,20],['c',70,32],['p',68,36,'A',''],['p',36,32,'B',''],['a',66,38,58,46,'carrera'],['a',39,33,56,46,'pase'],['a',60,46,90,34,'pase']]), true, 'FIFA, ejercicio de finalización: fintar y finalizar (26/11/2024)'),
  ADAPT(CAMPO('n_tres_toques', 'Tres toques y gol', ['tiro','regate'], ['campo','pared'], 40, ['delantero','extremo'], 'Un cono a unos doce metros de la portería (o de una diana en la pared) hace de defensor. Sales conduciendo y tienes tres toques como máximo para superar el cono y tirar. El primero ya tiene que sacar el balón hacia el hueco.', ['El primer toque va al espacio, lejos del defensor', 'Que el balón no se te vaya lejos: siempre a distancia de tiro', 'Cuenta los toques en voz alta'], [['g',92,22,20],['c',62,32],['p',36,32,'A',''],['b',40,32],['a',40,32,58,44,'cond'],['a',60,44,90,36,'pase']]), false, 'FIFA, finalización: del 1 contra 1 al 3 contra 3 (31/12/2024)'),
  ADAPT(CAMPO('e_fuera_dentro', 'Amaga fuera, entra y tira', ['regate','tiro'], ['campo'], 45, ['extremo'], 'Empiezas en la banda con un cono delante, a la altura del área, que hace de lateral. Conduces hacia él, con un toque hacia la banda le llevas fuera y en el siguiente entras hacia dentro para tirar. Si sales por fuera, acaba con un pase raso al segundo palo.', ['El toque hacia fuera es el engaño: que parezca que te vas', 'Al entrar, cambia de ritmo', 'Por dentro, tiro; por fuera, pase atrás'], [['g',92,22,20],['c',66,14],['p',40,10,'A',''],['b',44,10],['a',44,10,62,8,'cond'],['a',64,10,72,26,'cond'],['a',74,28,90,32,'pase']]), false, 'FIFA, ataque contra defensa: superar al defensor en banda (10/12/2024)'),
  ADAPT(CAMPO('e_recibe_encara', 'Recibe en carrera y encara', ['regate','control'], ['campo'], 45, ['extremo','delantero'], 'Tu ayudante te pasa en diagonal mientras corres hacia un cono que hace de defensor. Recibes sin parar, bajas un hombro como si fueras a un lado y con el primer toque sales por el otro.', ['Recibe en movimiento: así llegas con ventaja', 'Baja el hombro antes de tocar', 'El primer toque, lejos del defensor y hacia delante'], [['g',92,22,20],['c',64,34],['p',30,20,'A',''],['p',26,48,'B',''],['a',28,46,50,32,'pase'],['a',32,21,50,30,'carrera'],['a',52,32,66,46,'cond']]), true, 'FIFA, finalización: regatear al defensor y marcar (11/02/2025)'),
  ADAPT(CAMPO('d_a_la_banda', 'Llévale a la banda', ['defensa'], ['campo'], 40, ['defensa'], 'Tu ayudante ataca con balón hacia una portería (o dos conos) y tú defiendes. No vas a quitársela: te colocas de lado, entre él y la portería, y le obligas a irse hacia la banda. Ganas si no puede tirar por dentro.', ['De lado y con las rodillas flexionadas', 'Tápale el camino recto a portería', 'No metas el pie hasta que se le escape el balón'], [['g',92,22,20],['p',50,30,'B',''],['b',54,30],['p',66,34,'A',''],['a',54,30,70,12,'cond'],['a',66,32,74,18,'carrera']]), true, 'FIFA, ataque contra defensa: superar al defensor en banda (10/12/2024)'),
);

// ---------- Plantilla y ficha de jugador ----------
const replan = () => { const p = hacerPlan(S.eq); S.plan = Object.assign(p, { sesiones:S.plan.sesiones, codigo:S.plan.codigo }); };
const numJ = (m, ks) => S.partidos.filter(p => p.ent).reduce((a, p) => a + ks.reduce((b, k) => b + (((p.q || {})[k] || {})[m] || 0), 0), 0);
function puestoDe(m) { const r = S.plan.roles.find(x => x.mote === m); return r ? r : S.plan.suplentes.includes(m) ? { puesto:'Refresco', por:[] } : { puesto:'Sin describir', por:[] }; }
PANT.plantilla = function () {
  const e = S.eq, P = S.plan, as = asistencia(), js = e.lista.map((j, i) => [j, i]).filter(([j]) => j.mote || Object.keys(j.r).length);
  return cab(false) + `<div class="eti" style="margin-top:22px">Plantilla · ${js.length} ${js.length === 1 ? 'jugador' : 'jugadores'}</div><h1>${esc(e.nombre)}</h1><p class="chips"><span>${P.arquetipo}</span><span>${P.sistema}</span></p>
  <div class="tarjeta"><div class="eti">Así jugamos</div>${campo(P.roles)}<button class="mini" data-a="ir" data-v="listoEq">Ver el porqué del sistema</button></div>
  <div class="eti sec">Jugadores</div><div class="tarjeta">${js.length ? js.map(([j, i]) => { const m = j.mote || 'J' + (i + 1), r = puestoDe(m), g = numJ(m, ['gf', 'gbp']);
    return `<button class="fila jfila" data-a="fichaJ" data-v="${i}"><span class="dorsal">${esc(m)}</span><div><b>${r.puesto}</b><p class="peq gris">${Object.keys(j.r).map(k => RASGO[k]).join(' · ') || 'Sin describir'}</p></div><span class="jnum">${as.n ? `<span><b>${as.t[m] || 0}/${as.n}</b><small>entrenos</small></span>` : ''}${g ? `<span><b>${g}</b><small>${g === 1 ? 'gol' : 'goles'}</small></span>` : ''}</span></button>`; }).join('') : '<p class="gris">Todavía no hay jugadores.</p>'}
    <button class="mini on" data-a="nuevoJ">+ Añadir jugador</button></div>
  <p class="peq gris" style="margin-top:12px">Solo dorsal o mote: nada de nombres completos ni fotos.</p>` + tabs('equipo');
};
PANT.fichaJ = function () {
  const i = S.fj, j = S.eq.lista[i], m = j.mote, r = m ? puestoDe(m) : { puesto:'Jugador nuevo', por:[] }, as = asistencia(), g = numJ(m, ['gf', 'gbp']), t = g + numJ(m, ['tf']);
  return cab(true) + `<div class="eti">Ficha de jugador</div><h1>${m ? esc(m) : 'Nuevo'} · <span class="rojo">${r.puesto}</span></h1>
  <input type="text" class="motej" maxlength="12" placeholder="Dorsal o mote" value="${esc(m)}" autocomplete="off">
  ${m ? `<div class="kpi"><div><b>${as.n ? (as.t[m] || 0) + '/' + as.n : '–'}</b><span>Entrenos</span></div><div><b>${g}</b><span>Goles</span></div><div><b>${t}</b><span>Tiros</span></div></div>` : ''}
  <div class="tarjeta"><div class="eti">Cómo es</div><div>${CHIPS.map(([k, x]) => `<button class="mini ${j.r[k] ? 'on' : ''}" data-a="chip" data-v="${i},${k}">${x}</button>`).join('')}</div><p class="peq gris" style="margin-top:10px">Al cambiar esto se recoloca el equipo, pero los entrenos de la semana se quedan como están.</p></div>
  ${m && r.por && r.por.length ? `<div class="tarjeta"><div class="eti">Por qué juega ahí</div><p>${r.por.join(' · ')}</p></div>` : ''}
  ${j.r.nodefiende ? '<div class="tarjeta"><div class="eti">Cómo ayudarle</div><p>No le pidas lo que no hace: ponle una tarea corta y clara al perder el balón (por ejemplo, apretar al que la tiene tres segundos) y felicítale cuando la cumpla.</p></div>' : ''}
  <button class="mini" data-a="quitaJ" style="margin-top:16px">${S.fjSeguro ? '¿Seguro? Toca otra vez para quitarle' : 'Quitar del equipo'}</button>`;
};
// ---------- Biblioteca ----------
const TEMA = { calentamiento:'Calentamientos', pase:'Pase', posesion:'Posesión', salida:'Salida de balón', ataque:'Ataque', ocasiones:'Crear ocasiones', gol:'Gol', contra:'Contraataque', defensa:'Defender', duelo:'Uno contra uno', intensidad:'Intensidad' };
const LUGAR = { casa:'en casa', pared:'con una pared', campo:'en un campo' };
function listaBib() {
  const t = (S.bib || {}).t;
  if (S.rama === 'entrenador') return EJERCICIOS.filter(e => (e.fase === 'calentamiento' || e.fase === 'principal') && (!t || e.tags.includes(t)));
  const pk = PK(S.yo.pos); return INDIVIDUALES.filter(e => (pk === 'portero' ? e.gk || (e.pos || []).includes(pk) : !e.gk && (!e.pos || e.pos.includes(pk))) && (!t || e.foco.includes(t)));
}
PANT.biblio = function () {
  S.bib = S.bib || {}; const ent = S.rama === 'entrenador', temas = ent ? Object.entries(TEMA) : cfg().focos.map(f => [f[0], f[1]]), l = listaBib();
  return cab(false) + `<div class="eti" style="margin-top:22px">Biblioteca</div><h1>Todos los <span class="rojo">ejercicios</span></h1>
  <input type="text" id="buscaEj" placeholder="Buscar: rondo, tiro, portero…" autocomplete="off">
  <div class="temas"><button class="mini ${S.bib.t ? '' : 'on'}" data-a="tema" data-v="">Todos</button>${temas.map(([k, x]) => `<button class="mini ${S.bib.t === k ? 'on' : ''}" data-a="tema" data-v="${k}">${x}</button>`).join('')}</div>
  <p class="peq gris" style="margin-top:12px"><span id="nEj">${l.length}</span> ejercicios${ent ? '' : ' para tu posición'}</p>
  <div>${l.map(e => `<button class="ejfila" data-a="verEj" data-v="${e.id}" data-t="${esc(norm(e.nombre + ' ' + e.desc))}"><b>${e.nombre}</b><span class="peq gris">${ent ? `${e.fase === 'calentamiento' ? 'Calentamiento' : 'Parte principal'} · ${e.min} min · ${TXT_BAL[balNec(e)]}${e.material.filter(m => m !== 'balon_por_jugador').length ? ' · ' + e.material.filter(m => m !== 'balon_por_jugador').map(m => NOMBRE_MAT[m]).join(', ') : ''}` : `${e.seg} s · ${e.lugar.map(x => LUGAR[x]).join(', ')}${e.ayuda ? ' · en pareja' : ''}`}</span></button>`).join('')}</div>` + tabs('biblio');
};
PANT.verEj = function () {
  const e = EJ(S.bib.id), ent = S.rama === 'entrenador', nota = !ent && (e.nota || {})[PK(S.yo.pos)], enRuta = !ent && S.ruta && S.ruta.some(r => r.id === e.id);
  return cab(true) + `<div class="eti">${ent ? (e.fase === 'calentamiento' ? 'Calentamiento' : 'Parte principal') : 'Ejercicio individual'}</div><h1>${e.nombre}</h1>
  <p class="chips">${ent ? `<span>${e.min} minutos</span>${e.material.map(m => `<span>${NOMBRE_MAT[m]}</span>`).join('')}${e.tags.filter(x => TEMA[x] && x !== 'calentamiento').map(x => `<span>${TEMA[x]}</span>`).join('')}` : `<span>${e.seg} segundos por serie</span>${e.lugar.map(x => `<span>${LUGAR[x]}</span>`).join('')}${e.ayuda ? '<span>En pareja</span>' : '<span>Tú solo</span>'}`}</p>
  <p style="margin-top:12px">${e.desc}</p>${dibujo(e.dib)}
  ${nota ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Para ti, que juegas de ${POSN[S.yo.pos].toLowerCase()}</div><p>${nota}</p></div>` : ''}
  <div class="eti" style="margin-top:14px">${ent ? 'Qué corregir' : 'Fíjate en'}</div><ul>${e.corregir.map(c => `<li>${c}</li>`).join('')}</ul>
  ${e.facil ? `<p style="margin-top:10px"><b>Más fácil:</b> ${e.facil}</p>` : ''}${e.dificil ? `<p style="margin-top:6px"><b>Más difícil:</b> ${e.dificil}</p>` : ''}`
  + pie(ent ? '<button class="btn" data-a="usarEj">Meterlo en el próximo entreno</button>' : enRuta ? '<button class="btn sec" data-a="tab" data-v="entrenar">Ya está en tu sesión de hoy</button>' : '<button class="btn" data-a="usarEj">Añadirlo a mi sesión de hoy</button>');
};
// ---------- Ajustes ----------
PANT.ajustes = function () {
  const ent = S.rama === 'entrenador', o = ent ? S.eq : S.yo;
  return cab(true) + `<div class="eti">Ajustes</div><h1>${ent ? 'Mi equipo' : 'Mi perfil'}</h1>
  <div class="tarjeta"><div class="eti">${ent ? 'Nombre del equipo' : 'Cómo te llamamos'}</div><input type="text" id="ajNombre" maxlength="24" value="${esc(o.nombre || '')}" autocomplete="off">${ent ? '' : '<p class="peq gris" style="margin-top:8px">Un mote vale. No hace falta tu nombre completo.</p>'}</div>
  <div class="tarjeta"><div class="eti">${ent ? 'Mi equipo' : 'Mis respuestas'}</div><p class="peq gris">${ent ? `${MODN[o.modalidad]} · ${TXT(o.edad)} · ${o.dias} entrenos de ${o.dur} min · ${TXT_BAL[balHay(o)]}` : `${POSN[o.pos]} · ${MODN[o.modalidad]} · ${o.dias} días por semana · ${o.tiempo} min`}</p><button class="mini" data-a="${ent ? 'requiz' : 'rehacer'}">Cambiar respuestas</button></div>
  <div class="tarjeta"><div class="eti">Datos de los partidos</div><p class="peq gris">${o.datos === 'si' ? 'Activados: lo que apuntéis ajusta los entrenos.' : 'Desactivados: el plan sale solo de lo que nos cuentas.'}</p><button class="mini ${o.datos === 'si' ? 'on' : ''}" data-a="ajDatos">${o.datos === 'si' ? 'Desactivar' : 'Activar'}</button></div>
  <div class="tarjeta"><div class="eti">Plan</div><p>${S.pro ? 'Traje FC Pro (de prueba)' : 'Gratis'}</p>${S.pro ? '' : '<button class="mini on" data-a="pro">Ver qué incluye Pro</button>'}</div>
  <div class="tarjeta"><div class="eti">Tus datos</div><p class="peq gris">Todo se guarda solo en este móvil. No hay cuentas ni se envía nada a ningún sitio. Si borras los datos del navegador, se pierde.</p><button class="mini" data-a="copia">Descargar una copia</button><button class="mini" data-a="borraTodo">${S.borraSeguro ? '¿Seguro? Toca otra vez para borrarlo todo' : 'Borrar todo y empezar de cero'}</button></div>
  <p class="peq gris" style="margin-top:14px">Traje FC · prototipo · versión de diciembre de 2026</p>`;
};
// ---------- Logros del jugador ----------
function mejorRacha() { const f = [...new Set(S.diario.map(x => x.f))].sort(); let m = 0, n = 0, ant = null; f.forEach(d => { n = ant && masDias(ant, 1) === d ? n + 1 : 1; m = Math.max(m, n); ant = d; }); return m; }
function logros() {
  const n = S.diario.length, seg = S.diario.reduce((a, x) => a + x.seg, 0), r = mejorRacha(), ms = Object.entries(S.marcas), sube = ms.some(([id, a]) => a.length > 1 && TESTS[id] && (TESTS[id].menos ? a[a.length - 1].v < a[0].v : a[a.length - 1].v > a[0].v));
  return [['Primera sesión', n >= 1], ['Tres días seguidos', r >= 3], ['Una semana seguida', r >= 7], ['Diez sesiones', n >= 10], ['Una hora entrenada', seg >= 3600], ['Primera marca', ms.some(([, a]) => a.length)], ['Marca mejorada', sube], ['Primer partido apuntado', S.partidos.some(p => !p.ent)]];
}
const _prog = PANT.progreso;
PANT.progreso = function () { const l = logros(), h = _prog(); return h.replace('<div class="eti sec">Mis marcas</div>', `<div class="eti sec">Logros · ${l.filter(x => x[1]).length} de ${l.length}</div><div class="logros">${l.map(([t, ok]) => `<div class="${ok ? 'on' : ''}"><i>${ok ? '★' : '☆'}</i><span>${t}</span></div>`).join('')}</div><div class="eti sec">Mis marcas</div>`); };
// ---------- Enlaces y acciones ----------
const _panel3 = PANT.panel;
PANT.panel = function () { const n = S.rama === 'entrenador' ? EJERCICIOS.filter(e => e.fase === 'calentamiento' || e.fase === 'principal').length : (() => { const b = S.bib; S.bib = {}; const k = listaBib().length; S.bib = b; return k; })(); return _panel3().replace('<p class="aviso">', `<div class="enlaces"><button data-a="tab" data-v="biblio"><b>Biblioteca</b><span>${n} ejercicios</span></button><button data-a="ir" data-v="ajustes"><b>Ajustes</b><span>${S.rama === 'entrenador' ? 'Equipo y datos' : 'Perfil y datos'}</span></button></div><p class="aviso">`); };
const _atras3 = ACC.atras, _tab3 = ACC.tab;
ACC.atras = function () {
  if (S.v === 'fichaJ') { const j = S.eq.lista[S.fj]; if (j && !j.mote && !Object.keys(j.r).length) S.eq.lista.splice(S.fj, 1); S.fjSeguro = false; replan(); S.v = 'plantilla'; return pintar(true); }
  if (S.v === 'verEj') { S.v = 'biblio'; return pintar(true); }
  if (S.v === 'ajustes') { S.borraSeguro = false; S.v = 'panel'; return pintar(true); }
  if (S.v === 'listoEq' && S.desdePanel) { S.v = 'plantilla'; return pintar(true); }
  _atras3.call(ACC);
};
ACC.tab = function (v) { if (v === 'biblio') { prep(); S.bib = S.bib || {}; S.v = 'biblio'; return pintar(true); } if (v === 'equipo') { prep(); S.desdePanel = true; S.v = 'plantilla'; return pintar(true); } _tab3.call(ACC, v); };
Object.assign(ACC, {
  fichaJ(v) { S.fj = +v; S.fjSeguro = false; S.v = 'fichaJ'; pintar(true); },
  nuevoJ() { S.eq.lista.push({ mote:'', r:{} }); S.fj = S.eq.lista.length - 1; S.fjSeguro = false; S.v = 'fichaJ'; pintar(true); },
  quitaJ() { if (!S.fjSeguro) { S.fjSeguro = true; return pintar(); } S.eq.lista.splice(S.fj, 1); S.fjSeguro = false; replan(); S.v = 'plantilla'; pintar(true); },
  tema(v) { S.bib.t = v || null; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  verEj(v) { S.bib.id = v; S.v = 'verEj'; pintar(true); },
  usarEj() { const e = EJ(S.bib.id);
    if (S.rama === 'entrenador') { const s = S.plan.sesiones[S.ses], i = s.findIndex((b, k) => EJ(S.cambios[S.ses + '-' + k] || b.id).fase === e.fase); if (i < 0) return; S.cambios[S.ses + '-' + i] = e.id; S.abierto = i; S.v = 'semana'; return pintar(true); }
    alDia(); if (!S.ruta.some(r => r.id === e.id)) { const fin = S.ruta.length && S.ruta[S.ruta.length - 1].parte === 'Reto del día' ? S.ruta.length - 1 : S.ruta.length; S.ruta.splice(Math.max(S.hechos, fin), 0, { id:e.id, vuelta:1, parte:'Añadido por ti' }); } S.v = 'ruta'; pintar(true); },
  requiz() { S.v = 'quiz'; S.paso = 0; pintar(true); },
  ajDatos() { const o = S.rama === 'entrenador' ? S.eq : S.yo; o.datos = o.datos === 'si' ? 'no' : 'si'; pintar(); },
  copia() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type:'application/json' })); a.download = 'trajefc-copia-' + HOY() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  borraTodo() { if (!S.borraSeguro) { S.borraSeguro = true; return pintar(); } ACC.borrar(); },
});
document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.id === 'buscaEj') { const q = norm(el.value.trim()); let n = 0; document.querySelectorAll('.ejfila').forEach(b => { const ok = !q || b.dataset.t.includes(q); b.hidden = !ok; if (ok) n++; }); const c = document.getElementById('nEj'); if (c) c.textContent = n; }
  else if (el.id === 'ajNombre') { (S.rama === 'entrenador' ? S.eq : S.yo).nombre = el.value; guardar(); }
});
document.addEventListener('change', ev => {
  const el = ev.target; if (!el.classList.contains('motej')) return;
  const j = S.eq.lista[S.fj], viejo = j.mote, nuevo = el.value.trim();
  if (!nuevo || nuevo === viejo || S.eq.lista.some(x => x !== j && x.mote === nuevo)) { el.value = viejo; return; }
  if (viejo) { S.diario.forEach(d => { if (d.quien) d.quien = d.quien.map(m => m === viejo ? nuevo : m); }); S.partidos.forEach(p => Object.values(p.q || {}).forEach(o => { if (viejo in o) { o[nuevo] = o[viejo]; delete o[viejo]; } })); }
  j.mote = nuevo; replan(); pintar();
});
