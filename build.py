"""Ricompone il gioco in un unico file giocabile: python3 build.py  ->  dist/pixel-universe.html"""
import re,os
here=os.path.dirname(os.path.abspath(__file__))
t=open(os.path.join(here,'template.html'),encoding='utf-8').read()
out=re.sub(r'\n<!--@include (\S+)-->\n',lambda m:open(os.path.join(here,m.group(1)),encoding='utf-8',newline='').read(),t)
os.makedirs(os.path.join(here,'dist'),exist_ok=True)
open(os.path.join(here,'dist','pixel-universe.html'),'w',encoding='utf-8',newline='').write(out)
print('ok', len(out.encode()), 'byte')
