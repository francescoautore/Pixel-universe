import json,sys,os,re,subprocess,hashlib
sys.path.insert(0,'/tmp/tts')
from cb import synth
L=json.load(open('/tmp/tts/lines.json'))
VOICE={'diario':('im_nicola',.45),'nara':('if_sara',.6),'lira':('ef_dora',.55),'tarek':('pm_alex',.5),'corvin':('bm_george',.4),
 'madre':('ff_siwis',.55),'ivo':('hm_omega',.5),'veth':('am_onyx',.55),'fabbrica':('jm_kumo',.3),'ylem':('zf_xiaoyi',.4)}
def emo(t):
    tl=t.lower()
    if re.search(r'!|hanno preso|sangue|sparano|corri|si ritirano|ahi',tl):return .25
    if re.search(r'paura|bacio|mano|dormire|non andare|promess|ti odio|mi volto|tremano|insieme',tl):return .12
    if t.endswith('?'):return .08
    return 0
os.makedirs('/tmp/tts/out',exist_ok=True)
only=sys.argv[1:]  # optional speaker filter / limit
for i,(who,text) in enumerate(L):
    if only and who not in only and not (only[0]=='first' and i<int(only[1])):continue
    key=hashlib.md5((who+'|'+text).encode()).hexdigest()[:12]
    out=f'/tmp/tts/out/{key}.wav'
    if os.path.exists(out):continue
    ref,ex=VOICE[who];ex=min(1.0,ex+emo(text))
    try:
        dt,dur=synth(text,f'/tmp/tts/ref_{ref}.wav',out,ex)
        print(i,who,round(dt,1),round(dur,1),round(len(text)/max(dur,.1),1),flush=True)
    except Exception as e:print('ERR',i,e,flush=True)
