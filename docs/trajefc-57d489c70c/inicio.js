// El arranque (16/12/2026, Pablo: «ese primer paso es la clave»). Se carga tras premium.js.
// Cuestionario que explica por qué pregunta, ficha del jugador con sus rasgos, entrenador que puede
// saltarse la plantilla, pantalla «Creando tu plan», revelación del primer entreno y guía la primera vez.
document.head.insertAdjacentHTML('beforeend', `<style>
.porque{font-size:14px;color:var(--gris);margin-top:8px;display:flex;gap:6px}.porque::before{content:"i";flex:none;width:18px;height:18px;border-radius:50%;border:1.5px solid var(--gris);font:700 11px/15px Inter;text-align:center;font-style:italic}
.sug{margin-top:10px}.op.si{transition:background .15s}
.creando{min-height:70vh;display:flex;flex-direction:column;justify-content:center}.creando li{list-style:none;display:flex;gap:12px;align-items:center;padding:10px 0;font-size:17px;opacity:0;animation:sale .35s ease forwards}@keyframes sale{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.creando li i{width:24px;height:24px;border-radius:50%;border:2px solid var(--rojo);flex:none;position:relative}.creando li i::after{content:"✓";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:var(--rojo);border-radius:50%;font-style:normal;font-size:13px;font-weight:800;opacity:0;animation:sale .2s ease forwards;animation-delay:inherit}
.ficha{background:linear-gradient(155deg,#2c4a92,#16234d 60%);border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:20px;position:relative;overflow:hidden;box-shadow:0 22px 40px -18px rgba(0,0,0,.7)}
.ficha::after{content:"";position:absolute;right:-40px;top:-40px;width:170px;height:170px;border-radius:50%;border:14px solid rgba(232,64,60,.18)}
.ficha .nom{font:44px/1 Anton,Impact,sans-serif;text-transform:uppercase;margin:6px 0 4px}.ficha .chips{margin-top:12px}
.revela{border-color:var(--rojo)!important;background:linear-gradient(160deg,rgba(232,64,60,.18),rgba(22,35,77,.95) 50%)}
.revela ol{margin:10px 0 0;padding:0;list-style:none;counter-reset:b}.revela li{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid var(--linea)}.revela li:last-child{border:0}
.revela li b.m{font:22px/1 Anton,Impact,sans-serif;color:var(--rojo);min-width:42px}
.guia{border-style:dashed!important}.guia ol{margin:6px 0 0;padding-left:20px}.guia li{margin:4px 0}
</style>`);

// ---------- Rasgos del jugador ----------
const RASGOS_YO = [['rapido','Rápido'],['tecnico','Técnico'],['regate','Regateador'],['pase','Buen pase'],['gol','Tengo gol'],['fuerte','Fuerte'],['cabeza','Bueno de cabeza'],['defiende','Defiendo bien'],['resistencia','Aguanto todo el partido'],['zurdo','Zurdo'],['ambas','Uso las dos piernas'],['lider','Hablo y organizo']];
(() => { const L = PASOS.jugador; L.splice(L.findIndex(p => p.k === 'pos') + 1, 0, { k:'rasgos', t:'multi', q:'¿Cómo eres jugando?', sub:'Toca lo que mejor te define. Sale en tu ficha y puedes cambiarlo cuando quieras.', ops:RASGOS_YO }); })();
const conRasgos = () => { if (S.yo && !Array.isArray(S.yo.rasgos)) S.yo.rasgos = []; };
conRasgos();

// ---------- Por qué te lo pregunto ----------
const PORQUE = {
  entrenador:{ nombre:'Solo lo ves tú y tus jugadores.', modalidad:'Cambia el tamaño de los ejercicios y el sistema.', edad:'Con los pequeños, más juego y menos charla; con los mayores, más intensidad.', num:'Para que ningún ejercicio deje a nadie mirando.', dias:'Reparto el trabajo de la semana entre esos días.', dur:'Cada entreno cuadra al minuto con lo que dura.', espacio:'Solo te pongo ejercicios que caben donde entrenáis.' },
  jugador:{ nombre:'Solo lo ves tú.', modalidad:'Cambia el espacio y el tipo de ejercicios.', pos:'Cada posición entrena cosas distintas.', nivel:'Ajusta la dificultad y las series.', tiempo:'Cada sesión cabe en ese tiempo, calentamiento incluido.', lugar:'Solo te pongo ejercicios que caben donde entrenas.' },
};
const SUG_NOMBRE = ['Benjamín A', 'Alevín B', 'Infantil A', 'Cadete', 'Juvenil', 'Senior'];
const _quizI = PANT.quiz;
PANT.quiz = function () {
  conRasgos(); const p = PASOS[S.rama][S.paso]; let h = _quizI();
  const pq = !p.sub && (PORQUE[S.rama] || {})[p.k];
  if (pq) h = h.replace(/(<h2>[^]*?<\/h2>)/, `$1<p class="porque">${pq}</p>`);
  if (p.t === 'texto') h = h.replace('autocomplete="off">', 'autocomplete="off" autofocus>');
  if (p.k === 'nombre' && S.rama === 'entrenador') h = h.replace('autofocus>', `autofocus><div class="sug">${SUG_NOMBRE.map(n => `<button class="mini" data-a="sugNom" data-v="${n}">${n}</button>`).join('')}</div>`);
  if (p.t === 'fichas' && S.eq.modoJug !== 'texto') {
    const n = S.eq.lista.filter(j => Object.keys(j.r).length).length;
    h = h.replace(/(<\/h2><p class="gris"[^>]*>[^<]*<\/p>)/, `$1<p class="porque">Con 3 o 4 basta para empezar: el resto lo completas cuando quieras en «Equipo». Con esto elijo el sistema y quién juega dónde.</p>`);
    if (!n) h = h.replace(/<button class="btn" id="sig" data-a="sig" disabled>Continuar<\/button>/, '<button class="btn sec" id="sig" data-a="sig">Saltar por ahora</button>');
  }
  if (p.t === 'multi' && p.k === 'rasgos') { const n = S.yo.rasgos.length; h = h.replace('>Continuar</button>', `>${n ? `Continuar · ${n} elegido${n === 1 ? '' : 's'}` : 'Saltar'}</button>`); }
  return h;
};
ACC.sugNom = function (v) { S.eq.nombre = v; const i = $('#campoTexto'); if (i) i.value = v; $('#sig').disabled = false; guardar(); };
const _ramaI = ACC.rama; ACC.rama = function (v) { conRasgos(); _ramaI.call(ACC, v); };

// Se ve la opción elegida un instante antes de pasar a la siguiente pregunta
const _unoI = ACC.uno;
ACC.uno = function (v) { if (S.v !== 'quiz') return _unoI.call(ACC, v); document.querySelectorAll('[data-a="uno"]').forEach(b => b.classList.toggle('si', b.dataset.v === v)); clearTimeout(ACC._tu); ACC._tu = setTimeout(() => _unoI.call(ACC, v), 170); };

// ---------- Creando tu plan ----------
const _avanzarI = avanzar;
avanzar = function () {
  if (S.v !== 'quiz' || S.paso < PASOS[S.rama].length - 1) return _avanzarI();
  S.v = 'creando'; pintar(true); setTimeout(() => { S.v = 'quiz'; _avanzarI(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 2300);
};
ACC.sig = avanzar;
PANT.creando = function () {
  const ent = S.rama === 'entrenador', e = S.eq, y = S.yo, n = e.lista ? e.lista.filter(j => Object.keys(j.r).length).length : 0;
  const L = ent ? [n ? `Leyendo a tus ${n} jugadores` : 'Preparando tu plantilla', `Eligiendo el sistema para ${TXT(e.modalidad) || 'tu modalidad'}`, `Buscando ejercicios para ${{ '6-9':'6 a 9 años', '10-11':'10 y 11 años', '12-13':'12 y 13 años', '14-18':'14 a 18 años' }[e.edad] || 'tu equipo'}`, `Montando ${e.dias} entreno${e.dias === '1' ? '' : 's'} de ${e.dur} minutos`]
    : [`Mirando lo que pide tu posición`, `Eligiendo ejercicios para ${y.lugar === 'casa' ? 'casa' : y.lugar === 'pared' ? 'tu patio' : 'el campo'}`, `Ajustando las series a tu nivel`, `Montando sesiones de ${y.tiempo} minutos`];
  return `<div class="creando"><div class="logo"><i>La vuelta del traje</i><b>${NOMBRE_APP}</b></div><h1 style="margin:18px 0 10px">Creando tu <span class="rojo">plan</span></h1><ul style="padding:0;margin:0">${L.map((t, i) => `<li style="animation-delay:${i * .5}s"><i style="animation-delay:${i * .5 + .35}s"></i>${t}</li>`).join('')}</ul></div>`;
};

// ---------- Revelación: primero el entreno, luego el porqué ----------
function revelaEq() {
  const s = S.plan.sesiones[0], min = s.reduce((a, b) => a + b.min, 0);
  return `<div class="eti" style="margin-top:22px">Todo listo</div><h1>Tu primer entreno, <span class="rojo">${esc(S.eq.nombre)}</span></h1>
  <div class="tarjeta revela"><div class="eti rojo">${min} minutos · ${s.length} bloques</div><ol>${s.map(b => { const x = EJ(b.id); return `<li><b class="m">${b.min}'</b><span><b>${x.nombre}</b><span class="peq gris" style="display:block">${{ calentamiento:'Calentamiento', principal:'Parte principal', partido:'Partido', calma:'Vuelta a la calma' }[x.fase]}</span></span></li>`; }).join('')}</ol>
  <button class="btn" style="width:100%;margin-top:14px" data-a="primerEnt">Ver el entreno paso a paso</button></div>
  <div class="eti sec" style="margin-top:26px">Por qué este plan</div>`;
}
const _listoEqI = PANT.listoEq;
PANT.listoEq = function () { let h = _listoEqI(); if (S.desdePanel) return h;
  h = h.replace(/<h1>[^]*?tu plan está listo<\/h1>/, revelaEq());
  if (!S.plan.leidos) h = h.replace(/He leído 0 jugadores de tu descripción\./, 'Aún no me has descrito a tus jugadores. Añádelos en «Equipo» y afino el sistema y los puestos.');
  return h.replace(/<div class="pie">[^]*$/, pie('<button class="btn sec" data-a="ir" data-v="panel">Ir a mi panel</button>')); };
ACC.primerEnt = function () { prep(); S.ses = 0; S.abierto = 0; S.v = 'semana'; pintar(true); };

const _listoYoI = PANT.listoYo;
PANT.listoYo = function () { let h = _listoYoI(); const y = S.yo; conRasgos();
  const ficha = `<div class="eti" style="margin-top:22px">Todo listo</div><div class="ficha"><div class="eti" style="margin:0">Tu ficha · ${MODN[y.modalidad]}</div><div class="nom">${esc(y.nombre)}</div><b>${POSN[y.pos]}</b> · <span class="gris">${cfg().arq}</span>
    ${y.rasgos.length ? `<p class="chips">${y.rasgos.map(k => `<span>${(RASGOS_YO.find(r => r[0] === k) || [, k])[1]}</span>`).join('')}</p>` : ''}
    <p style="margin-top:12px">Quieres mejorar: <b>${focoTxt().toLowerCase()}</b></p></div>
    <div class="tarjeta revela" style="margin-top:14px"><div class="eti rojo">Tu primera sesión · ${minSesion()} minutos</div><ol>${S.ruta.map((r, i) => `<li><b class="m">${i + 1}</b><span><b>${EJ(r.id).nombre}</b><span class="peq gris" style="display:block">${i === S.ruta.length - 1 ? 'Reto del día: apuntas tu marca' : i === 0 ? 'Calentamiento con balón' : 'Para tu posición'}</span></span></li>`).join('')}</ol>
    <button class="btn" style="width:100%;margin-top:14px" data-a="primeraSes">Empezar mi primera sesión</button></div><div class="eti sec" style="margin-top:26px">Por qué este plan</div>`;
  h = h.replace(/<h1>[^]*?tu plan está listo<\/h1>/, ficha);
  h = h.replace(/<div class="tarjeta"><div class="eti">Tu tipo de jugador<\/div>[^]*?<\/div><\/div>/, '');
  return h.replace(/<div class="pie">[^]*$/, pie('<button class="btn sec" data-a="ir" data-v="panel">Ir a mi panel</button>')); };
ACC.primeraSes = function () { prep(); S.v = 'ruta'; pintar(true); };

// ---------- Guía la primera vez ----------
const _semI = PANT.semana;
PANT.semana = function () { let h = _semI(); if (S.guiaEnt || (S.diario || []).some(d => d.eq)) return h;
  return h.replace('<div style="margin-top:10px">', `<div class="tarjeta guia"><div class="eti">Así se usa tu primer entreno</div><ol class="peq">
    <li>Toca cada bloque: verás el dibujo, cómo se hace y qué corregir.</li><li>¿No te convence uno? «Cambiar ejercicio» o «Más fácil».</li>
    <li>En el campo, pulsa <b>Modo campo</b>: te lleva el tiempo de cada bloque.</li><li>Al acabar, pasa lista y di cómo salió: el siguiente entreno se ajusta.</li></ol>
    <button class="mini" data-a="guiaFuera" data-v="guiaEnt">Entendido</button></div><div style="margin-top:10px">`); };
const _rutaI = PANT.ruta;
PANT.ruta = function () { let h = _rutaI(); if (S.guiaYo || (S.diario || []).length || S.hechos) return h;
  return h.replace('<div class="ruta">', `<div class="tarjeta guia"><div class="eti">Así va tu sesión</div><ol class="peq"><li>Empieza por el ejercicio en rojo.</li><li>Dentro verás cómo se hace y un reloj para cada serie.</li><li>Al terminar uno se abre el siguiente. El último es tu reto: apunta tu marca.</li></ol><button class="mini" data-a="guiaFuera" data-v="guiaYo">Entendido</button></div><div class="ruta">`); };
ACC.guiaFuera = function (v) { S[v] = true; const y = window.scrollY; pintar(); window.scrollTo(0, y); };
pintar();

// ---------- La primera sesión del jugador, entera y gratis (como el primer entreno del entrenador) ----------
const regaloYo = () => S.rama === 'jugador' && !S.pro && !S.sesN;
const _rutaR = PANT.ruta;
PANT.ruta = function () { let h = _rutaR(); if (!regaloYo()) return h;
  return h.replace(/ · Pro(<\/span><\/span><\/button>)/g, '$1').replace('<div class="ruta">', '<p class="chips" style="margin:0 0 10px"><span>Tu primera sesión es completa y gratis</span></p><div class="ruta">'); };
const _nodoR = ACC.nodo;
ACC.nodo = function (v) { if (!regaloYo()) return _nodoR.call(ACC, v); S.pro = true; try { _nodoR.call(ACC, v); } finally { S.pro = false; } pintar(); };
if (typeof LISTA_PRO !== 'undefined' && LISTA_PRO.jugador) LISTA_PRO.jugador.gratis.splice(1, 0, 'Tu primera sesión, completa');
