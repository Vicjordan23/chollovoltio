"""python3 -m unittest: el reel de un coche (reel_coche.py)."""
import json
import re
import unittest
from datetime import date, timedelta

import reel_coche as r

CATALOGO = json.loads((r.AQUI / "catalogo.json").read_text(encoding="utf-8"))


class ReelCoche(unittest.TestCase):
    def test_toca_tres_dias_por_semana_y_el_turno_avanza_de_uno_en_uno(self):
        dias = [(date(2026, 12, 21) + timedelta(d)).isoformat() for d in range(28)]
        si = [d for d in dias if r.toca(d)]
        self.assertEqual(len(si), 12)
        turnos = [r.turno(d) for d in si]
        self.assertEqual(turnos, list(range(turnos[0], turnos[0] + 12)))

    def test_cada_tipo_trae_dos_productos_del_coche_sin_repetir(self):
        coche, tipos = r.elegir("2026-12-27", CATALOGO)
        self.assertEqual(len(tipos), 3)
        asins = [p["asin"] for _, dos in tipos for p in dos]
        self.assertEqual(len(set(asins)), 6)
        self.assertTrue(all(p["grupo"] == coche["nombre"] for _, dos in tipos for p in dos))

    def test_el_dato_sale_de_la_ficha_y_no_lleva_cifras(self):
        for c in r.coches():
            frase, _ = r.dato(c)
            self.assertIsNone(re.search(r"\d", frase))
            if not c["v2l"]:
                self.assertNotIn("cafetera", frase)

    def test_la_voz_no_lee_siglas_sueltas(self):
        self.assertEqual(r.hablado("Kia EV3"), "Kia {EV3|e uve tres}")
        for c in r.coches():
            suelto = re.sub(r"\{[^}]*\}", "", r.hablado(c["nombre"]))
            self.assertIsNone(re.search(r"\d", suelto), c["nombre"])


if __name__ == "__main__":
    unittest.main()
