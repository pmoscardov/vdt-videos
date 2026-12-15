// Traje FC · qué es gratis y qué es Pro (16/12/2026). Todo en un sitio para poder cambiarlo fácil.
// Idea: lo gratis sirve para probar y enganchar; para usarlo cada semana hace falta Pro.
const GRATIS_PARTIDOS = 1;                       // partidos que se pueden apuntar sin Pro
const PRO_ACC = ['irConv', 'irAsist', 'cambiar', 'otra', 'usarEj'];   // acciones solo Pro
const LISTA_PRO = {
  entrenador:{ gratis:['Tu sistema de juego y quién juega dónde', 'Tu plantilla con la ficha de cada jugador', 'El primer entreno de la semana, completo, y envío por WhatsApp', 'Apuntar tu primer partido', 'Ver los ejercicios de tu plan'],
    pro:['Todos los entrenos de la semana, y una semana nueva cada semana', 'La semana cambia según el partido y lo que funcionó', 'Convocatoria y reparto de minutos', 'Pasar lista y asistencia de cada jugador', 'Todos los partidos, con lo que dicen los datos', 'Análisis con IA de cada partido: hasta 50 por temporada para tu equipo', 'Ficha del próximo rival', 'Biblioteca completa y cambiar cualquier ejercicio'] },
  jugador:{ gratis:['Tu plan según tu posición', `Los ${GRATIS_RUTA} primeros ejercicios de cada sesión`, 'Tu racha y tus logros', 'Apuntar tu primer partido'],
    pro:['La sesión completa, con el reto del día', 'Tus marcas y cómo mejoran', 'Todos tus partidos, con lo que dicen los datos', 'Todos los ejercicios de tu posición', 'Otra sesión cuando quieras'] },
};
PRO_ACC.forEach(k => { const f = ACC[k]; if (f) ACC[k] = function (v) { if (!S.pro) return ACC.pro(); return f.call(ACC, v); }; });
const _empezar = ACC.empezarPartido;
ACC.empezarPartido = function (v) { if (!S.pro && S.partidos.filter(p => p.ent === (S.rama === 'entrenador')).length >= GRATIS_PARTIDOS) return ACC.pro(); _empezar.call(ACC, v); };
function abierto(id) {
  if (S.pro) return true;
  if (S.rama === 'entrenador') return S.plan.sesiones[0].some((b, i) => b.id === id || S.cambios['0-' + i] === id);
  return (S.ruta || []).slice(0, GRATIS_RUTA).some(r => r.id === id);
}
const _verEj = ACC.verEj; ACC.verEj = function (v) { if (!abierto(v)) return ACC.pro(); _verEj.call(ACC, v); };
const CANDADO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>', PRO = ` <span class="lock">${CANDADO}Pro</span>`;
const _bib = PANT.biblio;
PANT.biblio = function () { const h = _bib(); return S.pro ? h : h.replace(/class="ejfila" (data-a="verEj" data-v="([^"]+)"[^>]*><b>)([^<]*)<\/b>/g, (m, a, id, n) => abierto(id) ? m : `class="ejfila cerrado" ${a}${n}${PRO}</b>`).replace(/( ejercicios(?: para tu posición)?)<\/p>/, '$1 · gratis, los de tu plan</p>'); };
const _semana = PANT.semana;
PANT.semana = function () { const h = _semana(); return S.pro ? h : h.split('>Cambiar ejercicio</button>').join('>Cambiar ejercicio · Pro</button>'); };
const _panelP = PANT.panel;
PANT.panel = function () {
  let h = _panelP(); if (S.pro) return h;
  ['Convocatoria y minutos', 'Preparar convocatoria y minutos', 'Entreno hecho: pasar lista'].forEach(t => { h = h.split('>' + t + '</button>').join('>' + t + ' · Pro</button>'); });
  const L = LISTA_PRO[S.rama === 'entrenador' ? 'entrenador' : 'jugador'];
  return h.replace('<div class="enlaces">', `<div class="tarjeta propromo"><div class="eti rojo">Versión gratis</div><p>Con Pro: ${L.pro.slice(0, 3).map(x => x.charAt(0).toLowerCase() + x.slice(1)).join(', ')}…</p><button class="mini on" data-a="pro">Probar Pro 7 días gratis</button></div><div class="enlaces">`);
};
PANT.pro = function () {
  const ent = S.rama === 'entrenador', L = LISTA_PRO[ent ? 'entrenador' : 'jugador'], [anual, mes] = ent ? ['29,99 €', '4,99 €'] : ['19,99 €', '2,99 €'];
  return cab(true) + `<div class="eti">Traje FC Pro</div><h1>${ent ? 'Tu equipo, <span class="rojo">toda la temporada</span>' : 'Tu plan, <span class="rojo">completo</span>'}</h1>
  <div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Con Pro</div><ul class="ok">${L.pro.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="tarjeta"><div class="eti">Gratis</div><ul>${L.gratis.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="rej"><div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Anual · el más elegido</div><b style="font-size:22px">${anual}</b><p class="peq gris">al año</p></div><div class="tarjeta"><div class="eti">Mensual</div><b style="font-size:22px">${mes}</b><p class="peq gris">al mes</p></div></div>
  <p class="peq gris" style="text-align:center">${ent ? 'Cada suscripción vale para un solo equipo. ¿Sois un club con varios equipos? Escríbenos y os hacemos un plan de club.' : 'Cada suscripción vale para un solo jugador.'}</p>
  <p class="aviso">Demostración: aquí no se cobra nada y los precios son provisionales. El botón solo desbloquea el contenido para que veas cómo quedaría.</p>` + pie('<button class="btn" data-a="hacersePro">Probar 7 días gratis</button>');
};
// Un solo sitio para que todo lo de pago se vea igual: candado + «Pro»
const _pintarBase = pintar;
pintar = function (arriba) {
  _pintarBase(arriba);
  if (S.pro) return;
  document.querySelectorAll('#app button, #app summary').forEach(b => {
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (/ · Pro\b/.test(n.nodeValue)) { n.nodeValue = n.nodeValue.replace(/ · Pro\b/, ''); const s = document.createElement('span'); s.className = 'lock'; s.innerHTML = CANDADO + 'Pro'; n.parentNode.insertBefore(s, n.nextSibling); if (b.classList.contains('mini')) b.classList.add('bloq'); break; }
  });
  document.querySelectorAll('#app .eti').forEach(e => { if (/ · Pro$/.test(e.textContent)) { e.textContent = e.textContent.replace(/ · Pro$/, ''); e.insertAdjacentHTML('beforeend', PRO); } });
};
pintar();
