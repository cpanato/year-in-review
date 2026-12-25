#!/usr/bin/env python3
"""Servidor local com suporte a Range, que o Safari exige para tocar vídeo.

Uso: python3 servidor.py [porta]
"""
import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".vtt": "text/vtt"}
    restante = None

    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_head(self):
        self.restante = None
        m = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", "").strip())
        caminho = self.translate_path(self.path)
        if not m or not any(m.groups()) or not os.path.isfile(caminho):
            return super().send_head()
        tamanho = os.path.getsize(caminho)
        if m[1]:
            inicio = int(m[1])
            fim = min(int(m[2]), tamanho - 1) if m[2] else tamanho - 1
        else:
            inicio, fim = max(0, tamanho - int(m[2])), tamanho - 1
        if inicio > fim:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{tamanho}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None
        f = open(caminho, "rb")
        f.seek(inicio)
        self.restante = fim - inicio + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(caminho))
        self.send_header("Content-Range", f"bytes {inicio}-{fim}/{tamanho}")
        self.send_header("Content-Length", str(self.restante))
        self.end_headers()
        return f

    def copyfile(self, origem, destino):
        try:
            if self.restante is None:
                super().copyfile(origem, destino)
                return
            while self.restante > 0:
                bloco = origem.read(min(65536, self.restante))
                if not bloco:
                    break
                destino.write(bloco)
                self.restante -= len(bloco)
        except (BrokenPipeError, ConnectionResetError):
            pass  # o navegador fecha conexões de vídeo o tempo todo


if __name__ == "__main__":
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    pasta = os.path.dirname(os.path.abspath(__file__))
    print(f"http://localhost:{porta} (Ctrl+C para parar)")
    try:
        ThreadingHTTPServer(("", porta), partial(Handler, directory=pasta)).serve_forever()
    except KeyboardInterrupt:
        pass
