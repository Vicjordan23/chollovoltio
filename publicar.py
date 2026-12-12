#!/usr/bin/env python3
"""Publica UN producto en el canal de Telegram, alternando chollo general y accesorio de un modelo.

Uso:  python publicar.py [--prueba]
Entorno: TELEGRAM_BOT_TOKEN (secreto), AMAZON_TAG; TELEGRAM_CHAT (opcional).
"""
import html
import json
import os
import sys
import time
import urllib.error
from collections import Counter

import buscar
from buscar import AQUI, hoy_madrid, post_json

MINIMO_POR_MODELO = 6  # un modelo solo entra con 6 productos (plan de la prueba)
REBAJA_MAXIMA = 60  # por encima, el precio anterior que da Amazon no es creible y no se ensena
HORAS = range(8, 24)  # hora de Madrid, para las publicaciones programadas


def leer(nombre, vacio):
    f = AQUI / nombre
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else vacio


def rebaja(p):
    """Descuento en %, o 0 si no hay o es exagerado."""
    pct = (p["antes"] - p["p"]) * 100 / p["antes"] if p["antes"] else 0
    return pct if pct <= REBAJA_MAXIMA else 0


def hora_madrid():
    try:
        import datetime
        from zoneinfo import ZoneInfo
        return datetime.datetime.now(ZoneInfo("Europe/Madrid")).hour
    except ImportError:
        return time.localtime().tm_hour


def elegir(catalogo, historial, hoy):
    """El grupo que hace mas que no sale; dentro, lo no publicado primero y, despues, el mayor descuento."""
    del_dia = [p for p in catalogo if p["f"] == hoy]  # nunca publicar un precio de otro dia
    cuantos = Counter(p["grupo"] for p in del_dia)
    validos = [p for p in del_dia if p["general"] or cuantos[p["grupo"]] >= MINIMO_POR_MODELO]
    toca_general = len(historial) % 2 == 0
    bolsa = [p for p in validos if p["general"] == toca_general] or validos
    if not bolsa:
        return None
    ultima_grupo = {h["grupo"]: i for i, h in enumerate(historial)}
    ultima_asin = {h["asin"]: i for i, h in enumerate(historial)}

    def orden(p):
        return (ultima_asin.get(p["asin"], -1), ultima_grupo.get(p["grupo"], -1), -rebaja(p), p["asin"])

    return min(bolsa, key=orden)


def euros(c):
    return f"{c / 100:.2f}".replace(".", ",") + " €"


def mensaje(p, tag):
    titulo = p["titulo"] if len(p["titulo"]) <= 110 else p["titulo"][:110].rsplit(" ", 1)[0] + "…"
    lineas = [f"⚡ <b>{html.escape(titulo, quote=False)}</b>", ""]
    if not p["general"]:
        lineas.append(f"🚗 Para: <b>{p['grupo']}</b> (según el anuncio)")
    precio = f"💶 <b>{euros(p['p'])}</b>"
    if rebaja(p):
        precio += f"  <s>{euros(p['antes'])}</s>  (-{round(rebaja(p))} %)"
    lineas += [precio, "Precio de hoy en Amazon.es; puede cambiar."]
    if not p["general"]:
        lineas.append("Comprueba que encaja con tu versión y año antes de pedirlo.")
    lineas += ["", "#publi"]
    return "\n".join(lineas), f"https://www.amazon.es/dp/{p['asin']}?tag={tag}"


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    prueba = "--prueba" in sys.argv
    tag = os.environ.get("AMAZON_TAG")
    if not tag:
        sys.exit("Falta AMAZON_TAG: sin etiqueta de afiliado no se publica")
    historial = leer("publicados.json", [])
    if os.environ.get("PROGRAMADO"):
        if hora_madrid() not in HORAS:
            print("No toca a esta hora.")
            return
        if historial and time.time() - historial[-1].get("t", 0) < 20 * 60:
            print("Ya se ha publicado hace menos de 20 minutos.")
            return
    hoy = hoy_madrid()
    if not prueba and not any(p["f"] == hoy for p in leer("catalogo.json", [])):
        buscar.main()  # primera publicacion del dia: precios nuevos
    p = elegir(leer("catalogo.json", []), historial, hoy)
    if not p:
        sys.exit("No hay productos con precio de hoy")
    texto, url = mensaje(p, tag)
    if prueba:
        print(texto, "\nBOTON ->", url, "\nFOTO ->", p["foto"])
        return
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token:
        sys.exit("Falta TELEGRAM_BOT_TOKEN")
    cuerpo = {"chat_id": os.environ.get("TELEGRAM_CHAT") or "@CholloVoltio", "photo": p["foto"],
              "caption": texto, "parse_mode": "HTML",
              "reply_markup": {"inline_keyboard": [[{"text": "🛒 Ver en Amazon", "url": url}]]}}
    try:
        post_json(f"https://api.telegram.org/bot{token}/sendPhoto", cuerpo, {})
    except urllib.error.HTTPError as e:  # el mensaje de Telegram no lleva el token
        sys.exit(f"Telegram no publicó (HTTP {e.code}): {e.read().decode('utf-8', 'replace')[:300]}")
    historial.append({"asin": p["asin"], "grupo": p["grupo"], "f": hoy, "t": int(time.time())})
    (AQUI / "publicados.json").write_text(json.dumps(historial[-600:], ensure_ascii=False), encoding="utf-8", newline="\n")
    print("Publicado", p["asin"], p["grupo"])


if __name__ == "__main__":
    main()
