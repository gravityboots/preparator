"""Favicon: the bowl PNG plus an SVG that switches between the light and dark PNGs with prefers-color-scheme."""
import base64 as _b, os
from common import WEB

def favicon():
    """(light png bytes, dark png bytes, svg text that switches between them with prefers-color-scheme)."""
    lp=open(os.path.join(WEB,'favicon','light.png'),'rb').read(); dp=open(os.path.join(WEB,'favicon','dark.png'),'rb').read()
    _L=_b.b64encode(lp).decode(); _D=_b.b64encode(dp).decode()
    _svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 64 64"><style>.d{display:none}@media (prefers-color-scheme:dark){.l{display:none}.d{display:inline}}</style><image class="l" width="64" height="64" href="data:image/png;base64,'+_L+'" xlink:href="data:image/png;base64,'+_L+'"/><image class="d" width="64" height="64" href="data:image/png;base64,'+_D+'" xlink:href="data:image/png;base64,'+_D+'"/></svg>'
    return lp,dp,_svg,_L
