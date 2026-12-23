#!/usr/bin/env python3
"""Anuncio de @me_vale_bot en los cuatro canales, el 26/12/2026 y el 7/1/2027 (fechas elegidas por Vic el 23/12/2026).

Igual en chollobrico y chollovoltio: el bot de cada uno publica en los canales que dice SUYOS (el de Voltio es otro bot).

  python anuncio_bot.py --prueba      enseña los mensajes sin mandar nada
  python anuncio_bot.py --comprobar   mira si el bot puede publicar en cada canal, sin mandar nada
  python anuncio_bot.py               manda el del día; cualquier otra fecha no hace nada
"""
import html
import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

BOT = "https://t.me/me_vale_bot?start="
# canal: (icono, tema con el que se abre el bot, ejemplo, qué contesta, titular del 26/12, titular del 7/1)
CANALES = {
    "@recetasdeairfryer_es": ("🍟", "freidora", "molde para freidora de 5 litros", "Te dice qué papel, molde o rejilla va con los litros de tu freidora.",
                              "¿Qué accesorios le valen a tu freidora? Pregúntaselo al bot", "¿Freidora nueva por Reyes? Mira qué accesorios le valen"),
    "@chollobrico_es": ("🔋", "bateria", "batería Makita de 18 V en una de 40 V", "Te dice con qué máquinas funciona la batería de 12 sistemas y con cuáles no.",
                        "¿Vale tu batería para otra herramienta? Pregúntaselo al bot", "¿Herramienta nueva por Reyes? Mira si le vale tu batería"),
    "@CholloVoltio": ("🔌", "coche", "Kia EV3 con wallbox de 7,4 kW", "Te dice qué cable le vale a tu coche y cuánto tarda en cargar.",
                      "¿Qué cargador le vale a tu coche? Pregúntaselo al bot", "¿Coche o cargador nuevo por Reyes? Mira cuánto tarda en cargar"),
    "@teslaaccesorios": ("🚗", "tesla", "alfombrillas Model Y Juniper", "Te dice en qué fijarte según la versión de tu Model 3 o Model Y.",
                         "¿Le vale ese accesorio a tu Tesla? Pregúntaselo al bot", "¿Accesorios para el Tesla por Reyes? Mira si son de tu versión"),
}
FECHAS = {"2026-12-26": 4, "2027-01-07": 5}
SUYOS = ["@CholloVoltio"]


def mensaje(canal, fecha):
    icono, tema, ejemplo, hace = CANALES[canal][:4]
    titular = CANALES[canal][FECHAS[fecha]]
    e = lambda t: html.escape(t, quote=False)
    return {
        "chat_id": canal,
        "text": f"{icono} <b>{e(titular)}</b>\n{e(hace)}\n\nEscríbele, por ejemplo: «{e(ejemplo)}»\n\n<i>Gratis. Enlaza a nuestras webs, que llevan enlaces de afiliado.</i>",
        "parse_mode": "HTML",
        "disable_notification": True,
        "link_preview_options": {"is_disabled": True},
        "reply_markup": {"inline_keyboard": [[{"text": "Preguntar al bot", "url": BOT + tema}]]},
    }


def telegram(metodo, cuerpo):
    req = urllib.request.Request(f"https://api.telegram.org/bot{os.environ['TELEGRAM_BOT_TOKEN']}/{metodo}", data=json.dumps(cuerpo).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return json.loads(e.read().decode())


def comprobar():
    """Canales en los que el bot no puede publicar."""
    yo = telegram("getMe", {})["result"]["id"]
    mal = []
    for canal in SUYOS:
        r = telegram("getChatMember", {"chat_id": canal, "user_id": yo}).get("result", {})
        puede = r.get("status") == "administrator" and r.get("can_post_messages") is True
        print(canal, "puede publicar" if puede else f"NO puede publicar ({r.get('status', 'sin acceso')})")
        mal += [] if puede else [canal]
    return mal


def main():
    if "--prueba" in sys.argv:
        for fecha in FECHAS:
            for canal in SUYOS:
                print(f"--- {fecha} {canal}\n{mensaje(canal, fecha)['text']}\n")
        return
    if "--comprobar" in sys.argv:
        sys.exit(1 if comprobar() else 0)
    hoy = datetime.now(ZoneInfo("Europe/Madrid")).date().isoformat()
    if hoy not in FECHAS:
        print("Hoy no toca.")
        return
    if os.environ.get("GITHUB_RUN_ATTEMPT", "1") != "1":
        sys.exit("Repetir la ejecución duplicaría los mensajes ya mandados.")
    fallos = 0
    for canal in SUYOS:
        try:
            r = telegram("sendMessage", mensaje(canal, hoy))
        except OSError as e:  # sin respuesta: pudo salir, así que no se reintenta
            r = {"ok": False, "description": f"sin respuesta ({type(e).__name__}); mirar el canal"}
        print(canal, r["result"]["message_id"] if r.get("ok") else f"FALLO: {r.get('description')}")
        fallos += not r.get("ok")
    sys.exit(1 if fallos else 0)


if __name__ == "__main__":
    main()
