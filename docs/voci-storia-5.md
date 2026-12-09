# Voci della Storia 5 · Qwen3-TTS 1.7B VoiceDesign

Modello: Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign (pacchetto `qwen-tts`, transformers 4.57.3, CPU bfloat16, ~9× il tempo reale su 2 core). Battute estratte da `window.__guscio` in lines.json; ogni personaggio ha una descrizione del timbro fissa e un seme fisso, l'emozione cambia per battuta (umore del capitolo, punteggiatura, personaggio). Poi ffmpeg: effetti per personaggio, loudnorm −18 LUFS, Opus 28 kbps mono → base64 in src/98.

## gen.py
```python
import json,os,sys,time,hashlib,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(2)
L=json.load(open('lines.json'))
V={
 'diario':"Italian man around forty, warm and slightly husky baritone, intimate narrator voice, natural pace",
 'ylem':"Calm androgynous synthetic voice of a kind starship AI, soft, precise and gentle, Italian",
 'sale':"Italian woman about sixty, low smoky alto, ironic and amused, slow drawling delivery",
 'pietra':"Ancient giant creature, extremely deep and slow bass voice, grave and rough like grinding stone, Italian",
 'sordino':"Thin high musical male voice, tired and tender, half whispered, Italian",
 'ossame':"Ancient alien elder, very deep resonant solemn voice, slow and ceremonial, Italian",
 'corvo':"Middle-aged Italian late-night radio host, raspy sardonic voice, close to the microphone",
 'cronista':"Italian male sports commentator, loud, fast and very excited, theatrical",
 'orsat':"Young Italian woman, bright confident voice, mocking and cocky",
 'piccola':"Soft dreamy voice imitating a human, slow and uncertain, like a child repeating words for the first time, Italian",
}
MOOD={'lutto':"sad, quiet and moved, holding back tears",'mistero':"hushed and mysterious",'tensione':"tense and focused",'meraviglia':"warm, full of wonder"}
def emo(l):
    w,t,m=l['who'],l['text'],l['mood']
    if w=='cronista':return "suspenseful, slowing down, almost whispering at the end" if 'aspettate' in t else "shouting with excitement"
    if w=='sale':return "amused and ironic" if m!='lutto' else "dry, melancholic under the irony"
    if w=='corvo':return "dry and sardonic, intimate"
    if w=='orsat':return "mocking, amused"
    if w=='piccola':return "very soft and slow, wondering"
    e=MOOD.get(m,'calm')
    if t.endswith('?'):e+=", questioning"
    if '!' in t:e+=", emotional"
    return e
jobs=[]
for i,l in enumerate(L):
    if l['who']=='coro':
        for j,d in enumerate(["Deep old female alto voice, solemn and loving","Very deep male bass voice, ancient and slow","Soft elderly woman voice, tender and warm"]):jobs.append((f'{i}_c{j}',l['text'],d+", Italian, calling softly, loving and sad",1000+j))
    else:jobs.append((str(i),l['text'],V[l['who']]+". Emotion: "+emo(l)+".",int(hashlib.md5(l['who'].encode()).hexdigest()[:6],16)))
if len(sys.argv)>1:jobs=[j for k,j in enumerate(jobs) if k%int(sys.argv[2])==int(sys.argv[1])]
todo=[j for j in jobs if not os.path.exists(f'wav/{j[0]}.wav')]
print('todo',len(todo),flush=True)
if not todo:sys.exit()
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",device_map="cpu",dtype=torch.bfloat16,low_cpu_mem_usage=True)
for key,text,ins,seed in todo:
    t=time.time();torch.manual_seed(seed+(7 if key in ('128',) else 0))
    w,sr=m.generate_voice_design(text=text,language="Italian",instruct=ins,max_new_tokens=int(12*(len(text)/7+6)))
    sf.write(f'wav/{key}.wav.tmp.wav',w[0],sr);os.replace(f'wav/{key}.wav.tmp.wav',f'wav/{key}.wav')
    print(key,round(time.time()-t,1),round(len(w[0])/sr,1),flush=True)
```

## build.py
```python
import json,os,subprocess,base64,sys
L=json.load(open('lines.json'))
FX={'ossame':'asetrate=24000*0.9,aresample=24000,aecho=0.8:0.85:70|140:0.35|0.22',
 'pietra':'asetrate=24000*0.93,aresample=24000,aecho=0.8:0.7:45:0.25',
 'piccola':'aecho=0.7:0.75:45|95:0.35|0.25,chorus=0.6:0.9:40:0.4:0.25:2',
 'corvo':'highpass=f=280,lowpass=f=3600,acompressor=threshold=0.1:ratio=4',
 'cronista':'aecho=0.8:0.6:110:0.22','ylem':'aecho=0.6:0.5:22:0.18'}
os.makedirs('ogg',exist_ok=True);out={};miss=0
def enc(src,dst,fx):
    af=(fx+',' if fx else '')+'loudnorm=I=-18:TP=-2,silenceremove=start_periods=1:start_threshold=-50dB'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-af',af,'-ac','1','-ar','24000','-c:a','libopus','-b:a','28k',dst],check=True)
for i,l in enumerate(L):
    key=l['who']+'|'+l['text'];dst=f'ogg/{i}.ogg'
    if l['who']=='coro':
        srcs=[f'wav/{i}_c{j}.wav' for j in range(3)]
        if not all(map(os.path.exists,srcs)):miss+=1;continue
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',srcs[0],'-i',srcs[1],'-i',srcs[2],'-filter_complex','[1]adelay=180[b];[2]adelay=420[c];[0][b][c]amix=inputs=3:normalize=0,aecho=0.8:0.8:90|180:0.4|0.25,loudnorm=I=-18:TP=-2','-ac','1','-ar','24000','-c:a','libopus','-b:a','28k',dst],check=True)
    else:
        src=f'wav/{i}.wav'
        if not os.path.exists(src):miss+=1;continue
        enc(src,dst,FX.get(l['who']))
    out[key]=base64.b64encode(open(dst,'rb').read()).decode()
js='/* v6.41 · Voci della Storia 5 «Quello che porti dentro», generate offline con Qwen3-TTS-12Hz-1.7B-VoiceDesign (Alibaba Qwen, Apache-2.0):\n   timbro descritto a parole per personaggio, emozione per battuta, effetti con ffmpeg (Ossame con eco, Pietra Viva grave, la piccola riverberata, Radio Corvo filtrata, il coro a tre voci). Script in docs/voci-storia-5.md */\n(function(){try{if(typeof novelVoiceData!=="undefined")Object.assign(novelVoiceData,'+json.dumps(out,ensure_ascii=False)+')}catch(e){}})();\n'
open('/home/claude/pixel-universe/src/98-voci-storia-5.js','w').write(js)
print('voci',len(out),'mancanti',miss,'KB',len(js)//1024)
```
