# Voci della Storia 3

Generate offline con **Chatterbox Multilingual** (Resemble AI, licenza MIT) in formato ONNX
(`onnx-community/chatterbox-multilingual-ONNX`, modello linguistico quantizzato q4) su CPU.

1. Voci di riferimento: frasi italiane lette dalle voci di **Kokoro-82M** (`kokoro-onnx`), una per personaggio
   (Nara: `if_sara`, protagonista: `im_nicola`, Lira: `ef_dora`, Tarek: `pm_alex`, Corvin: `bm_george`,
   Madre Sanguina: `ff_siwis`, Ivo: `hm_omega`, Kaal-Veth: `am_onyx`, Fabbrica: `jm_kumo`, Ylem: `zf_xiaoyi`).
2. `voci-storia-3-gen.py`: Chatterbox clona il timbro e legge ogni battuta in italiano; l'intensità emotiva
   (`exaggeration`) sale per le battute concitate o intime.
3. `voci-storia-3-post.py`: ffmpeg toglie i silenzi, applica gli effetti di razza (Vethrani più gravi con eco,
   Fabbrica robotica, Ylem eterea, registro radio di Ivo), normalizza il volume e codifica in Opus 22 kbps;
   scrive `src/67-voci-storia-3.js`.
