// Qué se cuenta en cada partido (16/12/2026, Pablo: «depende de lo que quiera mejorar… depende de cuántos sean»).
// Se carga ANTES de apuntar.js: el móvil de quien apunta lee el enlace al cargar y necesita estas claves.
// Criterio de diseño (de Claude, no es un dato con fuente): una persona que mira un partido cuenta bien
// unas 5 o 6 cosas a la vez; con más se le escapan. Por eso cada plan lleva como mucho 6 botones.

// ---------- Qué es cada botón: cuenta cuando… / no cuenta si… ----------
const EV = {
  // Equipo
  gf:['Gol nuestro', 'Cada gol que metemos.', ''],
  gc:['Gol de ellos', 'Cada gol que nos meten.', ''],
  tf:['Tiro nuestro', 'Cualquier intento de marcar nuestro que no acaba en gol: a puerta, fuera o tapado.', 'Un centro que no remata nadie.'],
  tc:['Tiro de ellos', 'Cualquier intento de marcar de ellos que no acaba en gol.', 'Un centro que no remata nadie.'],
  tpu:['Tiro nuestro a puerta', 'Un tiro nuestro que iba entre los palos: lo para el portero o lo sacan en la línea.', 'Los que van fuera o los tapa un defensa.'],
  cf:['Córner nuestro', 'Cada córner a favor.', ''],
  cc:['Córner de ellos', 'Cada córner en contra.', ''],
  per:['Pérdida en nuestro campo', 'Perdemos el balón en nuestra mitad: mal pase, nos lo roban o control que se va.', 'Un pelotazo largo hacia su campo.'],
  rec:['Robo en su campo', 'Recuperamos el balón en la mitad de ellos.', 'Un saque de banda o de portería a nuestro favor.'],
  robn:['Robo en nuestro campo', 'Recuperamos el balón en nuestra mitad.', 'Un saque a nuestro favor.'],
  ff:['Falta que hacemos', 'Cada falta que pita el árbitro contra nosotros.', ''],
  fr:['Falta que nos hacen', 'Cada falta que pita el árbitro a nuestro favor.', ''],
  gbp:['Gol nuestro a balón parado', 'Gol que nace de un córner, una falta o un saque de banda.', ''],
  gcbp:['Gol de ellos a balón parado', 'Gol de ellos que nace de un córner, una falta o un saque de banda.', ''],
  lla:['Llegada nuestra al área', 'Entramos al área de ellos con el balón o la ponemos dentro con peligro.', 'Un balón largo que se lleva el portero sin problema.'],
  llc:['Llegada de ellos al área', 'Ellos entran a nuestra área con el balón o la ponen dentro con peligro.', 'Un balón largo que se lleva nuestro portero sin problema.'],
  pa:['Centro o pase al área', 'Ponemos un balón dentro del área que alguien nuestro puede rematar.', 'Un balón que se va directo fuera o al portero.'],
  dg:['Duelo ganado', 'Un uno contra uno o un balón dividido que se queda uno nuestro.', ''],
  dp:['Duelo perdido', 'Un uno contra uno o un balón dividido que se queda uno de ellos.', ''],
  seg:['Segunda jugada ganada', 'Tras un rebote, un despeje o un balón dividido, el balón suelto lo coge uno nuestro.', ''],
  sal:['Salida limpia', 'Sacamos el balón desde atrás con pases y pasamos del medio campo sin perderlo.', 'Un pelotazo largo sin dueño.'],
  pl:['Pelotazo sin dueño', 'Lanzamos el balón largo desde atrás sin buscar a nadie y se lo quedan ellos.', 'Un pase largo que llega a uno nuestro.'],
  pcon:['Pérdida que acaba en contra', 'Perdemos el balón y ellos salen rápido y llegan a nuestra área en pocos segundos.', 'Una pérdida tras la que nos da tiempo a colocarnos.'],
  rtr:['Recuperamos rápido', 'Perdemos el balón y lo volvemos a recuperar en unos 5 segundos.', ''],
  ai:['Nos atacan por nuestra izquierda', 'Cada ataque de ellos que llega a nuestra área por nuestra banda izquierda.', ''],
  ac:['Nos atacan por el centro', 'Cada ataque de ellos que llega a nuestra área por el centro.', ''],
  ad:['Nos atacan por nuestra derecha', 'Cada ataque de ellos que llega a nuestra área por nuestra banda derecha.', ''],
  bpr:['Falta peligrosa de ellos', 'Una falta a favor de ellos cerca de nuestra área, desde donde pueden tirar o centrar.', ''],
  // Jugador
  gol:['Gol', 'Cada gol que mete.', ''],
  tiro:['Tiro', 'Cada vez que intenta marcar y no es gol.', 'Un centro.'],
  tp:['Tiro a puerta', 'Un tiro que iba entre los palos: lo para el portero o lo sacan en la línea.', 'Los que van fuera o los tapa un defensa.'],
  pb:['Pase bueno', 'Un pase que llega a un compañero y lo puede controlar.', 'Un pase de dos metros sin nadie cerca: cuenta solo si había algo de presión o distancia.'],
  pm:['Pase fallado', 'Un pase que no llega a un compañero: lo corta un rival o se va fuera.', ''],
  plb:['Pase largo que llega', 'Un pase de más de media cancha o un cambio de banda que controla un compañero.', ''],
  plm:['Pase largo fallado', 'Un pase largo que se queda un rival o se va fuera.', ''],
  clave:['Pase que deja tirar', 'Un pase tras el que el compañero tira a puerta.', ''],
  cen:['Centro que llega', 'Un centro que remata o controla un compañero dentro del área.', 'Un centro que despejan o se va fuera.'],
  reg:['Regate que sale', 'Encara a un rival y lo deja atrás con el balón.', 'Un pase al compañero sin superar a nadie.'],
  regm:['Regate fallado', 'Encara a un rival y le quita el balón.', ''],
  ctlb:['Control bueno', 'Recibe con un rival cerca y el balón se queda pegado: puede seguir jugando.', ''],
  ctlm:['Control que se escapa', 'El balón le rebota lejos al recibir y lo pierde o tiene que correr a por él.', ''],
  ctl:['Balón que aguanto de espaldas', 'Recibe de espaldas a la portería con un defensa encima y la protege o la descarga a un compañero.', ''],
  rob:['Robo o corte', 'Le quita el balón a un rival o corta un pase.', 'Un balón que le llega sin disputa.'],
  perd:['Pérdida', 'Pierde el balón: se lo quitan, mal control o mal pase.', ''],
  duel:['Duelo ganado', 'Un rival le encara o disputan un balón y se lo queda él o lo saca.', ''],
  duelm:['Duelo perdido', 'Un rival le regatea o se queda el balón dividido.', ''],
  desp:['Despeje', 'Saca el balón de cerca de su área cuando había peligro.', ''],
  falta:['Falta que hago', 'Cada falta que le pitan a él.', ''],
  fj:['Fuera de juego', 'Cada vez que le pitan fuera de juego.', ''],
  // Portero
  par:['Parada', 'Para un tiro que iba a puerta, con la mano, el pie o el cuerpo.', ''],
  pard:['Parada tirándome', 'Para un tiro tirándose al suelo a un lado.', ''],
  blo:['Blocaje sin rechace', 'Para y el balón se queda en sus manos.', ''],
  rech:['Parada con rechace', 'Para pero el balón le rebota delante.', ''],
  enc:['Gol encajado', 'Cada gol que le meten.', ''],
  sal_p:['Salida que gano', 'Sale de la portería a por un balón (centro o pase al hueco) y se lo queda o lo despeja.', ''],
  salm:['Salida que pierdo', 'Sale a por un balón y no llega o se le escapa.', ''],
  alt:['Balón alto que atrapo', 'Un centro o córner que atrapa con las manos.', ''],
  altm:['Balón alto que se me escapa', 'Un centro o córner que se le escapa de las manos o no llega.', ''],
  uno:['Uno contra uno ganado', 'Un delantero se queda solo ante él y no marca.', ''],
  unom:['Uno contra uno perdido', 'Un delantero se queda solo ante él y marca.', ''],
};
// El portero ya usaba «sal» para su salida: se mantiene esa clave en sus planes
const EVK = (k, pos) => (pos === 'portero' && k === 'sal' ? EV.sal_p : EV[k]);
const defDe = (k, pos) => { const e = EVK(k, pos); return e ? e[1] + (e[2] ? ' No cuenta: ' + e[2].charAt(0).toLowerCase() + e[2].slice(1) : '') : ''; };

// ---------- Planes del equipo: según el problema y el puesto del que apunta ----------
const PLAN_EQ = {
  goles_contra:{ todo:['gf','gc','tc','llc','per','dg'], ataque:['gf','tf','lla','cf','rec'], defensa:['gc','tc','llc','per','dg','dp'] },
  contra:{ todo:['gf','gc','tc','pcon','rtr','per'], ataque:['gf','tf','lla','cf','rec'], defensa:['gc','tc','pcon','rtr','per'] },
  salida:{ todo:['gf','gc','sal','per','pl','tc'], ataque:['gf','tf','lla','cf','rec'], defensa:['gc','tc','sal','per','pl'] },
  sin_ocasiones:{ todo:['gf','gc','tf','lla','pa','rec'], ataque:['gf','tf','tpu','lla','pa','cf'], defensa:['gc','tc','rec','per','dg'] },
  intensidad:{ todo:['gf','gc','dg','dp','seg','rec'], ataque:['gf','tf','lla','rec','seg'], defensa:['gc','tc','dg','dp','seg'] },
  gol:{ todo:['gf','gc','tf','tpu','lla','tc'], ataque:['gf','tf','tpu','lla','pa','cf'], defensa:['gc','tc','rec','per','dg'] },
  posesion:{ todo:['gf','gc','per','rec','pl','tf'], ataque:['gf','tf','lla','per','sal'], defensa:['gc','tc','rec','per','dg'] },
  duelos:{ todo:['gf','gc','dg','dp','tc','rec'], ataque:['gf','tf','dg','dp','lla'], defensa:['gc','tc','dg','dp','llc'] },
  estaticos:{ todo:['gf','gc','lla','tf','per','rec'], ataque:['gf','tf','lla','pa','per'], defensa:['gc','tc','rec','per','dg'] },
  robar:{ todo:['gf','gc','rec','robn','tc','dg'], ataque:['gf','tf','lla','rec'], defensa:['gc','tc','rec','robn','dg','dp'] },
};
const PUESTO_T = { todo:'Todo en uno', ataque:'Ataque nuestro', defensa:'Defensa nuestra' };
Object.entries(PLAN_EQ).forEach(([pr, P]) => Object.entries(P).forEach(([pu, ks]) => {
  DATOS[`pu_${pu}_${pr}`] = { t:PUESTO_T[pu], d:`${ks.length} botones para «${PROBLEMAS[pr].t}»`, b:ks.map(k => [k, EV[k][0]]), pr };
}));
const claveEq = (puesto = 'todo') => { const pr = (S.eq && S.eq.problema) || 'contra'; return DATOS[`pu_${puesto}_${pr}`] ? `pu_${puesto}_${pr}` : 'eq_medio'; };

// ---------- Planes del jugador: 4 de lo que quiere mejorar + lo básico de su posición, como mucho 6 ----------
const BASE_POS = { portero:['par','enc'], defensa:['pb','pm'], medio:['pb','perd'], extremo:['perd','rob'], delantero:['gol','perd'] };
const FOCO_EV = {
  defensa:['duel','duelm','rob','falta'], pase:['pb','pm','clave','perd'], control:['ctlb','ctlm','perd','pb'], regate:['reg','regm','perd','fr'],
  tiro:['tp','tiro','gol','clave'], largo:['plb','plm','pb','pm'],
  blocaje:['blo','rech','alt','altm'], caida:['pard','rech','blo','sal'], alto:['alt','altm','sal','salm'], uno:['uno','unom','sal','salm'], pies:['pb','pm','plb','perd'], agilidad:['pard','rech','sal','salm'],
};
const FOCO_POS = { extremo:{ tiro:['tp','tiro','gol','cen'] }, delantero:{ control:['ctl','perd','pb','duel'] } };
function planYo(pos, foco) {
  const p = PK(pos), f = (FOCO_POS[p] || {})[foco] || FOCO_EV[foco] || [];
  const L = [...new Set([...f, ...(BASE_POS[p] || []), ...((POS[p] || POS.medio).botones || []).map(x => x[0])])].filter(k => EVK(k, p)).slice(0, 6);
  const SAL = { pb:'Salida de balón buena', pm:'Salida de balón fallada' };
  return L.map(k => [k, k === 'tiro' && L.includes('tp') ? 'Tiro fuera' : p === 'defensa' && SAL[k] ? SAL[k] : EVK(k, p)[0]]);
}
Object.keys(POS).forEach(p => (POS[p].focos || []).forEach(([f, t]) => { DATOS[`yo_${p}_${f}`] = { t:'Mi partido', d:`Para mejorar: ${t.toLowerCase()}`, b:planYo(p, f), pos:p, foco:f }; }));
const claveYo = () => { const p = PK(S.yo.pos), f = S.focoPartido || S.yo.foco; return DATOS[`yo_${p}_${f}`] ? `yo_${p}_${f}` : 'yo_' + p; };

// ---------- Lo que dicen los datos: también para los botones nuevos ----------
const _analisisC = analisis;
analisis = function (ps, ent) {
  const out = _analisisC(ps, ent), f = k => ps.reduce((a, x) => a + ((x.c || {})[k] || 0), 0), de = (a, b, t) => { const n = f(a) + f(b); if (n) out.push(t(f(a), n)); };
  if (ent) {
    de('sal', 'pl', (a, n) => `Salís jugando ${a} de ${n} veces; el resto, pelotazo sin dueño.`);
    de('dg', 'dp', (a, n) => `Duelos: ganáis ${a} de ${n}.`);
    if (f('pcon')) out.push(`${f('pcon')} ${f('pcon') === 1 ? 'pérdida acabó' : 'pérdidas acabaron'} en contraataque de ellos${f('rtr') ? `, y recuperasteis rápido ${f('rtr')} ${f('rtr') === 1 ? 'vez' : 'veces'}` : ''}.`);
    if (f('llc')) out.push(`Llegaron ${f('llc')} ${f('llc') === 1 ? 'vez' : 'veces'} a vuestra área.`);
    if (f('seg')) out.push(`Segundas jugadas ganadas: ${f('seg')}.`);
  } else {
    de('duel', 'duelm', (a, n) => `Duelos: ganaste ${a} de ${n}.`);
    de('reg', 'regm', (a, n) => `Regates: te salieron ${a} de ${n}.`);
    de('ctlb', 'ctlm', (a, n) => `Controles con presión: ${a} buenos de ${n}.`);
    de('plb', 'plm', (a, n) => `Pases largos: llegaron ${a} de ${n}.`);
    de('tp', 'tiro', (a, n) => `Tiros: ${a} a puerta de ${n}.`);
    de('uno', 'unom', (a, n) => `Uno contra uno: ganaste ${a} de ${n}.`);
    de('alt', 'altm', (a, n) => `Balones altos: atrapaste ${a} de ${n}.`);
  }
  return out;
};
