"""Optional moderated sharing service. Python 3.10+, standard library only.
Use a TLS reverse proxy with request limits for any public deployment.
Database is private and not served by the HTTP handler.
"""
import argparse, hashlib, json, os, sqlite3, time, uuid, random
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from mimetypes import guess_type
ROOT=Path(__file__).resolve().parent
DB=Path(os.environ.get('JING_DB',str(ROOT.parent/'jing-contributions.sqlite3')))
raw=(ROOT/'history.js').read_text(); CATALOG=json.loads(raw[raw.index('{'):raw.rindex('}')+1]); NODES={n['id']:n for n in CATALOG['nodes']}
def db():
    con=sqlite3.connect(DB,timeout=10);con.row_factory=sqlite3.Row
    con.execute('CREATE TABLE IF NOT EXISTS fragments(id TEXT PRIMARY KEY,title TEXT NOT NULL,text TEXT,author TEXT,parent TEXT,url TEXT,x REAL,y REAL,status TEXT,created INTEGER)')
    con.execute('CREATE TABLE IF NOT EXISTS rate(key TEXT,at INTEGER)');con.commit();return con
class Handler(BaseHTTPRequestHandler):
    def send(self,status,body,ctype='application/json; charset=utf-8'):
        if not isinstance(body,bytes):body=json.dumps(body,ensure_ascii=False).encode()
        self.send_response(status);self.send_header('Content-Type',ctype);self.send_header('Content-Length',str(len(body)));self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer');self.send_header('Cache-Control','no-store' if ctype.startswith('application/json') else 'no-cache');self.end_headers();self.wfile.write(body)
    def do_GET(self):
        path=urlsplit(self.path).path
        if path=='/api/fragments':
            with db() as c:rows=c.execute("SELECT * FROM fragments WHERE status='approved' ORDER BY created LIMIT 1000").fetchall()
            self.send(200,{'fragments':[{'id':r['id'],'kind':'fragment','title':r['title'],'text':r['text'],'author':r['author'] or 'anonymous','parent':r['parent'],'x':r['x'],'y':r['y'],'shared':True,'links':[{'label':'Visit','url':r['url']}] if r['url'] else []} for r in rows]});return
        if path=='/':path='/index.html'
        if path not in ('/index.html','/app.js','/style.css','/history.js') and not path.startswith('/assets/'):self.send(404,{'error':'Not found'});return
        f=(ROOT/path.lstrip('/')).resolve()
        if not f.is_relative_to(ROOT) or (path.startswith('/assets/') and not f.is_relative_to(ROOT/'assets')) or not f.is_file():self.send(404,{'error':'Not found'});return
        self.send(200,f.read_bytes(),guess_type(f.name)[0] or 'application/octet-stream')
    def do_POST(self):
        if self.path!='/api/fragments':self.send(404,{'error':'Not found'});return
        try:
            size=int(self.headers.get('Content-Length','0'));assert 0<size<=6000
            assert self.headers.get('Content-Type','').split(';')[0]=='application/json'
            origin=self.headers.get('Origin')
            if origin:assert urlsplit(origin).netloc==self.headers.get('Host')
            data=json.loads(self.rfile.read(size));assert isinstance(data,dict)
            def field(k,n):
                val=data.get(k,'');assert isinstance(val,str) and len(val)<=n;return val.strip()
            title,text,author,parent,url=field('title',80),field('text',500),field('author',40),field('parent',100),field('url',500)
            assert title and parent in NODES
            if url:
                u=urlsplit(url);assert u.scheme in ('http','https') and u.netloc and not u.username and not u.password
        except (ValueError,AssertionError,TypeError):self.send(400,{'error':'Invalid fragment'});return
        now=int(time.time());key=hashlib.sha256((os.environ.get('JING_RATE_SALT','local-development')+self.client_address[0]).encode()).hexdigest()
        with db() as c:
            c.execute('BEGIN IMMEDIATE');c.execute('DELETE FROM rate WHERE at<?',(now-3600,));count=c.execute('SELECT count(*) FROM rate WHERE key=?',(key,)).fetchone()[0]
            if count>=8:self.send(429,{'error':'Try later'});return
            if c.execute("SELECT count(*) FROM fragments WHERE status='pending'").fetchone()[0]>=2000:self.send(503,{'error':'Queue full'});return
            c.execute('INSERT INTO rate VALUES(?,?)',(key,now));p=NODES[parent];ident='shared-'+uuid.uuid4().hex
            c.execute('INSERT INTO fragments VALUES(?,?,?,?,?,?,?,?,?,?)',(ident,title,text,author,parent,url,p['x']+random.randint(190,450),p['y']+random.randint(160,370),'pending',now))
        self.send(201,{'id':ident,'status':'pending'})
    def log_message(self,*args):pass

def main():
    p=argparse.ArgumentParser();p.add_argument('action',choices=['serve','pending','approve','reject','remove']);p.add_argument('id',nargs='?');p.add_argument('--port',type=int,default=8080);p.add_argument('--host',default='127.0.0.1');a=p.parse_args()
    if a.action=='serve':
        db().close();print(f'JING HISTORY: http://{a.host}:{a.port}',flush=True);ThreadingHTTPServer((a.host,a.port),Handler).serve_forever()
    else:
        with db() as c:
            if a.action=='pending':
                for row in c.execute("SELECT * FROM fragments WHERE status='pending' ORDER BY created"):print(json.dumps(dict(row),ensure_ascii=False))
            elif not a.id:p.error('fragment ID required')
            elif a.action=='remove':c.execute('DELETE FROM fragments WHERE id=?',(a.id,))
            else:c.execute('UPDATE fragments SET status=? WHERE id=?',('approved' if a.action=='approve' else 'rejected',a.id))
if __name__=='__main__':main()
