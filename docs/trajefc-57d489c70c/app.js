// Prototipo navegable. Sin cuentas, sin pagos y sin IA: el «motor» son reglas sencillas que imitan lo que hará la IA.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const EJ = id => EJERCICIOS.find(e => e.id === id) || INDIVIDUALES.find(e => e.id === id);

const VACIO = () => ({ v:'inicio', rama:null, paso:0,
  eq:{ nombre:'', modalidad:null, edad:null, num:12, dias:null, dur:null, espacio:null, material:[], balones:null, jugadores:'', lista:[], modoJug:'fichas', problema:null },
  yo:{ nombre:'', modalidad:null, pos:null, nivel:null, foco:null, tiempo:null, lugar:null },
  plan:null, ruta:null, hechos:0, ses:0, abierto:-1, cambios:{}, nivelEj:{}, ej:0, pro:false, vuelve:'inicio', post:{}, pasoPartido:null, semana:1, notaSemana:'', rival:[], partidos:[], vivo:null });
let S = VACIO();
try { const g = JSON.parse(localStorage.getItem('proto_app6') || 'null'); if (g && g.v) S = Object.assign(VACIO(), g); } catch (e) {}
const guardar = () => { try { localStorage.setItem('proto_app6', JSON.stringify(S)); } catch (e) {} };

const PASOS = {
  entrenador:[
    { k:'nombre', t:'texto', q:'¿Cómo se llama tu equipo?', ph:'Por ejemplo: Alevín B' },
    { k:'modalidad', t:'uno', q:'¿A qué jugáis?', ops:[['sala','Fútbol sala'],['f7','Fútbol 7'],['f11','Fútbol 11']] },
    { k:'edad', t:'uno', q:'¿Qué edad tienen?', ops:[['6-9','6 a 9 años'],['10-11','10 y 11 años'],['12-13','12 y 13 años'],['14-18','14 a 18 años'],['adultos','Adultos']] },
    { k:'num', t:'num', q:'¿Cuántos suelen venir a entrenar?', min:5, max:25 },
    { k:'dias', t:'uno', q:'¿Cuántos días entrenáis a la semana?', ops:[['1','Un día'],['2','Dos días'],['3','Tres días'],['4','Cuatro días'],['5','Cinco días']] },
    { k:'dur', t:'uno', q:'¿Cuánto dura cada entreno?', ops:[['45','45 minutos'],['60','60 minutos'],['75','75 minutos'],['90','90 minutos'],['120','2 horas']] },
    { k:'espacio', t:'uno', q:'¿Cuánto espacio tenéis para entrenar?', ops:() => S.eq.modalidad === 'sala' ? [['pista','Pista entera'],['mediapista','Media pista','Lo normal cuando se comparte con otro equipo'],['tercio','Un tercio de pista o menos'],['patio','Patio o espacio pequeño']] : [['entero','Campo entero'],['medio','Medio campo'],['cuarto','Un cuarto de campo','Lo normal cuando se comparte con otros equipos'],['pista','Pista de fútbol sala entera'],['mediapista','Media pista de fútbol sala'],['patio','Patio o espacio pequeño']] },
    { k:'material', t:'multi', q:'¿Qué material tienes?', sub:'Marca todo lo que haya. Si falta algo, te digo con qué sustituirlo.', ops:[['conos','Conos'],['petos','Petos'],['porteria','Portería grande'],['miniporterias','Miniporterías'],['picas','Picas'],['aros','Aros'],['escalera','Escalera de coordinación'],['vallas','Vallas pequeñas'],['pared','Pared o rebotador']] },
    { k:'balones', t:'uno', q:'¿Cuántos balones tenéis para entrenar?', sub:'Hay ejercicios que piden un balón por jugador y otros que van con uno solo.', ops:[['pocos','Pocos','De uno a tres, o uno por grupo'],['mitad','Uno por cada dos jugadores'],['todos','Uno por jugador o más']] },
    { k:'lista', t:'fichas', q:'¿Cómo son tus jugadores?', sub:'Pon el dorsal o el mote y toca lo que le define. No hace falta rellenarlos todos.' },
    { k:'problema', t:'dos', q:'¿Qué es lo que más os cuesta ahora?', sub:'Puedes elegir hasta dos. El primero que toques es el principal.', ops:Object.entries(PROBLEMAS).map(([k, v]) => [k, v.t]) },
    { k:'datos', t:'uno', q:'¿Vais a apuntar datos en los partidos?', ops:[['si','Sí, el banquillo apunta','Los entrenos se ajustan solos a lo que pase en los partidos'],['no','De momento no','El plan sale de lo que tú nos cuentas. Puedes activarlo cuando quieras']] },
  ],
  jugador:[
    { k:'nombre', t:'texto', q:'¿Cómo te llamas?', ph:'Tu nombre o tu mote' },
    { k:'modalidad', t:'uno', q:'¿A qué fútbol juegas?', ops:[['sala','Fútbol sala'],['f7','Fútbol 7'],['f11','Fútbol 11']] },
    { k:'pos', t:'uno', q:'¿De qué juegas?', ops:() => S.yo.modalidad === 'sala' ? [['portero','Portero'],['cierre','Cierre'],['ala','Ala'],['pivot','Pívot']] : [['portero','Portero'],['defensa','Defensa'],['medio','Centrocampista'],['extremo','Extremo'],['delantero','Delantero']] },
    { k:'nivel', t:'uno', q:'¿Cuál es tu nivel?', ops:[['empiezo','Estoy empezando'],['equipo','Juego en un equipo'],['serio','Compito en serio']] },
    { k:'foco', t:'uno', q:'¿Qué quieres mejorar primero?', ops:[['control','El control'],['pase','El pase'],['regate','El regate'],['tiro','El tiro'],['defensa','Defender']] },
    { k:'tiempo', t:'uno', q:'¿Cuánto tiempo tienes al día?', sub:'Lo que puedas casi todos los días. Si un día tienes más, lo cambias en tu panel.', ops:[['10','10 minutos','Lo justo para no perder el toque'],['15','15 minutos'],['20','20 minutos'],['30','30 minutos'],['45','45 minutos'],['60','1 hora','Sesión larga: más ejercicios y más series']] },
    { k:'lugar', t:'uno', q:'¿Dónde vas a entrenar?', ops:[['casa','En casa','Poco espacio y sin pared'],['pared','En un patio o una calle con pared'],['campo','En un parque o un campo']] },
    { k:'datos', t:'uno', q:'¿Alguien puede apuntar tus datos en los partidos?', ops:[['si','Sí, mi padre, mi madre o un amigo','Tu ruta cambia según en qué falles de verdad'],['no','De momento no','Tu ruta sale de lo que tú nos cuentas. Puedes activarlo cuando quieras']] },
  ],
};
const EJEMPLO = {
  sala:'1: portero, manda mucho\n4: fuerte, defiende bien\n7: zurdo, muy rápido, regate\n8: buen pase, aguanta todo el partido\n9: tiene gol, fuerte\n10: técnico, bajito, no defiende',
  f7:'1: portero, alto, manda mucho\n4: central fuerte pero lento\n5: defiende bien y es rápido\n3: zurdo, defiende, aguanta todo el partido\n8: buen pase, organiza el juego\n7: zurdo, muy rápido, no defiende\n9: tiene gol, remata todo',
  f11:'1: portero, alto, manda mucho\n2: rápido, defiende, aguanta todo el partido\n4: central fuerte pero lento\n5: central alto, defiende bien\n3: zurdo, defiende, rápido\n6: buen pase, organiza el juego\n8: aguanta todo el partido, roba mucho\n10: técnico, buen pase, bajito\n7: muy rápido, regate, no defiende\n11: zurdo, rápido, tiene gol\n9: tiene gol, fuerte, remata todo',
};
const TXT = k => ({ sala:'Fútbol sala', entero:'Campo entero', medio_campo:'Medio campo', cuarto:'Un cuarto de campo', pista:'Pista de fútbol sala', mediapista:'Media pista de sala', tercio:'Un tercio de pista', patio:'Patio o espacio pequeño', cierre:'Cierre', ala:'Ala', pivot:'Pívot', f7:'Fútbol 7', f11:'Fútbol 11', '6-9':'6 a 9 años', '10-11':'10 y 11 años', '12-13':'12 y 13 años', '14-18':'14 a 18 años', adultos:'Adultos',
  portero:'Portero', defensa:'Defensa', medio:'Centrocampista', extremo:'Extremo', delantero:'Delantero', empiezo:'Empezando', equipo:'Juega en un equipo', serio:'Compite en serio',
  casa:'En casa', pared:'Patio con pared', campo:'Parque o campo', control:'el control', pase:'el pase', regate:'el regate', tiro:'el tiro' }[k] || k);
// Ficha corta (16/12/2026): 6 rasgos a la vista y el resto en «Más rasgos»
const CHIPS_1 = ['portero', 'rapido', 'tecnico', 'pase', 'gol', 'defiende'];
function chipsJ(i, j) { const mas = (S.masChips || []).includes(i), vis = CHIPS.filter(([k]) => mas || CHIPS_1.includes(k) || j.r[k]);
  return vis.map(([k, t]) => `<button class="mini ${j.r[k] ? 'on' : ''}" data-a="chip" data-v="${i},${k}">${t}</button>`).join('') + (mas ? '' : `<button class="mini" style="border-style:dashed" data-a="masChips" data-v="${i}">+ Más rasgos</button>`); }
const CHIPS = [['portero','Portero'],['defiende','Defiende bien'],['nodefiende','No defiende'],['rapido','Rápido'],['lento','Lento'],['fuerte','Fuerte'],['alto','Alto'],['bajo','Bajito'],['tecnico','Técnico'],['pase','Buen pase'],['gol','Tiene gol'],['zurdo','Zurdo'],['lider','Manda'],['resistencia','Aguanta']];
const CONTRARIO = { rapido:'lento', lento:'rapido', defiende:'nodefiende', nodefiende:'defiende', alto:'bajo', bajo:'alto' };
const TAM = { sala:5, f7:7, f11:11 };
const CONSEJO_ESPACIO = {
  entero:'Con campo entero, monta dos ejercicios a la vez y divide al grupo: menos colas.',
  medio:'Con medio campo, usa una mitad para el ejercicio y deja el siguiente ya montado en la otra.',
  cuarto:'Con un cuarto de campo, ejercicios en espacio reducido y partidos de 3 contra 3 o 4 contra 4 por turnos.',
  pista:'En pista, grupos pequeños y rotaciones cortas: que nadie esté parado más de un minuto.',
  mediapista:'En media pista, un ejercicio montado a lo ancho y grupos de 3 contra 3 o 4 contra 4: que nadie esté parado más de un minuto.',
  tercio:'Con tan poco espacio, juegos de 2 contra 2 o 3 contra 3 y porterías pequeñas; si sois muchos, haced dos grupos que roten.',
  patio:'En un patio o espacio pequeño, porterías de conos, grupos pequeños y rotaciones cortas.',
};
const SUSTITUTO = { conos:'botellas o mochilas', petos:'camisetas de dos colores', porteria:'dos conos como portería', balon_por_jugador:'un balón cada dos, por parejas' };
// Balones que pide cada ejercicio: por defecto pocos; los marcados con «un balón por jugador», todos; estos, a mano.
const BAL_EJ = { c_guia:'mitad', c_relevos_color:'pocos', calma:'mitad', c_puerta:'mitad', c_aereos:'mitad', p_duelo_tiros:'mitad', c_golf:'todos', p_2v1_5balones:'mitad', c_circuito4:'mitad', c_mundialito:'pocos' };
const NIV_BAL = { pocos:0, mitad:1, todos:2 }, TXT_BAL = { pocos:'pocos balones', mitad:'un balón cada dos', todos:'un balón por jugador' };
const balNec = e => BAL_EJ[e.id] || (e.material.includes('balon_por_jugador') ? 'todos' : 'pocos');
const balHay = eq => eq.balones || (eq.material.includes('balon_por_jugador') ? 'todos' : 'mitad');
const balOk = (e, eq) => NIV_BAL[balNec(e)] <= NIV_BAL[balHay(eq)];
const tieneMat = (eq, m) => m === 'balon_por_jugador' || eq.material.includes(m);
const NOMBRE_MAT = { conos:'conos', petos:'petos', porteria:'portería', balon_por_jugador:'un balón por jugador' };

// ---------- Motor: de la descripción al plan ----------
const PATRON = {
  nodefiende:/no (defiende|baja|ayuda|marca)/, portero:/(porter|arquer|guardamet)/, rapido:/(rapid|veloz|velocidad)/, lento:/(lent|pesad)/, zurdo:/zurd/,
  alto:/\balt[oa]\b/, bajo:/(bajit|pequen|\bbaj[oa]\b)/, fuerte:/(fuerte|potente|grande|fisic)/, tecnico:/(tecnic|regate|habil|calidad|buen pie|control)/,
  pase:/(pase|vision|reparte|organiza|toca bien)/, gol:/(gol|remat|definic|chut|dispar|pegada)/, lider:/(lider|capitan|habla|manda|ordena)/,
  resistencia:/(aguanta|resisten|incansable|corre mucho|trabajador|fondo)/, defiende:/(defien|defens|central|roba|corta|marca bien)/,
};
function leerJugadores(txt) {
  return txt.split(/\n|;/).map(l => l.trim()).filter(Boolean).map((l, i) => {
    let mote = '', d = l, m;
    if ((m = l.match(/^(?:el|la)?\s*(\d{1,2})\b[\s:,.\-–]*(?:es\s+)?(.*)$/i))) { mote = m[1]; d = m[2] || l; }
    else if ((m = l.match(/^([^:\-–]{1,16}?)\s*[:\-–]\s*(.+)$/))) { mote = m[1].trim(); d = m[2]; }
    else if ((m = l.match(/^(\S{1,14})\s+es\s+(.+)$/i))) { mote = m[1]; d = m[2]; }
    if (!mote) mote = 'J' + (i + 1);
    const n = norm(d), r = {};
    for (const k in PATRON) if (PATRON[k].test(n)) r[k] = 1;
    if (r.nodefiende) delete r.defiende;
    return { mote, desc:d, r };
  });
}
function puntuar(s, j) {
  const [tipo, , , lado] = s; let p = 0;
  for (const k in QUIERE[tipo]) if (j.r[k]) p += QUIERE[tipo][k];
  if (tipo !== 'POR' && j.r.portero) p -= 10;
  if (tipo !== 'POR' && lado === 'izq' && j.r.zurdo) p += 2;
  if (tipo !== 'POR' && lado === 'der' && j.r.zurdo) p -= 1;
  if ((tipo === 'BAN' || tipo === 'LAT') && j.r.lento) p -= 2;
  return p;
}
function elegirSistema(eq, js) {
  // Prueba todos los sistemas de la modalidad y se queda con el que mejor encaja con la plantilla descrita
  const c = k => js.filter(j => j.r[k]).length, p = eq.problema, atras = p === 'goles_contra' || p === 'contra';
  const defLento = js.some(j => j.r.lento && (j.r.defiende || j.r.fuerte));
  let mejor = null;
  for (const [nombre, slots] of Object.entries(SISTEMAS[eq.modalidad])) {
    let nota = asignar(slots, js).roles.reduce((t, r) => t + (r.nota || 0), 0);
    if ((atras || defLento) && /^(3|5)/.test(nombre)) nota += 3;
    if (p === 'salida' && /^(2-3|4-3)/.test(nombre)) nota += 2;
    if (!mejor || nota > mejor[1]) mejor = [nombre, nota];
  }
  const porque = {
    '1-2-1':'El rombo: un cierre que ordena, dos alas y un pívot de referencia. Es el más equilibrado en sala.',
    '2-2':'Dos atrás y dos arriba: fácil de entender y bueno para presionar por parejas.',
    '3-1':defLento || atras ? 'Tres atrás para estar siempre protegidos y un pívot fijo arriba que aguanta el balón.' : 'Tres atrás que mueven el balón y un pívot fijo arriba.',
    '3-2-1':defLento ? 'Tienes un central lento: con tres atrás siempre tiene cerca a un compañero que le cubre.' : atras ? 'Tres atrás para no quedar en inferioridad cuando perdéis el balón.' : 'Es el sistema más equilibrado en fútbol 7: tres atrás, dos en el medio y una referencia arriba.',
    '2-3-1':'Tienes jugadores para las bandas y buen pie en el medio: tres en el centro del campo para tener el balón y las dos bandas abiertas.',
    '3-1-2':c('gol') >= 2 ? 'Tienes dos jugadores con gol: mejor los dos arriba, con tres atrás que les guarden la espalda.' : 'Dos puntas arriba para fijar a la defensa rival, con tres atrás que guardan la espalda.',
    '4-4-2':c('gol') >= 2 ? 'Tienes dos jugadores con gol: juntos arriba se ayudan y fijan a los centrales rivales.' : 'Dos líneas de cuatro, fáciles de entender, y dos puntas que se ayudan.',
    '4-3-3':'Tres en el medio para mandar con el balón y dos extremos que abren el campo.',
    '5-3-2':defLento ? 'Con centrales lentos, un tercer central da cobertura y los carrileros dan la anchura.' : 'Tres centrales para proteger el área y dos carrileros que dan la anchura.',
  }[mejor[0]];
  return [mejor[0], porque];
}
function asignar(slots, js) {
  const pares = [];
  slots.forEach((s, si) => js.forEach((j, ji) => pares.push([puntuar(s, j), si, ji])));
  pares.sort((a, b) => b[0] - a[0]);
  const de = {}, usado = {};
  for (const [p, si, ji] of pares) { if (si in de || usado[ji]) continue; de[si] = { j:js[ji], p }; usado[ji] = 1; }
  const roles = slots.map((s, si) => {
    const [tipo, x, y, lado] = s, a = de[si];
    let puesto = s[4] || PUESTO[tipo];
    if (lado) puesto += /a$/.test(puesto) ? (lado === 'izq' ? ' izquierda' : ' derecha') : (lado === 'izq' ? ' izquierdo' : ' derecho');
    if (!a) return { tipo, x, y, puesto, mote:null, por:[] };
    const por = Object.keys(QUIERE[tipo]).filter(k => QUIERE[tipo][k] > 0 && a.j.r[k]).map(k => RASGO[k]);
    if (lado === 'izq' && a.j.r.zurdo && tipo !== 'POR') por.unshift('zurdo');
    return { tipo, x, y, puesto, mote:a.j.mote, por, dudoso:a.p <= 0, nota:a.p };
  });
  return { roles, suplentes:js.filter((_, ji) => !usado[ji]).map(j => j.mote) };
}
function hacerPlan(eq) {
  const js = eq.lista.map((j, i) => ({ mote:(j.mote || '').trim() || 'J' + (i + 1), r:{ ...j.r } })).filter(j => Object.keys(j.r).length), c = k => js.filter(j => j.r[k]).length;
  const [sistema, porque] = elegirSistema(eq, js);
  const { roles, suplentes } = asignar(SISTEMAS[eq.modalidad][sistema], js);
  const prios = [PROBLEMAS[eq.problema].prio]; if (eq.problema2 && eq.problema2 !== eq.problema) prios.push(PROBLEMAS[eq.problema2].prio);
  const nd = js.find(j => j.r.nodefiende), lento = js.find(j => j.r.lento && (j.r.defiende || j.r.fuerte)), flecha = js.find(j => j.r.rapido && !j.r.portero && !j.r.defiende);
  if (lento) prios.push(`Con el ${lento.mote} atrás, defended unos metros más cerca de vuestra portería: que no haya espacio a su espalda.`);
  if (nd) prios.push(`Al ${nd.mote} no le pidas defender atrás: que presione arriba y tenga siempre una ayuda por detrás.`);
  if (flecha && prios.length < 3) prios.push(`Buscad pronto al ${flecha.mote} al espacio: es vuestra salida más rápida.`);
  if (!c('portero') && prios.length < 3) prios.push('No me has dicho quién es el portero: rota la portería por partes y entrena el saque con todos.');
  if (prios.length < 3) prios.push('Dos toques como norma en los entrenos, para acelerar el pase.');
  const arquetipo = c('rapido') >= 3 ? 'Equipo de contragolpe' : c('pase') + c('tecnico') >= 3 ? 'Equipo de toque' : c('defiende') + c('fuerte') >= 4 ? 'Equipo roca' : 'Equipo en construcción';
  return { sistema, porque, roles, suplentes, prios:prios.slice(0, 3), arquetipo, leidos:js.length, sesiones:hacerSemana(eq), codigo:'VDT-' + Math.random().toString(36).slice(2, 6).toUpperCase() };
}
function hacerSemana(eq, o = {}) {
  const n = +eq.num, vale = e => e.min <= n && balOk(e, eq) && e.material.every(m => tieneMat(eq, m)) && (!e.alguno || e.alguno.some(m => eq.material.includes(m))), P = PROBLEMAS[eq.problema];
  const pequeno = ['cuarto', 'pista', 'mediapista', 'tercio', 'patio'].includes(eq.espacio);
  const iE = Math.max(0, ['6-9', '10-11', '12-13', '14-18', 'adultos'].indexOf(eq.edad)), edadOk = e => (e.desde || 0) <= iE && (e.hasta == null || e.hasta >= iE);
  const conBal = l => { const b = l.filter(e => balOk(e, eq)); return b.length >= 6 ? b : l; };
  const todos = conBal(EJERCICIOS.filter(e => e.fase === 'principal' && e.min <= n && !(pequeno && e.grande) && (!e.solo || e.solo === eq.modalidad) && edadOk(e)));
  const P2 = eq.problema2 && eq.problema2 !== eq.problema ? PROBLEMAS[eq.problema2] : null;
  const notaP = Q => e => e.tags.filter(t => Q.tags.includes(t)).length + (e.tags.includes(Q.tags[0]) ? 1 : 0) + (vale(e) ? 0.5 : 0) + (e.solo ? 0.25 : 0) - (pequeno && e.grande ? 5 : 0);
  const nota = P2 && +eq.dias === 1 ? e => notaP(P)(e) + 0.8 * notaP(P2)(e) : notaP(P);
  const ordenar = f => { let r = todos.slice().sort((a, b) => f(b) - f(a)); const sinE = r.filter(e => !(o.evitar || []).includes(e.id)); if (sinE.length >= 2) r = sinE; const g = ((o.offset || 0) * 2) % r.length; return r.slice(g).concat(r.slice(0, g)); };
  const orden2 = P2 && +eq.dias > 1 ? ordenar(notaP(P2)) : null;
  let orden = todos.slice().sort((a, b) => nota(b) - nota(a));
  const sinEvitar = orden.filter(e => !(o.evitar || []).includes(e.id));
  if (sinEvitar.length >= 2) orden = sinEvitar;
  const giro = ((o.offset || 0) * 2) % orden.length;
  orden = orden.slice(giro).concat(orden.slice(0, giro));
  const rep = (o.repetir || []).map(EJ).filter(e => e && e.fase === 'principal');
  orden = rep.concat(orden.filter(e => !rep.includes(e)));
  const calTodos = conBal(EJERCICIOS.filter(e => e.fase === 'calentamiento' && e.min <= n && edadOk(e) && !(pequeno && e.grande))), calVale = calTodos.filter(vale), cal = calVale.length >= 3 ? calVale : calTodos;
  const sem = o.offset || 0;
  const mins = { 45:[8, 10, 10, 12, 5], 60:[10, 15, 15, 15, 5], 75:[12, 18, 18, 20, 7], 90:[15, 22, 22, 24, 7], 120:[18, 30, 30, 34, 8] }[+eq.dur];
  const ses = [];
  for (let d = 0; d < +eq.dias; d++) {
    const O = orden2 && d % 2 === 1 ? orden2 : orden, j = orden2 ? Math.floor(d / 2) : d, usados = new Set(ses.flatMap(s => s.map(b => b.id)));
    let e1 = O[(2 * j) % O.length], e2 = O[(2 * j + 1) % O.length];
    if (orden2) { const libres = O.filter(e => !usados.has(e.id)); if (libres.length >= 2) [e1, e2] = libres; }
    const ids = [(cal[(d + sem * 3) % (cal.length || 1)] || EJ('rueda')).id, e1.id, e2.id, 'partido', 'calma'];
    ses.push(ids.map((id, i) => ({ id, min:mins[i] })));
  }
  return ses;
}
function hacerRuta(yo) {
  const ok = INDIVIDUALES.filter(e => e.lugar.includes(yo.lugar));
  const orden = ok.slice().sort((a, b) => (b.foco[0] === yo.foco ? 2 : b.foco.includes(yo.foco) ? 1 : 0) - (a.foco[0] === yo.foco ? 2 : a.foco.includes(yo.foco) ? 1 : 0));
  if (yo.modalidad === 'sala') orden.sort((a, b) => (b.sala ? 1 : 0) - (a.sala ? 1 : 0) || 0);
  const largo = { 10:4, 20:5, 30:6 }[+yo.tiempo], ruta = [];
  for (let i = 0; i < largo; i++) ruta.push({ id:orden[i % orden.length].id, vuelta:Math.floor(i / orden.length) + 1 });
  return ruta;
}

// ---------- Dibujos ----------
const DEFS = '<defs><marker id="fb" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#fff"/></marker><marker id="fr" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#E8403C"/></marker></defs>';
function dibujo(els) {
  let fondo = '', enc = '';
  for (const [t, a, b, c, d, f] of els) {
    if (t === 'z') fondo += `<rect x="${a}" y="${b}" width="${c}" height="${d}" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.4)" stroke-width=".5" stroke-dasharray="2 1.5"/>`;
    if (t === 'g') fondo += `<rect x="${a}" y="${b}" width="4" height="${c}" fill="rgba(255,255,255,.08)" stroke="#fff" stroke-width=".9"/>`;
    if (t === 'c') fondo += `<path d="M${a} ${b - 2.4}L${a + 2.2} ${b + 1.8}H${a - 2.2}Z" fill="#b9c3dc"/>`;
    if (t === 'a') fondo += f === 'cond'
      ? `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#E8403C" stroke-width="1.1" stroke-dasharray=".3 1.8" stroke-linecap="round" marker-end="url(#fr)"/>`
      : `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#fff" stroke-width=".7" ${f === 'pase' ? 'stroke-dasharray="2.2 1.6"' : ''} marker-end="url(#fb)"/>`;
    if (t === 'b') enc += `<circle cx="${a}" cy="${b}" r="1.6" fill="#fff" stroke="#101c40" stroke-width=".5"/>`;
    if (t === 'p') enc += `<circle cx="${a}" cy="${b}" r="3.1" fill="${c === 'A' ? '#E8403C' : c === 'B' ? '#fff' : '#16234d'}" stroke="${c === 'C' ? '#fff' : '#101c40'}" stroke-width=".6"/>` + (d ? `<text x="${a}" y="${b + 1.2}" font-size="3.2" text-anchor="middle" font-family="Inter" font-weight="800" fill="${c === 'B' ? '#101c40' : '#fff'}">${d}</text>` : '');
  }
  return `<div class="dibujo"><svg viewBox="0 0 100 64" role="img" aria-label="Dibujo del ejercicio">${DEFS}${fondo}${enc}</svg></div>
  <div class="leyenda"><span>– – pase</span><span>—— carrera sin balón</span><span class="rojo">···· conducción</span></div>`;
}
function campo(roles) {
  let o = '<rect x="4" y="4" width="92" height="122" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><line x1="4" y1="65" x2="96" y2="65" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><circle cx="50" cy="65" r="11" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><rect x="28" y="108" width="44" height="18" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".7"/><rect x="28" y="4" width="44" height="18" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".7"/>';
  for (const r of roles) {
    o += r.mote ? `<circle cx="${r.x}" cy="${r.y}" r="6.4" fill="${r.tipo === 'POR' ? '#fff' : '#E8403C'}" stroke="#101c40" stroke-width=".8"/><text x="${r.x}" y="${r.y + 2.1}" font-size="5.6" text-anchor="middle" font-family="Anton" fill="${r.tipo === 'POR' ? '#101c40' : '#fff'}">${esc(r.mote.slice(0, 3))}</text>`
      : `<circle cx="${r.x}" cy="${r.y}" r="6.4" fill="none" stroke="#b9c3dc" stroke-width=".8" stroke-dasharray="2 1.5"/><text x="${r.x}" y="${r.y + 2}" font-size="5.6" text-anchor="middle" font-family="Anton" fill="#b9c3dc">?</text>`;
  }
  return `<div class="dibujo"><svg viewBox="0 0 100 130" role="img" aria-label="Sistema de juego" style="max-width:300px;margin:0 auto">${o}</svg></div>`;
}

// ---------- Pantallas ----------
const cab = atras => `<div class="cab">${atras ? '<button class="atras" data-a="atras">‹ Atrás</button>' : ''}<div class="logo"${atras ? ' style="text-align:right"' : ''}><i>La vuelta del traje</i><b>${NOMBRE_APP}</b></div></div>`;
const pie = h => `<div class="pie"><div>${h}</div></div>`;
const AVISO = '<p class="aviso">Prototipo: sin cuentas ni pagos. Los ejercicios son borradores pendientes de que los revise un entrenador, y las recomendaciones salen de reglas sencillas, no todavía de la IA.</p>';

function pInicio() {
  const n = EJERCICIOS.length, m = INDIVIDUALES.length;
  return cab(false) + `<h1 style="margin-top:34px;font-size:46px;line-height:1">Traje <span class="rojo">FC</span></h1>
  <p class="cursiva" style="font-size:19px;margin:12px 0 18px">Cuéntame cómo es tu equipo, o cómo eres tú, y te digo qué entrenar.</p>
  <div class="kpi" style="margin:0 0 6px"><div><b>${n}</b><span>Ejercicios de equipo</span></div><div><b>${m}</b><span>Ejercicios individuales</span></div><div><b>2 min</b><span>Para tener tu plan</span></div></div>
  <button class="op puerta" data-a="rama" data-v="entrenador">Soy entrenador<small>Entrenos de la semana, once y reloj del partido, convocatoria, minutos de cada uno y gráficas</small></button>
  <button class="op puerta" data-a="rama" data-v="jugador">Soy jugador<small>Sesiones cortas según tu posición para mejorar por tu cuenta</small></button>
  ${S.plan || S.ruta ? '<div style="margin-top:22px"><button class="mini on" data-a="seguir">Seguir donde lo dejé</button><button class="mini" data-a="borrar">Empezar de cero</button></div>' : ''}` + AVISO;
}
function pQuiz() {
  const lista = PASOS[S.rama], p = lista[S.paso], o = S.rama === 'entrenador' ? S.eq : S.yo, v = o[p.k], ops = typeof p.ops === 'function' ? p.ops() : p.ops;
  let h = cab(true) + `<div class="barra"><div style="width:${Math.round((S.paso + 1) / lista.length * 100)}%"></div></div><h2>${p.q}</h2>${p.sub ? `<p class="gris" style="margin-top:8px">${p.sub}</p>` : ''}`;
  let listo = true;
  if (p.t === 'uno') { h += ops.map(([k, t, s]) => `<button class="op ${String(v) === k ? 'si' : ''}" data-a="uno" data-v="${k}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join(''); listo = v != null; }
  if (p.t === 'dos') { const sel = [o.problema, o.problema2].filter(Boolean); h += ops.map(([k, t]) => { const i = sel.indexOf(k); return `<button class="op ${i >= 0 ? 'si' : ''}" data-a="dos" data-v="${k}">${i === 0 && sel.length > 1 ? '<span class="pill">Principal</span> ' : i === 1 ? '<span class="pill">También</span> ' : ''}${t}</button>`; }).join(''); listo = sel.length > 0; }
  if (p.t === 'multi') h += '<div class="dos">' + ops.map(([k, t]) => `<button class="op ${v.includes(k) ? 'si' : ''}" data-a="multi" data-v="${k}">${v.includes(k) ? '✓ ' : ''}${t}</button>`).join('') + '</div>';
  if (p.t === 'fichas') return h + pFichas(o);
  if (p.t === 'num') h += `<div class="num"><button data-a="num" data-v="-1" aria-label="Menos">−</button><b>${v}</b><button data-a="num" data-v="1" aria-label="Más">+</button></div>`;
  if (p.t === 'texto') { h += `<input type="text" id="campoTexto" maxlength="24" placeholder="${p.ph}" value="${esc(v)}" autocomplete="off">`; listo = v.trim().length > 0; }
  if (p.t === 'largo') {
    h += `<textarea id="campoTexto" placeholder="7: zurdo, muy rápido, no defiende&#10;4: central fuerte pero lento&#10;…">${esc(v)}</textarea>
    <button class="mini" data-a="ejemplo">Rellenar un ejemplo</button>${HAY_VOZ ? '<button class="mini" id="btnVoz" data-a="dictar">Dictar</button>' : ''}
    <p class="peq gris" style="margin-top:12px">No pongas nombres completos: con el dorsal o el mote basta.${HAY_VOZ ? '' : ' El dictado por voz funcionará en la versión publicada.'}</p>`;
    listo = v.trim().length > 0;
  }
  return h + pie(`<button class="btn" id="sig" data-a="sig" ${listo ? '' : 'disabled'}>${S.paso === lista.length - 1 ? 'Ver mi plan' : 'Continuar'}</button>`);
}
function pFichas(o) {
  if (!o.lista.length) o.lista = Array.from({ length:TAM[o.modalidad] || 7 }, () => ({ mote:'', r:{} }));
  if (o.modoJug === 'texto') return `<textarea id="campoTexto" placeholder="7: zurdo, muy rápido, no defiende&#10;4: central fuerte pero lento&#10;…">${esc(o.jugadores)}</textarea>
    ${HAY_VOZ ? '<button class="mini" id="btnVoz" data-a="dictar">Dictar</button>' : ''}<button class="mini" data-a="modoJug" data-v="fichas">Volver a las fichas</button>
    <p class="peq gris" style="margin-top:12px">Un jugador por línea, como hablas. Al continuar lo convierto en fichas para que lo revises.${HAY_VOZ ? '' : ' El dictado por voz funcionará en la versión publicada.'}</p>`
    + pie(`<button class="btn" id="sig" data-a="convertir" ${o.jugadores.trim() ? '' : 'disabled'}>Pasar a fichas</button>`);
  const n = o.lista.filter(j => Object.keys(j.r).length).length;
  return o.lista.map((j, i) => `<div class="tarjeta"><div style="display:flex;gap:8px;align-items:center"><input type="text" class="mote" data-j="${i}" maxlength="12" placeholder="Dorsal o mote" value="${esc(j.mote)}" autocomplete="off" style="margin:0;flex:1"><button class="mini" data-a="delJug" data-v="${i}" style="margin:0" aria-label="Quitar jugador">✕</button></div>
    <div>${chipsJ(i, j)}</div></div>`).join('')
    + `<div style="margin-top:8px"><button class="mini" data-a="masJug">+ Añadir jugador</button><button class="mini" data-a="ejemplo">Rellenar un ejemplo</button><button class="mini" data-a="modoJug" data-v="texto">Escribirlo o dictarlo de un tirón</button></div>
    <p class="peq gris" style="margin-top:12px">No pongas nombres completos: con el dorsal o el mote basta.</p>`
    + pie(`<button class="btn" id="sig" data-a="sig" ${n ? '' : 'disabled'}>Continuar${n ? ` · ${n} descrito${n === 1 ? '' : 's'}` : ''}</button>`);
}
function pListoEq() {
  const e = S.eq, P = S.plan;
  return cab(true) + `<h1><span class="rojo">${esc(e.nombre)}</span>, tu plan está listo</h1>
  <div class="tarjeta"><div class="eti">Tu equipo es</div><h2>${P.arquetipo}</h2><p class="peq gris" style="margin-top:6px">He leído ${P.leidos} jugador${P.leidos === 1 ? '' : 'es'} de tu descripción.</p></div>
  <div class="rej">
    <div class="tarjeta"><div class="eti">Modalidad</div><b>${TXT(e.modalidad)}</b></div><div class="tarjeta"><div class="eti">Edad</div><b>${TXT(e.edad)}</b></div>
    <div class="tarjeta"><div class="eti">Entrenos</div><b>${e.dias} × ${e.dur} min</b></div><div class="tarjeta"><div class="eti">En el entreno</div><b>${e.num} jugadores</b></div>
    <div class="tarjeta"><div class="eti">Espacio</div><b>${TXT(e.espacio === 'medio' ? 'medio_campo' : e.espacio)}</b></div><div class="tarjeta"><div class="eti">Material</div><b>${e.material.length} cosa${e.material.length === 1 ? '' : 's'}</b></div>
  </div>
  <div class="tarjeta"><div class="eti">Porque dijiste</div><p>${PROBLEMAS[e.problema].dijiste}</p>${e.problema2 && e.problema2 !== e.problema ? `<p style="margin-top:8px">${PROBLEMAS[e.problema2].dijiste.replace('así que la semana', 'así que la mitad de los entrenos')}</p>` : ''}</div>
  <div class="tarjeta"><div class="eti">Cómo jugar</div><h2>${P.sistema}</h2><p style="margin-top:8px">${P.porque}</p>${campo(P.roles)}
    <div style="margin-top:12px">${P.roles.map(r => `<div class="fila"><span class="dorsal ${r.mote ? '' : 'vacio'}">${r.mote ? esc(r.mote) : '?'}</span><div><b>${r.puesto}</b><p class="peq gris">${!r.mote ? 'Por definir: describe a más jugadores.' : r.tipo === 'POR' && !r.por.includes('portero') ? 'No me has dicho quién es portero: mejor rotar.' : r.dudoso || !r.por.length ? 'Por descarte: pruébalo aquí y ajusta.' : r.por.join(' · ')}</p></div></div>`).join('')}</div>
    ${P.suplentes.length ? `<p class="peq gris" style="margin-top:10px">Entran de refresco: ${P.suplentes.map(esc).join(', ')}.</p>` : ''}</div>
  <div class="tarjeta"><div class="eti">Tus 3 prioridades</div><ol style="margin:6px 0 0;padding-left:20px">${P.prios.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` + AVISO + pie('<button class="btn" data-a="ir" data-v="semana">Ver mi semana</button>');
}
function bloque(b, i) {
  const clave = S.ses + '-' + i, e = EJ(S.cambios[clave] || b.id), niv = S.nivelEj[clave] || 0;
  const falta = e.material.filter(m => m !== 'balon_por_jugador' && !S.eq.material.includes(m)), sinBal = !balOk(e, S.eq);
  const fase = { calentamiento:'Calentamiento', principal:'Parte principal', partido:'Partido', calma:'Vuelta a la calma' }[e.fase];
  return `<details class="tarjeta bloque" ${S.abierto === i ? 'open' : ''}><summary data-a="abre" data-v="${i}"><span class="min">${b.min}'<small>min</small></span><span><span class="eti" style="margin:0">${fase}</span><b style="display:block;font-size:17px">${e.nombre}</b></span></summary>
    <p style="margin-top:12px">${e.desc}</p>${e.fase === 'partido' ? `<p style="margin-top:8px"><b>${NORMA_PARTIDO[S.eq.problema]}</b></p>` : ''}
    ${dibujo(e.dib)}
    <div class="eti" style="margin-top:14px">Qué corregir</div><ul>${e.corregir.map(c => `<li>${c}</li>`).join('')}</ul>
    ${niv && (niv < 0 ? e.facil : e.dificil) ? `<p style="margin-top:10px"><b>${niv < 0 ? 'Más fácil' : 'Más difícil'}:</b> ${niv < 0 ? e.facil : e.dificil}</p>` : ''}
    ${balNec(e) !== 'pocos' ? `<p class="chips" style="margin-top:10px"><span>${sinBal ? '⚠ ' : ''}Balones: ${TXT_BAL[balNec(e)]}</span></p>` : ''}${sinBal ? `<p class="peq gris" style="margin-top:6px">No tenéis tantos balones: hacedlo por turnos o en grupos más grandes, compartiendo balón.</p>` : ''}${falta.length ? `<p class="peq gris" style="margin-top:10px">Te falta: ${falta.map(m => `${NOMBRE_MAT[m]} (usa ${SUSTITUTO[m]})`).join('; ')}.</p>` : ''}
    <div>${e.facil ? `<button class="mini ${niv < 0 ? 'on' : ''}" data-a="nivel" data-v="${i},-1">Más fácil</button><button class="mini ${niv > 0 ? 'on' : ''}" data-a="nivel" data-v="${i},1">Más difícil</button>` : ''}
    ${e.fase === 'principal' || e.fase === 'calentamiento' ? `<button class="mini" data-a="cambiar" data-v="${i}">Cambiar ejercicio</button>` : ''}</div></details>`;
}
const NOMBRE_DIA = ['Primer entreno', 'Segundo entreno', 'Tercer entreno', 'Cuarto entreno', 'Quinto entreno'];
function pSemana() {
  const ses = S.plan.sesiones, s = ses[S.ses];
  const txt = `*${S.eq.nombre} · ${NOMBRE_DIA[S.ses]}* (${S.eq.dur} min)\n` + s.map((b, i) => `${b.min}' ${EJ(S.cambios[S.ses + '-' + i] || b.id).nombre}`).join('\n') + `\n${NORMA_PARTIDO[S.eq.problema]}`;
  return cab(true) + `<div class="eti">Semana ${S.semana}</div><h1>La semana de <span class="rojo">${esc(S.eq.nombre)}</span></h1>${S.notaSemana ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Qué ha cambiado</div><p>${S.notaSemana}</p></div>` : ''}
  <div style="margin-top:10px">${ses.map((_, d) => `<button class="mini ${d === S.ses ? 'on' : ''}" data-a="sesDia" data-v="${d}">${NOMBRE_DIA[d]}${d > 0 && !S.pro ? ' · Pro' : ''}</button>`).join('')}</div>
  <p class="peq gris" style="margin-top:12px">${CONSEJO_ESPACIO[S.eq.espacio]}</p>
  ${S.eq.edad === '6-9' ? '<p class="peq gris" style="margin-top:12px">Con 6 a 9 años: explica en 30 segundos y que jueguen. Corrige mientras juegan.</p>' : ''}
  ${s.map(bloque).join('')}
  <div class="tarjeta"><div class="eti">Invita a tus jugadores</div>${S.pro ? `<p>Código de equipo: <b>${S.plan.codigo}</b></p><p class="peq gris" style="margin-top:4px">Cada jugador recibirá deberes que complementan estos entrenos. Llegará con la app final.</p>` : '<p class="peq gris">Cada jugador recibe deberes que complementan tus entrenos, y tú ves quién los hace.</p><button class="mini on" data-a="pro">Desbloquear con Pro</button>'}</div>
  ${S.eq.datos === 'si' ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Datos del partido</div><p class="peq gris">El banquillo apunta con el móvil y los entrenos se ajustan a lo que pase. Nivel recomendado por edad: <b>${{ '6-9':'sencillo', '10-11':'sencillo', '12-13':'medio' }[S.eq.edad] || 'completo'}</b>.</p><button class="mini on" data-a="datos">Apuntar un partido</button></div>` : `<div class="tarjeta"><div class="eti">Modo sin datos</div><p class="peq gris">El plan sale de lo que tú nos cuentas. Si el banquillo apunta datos, se ajusta solo.</p><button class="mini" data-a="activarDatos">Activar datos</button></div>`}
  <div class="tarjeta"><div class="eti">Después del entreno</div><p class="peq gris">¿Cómo salió cada parte?</p>
    ${[1, 2].map(i => { const e = EJ(S.cambios[S.ses + '-' + i] || s[i].id), val = S.post[S.ses + '-' + i];
      return `<p style="margin-top:10px"><b>${e.nombre}</b></p><div>${[[1, 'Bien'], [0, 'Regular'], [-1, 'No salió']].map(([n, t]) => `<button class="mini ${val === n ? 'on' : ''}" data-a="post" data-v="${i},${n}">${t}</button>`).join('')}</div>`; }).join('')}
    <div class="eti" style="margin-top:16px">¿Qué pasó en el último partido?</div><div>${Object.entries(PROBLEMAS).map(([k, v]) => `<button class="mini ${S.pasoPartido === k ? 'on' : ''}" data-a="pasoPartido" data-v="${k}">${v.t}</button>`).join('')}</div>
    <button class="mini on" style="margin-top:16px" data-a="siguiente">Preparar la semana siguiente${S.pro ? '' : ' · Pro'}</button></div>
  <div class="tarjeta"><div class="eti">Próximo rival${S.pro ? '' : ' · Pro'}</div><p class="peq gris">Toca lo que sepas de ellos.</p><div>${Object.entries(RIVAL).map(([k, v]) => `<button class="mini ${S.rival.includes(k) ? 'on' : ''}" data-a="rival" data-v="${k}">${v.t}</button>`).join('')}</div>
    ${S.rival.length ? `<ul>${S.rival.map(k => `<li>${RIVAL[k].c}</li>`).join('')}</ul>` : ''}</div>` + AVISO
  + pie(`<button class="btn" data-a="campo">Modo campo</button><a class="btn sec" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">WhatsApp</a>`);
}
function pListoYo() {
  const y = S.yo, n = S.ruta.length;
  return cab(true) + `<h1><span class="rojo">${esc(y.nombre)}</span>, tu plan está listo</h1>
  <div class="tarjeta"><div class="eti">Tu tipo de jugador</div><h2>${ARQUETIPO[y.pos]}</h2></div>
  <div class="rej">
    <div class="tarjeta"><div class="eti">Juegas a</div><b>${TXT(y.modalidad)}</b></div><div class="tarjeta"><div class="eti">Posición</div><b>${TXT(y.pos)}</b></div>
    <div class="tarjeta"><div class="eti">Nivel</div><b>${TXT(y.nivel)}</b></div><div class="tarjeta"><div class="eti">Quieres mejorar</div><b>${y.foco === 'defensa' ? 'Defender' : TXT(y.foco).replace('el ', 'El ')}</b></div>
    <div class="tarjeta"><div class="eti">Tiempo</div><b>${y.tiempo} min al día</b></div><div class="tarjeta"><div class="eti">Lugar</div><b>${TXT(y.lugar)}</b></div>
  </div>
  <div class="tarjeta"><div class="eti">Porque dijiste</div><p>Dijiste que quieres mejorar ${y.foco === 'defensa' ? 'defendiendo' : TXT(y.foco)} y que tienes ${y.tiempo} minutos, así que tu ruta empieza por ahí: ${n} ejercicios cortos.${y.lugar === 'casa' ? ' Como entrenas en casa, todos caben en poco espacio y no necesitan pared.' : ''}${y.modalidad === 'sala' ? ' Como juegas a fútbol sala, la ruta da más peso a la suela y al espacio corto.' : ''}</p></div>` + AVISO + pie('<button class="btn" data-a="ir" data-v="ruta">Empezar mi ruta</button>');
}
function pRuta() {
  const fin = S.hechos >= S.ruta.length;
  return cab(true) + `<h1>La ruta de <span class="rojo">${esc(S.yo.nombre)}</span></h1><p class="gris" style="margin-top:8px">${fin ? 'Primer tramo completado. Racha: 1 día.' : `Ejercicio ${S.hechos + 1} de ${S.ruta.length}. Toca el que está en rojo.`}</p>
  <div class="ruta">${S.ruta.map((r, i) => { const e = EJ(r.id), est = i < S.hechos ? 'hecho' : i === S.hechos ? 'ahora' : 'cerrado';
    return `<button class="nodo ${est}" data-a="nodo" data-v="${i}"><span class="bola">${i < S.hechos ? '✓' : i + 1}</span><span><b>${e.nombre}</b><span class="peq gris">${e.seg} s${r.vuelta > 1 ? ' · ' + r.vuelta + '.ª vuelta' : ''}${i >= GRATIS_RUTA && !S.pro ? ' · Pro' : ''}</span></span></button>`; }).join('')}</div>
  ${S.notaRuta ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Qué ha cambiado</div><p>${S.notaRuta}</p></div>` : ''}${S.yo.datos === 'si' ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Datos de tus partidos</div><p class="peq gris">Que te apunten lo que haces: tu ruta cambia según en qué falles.</p><button class="mini on" data-a="datos">Apuntar un partido</button></div>` : `<div class="tarjeta"><div class="eti">Modo sin datos</div><p class="peq gris">Tu ruta sale de lo que tú nos cuentas. Si alguien apunta tus partidos, se ajusta sola.</p><button class="mini" data-a="activarDatos">Activar datos</button></div>`}
  <div class="tarjeta"><div class="eti">¿Tu entrenador usa la app?</div><p class="peq gris">Con su código de equipo verás aquí los deberes que complementan sus entrenos. Llegará con la app final.</p></div>` + AVISO;
}
function pEjercicio() {
  const r = S.ruta[S.ej], e = EJ(r.id);
  return cab(true) + `<div class="eti">Ejercicio ${S.ej + 1} de ${S.ruta.length}</div><h1>${e.nombre}</h1><p style="margin-top:12px">${e.desc}</p>${dibujo(e.dib)}
  <div class="eti" style="margin-top:14px">Fíjate en</div><ul>${e.corregir.map(c => `<li>${c}</li>`).join('')}</ul>` + pie(`<button class="btn" data-a="crono">Empezar · ${e.seg} s</button>`);
}
const GRATIS_RUTA = 3;
const DATOS = {
  eq_facil:{ t:'Sencillo', d:'Para los más pequeños: 4 botones', b:[['gf','Gol nuestro'],['gc','Gol de ellos'],['tf','Tiro nuestro'],['tc','Tiro de ellos']] },
  eq_medio:{ t:'Medio', d:'8 botones', b:[['gf','Gol nuestro'],['gc','Gol de ellos'],['tf','Tiro nuestro'],['tc','Tiro de ellos'],['cf','Córner nuestro'],['cc','Córner de ellos'],['per','Pérdida en nuestro campo'],['rec','Robo en su campo']] },
  eq_completo:{ t:'Completo', d:'Para los mayores: 12 botones', b:[['gf','Gol nuestro'],['gc','Gol de ellos'],['tf','Tiro nuestro'],['tc','Tiro de ellos'],['cf','Córner nuestro'],['cc','Córner de ellos'],['per','Pérdida en nuestro campo'],['rec','Robo en su campo'],['ff','Falta que hacemos'],['fr','Falta que nos hacen'],['gbp','Gol nuestro a balón parado'],['gcbp','Gol de ellos a balón parado']] },
  yo:{ t:'Mi partido', d:'', b:[['gol','Gol'],['tiro','Tiro'],['pb','Pase bueno'],['pm','Pase fallado'],['reg','Regate que sale'],['rob','Robo'],['perd','Pérdida'],['fr','Falta recibida']] },
};
const suma = (ps, k) => ps.reduce((a, x) => a + (x.c[k] || 0), 0);
function analisis(ps, ent) {
  const n = ps.length, f = k => suma(ps, k), out = [];
  if (ent) {
    const tf = f('tf') + f('gf'), tc = f('tc') + f('gc');
    out.push(`Goles: ${f('gf')} a favor y ${f('gc')} en contra en ${n} ${n === 1 ? 'partido' : 'partidos'}.`);
    if (tf + tc) out.push(`Tiros: ${tf} vuestros y ${tc} de ellos. ${tf > tc ? 'Llegáis más que el rival.' : tf < tc ? 'El rival llega más que vosotros.' : 'Igualados.'}`);
    if (tf >= 6) out.push(f('gf') / tf < 0.15 ? 'Llegáis, pero entra menos de 1 de cada 7 tiros: toca trabajar la finalización.' : 'Aprovecháis bien los tiros que hacéis.');
    if (tc >= 6 && f('gc') / tc > 0.3) out.push('Os marcan casi 1 de cada 3 tiros: revisad desde dónde os tiran.');
    if (f('per') >= 4 * n) out.push(`Perdéis ${Math.round(f('per') / n)} balones por partido en vuestro campo: toca trabajar la salida.`);
    if (f('rec') >= 4 * n) out.push(`Robáis ${Math.round(f('rec') / n)} balones por partido en su campo: la presión funciona.`);
    if (f('gc') && f('gcbp') / f('gc') >= 0.4) out.push('Buena parte de los goles en contra llegan a balón parado.');
    const g2 = ps.reduce((a, x) => a + ((x.p && x.p[2] && x.p[2].gc) || 0), 0);
    if (f('gc') >= 3 && g2 / f('gc') >= 0.66) out.push(`${g2} de los ${f('gc')} goles en contra llegan en la segunda parte: puede ser cansancio o falta de cambios.`);
  } else {
    const pas = f('pb') + f('pm'), tiros = f('tiro') + f('gol');
    out.push(`${f('gol')} ${f('gol') === 1 ? 'gol' : 'goles'} y ${tiros} tiros en ${n} ${n === 1 ? 'partido' : 'partidos'}.`);
    if (pas) out.push(`Pases: ${f('pb')} buenos de ${pas} (${Math.round(100 * f('pb') / pas)} %).`);
    if (f('reg') + f('rob')) out.push(`Regates que salen: ${f('reg')}. Robos: ${f('rob')}.`);
    if (pas >= 10 && f('pb') / pas < 0.6) out.push('Para mejorar: el pase. Tu ruta puede empezar por ahí.');
    else if (tiros < n) out.push('Para mejorar: tirar más. Menos de un tiro por partido.');
    else if (f('perd') > f('rob') + f('reg')) out.push('Para mejorar: proteger el balón, pierdes más de lo que ganas.');
  }
  if (n < 3) out.push('Con menos de 3 partidos esto es solo una pista, no una conclusión.');
  return out;
}
function problemaDeDatos(ps) {
  const n = ps.length; if (!n) return null;
  const f = k => suma(ps, k), tf = f('tf') + f('gf'), tc = f('tc') + f('gc');
  if (f('per') >= 4 * n) return 'salida';
  if (tc >= 4 * n && tc > tf * 1.3) return 'goles_contra';
  if (tf < 4 * n) return 'sin_ocasiones';
  return null;
}
const quien = (V, k) => Object.entries((V.q || {})[k] || {}).map(([m, n]) => `${esc(m)}${n > 1 ? ' (' + n + ')' : ''}`).join(', ');
const FOCO_T = { pase:'el pase', tiro:'el tiro', control:'proteger el balón', regate:'el regate', defensa:'defender' };
function focoDeDatos(ps) {
  const n = ps.length; if (!n) return null;
  const f = k => suma(ps, k), pas = f('pb') + f('pm'), tiros = f('tiro') + f('gol');
  if (pas >= 5 && f('pb') / pas < 0.6) return ['pase', `acertaste ${f('pb')} de ${pas} pases`];
  if (f('perd') >= 3 && f('perd') > f('rob') + f('reg')) return ['control', `perdiste ${f('perd')} balones`];
  if (tiros < n) return ['tiro', 'tiraste menos de una vez por partido'];
  return null;
}
function historial(ps, ent) {
  const A = ent ? x => (x.c.tf || 0) + (x.c.gf || 0) : x => (x.c.tiro || 0) + (x.c.gol || 0), B = ent ? x => (x.c.tc || 0) + (x.c.gc || 0) : x => x.c.pb || 0;
  const max = Math.max(1, ...ps.map(x => Math.max(A(x), B(x)))), w = 100 / ps.length, b = Math.min(9, w / 2 - 1.5);
  const barras = ps.map((x, i) => `<rect x="${i * w + w / 2 - b - .5}" y="${40 - 36 * A(x) / max}" width="${b}" height="${36 * A(x) / max}" rx="1" fill="#E8403C"/><rect x="${i * w + w / 2 + .5}" y="${40 - 36 * B(x) / max}" width="${b}" height="${36 * B(x) / max}" rx="1" fill="#b9c3dc"/>`).join('');
  const tot = {}; ps.forEach(x => Object.entries(x.q || {}).forEach(([k, o]) => Object.entries(o).forEach(([m, n]) => { tot[m] = tot[m] || { g:0, t:0 }; if (k === 'tf') tot[m].t += n; else { tot[m].g += n; tot[m].t += n; } })));
  const jug = Object.entries(tot).sort((a, c) => c[1].g - a[1].g || c[1].t - a[1].t);
  return `<div class="tarjeta"><div class="eti">Evolución</div><svg viewBox="0 0 100 42" style="width:100%;margin-top:8px">${barras}<line x1="0" y1="40.3" x2="100" y2="40.3" stroke="rgba(255,255,255,.3)" stroke-width=".4"/></svg>
    <p class="peq gris"><span class="rojo">■</span> ${ent ? 'Tiros nuestros' : 'Tiros'} &nbsp; <span style="color:#b9c3dc">■</span> ${ent ? 'Tiros de ellos' : 'Pases buenos'} · un par de barras por partido</p></div>
  ${jug.length ? `<div class="tarjeta"><div class="eti">Por jugador</div><ul>${jug.map(([m, o]) => `<li><b>${esc(m)}</b>: ${o.g} ${o.g === 1 ? 'gol' : 'goles'}, ${o.t} ${o.t === 1 ? 'tiro' : 'tiros'}</li>`).join('')}</ul></div>` : ''}
  <div class="tarjeta"><div class="eti">Partidos</div><ul>${ps.map(x => `<li>${x.fecha || ''}${x.rival ? ' · ' + esc(x.rival) : ''}${ent ? ` · <b>${x.c.gf || 0}-${x.c.gc || 0}</b>` : ` · <b>${x.c.gol || 0}</b> ${x.c.gol === 1 ? 'gol' : 'goles'}`}</li>`).join('')}</ul></div>`;
}
function pDatos() {
  const ent = S.rama === 'entrenador', V = S.vivo, ps = S.partidos.filter(x => x.ent === ent);
  if (V) { const D = DATOS[V.nivel];
    return cab(true) + `<div class="eti">${V.fin ? 'Partido terminado' : 'En directo · toca cada vez que pase'}${V.rival ? ' · contra ' + esc(V.rival) : ''}</div><h1>${V.c.gf != null || ent ? `${V.c.gf || 0} - ${V.c.gc || 0}` : 'Mi partido'}</h1>
    ${V.fin ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Lo que dicen los datos</div><ul>${analisis([V], ent).map(x => `<li>${x}</li>`).join('')}</ul></div><div class="tarjeta"><ul>${D.b.map(([k, t]) => `<li>${t}: <b>${V.c[k] || 0}</b>${quien(V, k) ? ' · ' + quien(V, k) : ''}</li>`).join('')}</ul></div>` + pie(`<button class="btn" data-a="guardarPartido">Guardar partido</button>`)
      : `<div class="cont">${D.b.map(([k, t]) => `<button data-a="suma" data-v="${k}"><b>${V.c[k] || 0}</b>${t}</button>`).join('')}</div>${ent && V.pide ? `<div class="tarjeta"><div class="eti">¿Quién? (opcional)</div><div>${S.eq.lista.filter(j => j.mote).map(j => `<button class="mini" data-a="quien" data-v="${esc(j.mote)}">${esc(j.mote)}</button>`).join('')}</div></div>` : ''}<button class="mini" data-a="deshacer">Deshacer el último</button><button class="mini on" data-a="parte">${V.parte}.ª parte · cambiar</button>` + pie(`<button class="btn" data-a="finPartido">Terminar partido</button>`)}`;
  }
  return cab(true) + `<h1>Datos del <span class="rojo">partido</span></h1><p class="gris" style="margin-top:8px">${ent ? 'Deja el móvil al banquillo: el que no juega apunta, y se van turnando.' : 'Pásale el móvil a quien te vea jugar: un toque cada vez que pase algo.'}</p>
  <input id="rivalNom" maxlength="30" placeholder="Rival (opcional)" style="width:100%;margin-top:14px;background:var(--marino);border:1.5px solid var(--linea);border-radius:14px;color:#fff;font:inherit;padding:14px">
  ${(ent ? ['eq_facil', 'eq_medio', 'eq_completo'] : [typeof nivelYo === 'function' ? nivelYo() : 'yo']).map(k => `<button class="op" data-a="empezarPartido" data-v="${k}"><b>${ent ? DATOS[k].t : 'Empezar a apuntar'}</b>${DATOS[k].d ? `<span class="peq gris" style="display:block">${DATOS[k].d}</span>` : ''}</button>`).join('')}
  ${ps.length ? `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Tus ${ps.length} ${ps.length === 1 ? 'partido' : 'partidos'}${S.pro ? '' : ' · Pro'}</div>${S.pro ? `<ul>${analisis(ps, ent).map(x => `<li>${x}</li>`).join('')}</ul>${ent && problemaDeDatos(ps) ? `<p style="margin-top:10px"><b>La semana siguiente trabajará:</b> ${PROBLEMAS[problemaDeDatos(ps)].t.toLowerCase()}.</p>` : ''}` : `<p class="peq gris">El análisis de toda la temporada es parte de Pro.</p><button class="mini on" data-a="pro">Ver Pro</button>`}</div>` : ''}
  ${ps.length ? historial(ps, ent) : ''}
  <button class="mini" data-a="salirDatos">Volver</button>`;
}
function pPro() {
  const ent = S.rama === 'entrenador';
  const gratis = ent ? ['Sistema de juego y quién juega dónde', 'El primer entreno de la semana, completo', 'Modo campo y envío por WhatsApp'] : [`Los ${GRATIS_RUTA} primeros ejercicios de tu ruta`, 'Cronómetro y dibujo de cada ejercicio'];
  const pro = ent ? ['Todos los entrenos de la semana y de la temporada', 'La semana cambia según qué funcionó y cómo fue el partido', 'Ficha del próximo rival y consignas para el partido', 'Invita a tu plantilla: deberes para cada jugador', 'Biblioteca completa de ejercicios']
    : ['La ruta completa y un tramo nuevo cada semana', 'Plan pensado para tu posición y tu fútbol', 'Rachas y tu tarjeta de jugador', 'Los deberes de tu entrenador, si usa la app'];
  const [anual, mes] = ent ? ['29,99 €', '4,99 €'] : ['19,99 €', '2,99 €'];
  return cab(true) + `<h1>${ent ? 'Tu equipo, <span class="rojo">toda la temporada</span>' : 'Tu ruta, <span class="rojo">completa</span>'}</h1>
  <div class="tarjeta"><div class="eti">Ya lo tienes gratis</div><ul>${gratis.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Con Pro</div><ul>${pro.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="rej"><div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Anual · el más elegido</div><b style="font-size:22px">${anual}</b><p class="peq gris">al año</p></div><div class="tarjeta"><div class="eti">Mensual</div><b style="font-size:22px">${mes}</b><p class="peq gris">al mes</p></div></div>
  <p class="aviso">Demostración: aquí no se cobra nada y los precios son provisionales. El botón solo desbloquea el contenido para que veas cómo quedaría.</p>` + pie('<button class="btn" data-a="hacersePro">Probar 7 días gratis</button>');
}
const PANT = { datos:pDatos, pro:pPro, inicio:pInicio, quiz:pQuiz, listoEq:pListoEq, semana:pSemana, listoYo:pListoYo, ruta:pRuta, ejercicio:pEjercicio };
function pintar(arriba) { const a = $('#app'); a.innerHTML = (PANT[S.v] || PANT.inicio)(); guardar(); if (arriba) { window.scrollTo(0, 0); a.classList.remove('entra'); void a.offsetWidth; a.classList.add('entra'); } }
function confeti() {
  const c = document.createElement('div'); c.className = 'confeti';
  c.innerHTML = Array.from({ length:36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#E8403C', '#fff', '#b9c3dc'][i % 3]};animation-delay:${Math.random() * .4}s;animation-duration:${1.2 + Math.random()}s"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 2800);
}

// ---------- Modo campo y cronómetro ----------
let C = null, reloj = null;
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function abrirCampo(items, alAcabar) { C = { items, i:0, queda:items[0].seg, va:false, alAcabar }; pintarCampo(); $('#campo').classList.add('on'); }
function cerrarCampo() { clearInterval(reloj); reloj = null; C = null; $('#campo').classList.remove('on'); }
function pintarCampo() {
  const it = C.items[C.i], varios = C.items.length > 1, fin = C.queda === 0;
  $('#campo').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><span class="eti" style="margin:0">${varios ? `Bloque ${C.i + 1} de ${C.items.length}` : 'Cronómetro'}</span><button class="atras" data-a="salirCampo">Salir ✕</button></div>
  <h2 style="margin-top:18px">${it.nombre}</h2><p class="gris" style="margin-top:8px">${it.sub || ''}</p>
  <div class="reloj ${fin ? 'fin' : ''}">${mmss(C.queda)}</div><p class="cursiva" style="font-size:18px;min-height:27px">${fin ? '¡Tiempo!' : ''}</p>
  <div class="ctrl">${varios ? '<button class="btn sec" data-a="cAnt">‹</button>' : ''}<button class="btn" data-a="${fin && !varios ? 'cHecho' : 'cVa'}">${fin ? (varios ? 'Repetir' : 'Hecho') : C.va ? 'Pausa' : 'Empezar'}</button>${varios ? '<button class="btn sec" data-a="cSig">›</button>' : ''}</div>`;
}
function tic() { if (!C || !C.va) return; C.queda--; if (C.queda <= 0) { C.queda = 0; C.va = false; clearInterval(reloj); reloj = null; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } pintarCampo(); }

// ---------- Voz ----------
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, HAY_VOZ = !!Rec && window.isSecureContext;
function dictar() {
  const r = new Rec(), b = $('#btnVoz'); r.lang = 'es-ES'; b.textContent = 'Escuchando…'; b.classList.add('on');
  r.onresult = ev => { const t = ev.results[0][0].transcript, a = $('#campoTexto'); a.value += (a.value && !a.value.endsWith('\n') ? '\n' : '') + t; S.eq.jugadores = a.value; $('#sig').disabled = false; guardar(); };
  r.onend = r.onerror = () => { b.textContent = 'Dictar'; b.classList.remove('on'); };
  r.start();
}

// ---------- Acciones ----------
const obj = () => (S.rama === 'entrenador' ? S.eq : S.yo);
function avanzar() {
  const lista = PASOS[S.rama];
  if (S.paso < lista.length - 1) { S.paso++; return pintar(true); }
  if (S.rama === 'entrenador') { S.pro = false; S.plan = hacerPlan(S.eq); S.semana = 1; S.notaSemana = ''; S.post = {}; S.pasoPartido = null; S.rival = []; S.cambios = {}; S.nivelEj = {}; S.ses = 0; S.abierto = -1; S.v = 'listoEq'; }
  else { S.pro = false; S.ruta = hacerRuta(S.yo); S.hechos = 0; S.v = 'listoYo'; }
  pintar(true);
}
const ACC = {
  rama(v) { S.rama = v; S.paso = 0; S.v = 'quiz'; pintar(true); },
  seguir() { S.v = S.rama === 'jugador' && S.ruta ? 'ruta' : S.plan ? 'semana' : 'ruta'; S.rama = S.v === 'ruta' ? 'jugador' : 'entrenador'; pintar(true); },
  borrar() { S = VACIO(); pintar(true); },
  atras() {
    if (S.v === 'quiz') { if (S.paso > 0) S.paso--; else S.v = 'inicio'; }
    else if (S.v === 'listoEq' || S.v === 'listoYo') { S.v = 'quiz'; S.paso = PASOS[S.rama].length - 1; }
    else if (S.v === 'pro') S.v = S.vuelve;
    else if (S.v === 'semana') S.v = 'listoEq'; else if (S.v === 'ruta') S.v = 'listoYo'; else if (S.v === 'ejercicio') S.v = 'ruta';
    pintar(true);
  },
  uno(v) { const k = PASOS[S.rama][S.paso].k; if (k === 'modalidad' && obj().modalidad !== v) { S.eq.lista = S.rama === 'entrenador' ? [] : S.eq.lista; if (S.rama === 'jugador') S.yo.pos = null; } obj()[k] = v; avanzar(); },
  dos(v) { const o = S.eq, sel = [o.problema, o.problema2].filter(Boolean), i = sel.indexOf(v); if (i >= 0) sel.splice(i, 1); else if (sel.length < 2) sel.push(v); else sel[1] = v; o.problema = sel[0] || null; o.problema2 = sel[1] || null; pintar(); },
  multi(v) { const a = obj()[PASOS[S.rama][S.paso].k], i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); pintar(); },
  num(v) { const p = PASOS[S.rama][S.paso]; S.eq.num = Math.max(p.min, Math.min(p.max, S.eq.num + +v)); pintar(); },
  ejemplo() { S.eq.lista = leerJugadores(EJEMPLO[S.eq.modalidad || 'f7']).map(j => ({ mote:j.mote, r:j.r })); pintar(); },
  masChips(v) { (S.masChips = S.masChips || []).push(+v); const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  chip(v) { const [i, k] = v.split(','), r = S.eq.lista[+i].r; if (r[k]) delete r[k]; else { r[k] = 1; if (CONTRARIO[k]) delete r[CONTRARIO[k]]; } const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  masJug() { S.eq.lista.push({ mote:'', r:{} }); pintar(); },
  delJug(v) { S.eq.lista.splice(+v, 1); if (!S.eq.lista.length) S.eq.lista.push({ mote:'', r:{} }); pintar(); },
  modoJug(v) { S.eq.modoJug = v; pintar(true); },
  convertir() { const nuevos = leerJugadores(S.eq.jugadores).map(j => ({ mote:j.mote, r:j.r })); S.eq.lista = S.eq.lista.filter(j => j.mote || Object.keys(j.r).length).concat(nuevos); S.eq.jugadores = ''; S.eq.modoJug = 'fichas'; pintar(true); },
  post(v) { const [i, n] = v.split(',').map(Number), k = S.ses + '-' + i; if (S.post[k] === n) delete S.post[k]; else S.post[k] = n; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  pasoPartido(v) { S.pasoPartido = S.pasoPartido === v ? null : v; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  rival(v) { if (!S.pro) return ACC.pro(); const i = S.rival.indexOf(v); i < 0 ? S.rival.push(v) : S.rival.splice(i, 1); const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  siguiente() {
    if (!S.pro) return ACC.pro();
    const id = k => { const [d, i] = k.split('-').map(Number); return S.cambios[k] || S.plan.sesiones[d][i].id; };
    const repetir = Object.keys(S.post).filter(k => S.post[k] === -1).map(id), evitar = Object.keys(S.post).filter(k => S.post[k] === 1).map(id);
    const partes = [];
    if (repetir.length) partes.push(`Repetimos ${repetir.map(x => '«' + EJ(x).nombre + '»').join(' y ')} en versión más fácil, porque no salió.`);
    if (evitar.length) partes.push(`Dejamos descansar ${evitar.map(x => '«' + EJ(x).nombre + '»').join(' y ')}, que ya salió bien.`);
    const psEq = S.partidos.filter(x => x.ent), deDatos = !S.pasoPartido && problemaDeDatos(psEq);
    if (deDatos && deDatos !== S.eq.problema) { S.eq.problema = deDatos; partes.push(`Los datos de ${psEq.length === 1 ? 'tu partido' : 'tus ' + psEq.length + ' partidos'} cambian el foco: ${PROBLEMAS[deDatos].t.toLowerCase()}.`); }
    if (S.pasoPartido && S.pasoPartido !== S.eq.problema) { S.eq.problema = S.pasoPartido; partes.push(`El foco pasa a lo que viste en el partido: ${PROBLEMAS[S.pasoPartido].t.toLowerCase()}.`); }
    if (!partes.length) partes.push('Mismo foco, con ejercicios distintos para no repetir.');
    S.semana++; S.plan.sesiones = hacerSemana(S.eq, { offset:S.semana - 1, repetir, evitar });
    S.cambios = {}; S.nivelEj = {}; S.post = {}; S.pasoPartido = null; S.ses = 0; S.abierto = -1; S.notaSemana = partes.join(' ');
    S.plan.sesiones.forEach((ses, d) => ses.forEach((b, i) => { if (repetir.includes(b.id)) S.nivelEj[d + '-' + i] = -1; }));
    pintar(true);
  },
  datos() { S.vuelveDatos = S.v; S.v = 'datos'; pintar(true); },
  salirDatos() { S.v = S.vuelveDatos || (S.rama === 'entrenador' ? 'semana' : 'ruta'); pintar(true); },
  empezarPartido(v) { const i = $('#rivalNom'); S.vivo = { nivel:v, c:{}, h:[], hp:[], parte:1, p:{ 1:{}, 2:{} }, ent:S.rama === 'entrenador', rival:(i && i.value.trim()) || '', fecha:new Date().toLocaleDateString('es-ES', { day:'numeric', month:'short' }) }; pintar(true); },
  parte() { const V = S.vivo; V.parte = V.parte === 1 ? 2 : 1; V.pide = null; pintar(); },
  suma(v) { const V = S.vivo; V.c[v] = (V.c[v] || 0) + 1; V.h.push(v); V.hp.push(V.parte); V.p[V.parte][v] = (V.p[V.parte][v] || 0) + 1; V.pide = V.ent && V.nivel !== 'eq_facil' && ['gf', 'tf', 'gbp'].includes(v) ? v : null; if (v === 'gbp') V.c.gf = (V.c.gf || 0) + 1; if (v === 'gcbp') V.c.gc = (V.c.gc || 0) + 1; if (navigator.vibrate) navigator.vibrate(20); pintar(); const bt = document.querySelector(`[data-a="suma"][data-v="${v}"]`); if (bt) bt.classList.add('pop'); },
  quien(v) { const V = S.vivo; if (!V.pide) return; V.q = V.q || {}; V.q[V.pide] = V.q[V.pide] || {}; V.q[V.pide][v] = (V.q[V.pide][v] || 0) + 1; V.pide = null; pintar(); },
  deshacer() { const V = S.vivo, k = V.h.pop(), pt = V.hp.pop(); V.pide = null; if (!k) return; V.c[k]--; V.p[pt][k]--; if (k === 'gbp') V.c.gf--; if (k === 'gcbp') V.c.gc--; pintar(); },
  finPartido() { S.vivo.fin = true; pintar(true); },
  activarDatos() { (S.rama === 'entrenador' ? S.eq : S.yo).datos = 'si'; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  guardarPartido() { const V = S.vivo; confeti(); S.partidos.push({ ent:V.ent, c:V.c, q:V.q || {}, p:V.p, rival:V.rival, fecha:V.fecha }); S.vivo = null;
    if (!V.ent) { const fd = focoDeDatos(S.partidos.filter(x => !x.ent));
      if (fd && fd[0] !== S.yo.foco) { S.yo.foco = fd[0]; S.ruta = hacerRuta(S.yo); S.hechos = 0; S.notaRuta = `Porque en tus partidos ${fd[1]}, tu ruta empieza ahora por ${FOCO_T[fd[0]]}. Estos ejercicios trabajan justo eso.`; } }
    pintar(true); },
  pro() { S.vuelve = S.v; S.v = 'pro'; pintar(true); },
  hacersePro() { S.pro = true; S.v = S.vuelve; pintar(true); },
  dictar, sig: avanzar,
  ir(v) { S.v = v; pintar(true); },
  sesDia(v) { if (+v > 0 && !S.pro) return ACC.pro(); S.ses = +v; S.abierto = -1; pintar(true); },
  abre(v) { S.abierto = S.abierto === +v ? -1 : +v; guardar(); },
  nivel(v) { const [i, n] = v.split(',').map(Number), k = S.ses + '-' + i; S.nivelEj[k] = S.nivelEj[k] === n ? 0 : n; S.abierto = i; pintar(); },
  cambiar(v) {
    const i = +v, k = S.ses + '-' + i, s = S.plan.sesiones[S.ses], actual = S.cambios[k] || s[i].id, fase = EJ(actual).fase;
    const enUso = s.map((b, j) => (j === i ? null : S.cambios[S.ses + '-' + j] || b.id));
    const alt = EJERCICIOS.filter(e => e.fase === fase && e.min <= +S.eq.num && !enUso.includes(e.id));
    S.cambios[k] = alt[(alt.findIndex(e => e.id === actual) + 1) % alt.length].id; S.nivelEj[k] = 0; S.abierto = i; pintar();
  },
  campo() { abrirCampo(S.plan.sesiones[S.ses].map((b, i) => { const e = EJ(S.cambios[S.ses + '-' + i] || b.id); return { nombre:e.nombre, seg:b.min * 60, sub:e.corregir[0] }; })); },
  nodo(v) { if (+v > S.hechos) return; if (+v >= GRATIS_RUTA && !S.pro) return ACC.pro(); S.ej = +v; S.v = 'ejercicio'; pintar(true); },
  crono() { const e = EJ(S.ruta[S.ej].id); abrirCampo([{ nombre:e.nombre, seg:e.seg, sub:e.corregir[0] }], () => { if (S.ej === S.hechos) S.hechos++; S.v = 'ruta'; pintar(true); }); },
  salirCampo: cerrarCampo,
  cVa() { if (C.queda === 0) C.queda = C.items[C.i].seg; C.va = !C.va; clearInterval(reloj); reloj = C.va ? setInterval(tic, 1000) : null; pintarCampo(); },
  cHecho() { const f = C.alAcabar; cerrarCampo(); if (f) f(); },
  cAnt() { ACC.cIr(-1); }, cSig() { ACC.cIr(1); },
  cIr(d) { C.i = Math.max(0, Math.min(C.items.length - 1, C.i + d)); C.queda = C.items[C.i].seg; C.va = false; clearInterval(reloj); reloj = null; pintarCampo(); },
};
document.addEventListener('click', ev => { const el = ev.target.closest('[data-a]'); if (el && ACC[el.dataset.a]) ACC[el.dataset.a](el.dataset.v); });
document.addEventListener('input', ev => {
  if (ev.target.classList.contains('mote')) { S.eq.lista[+ev.target.dataset.j].mote = ev.target.value; return guardar(); }
  if (ev.target.id !== 'campoTexto') return;
  const paso = PASOS[S.rama][S.paso]; obj()[paso.t === 'fichas' ? 'jugadores' : paso.k] = ev.target.value; $('#sig').disabled = !ev.target.value.trim(); guardar();
});
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'campoTexto' && ev.target.tagName === 'INPUT' && !$('#sig').disabled) avanzar(); });
pintar();

if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});

(() => { const d = document.createElement('div'); d.className = 'arranque'; d.innerHTML = '<div><span>La vuelta del traje</span><b>TRAJE FC</b></div>'; document.body.appendChild(d); setTimeout(() => d.classList.add('fuera'), 700); setTimeout(() => d.remove(), 1200); })();
