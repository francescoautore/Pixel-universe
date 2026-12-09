# Versi dei leviatani e voce dei Vhel'Nur (v6.32)

- **Versi**: generati con **AudioLDM 2** (`cvssp/audioldm2`, diffusers 0.32, transformers 4.46, CPU) da una descrizione
  testuale per specie (`versi-leviatani-gen.py`, 60 passi, 5 s). `versi-leviatani-post.py` li rallenta (più gravi per le
  specie grandi), aggiunge l'eco (`aecho` a tre riflessioni), normalizza e codifica in Opus; scrive `src/90-audio-leviatani.js`.
- **Vhel'Nur**: battute in italiano lette da **Kokoro-82M** (`kokoro-onnx`, voce `im_nicola`, velocità 0,82)
  con `voce-vhelnur-gen.py`; poi abbassate di circa 4 semitoni, con bassi rinforzati ed eco.
- In gioco: `window.__levCall(k,vol,taglia)` e `window.__vhelSay(battuta)` in `src/89-rivolte-versi-voci.js`.
