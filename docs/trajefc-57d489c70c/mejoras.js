// Mejoras de uso y accesibilidad (16/12/2026, Pablo: «haz todo»). Se carga la última.
// Pestaña «Hoy», primeros pasos, gráficas e imagen para la plantilla, modo sol, palabras de
// Latinoamérica, pantalla encendida y vibración en el partido, confirmar antes de terminar y
// privacidad para padres.
document.head.insertAdjacentHTML('beforeend', `<style>
.peq{font-size:14px}:root{--gris:#c9d2e8}
body.sol{--azul1:#000;--azul2:#000;--marino:#0c0c0c;--linea:rgba(255,255,255,.6);--gris:#f2f4fa;font-size:17px}
body.sol .tarjeta,body.sol .op,body.sol .mini{border-width:2px}body.sol h1{font-size:44px}
.pasos{list-style:none;padding:0;margin:8px 0 0}.pasos li{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--linea)}.pasos li:last-child{border:0}
.pasos i{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid var(--linea);display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:13px}
.pasos li.ok i{background:var(--rojo);border-color:var(--rojo)}.pasos li.ok span{color:var(--gris);text-decoration:line-through}.pasos span{flex:1}
.graf svg{width:100%;display:block}.ley{display:flex;gap:14px;margin-top:6px}.ley span{font-size:13px;color:var(--gris)}.ley b{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px}
.imgsh{width:100%;border-radius:14px;margin-top:14px;border:1px solid var(--linea)}
</style>`);

// ---------- Palabras de Latinoamérica ----------
const LATAM = [[/Porterías/g, 'Arcos'], [/porterías/g, 'arcos'], [/Portería/g, 'Arco'], [/portería/g, 'arco'], [/Porteros/g, 'Arqueros'], [/porteros/g, 'arqueros'], [/Portero/g, 'Arquero'], [/portero/g, 'arquero'],
  [/nuestro campo/g, 'nuestra cancha'], [/su campo/g, 'su cancha'], [/del campo/g, 'de la cancha'], [/al campo/g, 'a la cancha'], [/un campo/g, 'una cancha'], [/el campo/g, 'la cancha'], [/El campo/g, 'La cancha'],
  [/Campo entero/g, 'Cancha entera'], [/Medio campo/g, 'Media cancha'], [/de campo/g, 'de cancha'], [/\bcampos\b/g, 'canchas'], [/\bcampo\b/g, 'cancha'], [/\bCampo\b/g, 'Cancha'],
  [/móviles/g, 'celulares'], [/móvil/g, 'celular'], [/Móvil/g, 'Celular'], [/chavales/g, 'chicos'], [/coger/g, 'agarrar']];
const habla = () => S.habla === 'es' || S.habla === 'latam' ? S.habla : (/^es-(?!ES)/i.test(navigator.language || '') ? 'latam' : 'es');
function aLatam(raiz) { const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { let t = n.nodeValue, o = t; for (const [a, b] of LATAM) t = t.replace(a, b); if (t !== o) n.nodeValue = t; } }

// ---------- Pantalla encendida en el partido ----------
let wl = null;
async function despierto() { try { const quiere = S.vivo && !S.vivo.fin && document.visibilityState === 'visible';
  if (quiere && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
  if (!quiere && wl) { wl.release(); wl = null; } } catch (e) {} }
document.addEventListener('visibilitychange', despierto);
document.addEventListener('click', ev => { if (S.vivo && !S.vivo.fin && ev.target.closest('button') && navigator.vibrate) navigator.vibrate(12); }, true);

// ---------- Después de pintar cada pantalla ----------
const _pintarM = pintar;
pintar = function (arriba) {
  _pintarM(arriba);
  document.body.classList.toggle('sol', !!S.sol);
  const ent = S.rama === 'entrenador';
  document.querySelectorAll('nav.tabs button').forEach(b => { const t = { inicio:'Hoy', entrenar:ent ? 'Entrenos' : 'Entrenar' }[b.dataset.v]; if (t && b.lastChild && b.lastChild.nodeType === 3) b.lastChild.nodeValue = t; });
  document.querySelectorAll('button:not([aria-label])').forEach(b => { if (!b.textContent.trim()) b.setAttribute('aria-label', b.dataset.a || 'botón'); });
  if (S.confirma) { const b = document.querySelector(`[data-a="${S.confirma}"]`); if (b) b.textContent = '¿Seguro? Toca otra vez para terminar'; }
  if (habla() === 'latam') aLatam($('#app'));
  despierto();
};

// ---------- Confirmar antes de terminar el partido ----------
['finalRj', 'finPartido'].forEach(k => { const f = ACC[k]; ACC[k] = function (v) {
  if (k === 'finPartido' && S.vivo && S.vivo.rj) return f.call(ACC, v);            // ya confirmado en «Final del partido»
  if (S.confirma !== k) { S.confirma = k; pintar(); clearTimeout(ACC._tc); ACC._tc = setTimeout(() => { if (S.confirma === k) { S.confirma = null; pintar(); } }, 3500); return; }
  S.confirma = null; f.call(ACC, v); }; });

// ---------- Hoy: primeros pasos y avisos ----------
function primerosPasos() {
  if (S.pasosFuera) return '';
  const ent = S.rama === 'entrenador', ps = S.partidos.filter(p => p.ent === ent), P = S.pasos = S.pasos || {};
  const L = ent ? [['Añade a tus jugadores (dorsal o mote)', S.eq.lista.some(j => j.mote), 'tab', 'equipo'], ['Mira tu primer entreno', P.ent || S.diario.some(d => d.eq), 'tab', 'entrenar'], ['Prepara el once y prueba el reloj', !!S.once, 'irOnce', ''], ['Apunta tu primer partido', ps.length > 0, 'tab', 'partidos']]
    : [['Haz tu primera sesión', S.diario.length > 0, 'tab', 'entrenar'], ['Apunta tu primera marca', Object.values(S.marcas || {}).some(a => a.length), 'tab', 'progreso'], ['Apunta tu primer partido', ps.length > 0, 'tab', 'partidos']];
  const hechos = L.filter(x => x[1]).length; if (hechos === L.length) return '';
  return `<div class="tarjeta"><div class="eti rojo">Primeros pasos · ${hechos} de ${L.length}</div><ul class="pasos">${L.map(([t, ok, a, v], i) => `<li class="${ok ? 'ok' : ''}"><i>${ok ? '✓' : i + 1}</i><span>${t}</span>${ok ? '' : `<button class="mini on" style="margin:0" data-a="${a}" data-v="${v}">Ir</button>`}</li>`).join('')}</ul><button class="mini" data-a="pasosFuera">Ocultar</button></div>`;
}
const _panelM = PANT.panel;
PANT.panel = function () {
  let h = _panelM(); const ent = S.rama === 'entrenador', ayer = masDias(HOY(), -1);
  if (ent && hayPartido(HOY())) h = h.replace('<button class="btn" data-a="tab" data-v="partidos">Apuntar el partido</button>', '<button class="btn" data-a="irOnce">Preparar el once y el reloj</button><button class="btn sec" style="margin-top:8px" data-a="tab" data-v="partidos">Solo apuntar datos</button>');
  const sinApuntar = S.cal[ayer] === 'partido' && !S.partidos.some(p => p.iso === ayer && p.ent === ent);
  const aviso = sinApuntar ? `<div class="tarjeta aviso2"><b>¿Apuntas el partido de ayer?</b><span class="peq gris">Con el resultado y cuatro datos ya se ajusta ${ent ? 'la semana' : 'tu plan'}.</span><button class="mini on" data-a="tab" data-v="partidos" style="align-self:flex-start">Apuntar</button></div>` : '';
  const graf = `<button class="op" data-a="irGraf"><b>Gráficas de la temporada · Pro</b><span class="peq gris" style="display:block;font-weight:500">${ent ? 'Goles, tiros, cuándo marcáis y os marcan, minutos de cada uno' : 'Cómo van tus números partido a partido'} · y una imagen para mandar${ent ? ' a la plantilla' : ''}</span></button>`;
  return h.replace('<div class="kpi">', aviso + primerosPasos() + '<div class="kpi">').replace('<div class="tabsesp">', graf + '<div class="tabsesp">');
};
const _tabM = ACC.tab; ACC.tab = function (v) { if (v === 'entrenar') (S.pasos = S.pasos || {}).ent = 1; _tabM.call(ACC, v); };

// ---------- Gráficas ----------
const clavesYo = ps => { const t = {}; ps.forEach(p => { for (const k in p.c || {}) if (EV[k]) t[k] = (t[k] || 0) + p.c[k]; }); return Object.entries(t).sort((a, b) => b[1] - a[1]).map(([k]) => [k, EV[k][0]]); };
const GR = { a:'#E8403C', b:'#b9c3dc', c:'#ffffff' };
function barras(series, etiq, cols) {           // series: [[v por grupo], …]
  const n = etiq.length, k = series.length, mx = Math.max(1, ...series.flat()), gw = 96 / n, bw = Math.min(7, (gw - 2) / k), H = 46;
  let o = `<line x1="2" y1="${H}" x2="98" y2="${H}" stroke="rgba(255,255,255,.3)" stroke-width=".3"/>`;
  etiq.forEach((e, i) => { const x0 = 2 + i * gw + (gw - bw * k) / 2;
    series.forEach((s, j) => { const h = (s[i] / mx) * (H - 6); o += `<rect x="${x0 + j * bw}" y="${H - h}" width="${bw - .6}" height="${h}" rx=".6" fill="${cols[j]}"/>${s[i] ? `<text x="${x0 + j * bw + (bw - .6) / 2}" y="${H - h - 1}" font-size="2.8" text-anchor="middle" fill="#fff" font-family="Inter">${s[i]}</text>` : ''}`; });
    o += `<text x="${2 + i * gw + gw / 2}" y="${H + 4.5}" font-size="2.7" text-anchor="middle" fill="#b9c3dc" font-family="Inter">${esc(String(e).slice(0, 9))}</text>`; });
  return `<div class="graf"><svg viewBox="0 0 100 ${H + 7}">${o}</svg></div>`;
}
const ley = (ns, cols) => `<div class="ley">${ns.map((n, i) => `<span><b style="background:${cols[i]}"></b>${n}</span>`).join('')}</div>`;
const cv = (p, ...ks) => ks.reduce((a, k) => a + ((p.c || {})[k] || 0), 0);
const etqP = p => p.rival || p.fecha || '';
const TRAMOS_T = ["1.ª 0-15'", "1.ª 15-30'", "1.ª 30'+", "2.ª 0-15'", "2.ª 15-30'", "2.ª 30'+"];
function tramos(ps, k) { const t = [0, 0, 0, 0, 0, 0]; ps.forEach(p => { for (const i in p.tr || {}) t[i] += (p.tr[i][k] || 0) + 0; }); return t; }
function minTemporada(ps) { const t = {}; ps.forEach(p => { for (const m in p.min || {}) t[m] = (t[m] || 0) + p.min[m]; }); return t; }
PANT.graficas = function () {
  const ent = S.rama === 'entrenador', ps = S.partidos.filter(p => p.ent === ent), U = ps.slice(-10);
  let h = cab(true) + `<div class="eti">${ent ? esc(S.eq.nombre || 'Tu equipo') : 'Tu temporada'} · ${ps.length} ${ps.length === 1 ? 'partido' : 'partidos'}</div><h1>Gráficas</h1>`;
  if (!ps.length) return h + `<div class="tarjeta"><p class="gris">Aquí verás ${ent ? 'goles, tiros, cuándo marcáis y os marcan y los minutos de cada uno' : 'tus números partido a partido'}. Apunta tu primer partido y aparecen solas.</p><button class="mini on" data-a="tab" data-v="partidos">Apuntar un partido</button></div>` + tabs('partidos');
  if (ent) {
    const conTr = ps.filter(p => p.tr), tf = tramos(conTr, 'gf'), tc = tramos(conTr, 'gc'), mins = minTemporada(ps), at = ['ai', 'ac', 'ad'].map(k => ps.reduce((a, p) => a + cv(p, k), 0));
    h += `<div class="tarjeta"><div class="eti">Goles por partido</div>${barras([U.map(p => cv(p, 'gf')), U.map(p => cv(p, 'gc'))], U.map(etqP), [GR.a, GR.b])}${ley(['A favor', 'En contra'], [GR.a, GR.b])}</div>
    <div class="tarjeta"><div class="eti">Tiros por partido</div>${barras([U.map(p => cv(p, 'tf', 'gf')), U.map(p => cv(p, 'tc', 'gc'))], U.map(etqP), [GR.a, GR.b])}${ley(['Vuestros', 'De ellos'], [GR.a, GR.b])}<p class="peq gris" style="margin-top:6px">Los goles cuentan como tiro.</p></div>`;
    if (conTr.length && (tf.some(Boolean) || tc.some(Boolean))) { const pc = tc.indexOf(Math.max(...tc));
      h += `<div class="tarjeta"><div class="eti">Cuándo marcáis y cuándo os marcan</div>${barras([tf, tc], TRAMOS_T, [GR.a, GR.b])}${ley(['Marcáis', 'Os marcan'], [GR.a, GR.b])}${Math.max(...tc) >= 2 ? `<p style="margin-top:8px">Donde más os marcan: <b>${TRAMOS_T[pc]}</b>.${pc >= 4 ? ' Puede ser cansancio: la semana mete más trabajo de intensidad.' : ''}</p>` : ''}<p class="peq gris">Solo partidos apuntados con reloj o por tramos (${conTr.length}).</p></div>`; }
    if (ps.some(p => cv(p, 'per', 'rec', 'robn'))) h += `<div class="tarjeta"><div class="eti">Pérdidas y robos</div>${barras([U.map(p => cv(p, 'per')), U.map(p => cv(p, 'rec', 'robn'))], U.map(etqP), [GR.b, GR.a])}${ley(['Pérdidas en nuestro campo', 'Robos'], [GR.b, GR.a])}</div>`;
    if (at.some(Boolean)) { const tot = at.reduce((a, b) => a + b, 0);
      h += `<div class="tarjeta"><div class="eti">Por dónde os atacan</div>${[['Vuestra izquierda', at[0]], ['El centro', at[1]], ['Vuestra derecha', at[2]]].map(([t, n]) => `<div class="hbar"><span>${t}</span><i><u style="width:${Math.round(100 * n / tot)}%"></u></i><b>${n}</b></div>`).join('')}</div>`; }
    const L = Object.entries(mins).sort((a, b) => b[1] - a[1]);
    if (L.length) { const mx = L[0][1];
      h += `<div class="tarjeta"><div class="eti">Minutos en la temporada · solo lo ves tú</div>${L.map(([m, n]) => `<div class="hbar"><span>${esc(m)}</span><i><u style="width:${Math.round(100 * n / mx)}%"></u></i><b>${n}</b></div>`).join('')}
      <p class="peq gris" style="margin-top:8px">Manda a cada uno solo sus minutos:</p><div>${L.map(([m, n]) => `<a class="mini" style="display:inline-block;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${m}: llevas ${n} minutos jugados esta temporada con ${S.eq.nombre || 'el equipo'}. ¡Sigue así!`)}">${esc(m)}</a>`).join('')}</div></div>`; }
  } else {
    const ks = clavesYo(ps).slice(0, 4);
    ks.forEach(([k, t]) => { h += `<div class="tarjeta"><div class="eti">${t}</div>${barras([U.map(p => cv(p, k))], U.map(etqP), [GR.a])}</div>`; });
    if (!ks.length) h += '<div class="tarjeta"><p class="gris">Tus partidos no tienen datos todavía.</p></div>';
  }
  return h + `<button class="btn" style="width:100%;margin-top:16px" data-a="irImagen">Crear imagen para mandar${ent ? ' a la plantilla' : ''}</button>` + tabs('partidos');
};

// ---------- Imagen para mandar (no se guarda: pesa demasiado) ----------
let IMG = '';
function imagen() {
  const ent = S.rama === 'entrenador', ps = S.partidos.filter(p => p.ent === ent), c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, 'rgb(34,54,104)'); g.addColorStop(1, 'rgb(16,28,64)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 3; x.strokeRect(60, 60, 960, 1230); x.beginPath(); x.moveTo(60, 675); x.lineTo(1020, 675); x.stroke(); x.beginPath(); x.arc(540, 675, 120, 0, 7); x.stroke();
  const T = (t, px, y, f, col, al) => { x.font = f; x.fillStyle = col || '#fff'; x.textAlign = al || 'left'; x.fillText(t, px, y); };
  T('La vuelta del traje', 100, 150, 'italic 34px "Playfair Display", serif', '#b9c3dc'); T('TRAJE FC', 100, 205, '56px Anton, Impact, sans-serif', '#E8403C');
  T((ent ? S.eq.nombre || 'Nuestro equipo' : S.yo.nombre || 'Mi temporada').toUpperCase(), 100, 330, '92px Anton, Impact, sans-serif');
  T(`${ps.length} ${ps.length === 1 ? 'partido' : 'partidos'} apuntados`, 100, 390, '600 36px Inter, sans-serif', '#b9c3dc');
  const caja = (n, t, px) => { x.fillStyle = 'rgba(22,35,77,.9)'; x.fillRect(px, 450, 280, 220); T(String(n), px + 140, 590, '110px Anton, Impact, sans-serif', '#fff', 'center'); T(t, px + 140, 640, '600 28px Inter, sans-serif', '#b9c3dc', 'center'); };
  if (ent) { const gf = ps.reduce((a, p) => a + cv(p, 'gf'), 0), gc = ps.reduce((a, p) => a + cv(p, 'gc'), 0), gn = ps.filter(p => cv(p, 'gf') > cv(p, 'gc')).length;
    caja(gn, 'ganados', 100); caja(gf, 'goles a favor', 400); caja(gc, 'en contra', 700);
    T('ÚLTIMOS PARTIDOS', 100, 760, '40px Anton, Impact, sans-serif', '#E8403C');
    ps.slice(-5).forEach((p, i) => { const r = cv(p, 'gf') > cv(p, 'gc') ? 'G' : cv(p, 'gf') < cv(p, 'gc') ? 'P' : 'E', px = 100 + i * 180;
      x.fillStyle = r === 'G' ? '#E8403C' : r === 'E' ? 'rgba(255,255,255,.18)' : 'rgba(16,28,64,.95)'; x.fillRect(px, 790, 160, 160);
      T(`${cv(p, 'gf')}-${cv(p, 'gc')}`, px + 80, 885, '64px Anton, Impact, sans-serif', '#fff', 'center'); T((p.rival || p.fecha || '').slice(0, 10), px + 80, 990, '600 24px Inter, sans-serif', '#b9c3dc', 'center'); });
    const tf = tramos(ps.filter(p => p.tr), 'gf');
    if (tf.some(Boolean)) { const mx = Math.max(...tf); T('CUÁNDO MARCAMOS', 100, 1080, '40px Anton, Impact, sans-serif', '#E8403C');
      tf.forEach((n, i) => { const h = n / mx * 110, px = 100 + i * 150; x.fillStyle = '#E8403C'; x.fillRect(px, 1220 - h, 110, h); T(TRAMOS_T[i], px + 55, 1255, '600 20px Inter, sans-serif', '#b9c3dc', 'center'); }); }
  } else { const ks = clavesYo(ps).slice(0, 3);
    ks.forEach(([k, t], i) => caja(ps.reduce((a, p) => a + cv(p, k), 0), t.toLowerCase().slice(0, 18), 100 + i * 300));
    T(`${S.diario.length} sesiones entrenadas`, 100, 790, '64px Anton, Impact, sans-serif'); }
  T('Ya tienes algo que contar en la próxima cerveza.', 540, 1310, 'italic 26px "Playfair Display", serif', 'rgba(255,255,255,.55)', 'center');
  return c.toDataURL('image/png');
}
PANT.imagen = function () {
  if (!IMG) IMG = imagen();
  return cab(true) + `<div class="eti">Para mandar</div><h1>Tu <span class="rojo">imagen</span></h1><img class="imgsh" src="${IMG}" alt="Resumen de la temporada">
  <p class="peq gris" style="margin-top:10px">Solo datos del equipo: ningún nombre completo ni foto. Si el botón no funciona en tu móvil, mantén pulsada la imagen para guardarla.</p>`
  + pie('<button class="btn" data-a="compartirImg">Mandar la imagen</button>');
};
const _atrasM = ACC.atras;
Object.assign(ACC, {
  irGraf() { if (!S.pro) return ACC.pro(); S.vuelveGraf = S.v === 'graficas' ? S.vuelveGraf : S.v; S.v = 'graficas'; pintar(true); },
  irImagen() { IMG = imagen(); S.v = 'imagen'; pintar(true); },
  compartirImg() { const b = atob(IMG.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const f = new File([u], 'traje-fc.png', { type:'image/png' });
    if (navigator.canShare && navigator.canShare({ files:[f] })) navigator.share({ files:[f], title:'Traje FC' }).catch(() => {});
    else { const a = document.createElement('a'); a.href = IMG; a.download = 'traje-fc.png'; a.click(); } },
  pasosFuera() { S.pasosFuera = true; pintar(); },
  sol() { S.sol = !S.sol; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  habla(v) { S.habla = v; const y = window.scrollY; pintar(); window.scrollTo(0, y); },
  atras() { if (S.v === 'imagen') { S.v = 'graficas'; return pintar(true); } if (S.v === 'graficas') { S.v = S.vuelveGraf || 'panel'; return pintar(true); } _atrasM.call(ACC); },
});

// ---------- Partidos: acceso a las gráficas · Reloj: modo sol ----------
const _pDatosM = PANT.datos;
PANT.datos = function () { let h = _pDatosM(); const V = S.vivo, ent = S.rama === 'entrenador';
  if (!V && !MODO_AP && S.partidos.some(p => p.ent === ent)) h = h.replace('</h1>', '</h1><button class="mini on" data-a="irGraf" style="margin-top:10px">Ver gráficas · Pro</button>');
  if (V && V.rj && V.tab === 'reloj') h = h.replace('<div class="pie">', `<p style="text-align:center"><button class="mini${S.sol ? ' on' : ''}" data-a="sol">Modo sol: ${S.sol ? 'activado' : 'para ver mejor al aire libre'}</button></p><div class="pie">`);
  return h; };

// ---------- Ajustes: ver la app y privacidad ----------
const _ajM = PANT.ajustes;
PANT.ajustes = function () { const hb = S.habla || 'auto';
  return _ajM().replace('<div class="tarjeta"><div class="eti">Tus datos</div>', `<div class="tarjeta"><div class="eti">Ver la app</div>
    <button class="mini${S.sol ? ' on' : ''}" data-a="sol">Modo sol (más contraste)</button>
    <p class="peq gris" style="margin-top:10px">Palabras</p>${[['auto', 'Automático'], ['es', 'España'], ['latam', 'Latinoamérica']].map(([k, t]) => `<button class="mini${hb === k ? ' on' : ''}" data-a="habla" data-v="${k}">${t}</button>`).join('')}
    <p class="peq gris" style="margin-top:6px">Latinoamérica: cancha, arquero, arco, celular…</p></div>
  <div class="tarjeta"><div class="eti">Privacidad y menores</div><ul class="peq" style="margin:6px 0 0;padding-left:18px">
    <li>Solo dorsal o mote: nunca nombres completos ni fotos.</li><li>Los datos de cada jugador solo los ven él y su entrenador. Nunca se compara a unos niños con otros.</li>
    <li>La imagen para la plantilla solo lleva datos del equipo.</li><li>En la app final, los padres podrán ver y borrar los datos de su hijo cuando quieran.</li></ul></div>
  <div class="tarjeta"><div class="eti">Tus datos</div>`); };
pintar(true);

// ---------- Revisión como entrenador y como jugador (16/12/2026) ----------
// Cuestionario: saber cuánto falta
const _quizM = PANT.quiz;
PANT.quiz = function () { const n = (PASOS[S.rama] || []).length; return _quizM().replace('<div class="barra">', `<p class="peq gris" style="margin:0 0 6px">Pregunta ${S.paso + 1} de ${n}${S.paso === 0 ? ' · unos 2 minutos' : ''}</p><div class="barra">`); };
// Entreno: de un vistazo, cuánto dura y qué material hace falta
const _semM = PANT.semana;
PANT.semana = function () { const h = _semM(); if (!S.plan || !S.plan.sesiones[S.ses]) return h;
  const bl = S.plan.sesiones[S.ses], ids = bl.map((b, i) => (S.cambios || {})[S.ses + '-' + i] || b.id), min = bl.reduce((a, b) => a + (b.min || 0), 0);
  const mat = [...new Set(ids.flatMap(id => (EJ(id) || {}).material || []))].filter(m => m !== 'balon_por_jugador').map(m => NOMBRE_MAT[m]);
  return h.replace('<details class="tarjeta bloque"', `<p class="chips" style="margin-top:12px"><span>${min} minutos</span><span>${bl.length} bloques</span><span>${mat.length ? 'Material: ' + mat.join(', ') : 'Sin material especial'}</span></p><details class="tarjeta bloque"`); };
