#!/usr/bin/env python3
"""Vuelca en publicador/cola.json lo que hay en Buffer (Instagram), para verlo en el panel.

Entrada: el JSON que devuelve la herramienta list_posts de Buffer (guardado en un archivo).
  python3 publicador/sincronizar_buffer.py RUTA.json
  python3 publicador/sincronizar_buffer.py RUTA.json --cola docs/cola-XXXX/cola.json --propios 2026-12-16
Con --propios FECHA, los BORRADORES de Buffer de ese día (hora de Madrid) pasan a "pendiente": los publicará
nuestro publicador, no Buffer (el relevo de Buffer no debe programarlos). Lo que ya lleva nuestro publicador
(pendiente, publicando, publicado, error, caducado con media o intento propio) no se pisa con el estado de Buffer.
Solo lee de Buffer y escribe en cola.json: no programa ni publica nada. Los elementos que ya están
en la cola (mismo buffer_id) conservan su tema y versión; a los nuevos se les pone de tema la primera
línea del texto. Estados: sent → publicado · scheduled → en_buffer · draft → borrador_buffer · error → error.
"""
import datetime as dt, json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
COLA = os.path.join(AQUI, "cola.json")
MADRID = dt.timezone(dt.timedelta(hours=1))
ESTADO = {"sent": "publicado", "scheduled": "en_buffer", "sending": "publicando", "draft": "borrador_buffer",
          "needs_approval": "borrador_buffer", "error": "error"}


def nodos(ruta):
    d = json.load(open(ruta, encoding="utf-8"))
    if isinstance(d, list):            # sobre de la herramienta: [{"type":"text","text":"{…}"}]
        d = json.loads(d[0]["text"])
    return [e["node"] for e in d.get("edges", [])]


def tema_de(texto):
    l = (texto or "").strip().split("\n")[0]
    l = re.sub(r"[\U0001F000-\U0001FAFF☀-➿️]", "", l).strip()
    return (l[:58] + "…") if len(l) > 59 else (l or "(sin texto)")


def main():
    global COLA
    args = sys.argv[1:]
    propios = None
    if "--cola" in args:
        COLA = args.pop(args.index("--cola") + 1); args.remove("--cola")
    if "--propios" in args:
        propios = args.pop(args.index("--propios") + 1); args.remove("--propios")
    sys.argv[1:] = args
    pasados = 0
    cola = json.load(open(COLA, encoding="utf-8"))
    por_buffer = {i["buffer_id"]: i for i in cola["items"] if i.get("buffer_id")}
    nuevos = cambiados = 0
    for n in nodos(sys.argv[1]):
        if n.get("channelService") != "instagram" or not n.get("dueAt"):
            continue
        hora = dt.datetime.fromisoformat(n["dueAt"].replace("Z", "+00:00")).astimezone(MADRID).isoformat(timespec="seconds")
        video = next((a.get("source") for a in n.get("assets") or [] if a.get("type") == "video"), None)
        it = por_buffer.get(n["id"])
        if not it:
            it = {"id": "buffer_" + n["id"], "tema": tema_de(n.get("text")), "version": "", "buffer_id": n["id"], "trial": "auto"}
            cola["items"].append(it)
            nuevos += 1
        antes = json.dumps(it, sort_keys=True)
        nuestro = it.get("estado") in ("pendiente", "publicando", "caducado") or it.get("media_id") or it.get("intento")
        if nuestro:                                   # lo lleva nuestro publicador: Buffer no manda
            continue
        estado = ESTADO.get(n.get("status"), n.get("status"))
        if propios and estado == "borrador_buffer" and hora[:10] == propios:
            estado = "pendiente"; pasados += 1
        it.update(hora=hora, estado=estado, texto=n.get("text") or it.get("texto", ""))
        if video and not it.get("video_url"):
            it["video_url"] = video
        if n.get("error"):
            it["error"] = str(n["error"])[:400]
        cambiados += antes != json.dumps(it, sort_keys=True)
    cola["items"].sort(key=lambda i: i["hora"])
    cola["actualizado"] = dt.datetime.now(MADRID).isoformat(timespec="seconds")
    with open(COLA, "w", encoding="utf-8") as f:
        json.dump(cola, f, ensure_ascii=False, indent=2)
        f.write("\n")
    if propios:
        print(f"pasados a nuestro publicador para el {propios}: {pasados}")
    print(f"nuevos: {nuevos} · actualizados: {cambiados} · total en cola: {len(cola['items'])}")


if __name__ == "__main__":
    main()
