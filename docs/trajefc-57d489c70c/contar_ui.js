// Pantallas de «qué se cuenta» (16/12/2026). Se carga la última.
document.head.insertAdjacentHTML('beforeend', `<style>
.cont button small.def{display:block;font:500 11px/1.3 Inter,sans-serif;color:var(--gris);margin-top:6px;text-align:left}
.chul{list-style:none;padding:0;margin:8px 0 0}.chul li{padding:9px 0;border-bottom:1px solid var(--linea)}.chul li:last-child{border:0}.chul li b{display:block}.chul li span{font-size:14px;color:var(--gris)}
</style>`);
const defIn = (D, k) => (k === 'tiro' && D.b.some(x => x[0] === 'tp') ? 'Un tiro que no va entre los palos: fuera, al palo o lo tapa un defensa.'
  : D.pos === 'defensa' && k === 'pb' && /Salida/.test((D.b.find(x => x[0] === k) || [])[1]) ? 'Saca el balón desde atrás con un pase que controla un compañero.'
  : D.pos === 'defensa' && k === 'pm' && /Salida/.test((D.b.find(x => x[0] === k) || [])[1]) ? 'Intenta sacar el balón jugado y el pase se lo quedan ellos o se va fuera. No cuenta: un despeje a propósito.'
  : defDe(k, D.pos));
function chuleta(clave) { const D = DATOS[clave]; if (!D) return '';
  return `<ul class="chul">${D.b.map(([k, t]) => `<li><b>${t}</b><span>${defIn(D, k)}</span></li>`).join('')}</ul>`; }

// ---------- Jugador: qué quieres mirar hoy y qué va a contar quien te apunte ----------
const _datosC = PANT.datos;
PANT.datos = function () { let h = _datosC(); const V = S.vivo, ent = S.rama === 'entrenador';
  if (V || MODO_AP) return h;
  if (!ent && S.yo.pos) { const f = S.focoPartido || S.yo.foco, k = claveYo();
    h = h.replace('<input id="rivalNom"', `<div class="tarjeta" style="border-color:var(--rojo)"><div class="eti rojo">¿Qué quieres mirar en este partido?</div>
      <p class="peq gris">Lo que te ha pedido el míster o lo que más te cuesta. Se cuentan 6 cosas: más, y a quien te apunta se le escapan.</p>
      <div style="margin-top:8px">${cfg().focos.map(([fk, t]) => `<button class="mini${fk === f ? ' on' : ''}" data-a="focoPartido" data-v="${fk}">${t}</button>`).join('')}</div>
      <details style="margin-top:8px"><summary class="peq" style="cursor:pointer">Ver qué se cuenta y cómo (${DATOS[k].b.map(x => x[1]).join(', ')})</summary>${chuleta(k)}</details></div><input id="rivalNom"`);
  }
  if (ent) { const k = claveEq('todo'), D = DATOS[k];
    h = h.replace(/(<button class="op" data-a="empezarPartido" data-v="eq_facil">)/, `<button class="op" data-a="empezarPartido" data-v="${k}" style="border-color:var(--rojo)"><b>Para «${PROBLEMAS[D.pr].t}» · recomendado</b><span class="peq gris" style="display:block">${D.b.map(x => x[1]).join(' · ')}</span></button>
      <details class="tarjeta"><summary class="peq" style="cursor:pointer">Qué cuenta cada botón</summary>${chuleta(k)}</details><p class="eti" style="margin-top:14px">O los de siempre</p>$1`); }
  return h; };
ACC.focoPartido = function (v) { S.focoPartido = v; const y = window.scrollY; pintar(); window.scrollTo(0, y); };

// ---------- Entrenador: el once arranca con los botones de su problema ----------
const _onceC = PANT.once;
PANT.once = function () { const O = S.once; if (O && !O.nRec) { O.nivel = claveEq('todo'); O.nRec = 1; }
  let h = _onceC(); const k = claveEq('todo');
  return h.replace(/<button class="mini( on)?" data-a="onceNivel"/, m => `<button class="mini${O && O.nivel === k ? ' on' : ''}" data-a="onceNivel" data-v="${k}">Para vuestro problema</button>${m}`)
    .replace(/(<div class="eti">Qué datos apuntáis<\/div>[^]*?<\/p>)/, `$1<details style="margin-top:6px"><summary class="peq" style="cursor:pointer">Qué cuenta cada botón</summary>${chuleta(O ? O.nivel : k)}</details>`); };

// ---------- Banquillo: cuántos sois y qué mira cada uno ----------
function ajustaPuestos() { if (S.rama !== 'entrenador') return; PUESTOS[0][2] = claveEq('todo'); PUESTOS[1][2] = claveEq('ataque'); PUESTOS[2][2] = claveEq('defensa'); }
const _apInvC = PANT.apInv;
PANT.apInv = function () { ajustaPuestos(); let h = _apInvC(); if (S.rama !== 'entrenador') return h;
  const pr = PROBLEMAS[(S.eq.problema) || 'contra'].t;
  return h.replace(/<p class="peq gris" style="margin-top:8px">Pequeños:[^]*?<\/p>/, `<div class="tarjeta"><div class="eti">¿Cuántos podéis apuntar?</div>
    <p style="margin-top:4px"><b>1 persona:</b> «Todo en uno», 6 botones de vuestro problema.<br><b>2 personas:</b> Ataque y Defensa.<br><b>3 personas:</b> Ataque, Defensa y Rival.</p>
    <p class="peq gris" style="margin-top:8px">Todo va enfocado a «${esc(pr)}». Cada uno cuenta como mucho 6 cosas y le llega la explicación de cada botón. Cada 15 minutos la app avisa del relevo y el móvil pasa a otro: nadie se cansa y todos aprenden a fijarse en el juego.</p></div>`)
    .replace(/<\/p>\s*<div style="margin-top:10px">/g, m => `<details style="margin-top:6px"><summary class="peq" style="cursor:pointer">Qué cuenta cada botón</summary></details>${m}`); };
// Rellena los desplegables de cada puesto (no caben en la plantilla de arriba sin repetir la lógica)
['apInvitar', 'apPuesto'].forEach(a => { const f = ACC[a]; if (f) ACC[a] = function (v) { ajustaPuestos(); return f.call(ACC, v); }; });

// ---------- En el partido: «¿Qué cuenta cada botón?» ----------
const _pintarC = pintar;
pintar = function (arriba) { _pintarC(arriba); const V = S.vivo; if (S.v !== 'datos' || !V || V.fin) return;
  const D = DATOS[V.nivel], cont = document.querySelector('.cont'); if (!D || !cont) return;
  if (V.ayuda == null) V.ayuda = MODO_AP || !S.partidos.some(p => p.ent === (S.rama === 'entrenador'));
  if (V.ayuda) cont.querySelectorAll('[data-a="suma"]').forEach(b => { const d = defIn(D, b.dataset.v); if (d) b.insertAdjacentHTML('beforeend', `<small class="def">${d}</small>`); });
  cont.insertAdjacentHTML('afterend', `<p style="margin-top:8px"><button class="mini${V.ayuda ? ' on' : ''}" data-a="ayudaCont">${V.ayuda ? 'Ocultar las explicaciones' : '¿Qué cuenta cada botón?'}</button></p>`);
  if (typeof habla === 'function' && habla() === 'latam') aLatam(cont.parentNode);
  // Desplegables del banquillo
  };
ACC.ayudaCont = function () { S.vivo.ayuda = !S.vivo.ayuda; const y = window.scrollY; pintar(); window.scrollTo(0, y); };
// Desplegables de cada puesto en la invitación
const _pintarC2 = pintar;
pintar = function (arriba) { _pintarC2(arriba); if (S.v !== 'apInv' || S.rama !== 'entrenador') return;
  const sel = S.apSel || ['todo'], P = PUESTOS.filter(([id]) => sel.includes(id));
  document.querySelectorAll('#app details').forEach((d, i) => { if (P[i] && !d.querySelector('.chul')) d.insertAdjacentHTML('beforeend', chuleta(P[i][2])); }); };
pintar();
