"""Run after python build.py with Playwright and its Chromium browser installed."""

import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).parent.resolve()
with sync_playwright() as pw:
 browser_config=os.getenv('PIXEL_UNIVERSE_CHROMIUM_CONFIG')
 b=pw.chromium.launch(**(json.loads(Path(browser_config).read_text()) if browser_config else {}))
 p=b.new_page(viewport={'width':393,'height':873},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script('window.requestAnimationFrame=()=>1;window.confirm=()=>true')
 p.goto((d.parent/'dist/pixel-universe.html').as_uri())
 print(p.evaluate("""()=>{
  const assert=(ok,t)=>{if(!ok)throw Error(t)};
  const button=(pattern,root=panel)=>Array.from(root.querySelectorAll('button')).find(b=>!b.disabled&&pattern.test(b.textContent));
  const click=(pattern,root=panel)=>{const b=button(pattern,root);assert(b,'Pulsante '+pattern);b.click()};
  const scenes=()=>{for(let i=0;novelSceneRun&&i<20;i++)click(/Salta la scena|Continua|▸/);assert(!novelSceneRun,'Scena non terminata')};
  beginNew('piega');novelSceneRun=null;close();state.novel.done=true;state.gameMode='sandbox';
  const escort=addFleetShip(modelIndex('Commercio',0));switchShip(state.ships.indexOf(escort));state.credits=600;
  assert(save(0,false),'save origin');beginNew('foresta');
  assert(state.inheritedFrom==='piega'&&state.ships.length===2,'flotta ereditaria');
  scenes();
  assert(state.novel.step===0,'inizio vero');secretProgress('mining',10);novelTick();
  state.credits+=150;openMenu('systemMarket',()=>{},'<p>Mercato</p>');novelTick();
  assert(state.novel.step===2,'guadagno a mercato aperto');
  state.credits=399;state.novel.solarFundsReady=false;novelTick();
  assert(state.novel.step===2,'non scatta prima della soglia fuori dal Sistema Solare');
  state.credits=400;jump(solarSystemId,100);
  assert(state.system===solarSystemId&&state.credits===300&&state.novel.solarFundsReady,'ricorda i 400 prima del costo del salto');
  state.novel.solarFundsReady=false;
  assert(save(1,false),'save recupero');loadSaveKey('pu_foresta_slot1');novelTick();
  assert(state.novel.phase==='outro'&&state.novel.step===3,'riconosce Sistema Solare nel vecchio slot');
  scenes();click(/Trasmettila/);scenes();
  novelMissions();
  assert(panel.textContent.includes('Completate')&&!panel.querySelector('.fleet-command').textContent.includes('Da avviare'),'visualizza completamento');
  click(/Capitolo successivo/);
  assert(state.novel.ch===1,'apre subito capitolo 2');
  return 'OK recupero salvataggio ereditato, marcatura e passaggio';
 }"""),flush=True)
 with open(d/'forest-full.js') as js:
  print(p.evaluate(js.read()),flush=True)
 print(p.evaluate('''()=>{
  const results=[];
  for(const [i,dominant] of ['compassione','coraggio','visione'].entries()){
   const n=state.novel;state.gameMode='novel';n.done=false;n.phase='outro';
   n.diary=n.diary.filter(e=>e.ch!==n.ch);n.traits={compassione:0,coraggio:0,visione:0,[dominant]:4};
   novelChoice();
   const label=novelChapters[n.ch].choice.options[i].label;
   const option=[...panel.querySelectorAll('.novel-choices button')].find(x=>x.textContent.startsWith(label));
   if(!option||option.disabled)throw Error('Finale bloccato: '+label);
   option.click();
   for(let j=0;novelSceneRun&&j<10;j++)
    [...panel.querySelectorAll('button')].find(x=>/Salta la scena|Continua|▸/.test(x.textContent))?.click();
   if(!n.done||state.gameMode!=='sandbox')throw Error('Finale incompleto: '+label);
   results.push(n.ending);
  }
  return results;
 }'''),flush=True)
 print('page errors',errors[:10],flush=True)
 assert not errors,errors[:10]
