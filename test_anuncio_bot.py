import re
import unittest

from anuncio_bot import CANALES, FECHAS, mensaje


class Anuncio(unittest.TestCase):
    def test_mensajes(self):
        for fecha in FECHAS:
            for canal in CANALES:
                m = mensaje(canal, fecha)
                titular = re.sub(r"<[^>]+>", "", m["text"].split("\n")[0])
                self.assertLess(len(titular), 80, titular)
                self.assertNotRegex(m["text"].lower(), r"amazon\.|amzn|tag=|€")
                self.assertTrue(m["reply_markup"]["inline_keyboard"][0][0]["url"].startswith("https://t.me/me_vale_bot?start="))


if __name__ == "__main__":
    unittest.main()
