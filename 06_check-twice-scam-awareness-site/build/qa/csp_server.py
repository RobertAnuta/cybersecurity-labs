import http.server, pathlib, re, sys
ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
hdr = (ROOT / '_headers').read_text()
block = hdr.split('\n/*', 1)[0] if hdr.startswith('/*') else hdr
HEAD = dict(re.findall(r'^\s+([A-Za-z-]+):\s*(.+)$', hdr.split('\n\n')[0], re.M))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def end_headers(s):
        for k, v in HEAD.items(): s.send_header(k, v)
        super().end_headers()
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8799), H).serve_forever()
