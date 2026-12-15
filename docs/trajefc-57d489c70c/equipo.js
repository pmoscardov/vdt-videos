// Traje FC · panel del entrenador, registro de entrenos y asistencia, y ejercicios añadidos (16/12/2026).
// Se carga después de jugador.js.

// ---------- Ejercicios añadidos ----------
INDIVIDUALES.push(
  GK('g_pasillo', 'Posición base y pasos laterales', ['agilidad'], ['casa','pared','campo'], 30, false, 'En un pasillo o cualquier hueco de tres metros. Posición de portero: pies a la anchura de los hombros, rodillas flexionadas, manos delante. Pasos laterales cortos de un lado a otro, sin cruzar los pies, tocando el suelo en cada extremo.', ['Peso en las puntas', 'Sin cruzar los pies', 'Manos siempre delante'], [['c',24,32],['c',76,32],['p',50,32,'A','P'],['a',54,32,72,32,'carrera'],['a',46,36,28,36,'carrera']], '', { cal:true }),
  GK('g_suelo_arriba', 'Del suelo a de pie con el balón', ['caida','blocaje'], ['casa','pared','campo'], 30, false, 'Sobre una alfombra o colchoneta. Túmbate de lado con el balón sujeto contra el suelo, como al acabar una parada. Levántate lo más rápido que puedas sin soltarlo y sin apoyar las manos, y túmbate hacia el otro lado.', ['El balón no se separa de las manos', 'Levántate con las piernas', 'Los dos lados por igual'], [['p',36,40,'A','P'],['b',30,40],['a',40,38,60,24,'carrera'],['p',64,22,'A','P']], ''),
  Object.assign(CAMPO('m_entre_conos', 'Recibe entre conos y devuelve', ['control','pase'], ['pared','campo'], 45, ['medio'], 'Con un ayudante a tres metros. Cuatro conos delante de ti: dos juntos, a un metro, y dos más abiertos, a dos metros, un metro por delante. Tu ayudante te pasa entre los conos de dentro; con el primer toque sacas el balón hacia un lado y le devuelves el pase por el hueco de fuera. Él puede cantar con qué pie o con qué parte del pie.', ['El primer toque saca el balón de debajo de los pies y un poco hacia delante', 'Cuerpo encima del balón', 'Reacciona rápido a la voz'], [['p',20,32,'A',''],['c',34,28],['c',34,36],['c',44,22],['c',44,42],['p',74,32,'B',''],['a',70,32,24,32,'pase'],['a',22,28,40,24,'cond'],['a',42,24,72,28,'pase']]), { ayuda:true, fuente:'ok', src:'FIFA, entrenamiento por posición: mediocentro (12/05/2026)' }),
);
POS.medio.claves = ['Mirar antes de recibir: saber de dónde viene la presión antes de que te llegue el balón.', 'Recibir con el cuerpo abierto y un primer toque que te saque hacia delante.', 'Elegir el pase que rompe una línea y, si no se puede, proteger el balón.'];
POS.medio.srcClaves = 'FIFA, entrenamiento por posición: mediocentro (06/05/2026 y 12/05/2026)';

// ---------- Utilidades de equipo ----------
const proxPartido = () => Object.keys(S.cal).filter(k => S.cal[k] === 'partido' && k >= HOY()).sort()[0];
const faltan = iso => Math.round((D(iso) - D(HOY())) / 864e5);
const entrenos = () => S.diario.filter(d => d.eq);
function resultado(p) { const a = p.c.gf || 0, b = p.c.gc || 0; return a > b ? 'G' : a < b ? 'P' : 'E'; }
function goleadores(ps) { const t = {}; ps.forEach(p => ['gf', 'gbp'].forEach(k => Object.entries((p.q || {})[k] || {}).forEach(([m, n]) => { t[m] = (t[m] || 0) + n; }))); return Object.entries(t).sort((a, b) => b[1] - a[1]); }
function asistencia() { const es = entrenos().filter(d => d.quien), t = {}; S.eq.lista.filter(j => j.mote).forEach(j => { t[j.mote] = 0; }); es.forEach(d => d.quien.forEach(m => { if (m in t) t[m]++; })); return { n:es.length, t }; }

// ---------- Panel del entrenador ----------
function panelEq() {
  alDia();
  const e = S.eq, P = S.plan, hoy = HOY(), ps = S.partidos.filter(x => x.ent), an = ps.length ? analisis(ps, true) : [], es = entrenos(), pp = proxPartido(), gs = goleadores(ps), as = asistencia();
  const media = es.length ? Math.round(100 * es.reduce((a, d) => a + d.n / (d.total || d.n || 1), 0) / es.length) : null;
  const bal = ['G', 'E', 'P'].map(r => ps.filter(p => resultado(p) === r).length), hechoHoy = es.some(d => d.f === hoy);
  const heroe = hayPartido(hoy) ? `<div class="eti rojo">Hoy hay partido</div><h2>Día de partido</h2><p class="gris">Deja el móvil al banquillo y que apunten: con esos datos se ajusta la semana que viene.</p><button class="btn" data-a="tab" data-v="partidos">Apuntar el partido</button><button class="btn sec" style="margin-top:8px" data-a="irConv">Convocatoria y minutos</button>`
    : `<div class="eti rojo">${hechoHoy ? 'Entreno de hoy, apuntado' : 'Próximo entreno'}</div><h2>${NOMBRE_DIA[S.ses] || 'Entreno'} · semana ${S.semana}</h2><p class="gris">${PROBLEMAS[e.problema].t}${e.problema2 && e.problema2 !== e.problema ? ' + ' + PROBLEMAS[e.problema2].t.toLowerCase() : ''} · ${e.dur} minutos · ${P.sesiones[S.ses].length} bloques</p><button class="btn" data-a="tab" data-v="entrenar">Ver el entreno</button>${hechoHoy ? '' : '<button class="btn sec" style="margin-top:8px" data-a="irAsist">Entreno hecho: pasar lista</button>'}`;
  return cab(false) + `<div class="eti" style="margin-top:22px">Hoy · ${fechaTxt(hoy)}</div><h1>${esc(e.nombre)}</h1><p class="chips"><span>${P.arquetipo}</span><span>${MODN[e.modalidad]}</span><span>${P.sistema}</span></p>
  <div class="tarjeta heroe">${heroe}</div>
  ${pp && pp !== hoy ? `<div class="tarjeta aviso2"><b>Próximo partido: ${fechaTxt(pp)}</b><span class="peq gris">${faltan(pp) === 1 ? 'Mañana' : 'Faltan ' + faltan(pp) + ' días'}${S.rival.length ? ' · rival preparado' : ' · cuéntame cómo juega el rival en «Semana»'}</span><button class="mini on" data-a="irConv" style="align-self:flex-start">Preparar convocatoria y minutos</button></div>` : ''}
  <div class="kpi"><div><b>${es.length}</b><span>Entrenos dados</span></div><div><b>${media == null ? '–' : media + '%'}</b><span>Asistencia media</span></div><div><b>${bal.join('-')}</b><span>Ganados · empatados · perdidos</span></div></div>
  ${ps.length ? `<div class="eti sec">Últimos partidos</div><div class="tarjeta"><div class="forma">${ps.slice(-5).map(p => `<div class="${resultado(p)}"><b>${p.c.gf || 0}-${p.c.gc || 0}</b><span>${p.rival ? esc(p.rival) : p.fecha || ''}</span></div>`).join('')}</div>${gs.length ? `<p class="peq gris" style="margin-top:12px">Goles: ${gs.slice(0, 4).map(([m, n]) => `<b style="color:#fff">${esc(m)}</b> ${n}`).join(' · ')}</p>` : ''}</div>` : ''}
  <div class="eti sec">Calendario</div>${calendario()}
  <div class="eti sec">Lo que dicen los datos</div><div class="tarjeta">${an.length ? `<ul>${an.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul>` : `<p class="gris">${e.datos === 'si' ? 'Todavía no hay partidos apuntados. En el primero, el banquillo solo tiene que tocar botones.' : 'Estás en modo sin datos. Si el banquillo apunta los partidos, la app te dice en qué falláis y ajusta los entrenos.'}</p>`}<button class="mini on" data-a="tab" data-v="partidos">${ps.length ? 'Ver todos los datos' : 'Apuntar un partido'}</button></div>
  ${as.n ? `<div class="eti sec">Asistencia · ${as.n} ${as.n === 1 ? 'entreno' : 'entrenos'}</div><div class="tarjeta">${Object.entries(as.t).sort((a, b) => b[1] - a[1]).map(([m, v]) => `<div class="hbar"><span>${esc(m)}</span><i><u style="width:${Math.round(100 * v / as.n)}%"></u></i><b>${v}</b></div>`).join('')}<p class="peq gris" style="margin-top:8px">Solo lo ves tú. Sirve para repartir minutos, no para señalar a nadie.</p></div>` : ''}
  ${es.length ? `<div class="eti sec">Diario de entrenos</div><div class="tarjeta"><ul>${es.slice(-6).reverse().map(d => `<li><b>${fechaTxt(d.f)}</b> · ${d.nombre} · vinieron ${d.n}${d.nota ? ' · ' + { bien:'Salió bien', regular:'Regular', mal:'No salió' }[d.nota] : ''}</li>`).join('')}</ul></div>` : ''}
  <div class="eti sec">Tus prioridades</div><div class="tarjeta"><ol style="margin:0;padding-left:20px">${P.prios.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` + AVISO + tabs('inicio');
}
const _panelYo = PANT.panel;
PANT.panel = function () {
  if (S.rama === 'entrenador') return panelEq();
  const pp = proxPartido(), h = _panelYo();
  return pp && pp !== HOY() && faltan(pp) > 1 ? h.replace('<div class="kpi">', `<div class="tarjeta aviso2"><b>Próximo partido: ${fechaTxt(pp)}</b><span class="peq gris">Faltan ${faltan(pp)} días. La víspera, tu sesión será más corta.</span></div><div class="kpi">`) : h;
};
PANT.asist = function () {
  const js = S.eq.lista.filter(j => j.mote), A = S.asis || (S.asis = { quien:js.map(j => j.mote), n:S.eq.num, nota:null });
  return cab(true) + `<div class="eti">${NOMBRE_DIA[S.ses] || 'Entreno'} · semana ${S.semana}</div><h1>Pasar <span class="rojo">lista</span></h1>
  ${js.length ? `<p class="gris" style="margin-top:8px">Toca a quien <b>no</b> ha venido.</p><div class="lista">${js.map(j => `<button class="${A.quien.includes(j.mote) ? 'on' : ''}" data-a="asisQuien" data-v="${esc(j.mote)}">${esc(j.mote)}</button>`).join('')}</div><p class="peq gris" style="margin-top:10px">Han venido ${A.quien.length} de ${js.length}.</p>`
    : `<p class="gris" style="margin-top:8px">¿Cuántos han venido?</p><div class="num"><button data-a="asisNum" data-v="-1" aria-label="Menos">−</button><b>${A.n}</b><button data-a="asisNum" data-v="1" aria-label="Más">+</button></div>`}
  <div class="tarjeta"><div class="eti">¿Cómo ha salido el entreno?</div>${[['bien', 'Bien'], ['regular', 'Regular'], ['mal', 'No salió']].map(([k, t]) => `<button class="mini ${A.nota === k ? 'on' : ''}" data-a="asisNota" data-v="${k}">${t}</button>`).join('')}</div>` + pie('<button class="btn" data-a="asisGuardar">Guardar entreno</button>');
};
const _atras2 = ACC.atras; ACC.atras = function () { if (S.v === 'asist') { S.v = 'panel'; return pintar(true); } _atras2.call(ACC); };
Object.assign(ACC, {
  irAsist() { S.asis = null; S.v = 'asist'; pintar(true); },
  asisQuien(v) { const q = S.asis.quien, i = q.indexOf(v); if (i >= 0) q.splice(i, 1); else q.push(v); pintar(); },
  asisNum(v) { S.asis.n = Math.max(0, Math.min(40, S.asis.n + +v)); pintar(); },
  asisNota(v) { S.asis.nota = S.asis.nota === v ? null : v; pintar(); },
  asisGuardar() { const js = S.eq.lista.filter(j => j.mote), A = S.asis; S.diario.push({ f:HOY(), eq:true, seg:+S.eq.dur * 60, ids:[], nombre:`${NOMBRE_DIA[S.ses] || 'Entreno'}, semana ${S.semana}`, quien:js.length ? A.quien.slice() : null, n:js.length ? A.quien.length : A.n, total:js.length || S.eq.num, nota:A.nota });
    S.cal[HOY()] = S.cal[HOY()] || 'entreno'; S.ses = (S.ses + 1) % S.plan.sesiones.length; S.abierto = -1; S.asis = null; confeti(); S.v = 'panel'; pintar(true); },
});
