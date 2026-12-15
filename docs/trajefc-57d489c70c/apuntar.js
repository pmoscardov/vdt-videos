// Apuntar desde otro móvil (16/12/2026, Pablo): el padre, un compañero o el segundo entrenador
// apuntan el partido en su móvil, sin tocar el del jugador. Le llega un enlace; al terminar,
// devuelve otro enlace y el partido entra en la app del dueño.
// Prototipo sin servidor: los datos van dentro del enlace. En la app de verdad será un código
// de 6 cifras con los datos en directo en la nube.
const apEnc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const apDec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
const apBase = () => location.origin + location.pathname;
const apWa = t => 'https://wa.me/?text=' + encodeURIComponent(t);
const apBotones = (link, texto) => `<a class="btn" style="display:block;text-align:center;text-decoration:none" href="${apWa(texto + '\n' + link)}" target="_blank" rel="noopener">Mandar por WhatsApp</a>
  <button class="mini" data-a="apCopiar" data-v="${esc(link)}" style="margin-top:10px">Copiar el enlace</button>`;
// Botones de cada puesto del banquillo (los usa puestos.js; van aquí porque el enlace se lee al cargar)
Object.assign(DATOS, {
  pu_ataque:{ t:'Ataque nuestro', d:'Goles, tiros y llegadas nuestras', b:[['gf','Gol nuestro'],['tf','Tiro nuestro'],['cf','Córner nuestro'],['lla','Llegada nuestra al área'],['gbp','Gol nuestro a balón parado']] },
  pu_defensa:{ t:'Defensa nuestra', d:'Lo que nos llega, robos y pérdidas', b:[['gc','Gol de ellos'],['tc','Tiro de ellos'],['rec','Robo en su campo'],['robn','Robo en nuestro campo'],['per','Pérdida en nuestro campo'],['dg','Duelo ganado']] },
  pu_rival:{ t:'Rival', d:'Por dónde nos atacan y su balón parado', b:[['ai','Nos atacan por nuestra izquierda'],['ac','Nos atacan por el centro'],['ad','Nos atacan por nuestra derecha'],['cc','Córner de ellos'],['bpr','Falta peligrosa de ellos'],['ff','Falta que hacemos']] },
});
let MODO_AP = false;

// 1) El que apunta: abre el enlace #ap=… En su móvil no se guarda nada de la app del otro.
(function () {
  const h = location.hash, m = h.match(/^#ap=(.+)$/), v = h.match(/^#vuelta=(.+)$/);
  if (m) { let d = null; try { d = apDec(m[1]); } catch (e) {}
    if (d && DATOS[d.k]) {
      MODO_AP = true;
      const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, x) { if (k !== 'proto_app6') set.call(this, k, x); };
      S = Object.assign(VACIO(), { rama:d.e ? 'entrenador' : 'jugador', pro:true, v:'apIntro', ap:d });
      if (d.e) S.eq.lista = (d.l || []).map(x => ({ mote:x }));
    }
  }
  // 2) El dueño: abre el enlace de vuelta #vuelta=… y el partido aparece para guardarlo.
  if (v) { let d = null; try { d = apDec(v[1]); } catch (e) {}
    history.replaceState(null, '', location.pathname);
    if (d && DATOS[d.k] && S.rama) {
      S.recibidos = S.recibidos || [];
      if (S.recibidos.includes(d.i)) { S.aviso = 'Ese partido ya estaba guardado.'; }
      else { S.vuelveDatos = S.v === 'datos' ? S.vuelveDatos : S.v; S.v = 'datos';
        S.vivo = { nivel:d.k, c:d.c || {}, q:d.q || {}, p:d.p || { 1:{}, 2:{} }, ent:!!d.e, rival:d.r || '', fecha:d.f || '', fin:true, h:[], hp:[], parte:1, deFuera:d.a || 'otra persona', id:d.i, mid:d.m, pu:d.pu, tr:d.tr || {} }; }
    }
  }
})();

const _pDatosAp = PANT.datos;
PANT.datos = function () {
  let h = _pDatosAp();
  const V = S.vivo;
  if (MODO_AP && V) {
    h = h.replace(/<button class="atras"[^>]*>[\s\S]*?<\/button>/, '');
    if (V.fin) h = h.replace(/<button class="btn" data-a="guardarPartido">Guardar partido<\/button>/, `<button class="btn" data-a="apEnviar">Mandar los datos a ${esc(S.ap.n || 'su dueño')}</button>`);
    return h;
  }
  if (V && V.fin && V.deFuera) h = h.replace('Partido terminado', `Partido apuntado por ${esc(V.deFuera)} · revísalo y guárdalo`);
  if (!V) {
    const ent = S.rama === 'entrenador';
    h = h.replace('<button class="mini" data-a="salirDatos">Volver</button>', `<div class="tarjeta"><div class="eti rojo">¿Te lo apunta otra persona?</div>
      <p>${ent ? 'Tu segundo entrenador, un padre o un jugador que no juega' : 'Tu padre, tu madre o un amigo'} apunta el partido <b>desde su móvil</b>. No necesita la app ni tocar el tuyo: le llega un enlace y, al terminar, te devuelve los datos.</p>
      <button class="mini on" data-a="apInvitar">Mandar enlace para apuntar</button></div>` + (S.aviso ? `<p class="aviso">${S.aviso}</p>` : '') + '<button class="mini" data-a="salirDatos">Volver</button>');
    S.aviso = null;
  }
  return h;
};

PANT.apIntro = function () {
  const d = S.ap;
  return `<div class="eti" style="margin-top:22px">Traje FC · apuntar un partido</div><h1>Vas a apuntar el partido ${d.e ? 'del equipo' : 'de'} <span class="rojo">${esc(d.n || (d.e ? '' : 'tu jugador'))}</span></h1>
  <p class="gris" style="margin-top:8px">Un toque cada vez que pase algo. Al terminar, le mandas los datos con un enlace y le entran en su app. En este móvil no se guarda nada.</p>
  <div class="tarjeta"><div class="eti">Lo que vas a contar</div>${typeof chuleta === 'function' ? chuleta(d.k) : `<ul>${DATOS[d.k].b.map(([, t]) => `<li>${t}</li>`).join('')}</ul>`}</div>
  <input id="rivalNom" maxlength="30" placeholder="Rival (opcional)" value="${esc(d.r || '')}" style="width:100%;margin-top:14px;background:var(--marino);border:1.5px solid var(--linea);border-radius:14px;color:#fff;font:inherit;padding:14px">` + pie('<button class="btn" data-a="apEmpezar">Empezar a apuntar</button>');
};
PANT.apHecho = function () {
  return `<div class="eti" style="margin-top:22px">Partido apuntado</div><h1>Ahora <span class="rojo">mándaselo</span></h1>
  <p class="gris" style="margin-top:8px">Cuando ${esc(S.ap.n || 'tu jugador')} abra el enlace, el partido le entra en su app. Hasta entonces no se pierde: este enlace lleva todos los datos.</p>
  <div style="margin-top:18px">${apBotones(S.apLink, 'Datos del partido para Traje FC. Ábrelo y se guarda en tu app:')}</div>
  <p class="peq gris" style="margin-top:14px">Solo van números y motes: ningún nombre completo ni foto.</p>`;
};
PANT.apInv = function () {
  return cab(true) + `<div class="eti">Apuntar desde otro móvil</div><h1>Manda el <span class="rojo">enlace</span></h1>
  <p class="gris" style="margin-top:8px">Quien lo abra verá los botones del partido. Al terminar, te devolverá otro enlace: ábrelo y el partido se guarda aquí.</p>
  <div style="margin-top:18px">${apBotones(S.apLink, '¿Me apuntas el partido en Traje FC? Abre esto, toca cada vez que pase algo y al final me mandas los datos:')}</div>
  <a class="mini" href="${esc(S.apLink)}" target="_blank" rel="noopener" style="display:inline-block;margin-top:10px;text-decoration:none">Probar cómo lo ve él</a>`;
};

Object.assign(ACC, {
  apInvitar() {
    if (!S.pro && S.partidos.filter(p => p.ent === (S.rama === 'entrenador')).length >= GRATIS_PARTIDOS) return ACC.pro();
    const ent = S.rama === 'entrenador', i = $('#rivalNom');
    const d = { k:ent ? 'eq_medio' : (typeof nivelYo === 'function' ? nivelYo() : 'yo'), e:ent ? 1 : 0, r:(i && i.value.trim()) || '', n:(ent ? S.eq.nombre : S.yo.nombre) || '',
      i:Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
    if (ent) d.l = S.eq.lista.filter(j => j.mote).map(j => j.mote);
    S.apLink = apBase() + '#ap=' + apEnc(d); S.v = 'apInv'; pintar(true);
  },
  apEmpezar() { const d = S.ap, i = $('#rivalNom'); if (i) d.r = i.value.trim();
    S.vivo = { nivel:d.k, c:{}, h:[], hp:[], parte:1, p:{ 1:{}, 2:{} }, ent:!!d.e, rival:d.r, fecha:new Date().toLocaleDateString('es-ES', { day:'numeric', month:'short' }) };
    S.v = 'datos'; pintar(true); },
  apEnviar() { const V = S.vivo, d = S.ap;
    S.apLink = apBase() + '#vuelta=' + apEnc({ k:V.nivel, e:d.e, c:V.c, q:V.q || {}, p:V.p, r:V.rival, f:V.fecha, i:d.i, a:'otra persona', m:d.m, pu:d.pu, tr:V.tr || {} });
    S.vivo = null; S.v = 'apHecho'; pintar(true); },
  apCopiar(v) { if (navigator.clipboard) navigator.clipboard.writeText(v); const b = [...document.querySelectorAll('[data-a="apCopiar"]')].find(x => x.dataset.v === v); if (b) b.textContent = 'Copiado'; },
});
const _guardarAp = ACC.guardarPartido;
ACC.guardarPartido = function () { const V = S.vivo; if (V && V.id) { S.recibidos = S.recibidos || []; S.recibidos.push(V.id); } _guardarAp.call(ACC); const P = S.partidos[S.partidos.length - 1]; if (V && P) { if (V.mid) P.mid = V.mid; if (V.tr) P.tr = V.tr; if (V.pu) P.pu = [V.pu]; guardar(); } };
if (MODO_AP) ACC.atras = function () {};
pintar(true);
