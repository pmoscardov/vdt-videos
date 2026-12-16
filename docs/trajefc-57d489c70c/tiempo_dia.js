// Tiempo al día que se cambia desde el panel, sin rehacer el cuestionario (16/12/2026, Pablo: «más opciones»).
const TIEMPOS = [['10', '10 min'], ['15', '15 min'], ['20', '20 min'], ['30', '30 min'], ['45', '45 min'], ['60', '1 h']];
const _panelT = PANT.panel;
PANT.panel = function () { const h = _panelT(); if (S.rama !== 'jugador' || !S.yo) return h;
  const fila = `<p class="peq gris" style="margin:10px 0 6px">¿Cuánto tiempo tienes hoy?</p><div>${TIEMPOS.map(([v, t]) => `<button class="mini ${String(S.yo.tiempo) === v ? 'on' : ''}" data-a="tiempoDia" data-v="${v}">${t}</button>`).join('')}</div>`;
  return h.replace('<button class="mini" data-a="cambiaAyuda">', fila + '<button class="mini" data-a="cambiaAyuda">'); };
ACC.tiempoDia = function (v) { if (!S.yo || String(S.yo.tiempo) === v) return;
  S.yo.tiempo = v; S.ruta = hacerRuta(S.yo); S.hechos = 0;
  S.notaRuta = `Tu sesión ahora es de ${v === '60' ? '1 hora' : v + ' minutos'}: ${S.ruta.length} ejercicios.`; pintar(); };
pintar();

// Que la sesión dure lo que se ha elegido: se prueban de 1 a 8 series y se queda la que más se acerca sin pasarse mucho.
const _rutaT = hacerRuta;
hacerRuta = function (yo) { const ruta = _rutaT(yo), obj = +yo.tiempo; if (!obj) return ruta;
  const antes = S.ruta; S.ruta = ruta; let mejor = 2, dif = 1e9;
  for (let k = 1; k <= 8; k++) { S.serBase = k; const m = minSesion(), d = Math.abs(m - obj) + (m > obj * 1.1 ? 100 : 0); if (d < dif) { dif = d; mejor = k; } }
  S.serBase = mejor; S.ruta = antes; return ruta; };
