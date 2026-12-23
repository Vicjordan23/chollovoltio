import unittest

from indexnow import cambios, direcciones

SITIO = "https://ejemplo.es"


class IndexNow(unittest.TestCase):
    def test_solo_paginas_de_la_web(self):
        xml = "<loc>https://ejemplo.es/</loc><loc> https://ejemplo.es/a?x=1&amp;y=2 </loc><loc>https://ejemplo.es.otra.com/b</loc>"
        self.assertEqual(direcciones(xml, SITIO), {"https://ejemplo.es/", "https://ejemplo.es/a?x=1&y=2"})

    def test_nuevas_y_retiradas(self):
        self.assertEqual(cambios({"a", "b", "c"}, {"a", "b", "z"}), ["c", "z"])
        self.assertEqual(cambios({"a"}, {"a"}), [])

    def test_sitemap_a_medias_no_retira_nada(self):
        self.assertEqual(cambios({"a"}, {"a", "b", "c"}), [])


if __name__ == "__main__":
    unittest.main()
