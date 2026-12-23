#!/usr/bin/env python3
"""Reels diarios de Chollo Voltio (3 al dia) con el motor de Chollesla (fabrica/).

    python3 reels.py --cuentas       dice a que pagina e Instagram publican los secretos; falla si no son Voltio
    python3 reels.py --toca          dice si toca generar los de hoy
    python3 reels.py --medios DIR    genera los videos de hoy en DIR y los apunta en reels/cola.json
    python3 reels.py --prueba DIR    genera 1 video en DIR sin tocar la cola
    python3 reels.py --prueba-flash DIR [ASIN]   1 video de prueba con el formato «flash» (17/12), sin tocar la cola
Publican publicar_reels.py (Facebook e Instagram) y publicar_tiktok.py (Buffer).
"""
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
import urllib.request
from pathlib import Path

import buscar
import ganchos
import gemini_texto
import publicar
import reel_coche
from publicar_reels import leer, peticion, seccion
from reels_dia import (ahora_madrid, guion_con_ia, guion_por_reglas, letras, limpiar, nombre_corto, plano, precio_dicho,
                       precio_texto, segundo_plano, slug)

AQUI = Path(__file__).resolve().parent
FABRICA = AQUI / "fabrica"
HORAS = (14, 21)  # hora de Madrid. 17/12 (vic): formato «flash», 2 al día de más calidad
SIN_INSTAGRAM_OK = False  # 15/12: IG nuevo @voltiochollo conectado a la página; se vuelve a exigir
GANCHOS = [("¿Tienes un coche eléctrico? Mira esto.", "MIRA ESTO"), ("¿Has visto lo que ha bajado hoy?", "HA BAJADO"),
           ("¿Le falta esto a tu eléctrico?", "¿TE FALTA?"), ("¿Esto merece la pena?", "¿MERECE LA PENA?")]


def cuentas():
    """{red: nombre} de la página y el Instagram a los que da acceso el secreto. TikTok no se mira aquí: publicar_tiktok.py ya
    elige el canal por su nombre, y preguntar a Buffer cada 30 min agotaba su límite diario y lo paraba todo (22/12)."""
    r = peticion("https://graph.facebook.com/v21.0/me?fields=name,instagram_business_account%7Busername%7D",
                 os.environ["FB_PAGE_TOKEN"])
    return {"facebook": r.get("name", ""),
            "instagram": (r.get("instagram_business_account") or {}).get("username", "")}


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


def titulo_web(t, maximo=78):
    """El mismo recorte que «corto» en sitio/scripts/importar.mjs."""
    t = re.sub(r"[\[\]]", "", re.sub(r"\s+", " ", t)).strip()
    for sep in (" | ", " – ", " - ", ", ", " (", ": "):
        i = t.find(sep, 25)
        if 0 < i <= maximo:
            t = t[:i]
            break
    if len(t) > maximo:
        t = re.sub(r"\s+\S*$", "", t[:maximo])
    return re.sub(r"[\s,;:\-(]+$", "", t)


def fichas_web(catalogo):
    """ASIN -> apodo de su ficha, calculado como la web (importar.mjs) con el catálogo de hoy.
    22/12: antes se leía sitio/src/datos/oficiales.json, que solo se renueva al compilar la web: a los productos
    nuevos les faltaba la ficha y el reel salía sin enlace en el primer comentario de Facebook."""
    usados, fichas = set(), {}
    for p in catalogo:
        s = "".join(c for c in unicodedata.normalize("NFKD", titulo_web(p["titulo"])) if not "\u0300" <= c <= "\u036f")
        s = "-".join(re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-").split("-")[:9])
        if s in usados:
            s += "-" + p["asin"].lower()
        usados.add(s)
        fichas[p["asin"]] = s
    return fichas


def ficha_web(asin):
    """Dirección de la ficha del chollo en chollovoltio.es; si no está en el catálogo, la portada."""
    try:
        return "https://chollovoltio.es/chollo/" + fichas_web(json.loads((AQUI / "catalogo.json").read_text(encoding="utf-8")))[asin]
    except (OSError, ValueError, KeyError):
        return "https://chollovoltio.es/"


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


# ---------------------------------------------------------------- formato «flash» (17/12, en prueba)
# Lo que dicen las guías de TikTok/Instagram y los datos de Chollesla (17/12): la propuesta en los 3 primeros segundos y
# legible SIN sonido, vídeo de 15-18 s (los de ahora duran 28 s), sin «Mira: MARCA» al principio, la rebaja a la vista
# desde el primer fotograma y un cierre que pida guardar o compartir (lo que más pesa para llegar a gente nueva).
# Gasta lo mismo que ahora: 1 petición de texto y 1 de voz a Gemini por vídeo.
CATEGORIAS_EV = ("Carga", "Cargador", "Cable", "Adaptador", "Wallbox")


def guion_flash(p, evitar=()):
    """Gancho + 2 frases cortas (Gemini, solo con datos de la ficha). None si no hay clave o no pasa la comprobación."""
    fuente = p["titulo"] + "\n" + "\n".join(p["puntos"])
    para = f"dueños de un {p['grupo']}" if not p["general"] else "conductores de coche eléctrico"
    pedido = ("Eres guionista de vídeos cortos virales de chollos para " + para + ", en español de España. Escribe un "
              "vídeo de 15 segundos sobre este producto usando SOLO datos de la ficha (no inventes, no digas que lo has "
              "probado, sin precios ni marcas). Devuelve JSON con "
              + ganchos.pedido(evitar) + '; y '
              '"frases":[{"texto":"de 6 a 10 palabras, como a un amigo","rotulo":"2 o 3 palabras"}], con 2 frases que respondan al gancho: '
              "la solución (qué hace) y el dato más útil de la ficha.\n\nFICHA:\n" + fuente)
    numeros = set(re.findall(r"\d+", fuente))
    for intento, (modelo, d) in enumerate(gemini_texto.respuestas(pedido)):  # 22/12: todas las claves y modelos, con reintentos
        try:
            gancho = ganchos.elegir(d.get("ganchos"), fuente, evitar)
            frases = [{"texto": limpiar(x["texto"]).rstrip(".") + ".", "rotulo": limpiar(x.get("rotulo", ""))[:22]}
                      for x in d["frases"][:2]]
            todo = "".join(x["texto"] + x["rotulo"] for x in frases)
            if (gancho and len(frases) == 2
                    and all(len(x["texto"].split()) <= 14 for x in frases) and set(re.findall(r"\d+", todo)) <= numeros):
                print("guion flash: Gemini", modelo, "·", gancho)
                return {"gancho": gancho, "frases": frases}
            print(f"guion flash: {modelo} no pasa la comprobación")
        except Exception as e:
            print(f"guion flash: respuesta de {modelo} mal formada ({type(e).__name__})")
        if intento == 3:
            break
    return None


RELLENO = ("En la web tienes las fotos y la ficha completa.", "El precio lo hemos mirado hoy mismo en Amazon.")


def guion_flash_reglas(p, evitar=()):
    """Sin IA: gancho por tipo de producto y las 2 primeras características."""
    frases = guion_por_reglas(p["puntos"])[:2]
    for texto in RELLENO:  # 23/12: con una ficha pobre el vídeo no llegaba a los 15 s mínimos y no salía
        if sum(len(f["texto"].split()) for f in frases) < 14:
            frases.append({"texto": texto, "rotulo": ""})
    corto = limpiar(nombre_corto(p["titulo"]))
    return {"gancho": ganchos.reserva("voltio", p["titulo"], corto, "" if p["general"] else p["grupo"], evitar), "frases": frases}


def en_dos_lineas(txt, tope=18):
    """Parte un texto en 2 líneas parecidas (para el rótulo del gancho)."""
    if "\n" in txt or len(txt) <= tope:
        return txt
    pal = txt.split()
    mejor = min(range(1, len(pal)), key=lambda k: abs(len(" ".join(pal[:k])) - len(" ".join(pal[k:]))))
    return " ".join(pal[:mejor]) + "\n" + " ".join(pal[mejor:])


def montar_flash(p, hoy, destino, guardar_guion=False):
    nombre = "flash-" + (slug(nombre_corto(p["titulo"])) or p["asin"].lower())
    carpeta = FABRICA / "reales" / nombre
    shutil.rmtree(carpeta, ignore_errors=True)
    (carpeta / "fotos").mkdir(parents=True)
    n = 0
    for url in p["fotos"][:6]:
        try:
            req = urllib.request.Request(re.sub(r"\._[^./]*_\.", "._SL1500_.", url), headers={"User-Agent": "Mozilla/5.0"})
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
    pct = round(publicar.rebaja(p))
    evitar = ganchos.recientes(leer(AQUI / "reels" / "cola.json", []))
    gu = guion_flash(p, evitar) or guion_flash_reglas(p, evitar)
    gancho = gu["gancho"]  # 23/12 (skill ganchos-reels): uno hablado y otro más corto en pantalla
    chip = f"-{pct} % HOY" if pct >= 5 else "PRECIO DE HOY"
    lineas = [{"id": "gancho", "voz": "narra", "pausa": 0.1, "texto": gancho["hablado"],
               "planos": [plano(carpeta, 1, "acerca", rotulo={"txt": en_dos_lineas(gancho["pantalla"]), "estilo": "gancho",
                                                              "chip": chip, "fijo": True, "y": 0.235})]}]
    movs = ["izq", "der", "sube"]
    for j, f in enumerate(gu["frases"]):
        uno = plano(carpeta, foto_n(j + 1), movs[j], efecto="destello" if j == 0 else None, sonido="golpe" if j == 0 else None)
        uno = {k: v for k, v in uno.items() if v is not None}
        if f["rotulo"]:
            uno["rotulo"] = {"txt": f["rotulo"][:1].upper() + f["rotulo"][1:], "estilo": "beneficio"}
        lineas.append({"id": f"l{j}", "voz": "narra", "texto": f["texto"],
                       "planos": [uno] + segundo_plano(f["texto"], carpeta, foto_n(j + 3), movs[(j + 1) % 3])})
    if pct >= 5:
        dicho = "Hoy, un {%d %%|%s por ciento} más barato: {%s|%s}." % (pct, letras(pct), precio, precio_dicho(p["p"]))
        rot = {"txt": precio, "estilo": "rebaja", "antes": precio_texto(p["antes"]), "pct": f"-{pct} %", "y": 0.24}
    else:
        dicho = "Hoy está a {%s|%s} en Amazon." % (precio, precio_dicho(p["p"]))
        rot = {"txt": precio, "estilo": "precio", "y": 0.22}
    lineas.append({"id": "precio", "voz": "narra", "texto": dicho,
                   "planos": [plano(carpeta, 1, "aleja", rotulo=rot, sonido="caja_registradora")]
                   + ([plano(carpeta, foto_n(1), "acerca", rotulo=dict(rot, fijo=True), desde="barato#1")] if pct >= 5 else [])})
    quien = f"tenga un {p['grupo']}" if not p["general"] else "tenga un eléctrico"
    lineas.append({"id": "cierre", "voz": "narra", "texto": f"Lo tienes en {{chollovoltio.es|chollo voltio punto es}}. Mándaselo a quien {quien}.",
                   "planos": [plano(carpeta, 1, "acerca", modo="cierre")]})
    fecha = f"{hoy[8:10]}/{hoy[5:7]}/{hoy[:4]}"
    g = {"titulo": f"{corto} | {precio}", "estilo": "viral", "marca": "voltio", "fecha": hoy, "sin_telegram": True,
         "producto": {"asin": p["asin"], "nombre": corto, "corto": corto, "precio": precio, "fecha_precio": fecha,
                      "ficha_web": ficha_web(p["asin"]), "campana": "voltio-" + nombre, "cierre_titulo": "Lo tienes en",
                      "etiqueta_extra": "#" + p["grupo"].replace(" ", "").replace("-", ""), "frase": gancho["hablado"]},
         "resumen": f"{gancho['hablado']}\n👉 {corto}: {precio}" + (f" (-{pct} %)" if pct >= 5 else ""),
         "fotos_origen": f"Fotos de la ficha de Amazon.es {p['asin']}.",
         "datos": [{"dato": f"Precio {precio} en Amazon.es", "fuentes": [f"https://www.amazon.es/dp/{p['asin']} ({fecha})"]}],
         "voces": {"narra": {"gemini": "Fenrir", "ritmo": 1.0, "rate": "+12%", "edge": "es-ES-AlvaroNeural",
                             "estilo": "Creador joven hablando a cámara a un amigo, con energía; nada de teletienda"}},
         "musica": [{"estilo": "electronica"}, {"linea": "precio", "desde": "Hoy", "estilo": "epica"}],
         "cola": 0.5, "lineas": lineas}
    (carpeta / "guion.json").write_text(json.dumps(g, ensure_ascii=False, indent=1), encoding="utf-8")
    final = "voltio-" + nombre
    video = FABRICA / "PUBLICAR" / f"{final}.mp4"
    video.unlink() if video.exists() else None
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
    if guardar_guion:
        shutil.copy2(str(carpeta / "guion.json"), str(Path(destino).with_suffix(".guion.json")))
    return dict({red: seccion(texto, red) for red in ("facebook", "instagram", "tiktok")}, gancho=ganchos.apuntar(gancho))


def candidatos_flash(catalogo, hechos, hoy, cuantos):
    """Chollos de hoy con rebaja de verdad; primero los de coche eléctrico (carga) y los de un modelo concreto."""
    validos = [p for p in catalogo if p["f"] == hoy and p["asin"] not in hechos and len(p.get("fotos", [])) >= 3
               and len(p.get("puntos", [])) >= 2 and publicar.rebaja(p) >= 15]
    validos.sort(key=lambda p: (not any(c.lower() in p["grupo"].lower() for c in CATEGORIAS_EV), p["general"],
                                -publicar.rebaja(p), p["asin"]))
    salida, grupos = [], set()
    for p in validos:
        if p["grupo"] not in grupos and len(salida) < cuantos:
            grupos.add(p["grupo"])
            salida.append(p)
    return salida or candidatos(catalogo, hechos, hoy, cuantos)


def prueba_flash(carpeta, asin=None):
    """1 vídeo «flash» de prueba: el ASIN pedido o el mejor chollo de coche eléctrico de hoy (carga primero)."""
    hoy = ahora_madrid().strftime("%Y-%m-%d")
    catalogo = leer(AQUI / "catalogo.json", [])
    if not any(p["f"] == hoy and p.get("fotos") for p in catalogo):
        buscar.main()
        catalogo = leer(AQUI / "catalogo.json", [])
    validos = [p for p in catalogo if p.get("fotos") and len(p.get("puntos", [])) >= 2 and (p["asin"] == asin or not asin)]
    if not asin:  # del día, de coche eléctrico (carga o de un modelo concreto) y con rebaja de verdad
        validos = [p for p in validos if p["f"] == hoy and publicar.rebaja(p) >= 15]
        validos.sort(key=lambda p: (not any(c.lower() in p["grupo"].lower() for c in CATEGORIAS_EV), p["general"],
                                    -publicar.rebaja(p)))
    if not validos:
        sys.exit("No hay producto para la prueba")
    p = validos[0]
    carpeta.mkdir(parents=True, exist_ok=True)
    video = carpeta / f"flash-{hoy}-{p['asin']}.mp4"
    textos = montar_flash(p, hoy, video, guardar_guion=True)
    (carpeta / "textos.txt").write_text("\n\n".join(f"## {r}\n{t}" for r, t in textos.items()), encoding="utf-8")
    print("hecho:", video.name, p["grupo"], f"-{publicar.rebaja(p):.0f} %")


def reel_espacio(carpeta, hoy):
    """22/12 (vic): el primer reel del día es el de la web («del espacio a la tienda») y sustituye a uno de producto.
    Lo deja hecho fabrica/espacio/diario.sh (recetas-telegram) en la carpeta; si no está, salen los de producto de siempre."""
    ficha = carpeta / "espacio.json"
    if not ficha.exists():
        return None
    e = json.loads(ficha.read_text(encoding="utf-8"))
    ficha.unlink()
    return e if e["fecha"] == hoy and (carpeta / "espacio.mp4").exists() else None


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
    if args[:1] == ["--prueba-flash"] and len(args) in (2, 3):
        return prueba_flash(Path(args[1]), args[2] if len(args) == 3 else None)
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
    espacio = None if prueba else reel_espacio(carpeta, hoy)
    if espacio:
        id_ = f"dia-{hoy}-1-ESPACIO"
        video = (carpeta / "espacio.mp4").rename(carpeta / f"{id_}.mp4")
        nuevas.append(dict({"id": id_, "desde": f"{hoy} {max(HORAS[0], ahora.hour):02d}:00",
                            "video": f"https://raw.githubusercontent.com/{os.environ.get('GITHUB_REPOSITORY', '')}/medios/{video.name}"}, **espacio["textos"]))
        print("hecho:", video.name, nuevas[0]["desde"])
    if not prueba and len(nuevas) < cupo and reel_coche.toca(hoy):  # 23/12: martes, jueves y domingo, el de un coche
        i = len(nuevas)
        id_ = f"dia-{hoy}-{i + 1}-COCHE"
        try:
            textos = reel_coche.montar(hoy, carpeta / f"{id_}.mp4", catalogo)
            nuevas.append(dict({"id": id_, "desde": f"{hoy} {max(HORAS[i], ahora.hour):02d}:00",
                                "video": f"https://raw.githubusercontent.com/{os.environ.get('GITHUB_REPOSITORY', '')}/medios/{id_}.mp4"}, **textos))
            print("hecho:", id_, nuevas[-1]["desde"])
        except Exception as e:  # si falla, sale uno de producto como siempre
            print(f"ERROR con el reel de coche: {type(e).__name__}: {e}")
    for p in candidatos_flash(catalogo, hechos, hoy, cupo + 4):  # de reserva, por si alguno falla
        if len(nuevas) == cupo:
            break
        i = len(nuevas)
        id_ = f"dia-{hoy}-{i + 1}-{p['asin']}"
        video = carpeta / f"{id_}.mp4"
        try:
            textos = montar_flash(p, hoy, video, guardar_guion=True)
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
