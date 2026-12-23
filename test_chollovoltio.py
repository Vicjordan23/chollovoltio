"""Pruebas sin red, con productos INVENTADOS: py -m unittest"""
import unittest

import buscar
import publicar

HOY = "2026-12-12"


def item(asin, titulo, precio=29.99, antes=None, stock="IN_STOCK"):
    oferta = {"availability": {"type": stock}, "price": {"money": {"amount": precio, "currency": "EUR"}}}
    if antes:
        oferta["price"]["savingBasis"] = {"money": {"amount": antes}}
    return {"asin": asin, "itemInfo": {"title": {"displayValue": titulo}},
            "images": {"primary": {"large": {"url": "https://example.test/f.jpg"}}},
            "offersV2": {"listings": [oferta]}}


class NombreCorto(unittest.TestCase):
    def test_titulo_que_empieza_por_corchete_no_queda_vacio(self):
        from reels_dia import nombre_corto
        self.assertEqual(nombre_corto('[2 pzs] MARCAX Protector de pantalla, para coche'), "MARCAX Protector de pantalla")

    def test_pack_dice_que_es(self):
        from reels_dia import nombre_corto
        self.assertEqual(nombre_corto("Pack de 2, Martillo de emergencia, rojo"), "Pack de 2 Martillo de emergencia")


class Filtros(unittest.TestCase):
    def test_no_mezcla_modelos_parecidos(self):
        self.assertFalse(buscar.modelo_vale("BYD Dolphin Surf", "Alfombrillas para BYD Dolphin 2023"))
        self.assertFalse(buscar.modelo_vale("BYD Seal", "Alfombrillas BYD Seal U 2025"))
        self.assertFalse(buscar.modelo_vale("BYD Seal", "Alfombra Maletero BYD Seal 6 DM-i 2025"))
        self.assertFalse(buscar.modelo_vale("BYD Atto 2", "Alfombrillas BYD Atto 2 DM-i 2025"))
        self.assertTrue(buscar.modelo_vale("BYD Atto 2", "Alfombrilla BYD Atto 2 (EV)/Atto 2 DM-i"))
        self.assertFalse(buscar.modelo_vale("Renault 5 E-Tech", "Alfombrillas Renault 5 GT Turbo 1985"))
        # 17/12/2026: modelos nuevos del top 20
        self.assertFalse(buscar.modelo_vale("Toyota C-HR+", "Alfombrillas Toyota C-HR 2024 hibrido"))
        self.assertTrue(buscar.modelo_vale("Toyota C-HR+", "Alfombrillas Toyota C-HR+ electrico 2025"))
        self.assertTrue(buscar.modelo_vale("Citroën ë-C3", "Alfombrillas Citroën ë-C3 2024"))
        self.assertFalse(buscar.modelo_vale("Citroën ë-C3", "Alfombrillas Citroen C3 Aircross 2024"))
        self.assertFalse(buscar.modelo_vale("Mercedes CLA", "Alfombrillas Mercedes CLA C117 2015"))
        self.assertTrue(buscar.modelo_vale("Volkswagen ID.4", "Protector pantalla VW ID.4 ID.5"))
        self.assertFalse(buscar.modelo_vale("Kia EV2", "Alfombrillas Kia EV3"))
        self.assertIn("funda llave byd atto 2", buscar.consultas_de_modelo("BYD Atto 2"))
        self.assertTrue(buscar.modelo_vale("Kia EV3", "Alfombrillas de goma para Kia EV3 2025"))

    def test_cargadores_portatiles_y_de_pared(self):
        self.assertTrue(buscar.general_vale("Cargador portátil", "Cargador Coche Electrico Schuko 3,7kW 6m Tipo 2"))
        self.assertFalse(buscar.general_vale("Cargador portátil", "Cargador portátil USB C 20000 mAh para móvil"))
        self.assertFalse(buscar.general_vale("Cargador portátil", "Cable de carga Tipo 2 a Tipo 2 22 kW"))
        self.assertTrue(buscar.general_vale("Wallbox", "Cargador de coche eléctrico de pared 7,4 kW"))
        self.assertFalse(buscar.general_vale("Wallbox", "Soporte de pared para cable wallbox"))

    def test_sin_stock_no_entra(self):
        sin = item("B000000001", "Alfombrillas Kia EV3", stock="OUT_OF_STOCK")
        self.assertIsNone(buscar.producto_de(sin, "Kia EV3", False, HOY))


class Publicacion(unittest.TestCase):
    def setUp(self):
        general = buscar.producto_de(item("B000000001", "Inflador de aire portátil", 20, 40), "Inflador", True, HOY)
        ev3 = [buscar.producto_de(item(f"B00000001{i}", f"Alfombrillas Kia EV3 {i}"), "Kia EV3", False, HOY)
               for i in range(6)]
        self.catalogo = [general, *ev3]

    def test_alterna_y_no_publica_precios_viejos(self):
        primero = publicar.elegir(self.catalogo, [], HOY)
        self.assertTrue(primero["general"])
        segundo = publicar.elegir(self.catalogo, [{"asin": primero["asin"], "grupo": "Inflador"}], HOY)
        self.assertEqual(segundo["grupo"], "Kia EV3")
        self.assertIsNone(publicar.elegir(self.catalogo, [], "2026-12-13"))

    def test_modelo_con_pocos_productos_no_sale(self):
        elegido = publicar.elegir(self.catalogo[:4], [{"asin": "x", "grupo": "x"}], HOY)
        self.assertTrue(elegido["general"])

    def test_mensaje_lleva_etiqueta_y_descuento(self):
        texto, url = publicar.mensaje(self.catalogo[0], "prueba-21")
        self.assertEqual(url, "https://www.amazon.es/dp/B000000001?tag=prueba-21")
        self.assertIn(", un 50 % menos</b>", texto.split("\n")[0])
        self.assertTrue(texto.endswith("</s>)\n\n<i>Precio de Amazon.es del 12/12; puede cambiar.</i>"))
        self.assertIn("del 12/12 a las 9:04;", publicar.mensaje(dict(self.catalogo[0], h="9:04"), "prueba-21")[0])

    def test_rebaja_minima_no_se_ensena(self):
        self.assertNotIn("<s>", publicar.mensaje(dict(self.catalogo[0], p=998, antes=999), "prueba-21")[0])

    def test_botones(self):
        filas = publicar.botones(self.catalogo[0], "https://www.amazon.es/dp/B000000001?tag=prueba-21", "prueba-21")["inline_keyboard"]
        self.assertEqual(len(filas), 4)
        self.assertIn("AssociateTag=prueba-21&ASIN.1=B000000001", filas[1][0]["url"])
        self.assertTrue(filas[3][0]["url"].startswith("https://t.me/share/url?url=https%3A%2F%2Ft.me%2F"))

    def test_descuento_exagerado_no_se_ensena(self):
        caro = dict(self.catalogo[0], p=2699, antes=9900)
        self.assertNotIn("<s>", publicar.mensaje(caro, "prueba-21")[0])


class EnlaceEnReels(unittest.TestCase):
    def test_comentario_de_facebook_lleva_la_ficha_de_la_web(self):
        import publicar_reels
        texto = "🌐 Ficha: https://chollovoltio.es/chollo/x-y?utm_source=facebook&utm_medium=social&utm_campaign=voltio-x\n"
        self.assertEqual(publicar_reels.enlace_comentario(texto),
                         "https://chollovoltio.es/chollo/x-y?utm_source=facebook&utm_medium=social&utm_campaign=comentario.voltio-x")

    def test_ficha_desconocida_cae_a_la_portada(self):
        import reels
        self.assertEqual(reels.ficha_web("NOEXISTE"), "https://chollovoltio.es/")

    def test_apodo_de_la_ficha_como_en_la_web(self):
        import reels
        titulo = "[2 pzs] Cable de carga Tipo 2 con funda y ganchó, 5 m | Compatible con todo"
        self.assertEqual(reels.fichas_web([{"asin": "B0A", "titulo": titulo}, {"asin": "B0B", "titulo": titulo}]),
                         {"B0A": "2-pzs-cable-de-carga-tipo-2-con-funda", "B0B": "2-pzs-cable-de-carga-tipo-2-con-funda-b0b"})

    def test_un_reel_solo_sale_el_dia_de_su_precio(self):
        import publicar_reels
        from datetime import datetime
        ahora = datetime(2026, 12, 18, 14, 50)
        ayer = {"id": "dia-2026-12-17-1-A", "desde": "2026-12-17 21:00", "facebook": "x"}
        fecha_ajena = {"id": "dia-2026-12-16-2-B", "desde": "2026-12-18 15:30", "facebook": "x"}
        hoy = {"id": "dia-2026-12-18-1-C", "desde": "2026-12-18 14:00", "facebook": "x"}
        self.assertIsNone(publicar_reels.pendiente([ayer, fecha_ajena], {}, ahora))
        self.assertEqual(publicar_reels.pendiente([ayer, fecha_ajena, hoy], {}, ahora)["id"], hoy["id"])

    def test_reel_del_espacio_solo_si_es_el_de_hoy(self):
        import json
        import tempfile
        from pathlib import Path
        import reels
        with tempfile.TemporaryDirectory() as d:
            carpeta = Path(d)
            self.assertIsNone(reels.reel_espacio(carpeta, "2026-12-23"))  # sin él salen los reels de producto de siempre
            for fecha, sale in (("2026-12-22", False), ("2026-12-23", True)):  # nunca el de otro día
                (carpeta / "espacio.mp4").write_bytes(b"x")
                (carpeta / "espacio.json").write_text(json.dumps({"fecha": fecha, "textos": {"facebook": "f"}}), encoding="utf-8")
                self.assertEqual(bool(reels.reel_espacio(carpeta, "2026-12-23")), sale)
                self.assertFalse((carpeta / "espacio.json").exists())


if __name__ == "__main__":
    unittest.main()
