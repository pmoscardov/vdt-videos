// Anunciar el análisis con IA y dar sitio a la prueba social (16/12/2026, Pablo). Se carga la última.
// Las cifras y opiniones de PRUEBA_SOCIAL solo se rellenan con datos REALES (piloto, tiendas). Vacías, no se pinta nada.
const PRUEBA_SOCIAL = {
  cifras:[],          // p. ej. [['37', 'entrenadores en el piloto'], ['4,6', 'de nota en la tienda']]: solo cifras comprobables
  opiniones:[],       // p. ej. [['Texto que dijo de verdad', 'Entrenador de alevines · Valencia']], con su permiso por escrito
};
const EJ_IA = {
  entrenador:['Encajasteis 3 de los 4 goles en los 10 minutos después de perder el balón arriba.', 'Por la izquierda llegasteis 9 veces y solo tirasteis 2: falta el último pase.', 'Esta semana: un ejercicio de repliegue tras pérdida y otro de centro y remate.'],
  jugador:['Ganaste 7 de tus 11 duelos: 3 más que en tu último partido.', 'De tus 5 pérdidas, 4 fueron al intentar regatear en tu campo.', 'Esta semana: control orientado y pase antes de recibir presión.'],
};
document.head.insertAdjacentHTML('beforeend', `<style>
.ia{border:1.5px solid var(--rojo);background:linear-gradient(160deg,rgba(232,64,60,.14),rgba(0,0,0,.12));position:relative}
.ia .chip{display:inline-block;background:var(--rojo);color:#fff;font:800 11px Inter,sans-serif;letter-spacing:.08em;padding:3px 8px;border-radius:6px;margin-bottom:8px}
.ia .ej{background:rgba(0,0,0,.22);border-radius:12px;padding:10px 12px;margin-top:10px}.ia .ej p{margin:5px 0;font-size:14px}.ia .ej p:before{content:'›';color:var(--rojo);font-weight:800;margin-right:6px}
.ia .pest{display:flex;gap:6px;margin-top:10px}
.social{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}.social div{text-align:center}.social b{font:400 30px Anton,sans-serif;color:var(--rojo);display:block}
.opi{font-family:'Playfair Display',serif;font-style:italic;font-size:16px}.opi small{display:block;font:600 12px Inter,sans-serif;font-style:normal;color:var(--gris);margin-top:6px}
</style>`);
function cardIA(quien, compacta, extra = '') { const L = EJ_IA[quien], ent = quien === 'entrenador';
  return `<div class="tarjeta ia"><span class="chip">NUEVO · ANÁLISIS CON IA</span>
    <h2 style="margin:0">${ent ? 'Después de cada partido, te dice qué ha pasado y qué entrenar' : 'Después de cada partido, te dice en qué has mejorado y qué toca ahora'}</h2>
    ${compacta ? '' : `<p class="gris" style="margin-top:6px">${ent ? 'Con lo que apuntáis en el partido, la IA busca lo que se repite y te prepara la semana para corregirlo.' : 'Con lo que apuntan de tu partido, la IA lo compara con los anteriores y te ajusta las sesiones.'}</p>`}
    <div class="ej"><div class="eti" style="margin:0">Ejemplo de análisis · ${ent ? 'equipo' : 'jugador'}</div>${L.map(x => `<p>${x}</p>`).join('')}</div>
    ${compacta ? '' : `<p class="peq gris" style="margin-top:8px">Incluido en Pro${ent ? ': hasta 50 análisis por temporada para tu equipo' : ''}. Solo usa números y dorsales, nunca nombres.</p>`}${extra}</div>`; }
function bloqueSocial() { const P = PRUEBA_SOCIAL; if (!P.cifras.length && !P.opiniones.length) return '';
  return (P.cifras.length ? `<div class="tarjeta social">${P.cifras.map(([n, t]) => `<div><b>${esc(n)}</b><span class="peq gris">${esc(t)}</span></div>`).join('')}</div>` : '')
    + P.opiniones.map(([t, q]) => `<div class="tarjeta opi">«${esc(t)}»<small>${esc(q)}</small></div>`).join(''); }

// Portada: el anuncio con los dos ejemplos y la prueba social (si la hay)
const _iniIA = PANT.inicio;
PANT.inicio = function () { let h = _iniIA(); S.iaVer = S.iaVer || 'entrenador';
  const card = cardIA(S.iaVer, true, '<div class="pest">' + [['entrenador', 'Equipo'], ['jugador', 'Jugador']].map(([k, t]) => `<button class="mini ${S.iaVer === k ? 'on' : ''}" data-a="iaVer" data-v="${k}">${t}</button>`).join('') + '</div>');
  h = h.replace('<button class="op puerta" data-a="rama" data-v="entrenador">', card + bloqueSocial() + '<button class="op puerta" data-a="rama" data-v="entrenador">');
  h = h.replace('Entrenos de la semana, once', 'Entrenos de la semana, análisis con IA de cada partido, once');
  return h.replace('Sesiones cortas según tu posición para mejorar por tu cuenta', 'Sesiones cortas según tu posición y análisis con IA de cada partido tuyo'); };
ACC.iaVer = function (v) { S.iaVer = v; const y = window.scrollY; pintar(); window.scrollTo(0, y); };

// Pro: la IA va la primera, en las dos puertas
LISTA_PRO.entrenador.pro = ['Análisis con IA de cada partido: hasta 50 por temporada para tu equipo'].concat(LISTA_PRO.entrenador.pro.filter(x => !/IA/.test(x)));
LISTA_PRO.jugador.pro = ['Análisis con IA de cada partido tuyo: en qué mejoras y qué entrenar'].concat(LISTA_PRO.jugador.pro);
const _proIA = PANT.pro;
PANT.pro = function () { let h = _proIA().replace('Anual · el más elegido', 'Anual · sale más a cuenta');
  return h.replace('<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Con Pro</div>', cardIA(S.rama === 'entrenador' ? 'entrenador' : 'jugador') + bloqueSocial() + '<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">Con Pro</div>'); };
pintar();
