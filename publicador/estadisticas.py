#!/usr/bin/env python3
"""Recoge las cifras de Instagram para el panel de VDT (14/12/2026). Solo lee: no publica nada.

Cada hora (reloj de GitHub, .github/workflows/estadisticas.yml):
  - seguidores.json  → un punto [fecha, seguidores] por pasada: el panel saca los ganados por día.
  - stats.json       → un registro por vídeo publicado (reels normales y de prueba) con likes,
                       comentarios y, si la app tiene el permiso de estadísticas, vistas, alcance,
                       compartidos, guardados y tiempo medio.
Para no gastar llamadas: las estadísticas de los vídeos de los últimos 3 días se piden en cada pasada;
las de 4 a 14 días, solo en las pasadas de las 0, 6, 12 y 18 h (UTC); lo más antiguo se deja como estaba.

Variables de entorno: IG_TOKEN, IG_ID. Uso: python3 publicador/estadisticas.py --dir docs/cola-XXXX
"""
import argparse, datetime as dt, json, os, sys, urllib.error, urllib.parse, urllib.request

API = "https://graph.facebook.com/v27.0"
METRICAS = "views,reach,saved,shares,total_interactions,ig_reels_avg_watch_time"
DIAS_LISTA = 21          # hasta dónde se mira hacia atrás en cada pasada
MAX_PUNTOS = 24 * 120    # ~4 meses de puntos de seguidores


def get(ruta, params, token):
    url = f"{API}/{ruta}?" + urllib.parse.urlencode(dict(params, access_token=token))
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        try:
            return {"error": json.loads(e.read().decode()).get("error", {})}
        except Exception:
            return {"error": {"message": f"HTTP {e.code}"}}


def leer(p, defecto):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return defecto


def guardar(p, datos):
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    os.replace(tmp, p)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    a = ap.parse_args()
    token, uid = os.environ.get("IG_TOKEN", "").strip(), os.environ.get("IG_ID", "").strip()
    if not token or not uid:
        sys.exit("Faltan IG_TOKEN / IG_ID")
    ahora = dt.datetime.now(dt.timezone.utc)
    sello = ahora.isoformat(timespec="seconds")

    # --- seguidores ---
    f_seg = os.path.join(a.dir, "seguidores.json")
    seg = leer(f_seg, {"puntos": []})
    cuenta = get(uid, {"fields": "followers_count"}, token)
    if "followers_count" in cuenta:
        seg["puntos"].append([sello, cuenta["followers_count"]])
        seg["puntos"] = seg["puntos"][-MAX_PUNTOS:]
        guardar(f_seg, seg)
        print("seguidores:", cuenta["followers_count"])
    else:
        print("seguidores: ERROR", cuenta.get("error"))

    # --- vídeos ---
    f_st = os.path.join(a.dir, "stats.json")
    st = leer(f_st, {"media": []})
    por_id = {m["id"]: m for m in st["media"]}
    limite = ahora - dt.timedelta(days=DIAS_LISTA)
    url_params = {"fields": "id,permalink,timestamp,caption,like_count,comments_count,is_shared_to_feed", "limit": 100}
    ruta, vistos, seguir = f"{uid}/media", 0, True
    while seguir:
        r = get(ruta, url_params, token)
        if "error" in r:
            print("media: ERROR", r["error"].get("message"))
            break
        for m in r.get("data", []):
            cuando = dt.datetime.fromisoformat(m["timestamp"].replace("+0000", "+00:00"))
            if cuando < limite:
                seguir = False
                break
            reg = por_id.setdefault(m["id"], {"id": m["id"]})
            reg.update(enlace=m.get("permalink"), hora=cuando.isoformat(timespec="seconds"),
                       texto=(m.get("caption") or "").split("\n")[0][:90],
                       likes=m.get("like_count", 0), comentarios=m.get("comments_count", 0),
                       prueba=not m.get("is_shared_to_feed", True))
            vistos += 1
        despues = ((r.get("paging") or {}).get("cursors") or {}).get("after")
        if not despues or not (r.get("paging") or {}).get("next"):
            break
        url_params = dict(url_params, after=despues)

    # --- estadísticas por vídeo (si hay permiso) ---
    pedidas = errores = 0
    sin_permiso = False
    for reg in por_id.values():
        edad = (ahora - dt.datetime.fromisoformat(reg["hora"])).total_seconds() / 86400
        if edad > 14 or (edad > 3 and ahora.hour % 6 != 0 and not os.environ.get("TODO")) or sin_permiso:
            continue
        r = get(f"{reg['id']}/insights", {"metric": METRICAS}, token)
        pedidas += 1
        if "error" in r:
            errores += 1
            if r["error"].get("code") == 10:      # la app no tiene el permiso de estadísticas
                sin_permiso = True
            continue
        for d in r.get("data", []):
            v = (d.get("values") or [{}])[0].get("value")
            if v is not None:
                reg[{"views": "vistas", "reach": "alcance", "saved": "guardados", "shares": "compartidos",
                     "total_interactions": "interacciones", "ig_reels_avg_watch_time": "ms_medio"}[d["name"]]] = v
        reg["medido"] = sello
    st["media"] = sorted(por_id.values(), key=lambda m: m["hora"])
    st["actualizado"] = sello
    st["con_estadisticas"] = not sin_permiso
    guardar(f_st, st)
    print(f"vídeos: {vistos} vistos, {len(st['media'])} guardados · estadísticas pedidas: {pedidas}, errores: {errores}"
          + (" · SIN PERMISO de estadísticas" if sin_permiso else ""))


if __name__ == "__main__":
    main()
