import subprocess, base64, os, json, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else 'calls2'
SLOW = {'medusa':1,'sciame':1,'specchio':1,'pettine':1,'brina':1,'fioritura':.95,'spazzino':.95,'tessitrice':.92}
os.makedirs('out', exist_ok=True)
calls = {}
for f in sorted(os.listdir(SRC)):
    k = f[:-4]; r = SLOW.get(k, .82)
    out = 'out/lev_'+k+'.ogg'
    af = (f'highpass=f=35,asetrate=16000*{r},aresample=24000,afade=t=in:d=0.25,afade=t=out:st={5/r-1.2:.2f}:d=1.2,'
          'apad=pad_dur=2.2,aecho=0.8:0.62:320|760|1300:0.42|0.28|0.16,lowpass=f=7000,loudnorm=I=-17:TP=-2')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{SRC}/{f}','-af',af,'-ac','1','-c:a','libopus','-b:a','28k',out], check=True)
    calls[k] = base64.b64encode(open(out,'rb').read()).decode()
voice = {}
for f in sorted(os.listdir('vhel')):
    k = f[:-4]; out = 'out/vh_'+k+'.ogg'
    af = ('asetrate=24000*0.76,aresample=24000,atempo=1.12,bass=g=4,lowpass=f=4800,apad=pad_dur=1.2,'
          'aecho=0.8:0.55:190|430:0.38|0.2,loudnorm=I=-16:TP=-2')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'vhel/{f}','-af',af,'-ac','1','-c:a','libopus','-b:a','32k',out], check=True)
    voice[k] = base64.b64encode(open(out,'rb').read()).decode()
js = ('/* v6.32 · audio generato: versi dei leviatani (AudioLDM 2, cvssp/audioldm2, + eco con ffmpeg) e voce dei Vhel\'Nur '
      '(Kokoro-82M im_nicola, più grave + eco). Script in docs/versi-leviatani.md */\n'
      'window.__levCallsData=' + json.dumps(calls) + ';\nwindow.__vhelVoiceData=' + json.dumps(voice) + ';\n')
open('/home/claude/pixel-universe/src/90-audio-leviatani.js','w').write(js)
print(len(calls), len(voice), len(js)//1024, 'KB')
