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
import urllib.parse
from collections import Counter

import buscar
from buscar import AQUI, hoy_madrid, post_json
from titulares import titular

MINIMO_POR_MODELO = 6  # un modelo solo entra con 6 productos (plan de la prueba)
REBAJA_MINIMA = 5  # menos no es una rebaja: salian mensajes con «-0 %»
REBAJA_MAXIMA = 60  # por encima, el precio anterior que da Amazon no es creible y no se ensena
HORAS = range(8, 24)  # hora de Madrid, para las publicaciones programadas


def leer(nombre, vacio):
    f = AQUI / nombre
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else vacio


def rebaja(p):
    """Descuento en %, o 0 si no hay, es minimo o es exagerado."""
    pct = (p["antes"] - p["p"]) * 100 / p["antes"] if p["antes"] else 0
    return pct if REBAJA_MINIMA <= pct <= REBAJA_MAXIMA else 0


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
    """23/12 (skill mensajes-telegram): la primera línea es la notificación, con el producto corto y la rebaja real."""
    pct = round(rebaja(p))
    lineas = [f"{'🏷' if pct else '⚡'} <b>{html.escape(titular(p['titulo'], pct), quote=False)}</b>"]
    if not p["general"]:
        lineas.append(html.escape(f"Para {p['grupo']}, según el anuncio", quote=False))
    antes = f" (antes <s>{euros(p['antes'])}</s>)" if pct else ""
    lineas += ["", f"<b>{euros(p['p'])}</b>{antes}"]
    if not p["general"]:
        lineas.append("Ojo: comprueba que encaja con tu versión y año antes de pedirlo.")
    lineas += ["", f"<i>Precio de Amazon.es del {p['f'][8:]}/{p['f'][5:7]}{' a las ' + p['h'] if p.get('h') else ''}; puede cambiar.</i>"]
    return "\n".join(lineas), f"https://www.amazon.es/dp/{p['asin']}?tag={tag}"


def botones(p, url, tag):
    """Amazon, cesta, la web y reenviar el canal (23/12/2026)."""
    cesta = f"https://www.amazon.es/gp/aws/cart/add.html?AssociateTag={tag}&ASIN.1={p['asin']}&Quantity.1=1"
    canal = json.loads((AQUI / "bienvenida.json").read_text(encoding="utf-8"))
    compartir = "https://t.me/share/url?" + urllib.parse.urlencode({"url": canal["canal"], "text": canal["compartir"]}, quote_via=urllib.parse.quote)
    return {"inline_keyboard": [
        [{"text": "🛒 Ver en Amazon", "url": url}],
        [{"text": "➕ Añadir a la cesta", "url": cesta}],
        [{"text": "🌐 Más en chollovoltio.es", "url": "https://chollovoltio.es/?utm_source=telegram&utm_medium=social&utm_campaign=canal"}],
        [{"text": canal["boton_compartir"], "url": compartir}],
    ]}


def descargar(url):
    """Foto de Amazon descargada aquí (14/12: Telegram a veces no puede bajarla él y respondía
    «failed to get HTTP URL content», y el canal se quedaba atascado en el mismo producto)."""
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def multipart(campos, archivo):
    limite = "----voltio%d" % int(time.time() * 1000)
    partes = []
    for k, v in campos.items():
        partes.append(f'--{limite}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode("utf-8"))
    partes.append(f'--{limite}\r\nContent-Disposition: form-data; name="photo"; filename="foto.jpg"\r\n'
                  f'Content-Type: image/jpeg\r\n\r\n'.encode("utf-8") + archivo + b"\r\n")
    partes.append(f"--{limite}--\r\n".encode("utf-8"))
    return b"".join(partes), f"multipart/form-data; boundary={limite}"


def enviar(token, chat, p, texto, boton):
    """Sube la foto (la primera que se pueda descargar); si ninguna, prueba con la URL y, al final, solo texto."""
    api = f"https://api.telegram.org/bot{token}/"
    campos = {"chat_id": chat, "caption": texto, "parse_mode": "HTML", "reply_markup": json.dumps(boton)}
    for foto in [p["foto"]] + [f for f in p.get("fotos", []) if f != p["foto"]]:
        try:
            datos = descargar(foto)
        except OSError as e:
            print("No se pudo bajar la foto", foto, type(e).__name__)
            continue
        cuerpo, tipo = multipart(campos, datos)
        req = urllib.request.Request(api + "sendPhoto", data=cuerpo, method="POST", headers={"Content-Type": tipo})
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode())
    try:
        return post_json(api + "sendPhoto", dict(campos, photo=p["foto"], reply_markup=boton), {})
    except urllib.error.HTTPError as e:
        print("Telegram no pudo con la foto:", e.read().decode("utf-8", "replace")[:200], "-> se manda sin foto")
    return post_json(api + "sendMessage", {"chat_id": chat, "text": texto, "parse_mode": "HTML", "reply_markup": boton,
                                           "link_preview_options": {"is_disabled": True}}, {})


TAG_TELEGRAM = "chollovoltioweb-21"  # la misma de la web: una sola etiqueta para toda la marca (comprobar_tags.py la vigila)


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    prueba = "--prueba" in sys.argv
    if not os.environ.get("AMAZON_TAG"):
        sys.exit("Falta AMAZON_TAG: sin etiqueta de afiliado no se publica")
    # 16/12: los enlaces del canal salen con su propia etiqueta (AMAZON_TAG se queda para la búsqueda del catálogo)
    tag = TAG_TELEGRAM
    historial = leer("publicados.json", [])
    if os.environ.get("PROGRAMADO"):
        if hora_madrid() not in HORAS:
            print("No toca a esta hora.")
            return
        if historial and time.time() - historial[-1].get("t", 0) < 25 * 60:
            print("Ya se ha publicado hace menos de 25 minutos.")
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
    chat = os.environ.get("TELEGRAM_CHAT") or "@CholloVoltio"
    boton = botones(p, url, tag)
    try:
        enviar(token, chat, p, texto, boton)
    except urllib.error.HTTPError as e:  # el mensaje de Telegram no lleva el token
        sys.exit(f"Telegram no publicó (HTTP {e.code}): {e.read().decode('utf-8', 'replace')[:300]}")
    historial.append({"asin": p["asin"], "grupo": p["grupo"], "f": hoy, "t": int(time.time())})
    (AQUI / "publicados.json").write_text(json.dumps(historial[-600:], ensure_ascii=False), encoding="utf-8", newline="\n")
    print("Publicado", p["asin"], p["grupo"])


if __name__ == "__main__":
    main()
