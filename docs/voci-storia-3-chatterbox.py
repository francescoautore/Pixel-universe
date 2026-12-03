import sys,time,numpy as np,onnxruntime as ort,librosa,soundfile as sf
sys.path.insert(0,'/tmp/tts')
from cb_common import prepare_language,RepetitionPenaltyLogitsProcessor,START_SPEECH_TOKEN,STOP_SPEECH_TOKEN,S3GEN_SR
from transformers import AutoTokenizer
D='/tmp/tts/cb/onnx/'
so=ort.SessionOptions();so.intra_op_num_threads=2
SE=ort.InferenceSession(D+'speech_encoder.onnx',so);EM=ort.InferenceSession(D+'embed_tokens.onnx',so)
LM=ort.InferenceSession(D+'language_model_q4.onnx',so);DEC=ort.InferenceSession(D+'conditional_decoder.onnx',so)
TOK=AutoTokenizer.from_pretrained('/tmp/tts/cb')
_refcache={}
TEMP=.8;TOPP=.95;MINP=.05;RNG=np.random.default_rng(7)
def ref_feats(path):
    if path not in _refcache:
        a,_=librosa.load(path,sr=S3GEN_SR);a=a[:S3GEN_SR*10]
        _refcache[path]=SE.run(None,{"audio_values":a[np.newaxis,:].astype(np.float32)})
    return _refcache[path]
def synth(text,ref,out,exaggeration=.5,max_new_tokens=None,lang='it'):
    t0=time.time()
    text=text.replace('’',"'").replace('…','...').replace('«','"').replace('»','"')
    if max_new_tokens is None:max_new_tokens=int((len(text)/11+2)*25)
    cond_emb,prompt_token,ref_x,prompt_feat=ref_feats(ref)
    ids=TOK(prepare_language(text,lang),return_tensors='np')['input_ids'].astype(np.int64)
    pos=np.where(ids>=START_SPEECH_TOKEN,0,np.arange(ids.shape[1])[np.newaxis,:]-1)
    inp={"input_ids":ids,"position_ids":pos.astype(np.int64),"exaggeration":np.array([exaggeration],dtype=np.float32)}
    rp=RepetitionPenaltyLogitsProcessor(1.2);gen=np.array([[START_SPEECH_TOKEN]])
    for i in range(max_new_tokens):
        e=EM.run(None,inp)[0]
        if i==0:
            e=np.concatenate((cond_emb,e),axis=1);b,L,_=e.shape
            pkv={f"past_key_values.{l}.{kv}":np.zeros([b,16,0,64],dtype=np.float32) for l in range(30) for kv in ("key","value")}
            am=np.ones((b,L),dtype=np.int64)
        logits,*pres=LM.run(None,dict(inputs_embeds=e,attention_mask=am,**pkv))
        lg=rp(gen,logits[:,-1,:])[0].astype(np.float64)/TEMP
        lg-=lg.max();pr=np.exp(lg);pr/=pr.sum()
        pr[pr<pr.max()*MINP]=0;o=np.argsort(-pr);c=np.cumsum(pr[o]);cut=o[c>TOPP*c[-1]][1:];pr[cut]=0;pr/=pr.sum()
        nt=np.array([[RNG.choice(len(pr),p=pr)]],dtype=np.int64)
        gen=np.concatenate((gen,nt),axis=-1)
        if nt.flatten()[0]==STOP_SPEECH_TOKEN:break
        inp["input_ids"]=nt;inp["position_ids"]=np.full((ids.shape[0],1),i+1,dtype=np.int64)
        am=np.concatenate([am,np.ones((b,1),dtype=np.int64)],axis=1)
        for j,k in enumerate(pkv):pkv[k]=pres[j]
    st=np.concatenate([prompt_token,gen[:,1:-1]],axis=1)
    wav=DEC.run(None,{"speech_tokens":st,"speaker_embeddings":ref_x,"speaker_features":prompt_feat})[0]
    wav=np.squeeze(wav,axis=0);sf.write(out,wav,S3GEN_SR)
    return time.time()-t0,len(wav)/S3GEN_SR
if __name__=='__main__':
    print(synth("Ehi. Sei venuto davvero, alla fine. Pensavo che te la saresti data a gambe.","/tmp/tts/cb/default_voice.wav","/tmp/tts/t1.wav",.6))
