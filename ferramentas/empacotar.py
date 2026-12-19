#!/usr/bin/env python3
"""Gera um HTML único (com as imagens embutidas) para abrir como artefato ou mandar por mensagem.
Uso: python3 ferramentas/empacotar.py  ->  cria dist/arena-de-luta-unico.html"""
import base64, os, re, json
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(raiz)
html = open('index.html', encoding='utf-8').read()
mapa = {}
for pasta, _, arqs in os.walk('assets'):
    for a in arqs:
        if a.endswith('.png'):
            p = os.path.join(pasta, a).replace(os.sep, '/')
            mapa[p] = 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
html = html.replace('<link rel="stylesheet" href="fonts/fonts.css">',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&display=swap">')
html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?', '', html)
html = html.replace("<script>\n{\n'use strict';", "<script>window.EMBUTIDO=" + json.dumps(mapa) + ";</script>\n<script>\n{\n'use strict';", 1)
os.makedirs('dist', exist_ok=True)
open('dist/arena-de-luta-unico.html', 'w', encoding='utf-8').write(html)
print('dist/arena-de-luta-unico.html', len(html)//1024, 'KB')
