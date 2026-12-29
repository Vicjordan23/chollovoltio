import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import youtube_diario as y

HOY = y.datetime.datetime.now(y.ZoneInfo("Europe/Madrid")).date().isoformat()


class Pruebas(unittest.TestCase):
    def corre(self, canal, token="{}"):
        with tempfile.TemporaryDirectory() as d:
            antes = os.getcwd()
            os.chdir(d)
            try:
                Path("reels").mkdir()
                Path("reels/cola.json").write_text(json.dumps([{"id": "video-x", "desde": HOY + " 10:00", "video": "reels/x.mp4",
                                                                "instagram": "Hola", "facebook": "Hola"}]))
                Path("reels/publicados.json").write_text(json.dumps({"video-x": {"facebook": {"estado": "publicado"}}}))
                env = {"YOUTUBE_TOKEN": token, "YOUTUBE_CLIENTE": "{}", "YOUTUBE_MARCA": "voltio", "GITHUB_REPOSITORY": "a/b", "HOME": d}
                bien = mock.Mock(returncode=0, stdout="Subido: https://youtube.com/shorts/abc (privacidad: public)", stderr="")
                with mock.patch.dict(os.environ, env), mock.patch.object(y.youtube_api, "token_acceso", return_value="t"), \
                        mock.patch.object(y.youtube_api, "canal", return_value=canal), \
                        mock.patch.object(y.urllib.request, "urlretrieve") as baja, \
                        mock.patch.object(y.subprocess, "run", return_value=bien) as sube:
                    try:
                        y.main()
                    except SystemExit as e:
                        if e.code:
                            return str(e.code), sube.called, None
                    r = Path("reels/youtube.json")
                    return baja.call_args and baja.call_args[0][0], sube.called, json.loads(r.read_text()) if r.exists() else None
            finally:
                os.chdir(antes)

    def test_sube(self):
        url, subido, estado = self.corre("CholloVoltio")
        self.assertEqual(url, "https://raw.githubusercontent.com/a/b/main/reels/x.mp4")
        self.assertEqual((subido, estado["video-x"]["estado"], estado["video-x"]["id"]), (True, "subido", "abc"))

    def test_nunca_en_otro_canal(self):
        error, subido, estado = self.corre("Chollobrico")
        self.assertIn("no se sube nada", error)
        self.assertEqual((subido, estado), (False, None))

    def test_sin_permiso_no_hace_nada(self):
        self.assertEqual(self.corre("CholloVoltio", ""), (None, False, None))


if __name__ == "__main__":
    unittest.main()
