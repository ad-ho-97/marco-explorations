# python3 serve.py, then open http://127.0.0.1:4878 (or: python3 serve.py 5000)
import http.server as h, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class S(h.ThreadingHTTPServer): request_queue_size=128
class H(h.SimpleHTTPRequestHandler):
    extensions_map={**h.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def end_headers(s): s.send_header('Cache-Control','no-cache'); super().end_headers()
    def log_message(s,*a): pass
S(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 4878),H).serve_forever()
