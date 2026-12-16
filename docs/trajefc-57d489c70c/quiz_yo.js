// Cuestionario del jugador, segunda vuelta (16/12/2026, Pablo): varias cosas que mejorar, de 1 a 7 días,
// más sitios donde entrenar (con o sin portería) y más opciones de con quién. Se carga la última.
const conFocos = () => { if (S.yo && !Array.isArray(S.yo.focos)) S.yo.focos = S.yo.foco ? [S.yo.foco] : []; };
conFocos();
const MAX_FOCOS = 3;
const SITIO = { casa:['casa', false], pared:['pared', false], parque:['campo', false], porteria:['campo', true], pista:['campo', true] };
(() => { const L = PASOS.jugador, at = k => L.findIndex(p => p.k === k);
  L[at('foco')] = { k:'focos', t:'multi', q:'¿Qué quieres mejorar?', sub:`Elige hasta ${MAX_FOCOS}. La primera que toques es la principal; las sesiones se van turnando entre ellas.`, ops:() => cfg().focos };
  L[at('dias')] = Object.assign(L[at('dias')], { ops:[1, 2, 3, 4, 5, 6, 7].map(n => [String(n), n === 1 ? '1 día' : n + ' días', n === 7 ? 'Todos los días: las sesiones son cortas' : '']) });
  L[at('lugar')] = { k:'sitio', t:'uno', q:'¿Dónde vas a entrenar?', ops:[['casa', 'En casa', 'Poco espacio y sin pared'], ['pared', 'Patio o calle con pared', 'Para pases y controles contra la pared'], ['parque', 'Parque o descampado', 'Espacio, pero sin portería'], ['porteria', 'Campo con portería', 'De fútbol 7 u 11'], ['pista', 'Pista con portería', 'De fútbol sala o del barrio']] };
  L[at('ayuda')] = { k:'conQuien', t:'uno', q:'¿Con quién vas a entrenar?', ops:() => { const gk = PK(S.yo.pos) === 'portero';
    return [['solo', 'Solo'], ['familia', 'Con mi padre, mi madre o un familiar', gk ? 'Que me tire a puerta y me lance balones' : 'Que me pase o me lance el balón'], ['amigo', 'Con un amigo o un compañero', gk ? 'Que me tire a puerta' : 'Para pases y uno contra uno'], ['grupo', 'Con varios amigos', 'Ejercicios en pareja, por turnos'], ['depende', 'Depende del día', 'Te pongo sesiones para hacer solo; si un día tienes a alguien, lo activas en tu panel']]; } };
})();
if (typeof PORQUE !== 'undefined') { PORQUE.jugador.sitio = 'Solo te pongo ejercicios que caben donde entrenas. Con portería, los tiros van a portería.'; PORQUE.jugador.conQuien = 'Con alguien, entran también los ejercicios en pareja.'; PORQUE.jugador.dias = 'Aparte de los entrenos con tu equipo. Lo ves en tu anillo de la semana.'; }

// Qué mejorar: varias, en orden
const _quizF = PANT.quiz;
PANT.quiz = function () { conFocos(); let h = _quizF(); const p = PASOS[S.rama][S.paso];
  if (S.rama === 'jugador' && p.k === 'focos') { const F = S.yo.focos;
    F.forEach((k, i) => { h = h.replace(`data-a="multi" data-v="${k}">✓ `, `data-a="multi" data-v="${k}"><span class="pill">${i === 0 ? 'Principal' : i + 1 + '.ª'}</span> `); });
    h = h.replace(/<button class="btn" id="sig" data-a="sig"\s*>Continuar<\/button>/, F.length ? `<button class="btn" id="sig" data-a="sig">Continuar · ${F.length} elegida${F.length === 1 ? '' : 's'}</button>` : '<button class="btn" id="sig" data-a="sig" disabled>Elige al menos una</button>'); }
  return h; };
const _multiF = ACC.multi;
ACC.multi = function (v) { const p = PASOS[S.rama][S.paso]; if (!(S.rama === 'jugador' && p.k === 'focos')) return _multiF.call(ACC, v);
  conFocos(); const F = S.yo.focos, i = F.indexOf(v); if (i >= 0) F.splice(i, 1); else if (F.length < MAX_FOCOS) F.push(v); else { F.pop(); F.push(v); }
  S.yo.foco = F[0] || null; pintar(); };

// Sitio y compañía: se traducen a lo que entiende el motor de la ruta
const _unoF = ACC.uno;
ACC.uno = function (v) { const p = S.v === 'quiz' && PASOS[S.rama][S.paso];
  if (p && S.rama === 'jugador') {
    if (p.k === 'sitio' && SITIO[v]) { S.yo.lugar = SITIO[v][0]; S.yo.porteria = SITIO[v][1]; }
    if (p.k === 'conQuien') S.yo.ayuda = v === 'solo' || v === 'depende' ? 'solo' : 'ayuda';
    if ((p.k === 'pos' && S.yo.pos !== v) || (p.k === 'modalidad' && S.yo.modalidad !== v)) S.yo.focos = [];
  }
  return _unoF.call(ACC, v); };

// Las sesiones se turnan entre lo que quiere mejorar
const _rutaF = hacerRuta;
hacerRuta = function (yo) { conFocos(); prep(); const val = ((POS[PK(yo.pos)] || POS.medio).focos || []).map(x => x[0]), F = (yo.focos || []).filter(f => val.includes(f));
  if (yo.foco && !F.includes(yo.foco)) { F.unshift(yo.foco); F.length = Math.min(F.length, MAX_FOCOS); yo.focos = F; }   // los datos de un partido cambiaron el foco
  yo.focos = F; if (F.length > 1) yo.foco = F[S.sesN % F.length];
  return _rutaF(yo); };
const focosTxt = () => { conFocos(); const F = S.yo.focos.length ? S.yo.focos : [S.yo.foco]; const t = F.map(f => ((cfg().focos.find(x => x[0] === f) || [, f || ''])[1] || '').toLowerCase()).filter(Boolean);
  return t.length > 1 ? t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1] : t[0] || ''; };

// Con portería: los tiros, a portería
const _ejF = PANT.ejercicio;
PANT.ejercicio = function () { const h = _ejF(); const r = S.ruta && S.ruta[S.ej], e = r && EJ(r.id);
  if (!S.yo.porteria || !e || !(e.foco || []).includes('tiro')) return h;
  return h.replace('<div class="pie">', '<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Tienes portería</div><p>Tira a la portería de verdad en vez de a la diana o a la pared: apunta a las esquinas y cuenta cuántos entran.</p></div><div class="pie">'); };

// Ficha y resumen: todo lo que quiere mejorar, y «1 día» en singular
const _listoF = PANT.listoYo;
PANT.listoYo = function () { let h = _listoF(); const F = S.yo.focos || [];
  if (F.length > 1) h = h.replace(/Quieres mejorar: <b>[^<]*<\/b>/, `Quieres mejorar: <b>${focosTxt()}</b>`).replace(/quieres mejorar <b>[^<]*<\/b>/, `quieres mejorar <b>${focosTxt()}</b>. Las sesiones se turnan: hoy toca <b>${focoTxt().toLowerCase()}</b>`);
  if (S.yo.porteria) h = h.replace('</ul><p class="peq gris" style="margin-top:8px">', '<li>Como tienes portería, los tiros van a portería.</li></ul><p class="peq gris" style="margin-top:8px">');
  return h.replace(/\b1 días\b/g, '1 día'); };
const _panelF = PANT.panel;
PANT.panel = function () { return _panelF().replace(/\b1 días\b/g, '1 día'); };

// ---------- Más datos para personalizar (Pablo: «edad, estado de forma física… mucho más personalizado») ----------
const EDAD_YO = [['6-9', '6 a 9 años'], ['10-11', '10 y 11 años'], ['12-13', '12 y 13 años'], ['14-15', '14 y 15 años'], ['16-18', '16 a 18 años'], ['adulto', 'Más de 18']];
(() => { const L = PASOS.jugador, at = k => L.findIndex(p => p.k === k);
  L.splice(at('nombre') + 1, 0, { k:'edad', t:'uno', q:'¿Cuántos años tienes?', ops:EDAD_YO });
  L.splice(at('pos') + 1, 0, { k:'pierna', t:'uno', q:'¿Con qué pierna le das mejor?', ops:[['derecha', 'Con la derecha'], ['izquierda', 'Con la izquierda'], ['ambas', 'Con las dos igual']] });
  L.splice(at('nivel') + 1, 0, { k:'forma', t:'uno', q:'¿Cómo estás de forma?', ops:[['baja', 'Me canso pronto', 'Empiezo o vuelvo después de un tiempo parado'], ['normal', 'Aguanto un partido normal'], ['buena', 'Aguanto todo y quiero apretar']] });
  const d = at('datos'); if (d >= 0) L.splice(d, 1);       // se pregunta en el primer partido, no aquí: el cuestionario ya es largo
})();
if (typeof RASGOS_YO !== 'undefined') for (const k of ['zurdo', 'ambas']) { const i = RASGOS_YO.findIndex(r => r[0] === k); if (i >= 0) RASGOS_YO.splice(i, 1); }
if (typeof PORQUE !== 'undefined') Object.assign(PORQUE.jugador, { edad:'Con menos edad, sesiones más cortas y más de juego.', pierna:'Te pondré series con la otra pierna para que no seas de una sola.', forma:'Cambia cuántas series haces y cuánto descansas entre ellas.' });
if (S.yo && !S.yo.datos) S.yo.datos = 'si';
const ajustePersonal = () => (S.yo.forma === 'baja' ? -1 : 0) + (S.yo.edad === '6-9' ? -1 : 0);
const descansoPersonal = () => ({ baja:45, buena:20 }[S.yo.forma] || 30);
const piernaMala = () => ({ derecha:'izquierda', izquierda:'derecha' }[S.yo.pierna]);

// En cada ejercicio: la otra pierna y, para los pequeños, en forma de juego
const _ejP = PANT.ejercicio;
PANT.ejercicio = function () { let h = _ejP(); const pm = piernaMala(), r = S.ruta && S.ruta[S.ej], e = r && EJ(r.id); if (!e || e.gk) return h;
  const extra = [pm && nSeries(r) > 1 ? `Haz 1 de cada ${Math.min(3, nSeries(r))} series solo con la <b>${pm}</b>: así dejas de depender de una pierna.` : '',
    S.yo.edad === '6-9' ? 'Conviértelo en juego: cuenta en voz alta, bate tu récord o reta a alguien de casa.' : ''].filter(Boolean);
  return extra.length ? h.replace('<div class="pie">', `<div class="tarjeta"><div class="eti">Para ti</div>${extra.map(x => `<p style="margin-top:6px">${x}</p>`).join('')}</div><div class="pie">`) : h; };

// Que se vea qué se ha personalizado
const _listoP = PANT.listoYo;
PANT.listoYo = function () { if (!S.yo.datos) S.yo.datos = 'si'; let h = _listoP(); const y = S.yo, menor = ['6-9', '10-11', '12-13'].includes(y.edad), ed = { '6-9':'entre 6 y 9 años', '10-11':'10 u 11 años', '12-13':'12 o 13 años', '14-15':'14 o 15 años', '16-18':'entre 16 y 18 años', adulto:'más de 18 años' }[y.edad] || '';
  const L = [ed && `Tienes ${ed}${y.edad === '6-9' ? ': sesiones más cortas y en forma de juego' : ''}.`,
    y.forma && `Forma ${{ baja:'baja: una serie menos y 45 s de descanso', normal:'normal: 30 s de descanso entre series', buena:'buena: solo 20 s de descanso, para apretar' }[y.forma]}.`,
    piernaMala() && `Le das mejor con la ${y.pierna}: parte de las series van con la ${piernaMala()}.`,
    y.porteria && 'Tienes portería: los tiros van a portería.'].filter(Boolean);
  if (L.length) h = h.replace('<div class="eti sec" style="margin-top:26px">Por qué este plan</div>', `<div class="eti sec" style="margin-top:26px">Por qué este plan</div><div class="tarjeta"><div class="eti">Hecho para ti</div><ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>${menor ? '<p class="peq gris" style="margin-top:8px">Como tienes menos de 14 años, pide a tu padre o tu madre que revise la app contigo.</p>' : ''}</div>`);
  return h; };
pintar();
