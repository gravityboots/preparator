"""Paths and asset-link helpers shared by the generators. Intermediate books link the shared files in web/ as ../assets/…"""
import os, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def P(*a): return os.path.join(ROOT, *a)
CONTENT, WEB, WORK = P('content'), P('web'), P('.build')

ASSETS = '../assets/'   # books live in dist/books/, shared files in dist/assets/

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
 '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Golos+Text:wght@500;600&display=swap" rel="stylesheet">')

def rd(f):
    """Read a file from web/ (e.g. 'vcore.css', 'widgets/dsa.js')."""
    return open(os.path.join(WEB, f), encoding='utf8').read()

def widget(name):
    """'dsa.js' or 'dsa' → 'widgets/dsa.js'."""
    return 'widgets/' + (name if name.endswith('.js') else name + '.js')

def link_css(f): return '<link rel="stylesheet" href="%s">' % html.escape(ASSETS + f)
def link_js(f): return '<script src="%s"></script>' % html.escape(ASSETS + f)
