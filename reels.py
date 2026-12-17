#!/usr/bin/env python3
"""Reels diarios de Chollo Voltio (3 al dia) con el motor de Chollesla (fabrica/).

    python3 reels.py --cuentas       dice a que pagina, Instagram y TikTok publican los secretos; falla si no son Voltio
    python3 reels.py --toca          dice si toca generar los de hoy
    python3 reels.py --medios DIR    genera los videos de hoy en DIR y los apunta en reels/cola.json
    python3 reels.py --prueba DIR    genera 1 video en DIR sin tocar la cola
Publican publicar_reels.py (Facebook e Instagram) y publicar_tiktok.py (Buffer).
"""
import json
import os
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

import buscar
import publicar
from publicar_reels import leer, peticion, seccion
from reels_dia import (ahora_madrid, guion_con_ia, guion_por_reglas, limpiar, nombre_corto, plano, precio_dicho, precio_texto,
                       segundo_plano, slug)

AQUI = Path(__file__).resolve().parent
FABRICA = AQUI / "fabrica"
HORAS = (11, 14, 19)  # hora de Madrid
SIN_INSTAGRAM_OK = False  # 15/12: IG nuevo @voltiochollo conectado a la página; se vuelve a exigir
GANCHOS = [("¿Tienes un coche eléctrico? Mira esto.", "MIRA ESTO"), ("¿Has visto lo que ha bajado hoy?", "HA BAJADO"),
           ("¿Le falta esto a tu eléctrico?", "¿TE FALTA?"), ("¿Esto merece la pena?", "¿MERECE LA PENA?")]


def cuentas():
    """{red: nombre} de las cuentas a las que dan acceso los secretos."""
    import publicar_tiktok
    r = peticion("https://graph.facebook.com/v21.0/me?fields=name,instagram_business_account%7Busername%7D",
                 os.environ["FB_PAGE_TOKEN"])
    return {"facebook": r.get("name", ""),
            "instagram": (r.get("instagram_business_account") or {}).get("username", ""),
            "tiktok": publicar_tiktok.canal_tiktok()["name"]}


def candidatos(catalogo, hechos, hoy, cuantos):
    """Mayor descuento primero, alternando general y modelo, sin repetir producto."""
    validos = [p for p in catalogo if p["f"] == hoy and p["asin"] not in hechos
               and len(p.get("fotos", [])) >= 3 and len(guion_por_reglas(p.get("puntos", []))) >= 2]
    validos.sort(key=lambda p: (-publicar.rebaja(p), p["asin"]))
    bolsas = [[p for p in validos if p["general"]], [p for p in validos if not p["general"]]]
    salida, grupos = [], set()
    while any(bolsas) and len(salida) < cuantos:
        for bolsa in bolsas:
            elegido = next((p for p in bolsa if p["grupo"] not in grupos), None)
            if elegido and len(salida) < cuantos:
                bolsa.remove(elegido)
                grupos.add(elegido["grupo"])
                salida.append(elegido)
            elif not elegido:
                bolsa.clear()
    return salida


def ficha_web(asin):
    """Dirección de la ficha del chollo en chollovoltio.es (el apodo sale del mismo listado que usa la web)."""
    try:
        listado = json.loads((AQUI / "sitio" / "src" / "datos" / "oficiales.json").read_text(encoding="utf-8"))
        apodo = next(o["slug"] for o in listado if o["id"] == asin)
        return "https://chollovoltio.es/chollo/" + apodo
    except (OSError, ValueError, StopIteration, KeyError):
        return "https://chollovoltio.es"


def montar(p, i, hoy, destino):
    nombre = slug(nombre_corto(p["titulo"])) or p["asin"].lower()
    carpeta = FABRICA / "reales" / nombre
    shutil.rmtree(carpeta, ignore_errors=True)
    (carpeta / "fotos").mkdir(parents=True)
    n = 0
    for url in p["fotos"][:6]:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=60) as r:
                foto = r.read()
        except OSError:
            continue
        n += 1
        (carpeta / "fotos" / f"a{n:02d}.jpg").write_bytes(foto)
    if not n:
        raise RuntimeError("sin fotos")
    foto_n = lambda k: k % n + 1
    corto, precio = limpiar(nombre_corto(p["titulo"])), precio_texto(p["p"])
    # 17/12: gancho con el problema concreto (Gemini, solo datos de la ficha) y vídeo más corto; reglas de reserva
    frases = guion_con_ia(corto, p["puntos"], "voltio") or guion_por_reglas(p["puntos"])
    gancho, rotulo = GANCHOS[i % len(GANCHOS)]
    if frases and frases[0].get("gancho"):
        propio = frases.pop(0)
        gancho, rotulo = propio["gancho"], propio["rotulo"] or rotulo
    frases = [f for f in frases if not f["texto"].startswith("Ojo")][:2]
    if not p["general"]:
        frases = frases[:1] + [{"texto": f"Ojo: comprueba que encaja con tu {p['grupo']}.", "rotulo": "OJO: TU MODELO"}]
    movs = ["acerca", "izq", "der", "acerca", "sube", "aleja"]
    lineas = [{"id": "gancho", "voz": "narra", "pausa": 0.15, "texto": gancho,
               "planos": [plano(carpeta, 1, "acerca", rotulo={"txt": rotulo, "estilo": "beneficio", "fijo": True})]},
              {"id": "que", "voz": "narra", "texto": f"Mira: {corto}.",
               "planos": [plano(carpeta, foto_n(1), "izq", efecto="destello", sonido="golpe")]}]
    for j, f in enumerate(frases):
        uno = plano(carpeta, foto_n(j + 2), movs[j % 6])
        if f["rotulo"]:
            uno["rotulo"] = {"txt": f["rotulo"][:1].upper() + f["rotulo"][1:], "estilo": "beneficio"}
        lineas.append({"id": f"l{j}", "voz": "narra", "texto": f["texto"],
                       "planos": [uno] + segundo_plano(f["texto"], carpeta, foto_n(j + 3), movs[(j + 3) % 6])})
    lineas.append({"id": "precio", "voz": "narra",
                   "texto": "Hoy cuesta {%s|%s}… en Amazon." % (precio, precio_dicho(p["p"])),
                   "planos": [plano(carpeta, 1, "aleja", rotulo={"txt": precio, "estilo": "precio", "y": 0.22},
                                    sonido="caja_registradora")]})
    lineas.append({"id": "cierre", "voz": "narra",
                   "texto": "Más chollos en chollovoltio.es y en Telegram. Síguenos para el de mañana.",
                   "planos": [plano(carpeta, foto_n(1), "aleja", modo="cierre")]})
    fecha = f"{hoy[8:10]}/{hoy[5:7]}/{hoy[:4]}"
    g = {"titulo": f"{corto} | {precio}", "estilo": "viral", "marca": "voltio", "fecha": hoy,
         "producto": {"asin": p["asin"], "nombre": corto, "corto": corto, "precio": precio, "fecha_precio": fecha,
                      "ficha_web": ficha_web(p["asin"]), "campana": "voltio-" + nombre,
                      "etiqueta_extra": "#" + p["grupo"].replace(" ", "").replace("-", ""), "frase": f"{gancho} {corto}"},
         "resumen": f"{gancho} {corto}",  # 17/12: el gancho delante en el texto de las redes "fotos_origen": f"Fotos de la ficha de Amazon.es {p['asin']}.",
         "datos": [{"dato": f"Precio {precio} en Amazon.es", "fuentes": [f"https://www.amazon.es/dp/{p['asin']} ({fecha})"]}],
         "voces": {"narra": {"gemini": "Fenrir", "ritmo": 1.0, "rate": "+12%", "edge": "es-ES-AlvaroNeural",
                             "estilo": "Creador joven hablando a cámara a un amigo, con energía"}},
         "musica": [{"estilo": ["electronica", "alegre", "aventura"][i % 3]},
                    {"linea": "precio", "desde": "Hoy", "estilo": "epica"}],
         "cola": 0.6, "lineas": lineas}
    (carpeta / "guion.json").write_text(json.dumps(g, ensure_ascii=False, indent=1), encoding="utf-8")
    final = "voltio-" + nombre
    video = FABRICA / "PUBLICAR" / f"{final}.mp4"
    video.unlink() if video.exists() else None
    # 14/12: voz de Gemini si hay clave (secreto GEMINI_API_KEY); si Gemini falla o el video no pasa la revision,
    # se repite con la voz de Edge de antes para no quedarse sin video
    voces = ["auto", "edge"] if os.environ.get("GEMINI_API_KEY", "").strip() else ["edge"]
    for voz in voces:
        subprocess.run([sys.executable, str(FABRICA / "reales" / "montar.py"), "video", nombre],
                       env=dict(os.environ, VOZ_PROVEEDOR=voz))
        if video.exists():
            break
        print(f"  sin video publicable con la voz {voz}")
    if not video.exists():
        raise RuntimeError("el montador no ha dado un video publicable")
    shutil.move(str(video), str(destino))
    texto = (FABRICA / "PUBLICAR" / f"{final}.txt").read_text(encoding="utf-8")
    return {red: seccion(texto, red) for red in ("facebook", "instagram", "tiktok")}


def main(args):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ahora = ahora_madrid()
    hoy = ahora.strftime("%Y-%m-%d")
    cola = leer(AQUI / "reels" / "cola.json", [])
    if args == ["--cuentas"]:
        nombres = cuentas()
        print(json.dumps(nombres, ensure_ascii=False))
        # 15/12: el token no ve la cuenta de Instagram (vic está recuperándola). Mientras tanto, una cuenta de IG
        # VACÍA solo avisa y se publica en Facebook y TikTok. Para volver a exigirla: SIN_INSTAGRAM_OK = False
        if SIN_INSTAGRAM_OK and not nombres.get("instagram"):
            print("::warning::El token no ve ninguna cuenta de Instagram: se publica solo en Facebook y TikTok")
            nombres = {r: v for r, v in nombres.items() if r != "instagram"}
        if not all("voltio" in v.lower().replace(" ", "") for v in nombres.values()):
            sys.exit("Alguna cuenta no es de Chollo Voltio: no se publica")
        return
    if args == ["--toca"]:
        si = (ahora.hour, ahora.minute) >= (9, 30) and ahora.hour < HORAS[-1] \
            and not any(e["id"].startswith(f"dia-{hoy}") for e in cola)
        print("si" if si else "no")
        if os.environ.get("GITHUB_OUTPUT"):
            with open(os.environ["GITHUB_OUTPUT"], "a") as f:
                f.write(f"toca={'si' if si else 'no'}\n")
        return
    if len(args) != 2 or args[0] not in ("--medios", "--prueba"):
        sys.exit(__doc__)
    prueba, carpeta = args[0] == "--prueba", Path(args[1])
    carpeta.mkdir(parents=True, exist_ok=True)
    catalogo = leer(AQUI / "catalogo.json", [])
    if not any(p["f"] == hoy and p.get("fotos") for p in catalogo):
        buscar.main()
        catalogo = leer(AQUI / "catalogo.json", [])
    hechos = {e["id"].rsplit("-", 1)[-1] for e in cola}
    cupo, nuevas = 1 if prueba else len(HORAS), []
    for p in candidatos(catalogo, hechos, hoy, cupo + 4):  # de reserva, por si alguno falla
        if len(nuevas) == cupo:
            break
        i = len(nuevas)
        id_ = f"dia-{hoy}-{i + 1}-{p['asin']}"
        video = carpeta / f"{id_}.mp4"
        try:
            textos = montar(p, i, hoy, video)
        except Exception as e:  # un producto que falle no deja el dia sin los demas
            print(f"ERROR con {p['asin']}: {type(e).__name__}: {e}")
            continue
        url = f"https://raw.githubusercontent.com/{os.environ.get('GITHUB_REPOSITORY', '')}/medios/{video.name}"
        hora = max(HORAS[i], ahora.hour)
        nuevas.append(dict({"id": id_, "desde": f"{hoy} {hora:02d}:00", "video": url}, **textos))
        print("hecho:", video.name, nuevas[-1]["desde"], p["grupo"])
        if prueba:
            (carpeta / "textos.txt").write_text(textos["instagram"], encoding="utf-8")
    if not nuevas:
        sys.exit("No se ha podido generar ningun video")
    if not prueba:
        (AQUI / "reels").mkdir(exist_ok=True)
        (AQUI / "reels" / "cola.json").write_text(json.dumps(cola + nuevas, ensure_ascii=False, indent=2) + "\n",
                                                  encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1:])
