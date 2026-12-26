from threading import Thread
import agenda
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from http.cookies import SimpleCookie
import sqlite3, secrets, json, os
os.chdir(Path(__file__).parent)
db=sqlite3.connect('votos.sqlite')
db.execute('CREATE TABLE IF NOT EXISTS votos (id TEXT PRIMARY KEY, jogo INTEGER)')
class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args):
        super().__init__(*args,directory='public')
    def do_GET(self):
        if self.path!='/votos': return super().do_GET()
        self.poll(False)
    def do_POST(self):
        if self.path!='/votos' or self.headers.get('Content-Type')!='application/json': return self.send_error(400)
        self.poll(True)
    def poll(self,save):
        cookie=SimpleCookie(self.headers.get('Cookie','')).get('gablex')
        uid=cookie.value if cookie else secrets.token_hex(24)
        if save:
            if self.headers.get('Content-Length')!='1': return self.send_error(400)
            game=self.rfile.read(1)
            if game not in [b'0',b'1',b'2',b'3',b'4']: return self.send_error(400)
            with db: db.execute('INSERT OR REPLACE INTO votos VALUES (?,?)',(uid,int(game)))
        counts=[0]*5
        for i,n in db.execute('SELECT jogo,count(*) FROM votos GROUP BY jogo'): counts[i]=n
        mine=db.execute('SELECT jogo FROM votos WHERE id=?',(uid,)).fetchone()
        self.send_response(200)
        if not cookie: self.send_header('Set-Cookie',f'gablex={uid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(json.dumps([counts,mine and mine[0]]).encode())
Thread(target=agenda.sync, daemon=True).start()
HTTPServer(('127.0.0.1',8765),Site).serve_forever()
