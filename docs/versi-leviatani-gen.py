import torch, soundfile as sf, sys, os, time
from diffusers import AudioLDM2Pipeline
torch.set_num_threads(2)
P = {
 'balena':'deep humpback whale song, long low moaning call, underwater, slow',
 'serpe':'low hissing rumble of a giant serpent, slithering scales, deep growl',
 'manta':'soft deep whoosh, gentle low flutter, airy wings in water',
 'cingimondo':'enormous slow groan, tectonic rumble, deep earth creaking',
 'corona':'crackling solar plasma hum, deep resonant buzzing drone',
 'medusa':'soft high glassy chimes, ethereal shimmering tones',
 'spazzino':'clicking chittering creature, metallic scraping, crunching',
 'cantore':'haunting melodic animal singing, like a choir of whales, harmonic',
 'geode':'deep stone grinding, rocks rolling, low resonant crystal hum',
 'pellegrino':'distant herd of giant animals calling, low horns, migration',
 'tessitrice':'taut strings vibrating, plucked low cello harmonics, creaking web',
 'eco':'reversed whale call, ghostly swelling tone fading in',
 'cartografo':'deep sonar pings, low pulsing echolocation clicks',
 'orologiaio':'giant clock ticking slowly, deep mechanical gears turning, bell toll',
 'matrioska':'several animal voices calling together, layered low moans',
 'radicante':'creaking wooden tree trunk, deep groaning wood, rustling roots',
 'ammonite':'deep bubbling gurgle, hollow shell resonance, conch horn',
 'fioritura':'soft breathing sigh, petals opening, warm low hum',
 'specchio':'ringing glass harmonics, crystalline singing bowl, shimmering',
 'sciame':'swarm of small creatures chirping together, fluttering buzz',
 'bastione':'very deep slow bellow of a giant turtle, heavy breathing',
 'pettine':'sparkling electric crackle, eel squeal, rippling',
 'seppia':'wet squelching pops, low gurgling clicks, octopus',
 'brina':'icy cracking, frozen wind howl, high cold whistling',
 'ombra':'dark subsonic drone, ominous low rumble, distant thunder',
}
keys = sys.argv[1:] or list(P)
pipe = AudioLDM2Pipeline.from_pretrained('cvssp/audioldm2', torch_dtype=torch.float32)
os.makedirs('calls2', exist_ok=True)
for k in keys:
    out = 'calls2/'+k+'.wav'
    if os.path.exists(out): continue
    t=time.time()
    g = torch.Generator().manual_seed(abs(hash(k)) % 10000)
    a = pipe(P[k]+', high quality', negative_prompt='speech, music, low quality, noise', num_inference_steps=60, audio_length_in_s=5.0, guidance_scale=3.0, generator=g).audios[0]
    sf.write(out, a, 16000)
    print(k, round(time.time()-t,1), flush=True)
