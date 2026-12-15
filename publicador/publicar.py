#!/usr/bin/env python3
"""Publicador propio de Instagram de La Vuelta del Traje (sustituye a Buffer en IG).

Lee publicador/cola.json y publica los reels cuya hora ya ha llegado, por la API oficial
de Instagram (host graph.facebook.com, token de usuario del sistema de la app VDT Control):
  1) POST /<IG_ID>/media  (media_type=REELS, video_url, caption, share_to_feed, trial_params)
  2) GET  /<container>?fields=status_code   hasta FINISHED
  3) POST /<IG_ID>/media_publish (creation_id)
Doc: https://developers.facebook.com/docs/instagram-platform/content-publishing

Seguridad:
  - Si config.json tiene "activo": false, o falta el token, NO publica nada (modo prueba).
  - Solo publica elementos con estado "pendiente". Los "en_buffer" los publica Buffer.
  - Nunca publica algo cuya hora pasó hace más de VENTANA_MIN minutos: lo marca "caducado".
  - Cada elemento se publica una sola vez: el estado pasa a "publicando" antes de llamar a la API.

Variables de entorno: IG_TOKEN, IG_ID (en GitHub: secretos del repo).
Uso: python3 publicador/publicar.py [--dry-run] [--cola RUTA]
"""
import json, os, sys, time, argparse, datetime as dt
import urllib.request, urllib.parse, urllib.error

API = "https://graph.facebook.com/v27.0"   # 14/12/2026: token de usuario del sistema (inicio de sesión unificado de Meta)
AQUI = os.path.dirname(os.path.abspath(__file__))
VENTANA_MIN = 90          # minutos de margen para publicar algo que se retrasó (cron de GitHub)
INTENTOS_MAX = 3          # intentos si falla al preparar el vídeo (antes de publicar)
ESPERA_MAX_S = 12 * 60    # tiempo máximo esperando a que Instagram procese el vídeo
MADRID = dt.timezone(dt.timedelta(hours=1))  # diciembre-marzo: CET (+01:00). Las horas de la cola llevan su desfase.


def ahora():
    return dt.datetime.now(dt.timezone.utc)


def leer(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def guardar(p, datos):
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, p)


def api(metodo, ruta, params, token):
    params = dict(params, access_token=token)
    url = f"{API}/{ruta}"
    datos = None
    if metodo == "GET":
        url += "?" + urllib.parse.urlencode(params)
    else:
        datos = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(url, data=datos, method=metodo)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        cuerpo = e.read().decode(errors="replace")
        raise RuntimeError(f"HTTP {e.code} en {ruta}: {cuerpo[:500]}")


def publicar_reel(item, ig_id, token, log):
    params = {
        "media_type": "REELS",
        "video_url": item["video_url"],
        "caption": item["texto"],
        "share_to_feed": "true" if item.get("feed", True) else "false",
    }
    if item.get("trial", "auto") in ("auto", "manual"):
        estrategia = "SS_PERFORMANCE" if item.get("trial", "auto") == "auto" else "MANUAL"
        params["trial_params"] = json.dumps({"graduation_strategy": estrategia})
    if item.get("portada_url"):
        params["cover_url"] = item["portada_url"]
    elif item.get("thumb_offset_ms") is not None:
        params["thumb_offset"] = str(int(item["thumb_offset_ms"]))

    cont = api("POST", f"{ig_id}/media", params, token)["id"]
    log(f"  contenedor {cont} creado; esperando a Instagram…")
    t0 = time.time()
    while True:
        st = api("GET", cont, {"fields": "status_code,status"}, token)
        code = st.get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"contenedor {cont} en {code}: {st.get('status')}")
        if time.time() - t0 > ESPERA_MAX_S:
            raise RuntimeError(f"contenedor {cont} sigue en {code} tras {ESPERA_MAX_S//60} min")
        time.sleep(30)
    item["contenedor"] = cont; item["fase"] = "publicar"   # a partir de aquí ya no se reintenta: podría duplicarse
    media = api("POST", f"{ig_id}/media_publish", {"creation_id": cont}, token)["id"]
    enlace = None
    try:
        enlace = api("GET", media, {"fields": "permalink"}, token).get("permalink")
    except Exception as e:  # el enlace es opcional
        log(f"  (sin enlace: {e})")
    return cont, media, enlace


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="no llama a la API")
    ap.add_argument("--cola", default=os.path.join(AQUI, "cola.json"))
    a = ap.parse_args()

    conf = leer(os.path.join(AQUI, "config.json"))
    token, ig_id = os.environ.get("IG_TOKEN", "").strip(), os.environ.get("IG_ID", "").strip()
    prueba = a.dry_run or not conf.get("activo") or not token or not ig_id
    motivo = ("--dry-run" if a.dry_run else "config.json activo=false" if not conf.get("activo")
              else "falta IG_TOKEN/IG_ID" if prueba else "")
    lineas = []
    def log(s):
        print(s, flush=True); lineas.append(s)

    log(f"Publicador VDT · {ahora().astimezone(MADRID):%d/%m %H:%M} (Madrid)" + (f" · MODO PRUEBA ({motivo})" if prueba else ""))
    cola = leer(a.cola)
    n = ahora()
    tocados = 0
    for it in sorted(cola["items"], key=lambda x: x["hora"]):
        if it.get("estado") != "pendiente":
            continue
        hora = dt.datetime.fromisoformat(it["hora"])
        if hora > n:
            continue
        retraso = (n - hora).total_seconds() / 60
        etiqueta = f"{it['tema']} {it['version']} ({hora.astimezone(MADRID):%d/%m %H:%M})"
        if retraso > VENTANA_MIN:
            log(f"- {etiqueta}: CADUCADO (lleva {retraso:.0f} min de retraso). No se publica; hay que darle otra hora.")
            if not prueba:
                it["estado"] = "caducado"; tocados += 1
            continue
        if prueba:
            log(f"- {etiqueta}: tocaría publicarlo ahora (modo prueba, no se publica).")
            continue
        it["estado"] = "publicando"; it["intento"] = n.isoformat(timespec="seconds")
        guardar(a.cola, cola)  # marca antes de llamar: si algo se corta, no se publica dos veces
        try:
            log(f"- {etiqueta}: publicando…")
            cont, media, enlace = publicar_reel(it, ig_id, token, log)
            it.update(estado="publicado", contenedor=cont, media_id=media, enlace=enlace,
                      publicado=ahora().isoformat(timespec="seconds"))
            log(f"  PUBLICADO {media} {enlace or ''}")
        except Exception as e:
            it["intentos"] = it.get("intentos", 0) + 1
            if it.get("fase") != "publicar" and it["intentos"] < INTENTOS_MAX:
                it.update(estado="pendiente", error=f"intento {it['intentos']}: {str(e)[:400]}")   # falló al preparar: se reintenta en la próxima pasada
                log(f"  FALLO al preparar (intento {it['intentos']} de {INTENTOS_MAX}); se reintenta: {e}")
            else:
                it.update(estado="error", error=str(e)[:600])
                log(f"  ERROR: {e}")
        guardar(a.cola, cola); tocados += 1
    if tocados == 0:
        log("Nada que publicar ahora.")
    # resumen para el registro del workflow
    resumen = os.environ.get("GITHUB_STEP_SUMMARY")
    if resumen:
        with open(resumen, "a", encoding="utf-8") as f:
            f.write("\n".join(lineas) + "\n")
    if any(l.lstrip().startswith(("ERROR", "- ")) and ("ERROR" in l or "CADUCADO" in l) for l in lineas):
        sys.exit(1)   # el workflow sale en rojo y GitHub avisa por correo; la cola ya está guardada


if __name__ == "__main__":
    main()
