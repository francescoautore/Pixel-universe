import soundfile as sf, os
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
L = {
 'greet': 'Piccolo ferro. Il mare che non hai mai visto ti saluta.',
 'greet2': 'Eravamo grandi come lune. Ora siamo piccoli, e ti ascoltiamo.',
 'hostile': 'Hai l’odore dell’ambra di chi è stato ucciso. Vattene, prima che il mare si ricordi di te.',
 'fight': 'Allora il mare verrà a prenderti.',
 'leave': 'Vai in pace, figlio della polvere. Per questa volta.',
 'amber': 'La seppelliremo sotto il corallo. Il suo canto tornerà alla terra.',
 'bless': 'Cresci, piccolo. Cresci come crescevamo noi, quando eravamo grandi.',
 'tongue': 'Smetti di parlare. Ascolta. Così si impara la loro lingua.',
 'gift': 'Lo accettiamo. Per noi è normale.',
}
os.makedirs('vhel', exist_ok=True)
for key, txt in L.items():
    a, sr = k.create(txt, voice='im_nicola', speed=0.82, lang='it')
    sf.write('vhel/'+key+'.wav', a, sr)
    print(key, len(a)/sr)
