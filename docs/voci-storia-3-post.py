import json,hashlib,subprocess,base64,os,sys
L=json.load(open('/tmp/tts/lines.json'))
FX={'veth':'rubberband=pitch=0.78:tempo=0.97,aecho=0.8:0.7:45|90:0.35|0.22,lowpass=f=5200',
 'fabbrica':"afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75,tremolo=f=28:d=0.25,highpass=f=180",
 'ylem':'rubberband=pitch=1.04,chorus=0.6:0.9:50|60:0.4|0.32:0.25|0.4:2|1.3,aecho=0.8:0.85:70|140|260:0.45|0.3|0.18',
 'ivo':'highpass=f=350,lowpass=f=3400,acrusher=bits=10:mode=log:aa=1:mix=0.4',
 'madre':'aecho=0.8:0.55:80|160:0.25|0.12'}
TRIM='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse'
data={};missing=0;total=0
for who,text in L:
    key=hashlib.md5((who+'|'+text).encode()).hexdigest()[:12]
    src=f'/tmp/tts/out/{key}.wav'
    if not os.path.exists(src):missing+=1;continue
    dst=f'/tmp/tts/enc/{key}.ogg';os.makedirs('/tmp/tts/enc',exist_ok=True)
    if not (os.path.exists(dst) and os.path.getsize(dst)>500):
     subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',src,'-af',TRIM,'/tmp/tts/trim.wav'],check=True,timeout=60);src='/tmp/tts/trim.wav'
     chain=','.join(x for x in [FX.get(who,''),'loudnorm=I=-17:TP=-2:LRA=9'] if x)
     subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',src,'-af',chain,'-ac','1','-ar','24000','-c:a','libopus','-b:a','22k','-application','voip',dst],check=True,timeout=60)
    b=open(dst,'rb').read();total+=len(b)
    data[who+'|'+text]=base64.b64encode(b).decode()
js='/* v6.1 · Voci della Storia 3 «Il Seme sotto la Montagna», generate con Chatterbox Multilingual (Resemble AI, MIT):\n   timbro clonato per personaggio, intensità emotiva per battuta, effetti per razza (Vethrani, Fabbrica, Ylem, registro radio). */\n(function(){try{if(typeof novelVoiceData!=="undefined")Object.assign(novelVoiceData,'+json.dumps(data,ensure_ascii=False)+')}catch(e){}})();\n'
open('/home/claude/pixel-universe/src/67-voci-storia-3.js','w').write(js)
print('lines',len(data),'missing',missing,'KB',total//1024)
