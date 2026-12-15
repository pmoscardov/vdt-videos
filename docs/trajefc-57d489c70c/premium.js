// Detalles «premium» (16/12/2026, Pablo: «muchos detallitos para que se note premium»).
// Solo acabado: profundidad, movimiento suave, respuesta al tocar, cifras que cuentan,
// avisos de «hecho» y reloj que late. Respeta «reducir movimiento» del móvil.
document.head.insertAdjacentHTML('beforeend', `<style>
html{-webkit-tap-highlight-color:transparent;scroll-behavior:smooth}::selection{background:rgba(232,64,60,.45)}
button,.op,.mini,.btn,a.btn{transition:transform .12s ease,background-color .2s ease,border-color .2s ease,box-shadow .2s ease}
button:active,.op:active,a.btn:active,a.mini:active{transform:scale(.97)}
:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:10px}
.btn{background:linear-gradient(180deg,#f0544f,#d8342f);box-shadow:0 10px 26px -8px rgba(232,64,60,.55),inset 0 1px 0 rgba(255,255,255,.22);position:relative;overflow:hidden}
.btn::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.18),transparent);transform:skewX(-20deg);animation:brillo 5s ease-in-out infinite 1.5s}
@keyframes brillo{0%,80%{left:-60%}100%{left:130%}}
.btn.sec,.btn[disabled]{background:var(--marino);box-shadow:none}.btn[disabled]::after,.btn.sec::after{display:none}
.tarjeta,.op{box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 10px 24px -14px rgba(0,0,0,.55)}
.tarjeta.heroe{background:linear-gradient(160deg,rgba(232,64,60,.16),rgba(22,35,77,.95) 45%);border-color:rgba(232,64,60,.45)}
.mini.on{box-shadow:0 6px 16px -8px rgba(232,64,60,.7)}
.chips span{backdrop-filter:blur(4px)}
.barra div{transition:width .45s cubic-bezier(.2,.8,.2,1)}
.hbar u{animation:crece .7s cubic-bezier(.2,.8,.2,1) both;transform-origin:left}@keyframes crece{from{transform:scaleX(0)}}
.graf rect{animation:sube .6s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:bottom}@keyframes sube{from{transform:scaleY(0)}}
#app.entra .tarjeta,#app.entra .op,#app.entra .kpi>div,#app.entra details{animation:aparece .42s cubic-bezier(.2,.8,.2,1) both}
#app.entra > :nth-child(3){animation-delay:.03s}#app.entra > :nth-child(4){animation-delay:.06s}#app.entra > :nth-child(5){animation-delay:.09s}#app.entra > :nth-child(6){animation-delay:.12s}#app.entra > :nth-child(7){animation-delay:.15s}#app.entra > :nth-child(n+8){animation-delay:.18s}
@keyframes aparece{from{opacity:0;transform:translateY(10px)}}
nav.tabs button{position:relative}nav.tabs button.on::before{content:"";position:absolute;top:0;left:30%;right:30%;height:3px;border-radius:0 0 3px 3px;background:var(--rojo);box-shadow:0 0 12px rgba(232,64,60,.8)}
nav.tabs button.on svg{animation:bote .35s ease}@keyframes bote{50%{transform:translateY(-3px)}}
nav.tabs{backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.vtabs{backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);background:rgba(16,28,64,.85)}
.vtabs .mr.on{position:relative}.vtabs .mr.on::before{content:"";position:absolute;top:6px;right:6px;width:6px;height:6px;border-radius:50%;background:var(--rojo);animation:late 1s ease-in-out infinite}
@keyframes late{50%{opacity:.25}}
.rjg{text-shadow:0 0 40px rgba(232,64,60,.25)}
.cont button.pop b,.cont button:active b{animation:pum .3s ease}@keyframes pum{50%{transform:scale(1.25)}}
.toast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;z-index:50;background:#fff;color:#101c40;font-weight:800;font-size:15px;padding:12px 18px;border-radius:999px;box-shadow:0 14px 34px -10px rgba(0,0,0,.6);display:flex;gap:8px;align-items:center;transition:all .3s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.toast.ve{opacity:1;transform:translate(-50%,0)}.toast i{width:20px;height:20px;border-radius:50%;background:var(--rojo);color:#fff;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:12px}
.cancha svg{filter:drop-shadow(0 12px 22px rgba(0,0,0,.35))}
.imgsh{box-shadow:0 20px 40px -16px rgba(0,0,0,.7)}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
</style>`);

// Aviso de «hecho»
function toast(t) { let el = document.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<i>✓</i>${t}`; el.classList.add('ve'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('ve'), 2200); }
[['guardarPartido', 'Partido guardado'], ['asisGuardar', 'Entreno apuntado'], ['apCopiar', 'Enlace copiado'], ['hacersePro', 'Pro activado'], ['entra', 'Cambio apuntado'], ['pitaInicio', '¡Empieza el partido!'], ['segunda', 'Empieza la 2.ª parte']]
  .forEach(([k, t]) => { const f = ACC[k]; if (f) ACC[k] = function (v) { const r = f.call(ACC, v); toast(t); return r; }; });

// Respuesta al tocar los botones grandes
document.addEventListener('click', ev => { if (ev.target.closest('.btn, .op') && navigator.vibrate) navigator.vibrate(8); }, true);

// Las cifras grandes cuentan hasta su valor al entrar en la pantalla
const _pintarP = pintar;
pintar = function (arriba) { _pintarP(arriba);
  if (!arriba || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.kpi b').forEach(b => { const m = b.textContent.match(/^(\d+)(%?)$/); if (!m || +m[1] < 2) return; const fin = +m[1], suf = m[2], t0 = performance.now();
    const paso = t => { const p = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(fin * e) + suf; if (p < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); });
};
pintar(true);
