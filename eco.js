/* ECO DEL DRAGO: musica, ambienti ed effetti per il tavolo (solo gestori).
   L'interfaccia vive in un elemento che non viene mai distrutto: cambiando sezione l'audio continua
   e compare la barretta in basso. Tasti, scene e brani restano su questo dispositivo (localStorage e IndexedDB "cantastorie"). */
(function (G) {
const X = (G.FORGIA_X = G.FORGIA_X || {});
const BASE = G.ECO_BASE || 'eco/';
let root = null, ferma = () => {}, aggiornaMini = () => {};
X.ecoMonta = (app) => { if (!root) avvia(app); else app.replaceChildren(root); aggiornaMini(); };
X.ecoAggiorna = () => aggiornaMini();
X.ecoFerma = () => ferma();
X.azioniEco = (d) => ({ vaiEco() { d.S.vista = 'eco'; d.S.id = null; d.render(); } });
function avvia(app){
root=document.createElement('section');root.id='eco';root.innerHTML=`
<div class="eco-testa"><div><p class="eco-kick">la voce della tua avventura</p><h2>Eco del <span class="eco-hl">Drago</span></h2>
<p class="mute">Musica, ambienti ed effetti per il tavolo. L'audio continua anche mentre usi Bestiario, Incontri e Party Tracker.</p></div></div>
<div class="card eco-barra"><button id="eco-play" type="button">▶ Avvia</button><button id="eco-mus" type="button"></button><button id="eco-edit" type="button"></button>
<label>Volume <input type="range" id="eco-vol" min="0" max="100"></label></div>
<p id="eco-guida" class="avviso" hidden>Tocca un effetto, un luogo o un suono del Mondo per cambiarne nome, icona e suoni, sostituirlo o toglierlo. Con <b>+</b> aggiungi altri tasti, con <b>−</b> li togli. Quando hai finito, premi <b>Fine</b>.</p>
<p id="eco-msg" class="eco-msg" role="status"></p>
<div class="card"><h3>I tuoi tasti</h3><p class="mute eco-info">Tasti che lanci <b>a mano</b>, in qualsiasi luogo: un tuo brano in loop, un effetto o una playlist Spotify.</p><div class="keys" id="eco-keys"></div>
<details id="eco-kform"><summary>＋ Nuovo tasto</summary>
<div class="row"><input type="text" id="eco-kname" aria-label="Nome del tasto" placeholder="Nome (es. Scontro finale)">
<select id="eco-ktype" aria-label="Tipo di tasto"><option value="music">Musica in loop (file)</option><option value="fx">Effetto (un colpo)</option><option value="spotify">Playlist Spotify (apre Spotify)</option></select></div>
<div class="row"><input type="file" id="eco-kfile" aria-label="File audio" accept="audio/*"><input type="text" id="eco-kurl" aria-label="Link Spotify" placeholder="Incolla il link: https://open.spotify.com/playlist/…" hidden><button id="eco-kadd" type="button">Aggiungi</button></div>
<p class="mute">Il file resta su questo dispositivo: non viene caricato online.</p>
<p id="eco-kmsg" class="eco-msg" role="status"></p></details>
<button id="eco-kdel" type="button">Elimina tasti</button></div>
<div id="eco-sfx" class="eco-gruppi"></div>
<div class="eco-col">
<div><div class="card"><h3>Luogo</h3><div id="eco-wheel"><div id="eco-now"></div></div><button id="eco-nuovoluogo" type="button">＋ Nuovo luogo</button></div>
<div class="card"><h3>Scene</h3><p class="mute eco-info">Salva <b>come suona</b> il tavolo adesso: luogo, situazione, intensità, umore, atmosfere e bilanciamento. Toccando il nome torni a quel momento. Es. «Imboscata nel bosco».</p><div class="row"><input type="text" id="eco-sname" aria-label="Nome scena" placeholder="Nome scena"><button id="eco-ssave" type="button">Salva</button></div><div id="eco-scenes"></div></div></div>
<div><div class="card"><h3>Situazione</h3><div class="row" id="eco-sit"></div>
<h4>Intensità</h4><input type="range" id="eco-int" min="0" max="100" aria-label="Intensità"><div class="ends"><span>Sottofondo</span><span>Epico</span></div>
<h4>Umore</h4><input type="range" id="eco-mood" min="-100" max="100" aria-label="Umore"><div class="ends"><span>Oscuro</span><span>Neutro</span><span>Luminoso</span></div></div>
<div class="card"><h3>Atmosfere</h3><div id="eco-glob"></div></div></div>
<div><div class="card"><h3>Bilanciamento</h3><svg id="eco-tri" viewBox="0 0 300 250" role="img" aria-label="Equilibrio tra musica, luogo e atmosfere"><polygon points="150,30 30,215 270,215" fill="#b4e1da" stroke="#1d2a2e" stroke-width="4" stroke-linejoin="round"/>
<text x="150" y="18" text-anchor="middle">Musica</text><text x="34" y="240" text-anchor="middle">Luogo</text><text x="258" y="240" text-anchor="middle">Atmosfere</text><circle id="eco-dot" r="14" fill="#c8553a" stroke="#1d2a2e" stroke-width="4"/></svg></div>
<div class="card"><h3>Preset di sessione</h3><p class="mute eco-info">Salva <b>quali tasti e luoghi vedi</b>, senza cambiare l’audio. Preparane uno per avventura e toccalo prima di giocare.</p><div class="row"><input type="text" id="eco-pname" aria-label="Nome preset" placeholder="Nome preset"><button id="eco-psave" type="button">Salva</button></div><div id="eco-presets"></div></div>
<div class="card"><h3>I tuoi brani</h3><p class="mute eco-info">La <b>tua musica</b>: scegli prima luogo e situazione, poi aggiungi i file. Partirà da sola, al posto di quella inclusa, quando torni lì. Per un brano da lanciare a mano usa «I tuoi tasti».</p><input type="file" id="eco-file" aria-label="Aggiungi brani" accept="audio/*" multiple><div id="eco-tracks"></div></div>
<div class="card" id="eco-copia"><h3>Copia di sicurezza</h3><p class="mute">I tuoi suoni vivono solo su questo dispositivo. Salva una copia ogni volta che ne aggiungi: serve anche per portare tutto su un altro tablet.</p>
<button id="eco-esporta" type="button">Salva copia</button><label>Carica una copia (.eco)<input type="file" id="eco-importa"></label><button id="eco-conferma" type="button" hidden>Sostituisci tutto</button><p id="eco-copiamsg" class="eco-msg" role="status"></p></div></div>
</div>
<dialog id="eco-dlg"></dialog>
<details class="eco-crediti"><summary>Crediti dei suoni</summary>Registrazioni e musiche di partenza di pubblico dominio (CC0) da OpenGameArt, Freesound e Kenney. Effetti: StarNinjas, rubberduck, emopreben, Kenney e altri. I suoni aggiunti nella v1.28 sono stati forniti dal gestore: provenienza e licenza da verificare. Ambienti: felix.blume, richwise, Sheyvan, SecureSubset, IceVFX e altri.</details>
`;
app.replaceChildren(root);
/* barretta visibile nelle altre sezioni */
const barra=document.createElement('div');barra.className='eco-mini no-print';barra.hidden=true;document.body.append(barra);
let usata=false;
function mini(){
  if(playing||live.size||accesi.size)usata=true;
  barra.hidden=!usata||root.isConnected;document.body.classList.toggle('con-eco',!barra.hidden);if(barra.hidden)return;
  barra.innerHTML='';
  text(playing?'⏸':'▶',playing,toggle,barra).ariaLabel=playing?'Pausa':'Avvia';
  for(const k in SIT)text(SIT[k],S.sit===k,()=>setScene({sit:k}),barra);
  for(const k of['spada','ferito','magia','mostro'])text(S.fx[k]?.ic||SFX[k][0],false,()=>playSfx(k),barra).ariaLabel=S.fx[k]?.nome||SFX[k][1];
  const a=document.createElement('button');a.textContent='Eco del Drago';a.className='apri';a.dataset.az='vaiEco';barra.append(a);
  text('✕',false,()=>ferma(),barra).ariaLabel='Ferma e chiudi';
}
const $=id=>root.querySelector('#eco-'+id), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const SIT={relaxed:'Quiete',suspense:'Tensione',action:'Azione'};
const SFX={spada:['⚔️','Spade'],fendente:['🗡️','Fendente'],scudo:['🛡️','Scudo'],freccia:['🏹','Freccia'],pugno:['👊','Colpo'],ferito:['🩸','Ferito'],urlo:['😱','Urlo'],esplosione:['💥','Esplosione'],
fuoco:['🔥','Fuoco'],fulmine:['⚡','Fulmine'],gelo:['❄️','Gelo'],magia:['✨','Arcano'],oscura:['💀','Magia oscura'],cura:['💚','Cura'],teletrasporto:['🌀','Teletrasporto'],
mostro:['👹','Mostro'],mferito:['🩹','Mostro ferito'],drago:['🐉','Drago'],lupo:['🐺','Lupo'],
tuono:['⛈️','Tuono'],porta:['🚪','Porta'],ferro:['🔒','Porta di ferro'],passi:['👣','Passi'],monete:['🪙','Monete'],crollo:['🪨','Crollo'],campana:['🔔','Gong'],corno:['📯','Corno'],
stoviglie:['🍻','Brindisi'],pentole:['🍲','Pentole'],rutto:['🤭','Rutto'],legno:['🪵','Legno che scricchiola'],cane:['🐕','Cane'],martello:['🔨','Martello'],melma:['🟢','Melma'],sassi:['🪨','Sassi'],serratura:['🗝️','Serratura'],tonfo:['💦','Tonfo in acqua'],casse:['📦','Casse'],insetti:['🪲','Insetti'],vele:['⛵','Vele'],campanella:['🛎️','Campanella'],catena:['⛓️','Catene'],ancora:['⚓','Ancora'],nave:['🚢','Nave che scricchiola'],
mancato:['💨','Mancato'],acido:['🧪','Acido'],orso:['🐻','Orso'],ragno:['🕷️','Ragno'],sciame:['🦟','Sciame'],rettile:['🦎','Rettile'],goblin:['👺','Goblin'],orco:['🪓','Orco'],bandito:['🥷','Bandito'],gigante:['🗿','Gigante'],licantropo:['🌕','Licantropo'],pianta:['🌿','Pianta mostruosa'],costrutto:['🤖','Costrutto'],elementale:['🌪️','Elementale'],morso:['🦷','Morso'],artigli:['🐾','Artigli'],tentacoli:['🐙','Tentacoli'],
scheletro:['🦴','Scheletro'],zombi:['🧟','Zombi'],fantasma:['👻','Fantasma'],demone:['😈','Demone'],
inizio:['🥁','Inizio scontro'],vittoria:['🏆','Fine scontro'],critico:['🎯','Critico!'],disastro:['🤦','Disastro'],successo:['✅','Successo'],fallimento:['❌','Fallimento'],paura:['😨','Paura'],speranza:['🌟','Speranza'],livello:['⬆️','Nuovo livello'],cavallo:['🐎','Cavallo']};
const GROUPS={Combattimento:['spada','fendente','scudo','freccia','pugno','mancato','ferito','urlo','esplosione'],Incantesimi:['fuoco','fulmine','gelo','acido','magia','oscura','cura','teletrasporto'],Creature:['mostro','mferito','drago','lupo','orso','ragno','sciame','rettile','goblin','orco','bandito','gigante','licantropo','pianta','costrutto','elementale','morso','artigli','tentacoli','scheletro','zombi','fantasma','demone'],
'Momenti di gioco':['inizio','vittoria','critico','disastro','successo','fallimento','paura','speranza','livello']};
/* gli 8 tasti mostrati all'inizio in ogni scheda; gli altri restano dietro il + */
const PRIMI={Combattimento:['spada','fendente','scudo','freccia','pugno','mancato','ferito','urlo'],Incantesimi:['fuoco','fulmine','gelo','acido','magia','oscura','cura','teletrasporto'],
Creature:['mostro','drago','lupo','goblin','orco','scheletro','zombi','fantasma'],'Momenti di gioco':['inizio','vittoria','critico','disastro','successo','fallimento','paura','livello']};
/* suoni continui inclusi (file eco/amb_*.mp3) */
const CONT={folla:'Vocio',fuoco:'Fuoco',uccelli:'Uccelli',vento:'Vento',pioggia:'Pioggia',notte:'Grilli',onde:'Onde',fiume:'Acqua che scorre',gocce:'Gocce',sotterraneo:'Sotterraneo',temporale:'Temporale'};
/* LUOGHI: ic, nome, amb = strati continui, ev = suoni casuali [nome, probabilità al secondo, volume, velocità, eco], mondo = tasti.
   Nei tasti: 'chiave' = effetto singolo; ['~strato', icona, nome] = suono continuo acceso/spento */
const LUOGHI={
 taverna:{ic:'🍺',nome:'Taverna',amb:[['folla',.4],['fuoco',.7]],ev:[['stoviglie',.35,.6,1,.2],['legno',.06,.5],['porta',.03,.25]],mondo:[['~folla','🗣️','Locale pieno'],'stoviglie','pentole','porta','monete','passi','rutto','legno']},
 foresta:{ic:'🌲',nome:'Foresta',amb:[['uccelli',1],['vento',.25]],ev:[['legno',.03,.4,.7,.4]],mondo:[['~fiume','🏞️','Ruscello'],['~notte','🦗','Grilli'],'legno','passi','cavallo','insetti','tonfo','tuono','corno']},
 caverna:{ic:'🪨',nome:'Caverna',amb:[['gocce',1.2],['vento',.2]],ev:[['crollo',.02,.15,.7,.8]],mondo:[['~fiume','🌊','Fiume sotterraneo'],['~vento','💨','Corrente d’aria'],'sassi','crollo','melma','insetti','passi','tonfo']},
 dungeon:{ic:'⛓️',nome:'Dungeon',amb:[['sotterraneo',.9],['gocce',.5]],ev:[['catena',.07,.6,.8,1],['ferro',.025,.25,.8,1],['mostro',.02,.12,.7,1]],mondo:['ferro','catena','serratura','porta','passi','melma','crollo','campana']},
 citta:{ic:'🏘️',nome:'Città',amb:[['folla',.5],['uccelli',.4]],ev:[['passo',.3,.5],['monete',.08,.3],['porta',.05,.25]],mondo:[['~folla','🗣️','Folla'],'cane','martello','porta','passi','cavallo','monete','campana','corno']},
 mercato:{ic:'🧺',nome:'Mercato',simile:'citta',amb:[['folla',.9],['uccelli',.25]],ev:[['monete',.15,.35],['casse',.12,.4],['passo',.3,.4],['cane',.02,.2]],mondo:[['~folla','🗣️','Calca'],'monete','casse','campanella','martello','pentole','cane','passi']},
 mare:{ic:'⚓',nome:'Mare',amb:[['onde',1],['vento',.3]],ev:[['legno',.1,.7,.6,.3]],mondo:[['~folla','🗣️','Vocio del porto'],'nave','ancora','vele','campanella','tonfo','tuono','corno']}
};
const GLOB={pioggia:'🌧️ Pioggia',vento:'💨 Vento',fuoco:'🔥 Fuoco',notte:'🦗 Notte',temporale:'🌩️ Temporale',fiume:'🏞️ Fiume',battaglia:'🛡️ Battaglia'};

const def={loc:'taverna',sit:'relaxed',int:.4,mood:0,vol:.8,bal:[.4,.35,.25],glob:{},scenes:[],presets:[],vis:{loc:Object.keys(LUOGHI),sfx:Object.keys(SFX)}};
let S=JSON.parse(JSON.stringify(def)); try{Object.assign(S,JSON.parse(localStorage.getItem('cantastorie')||'{}'))}catch(e){}
if(!S.v2){S.v2=true;S.vis.sfx=Object.keys(SFX)}
if(!S.v3){S.v3=true;if(!S.vis.loc.includes('mercato'))S.vis.loc.push('mercato');S.presets.forEach(p=>p.vis.loc.push('mercato'))}
S.luoghi=S.luoghi||{};S.miei=S.miei||[];S.fx=S.fx||{};
if(!S.v4){S.v4=true;const prima=['spada','fendente','scudo','freccia','pugno','ferito','urlo','esplosione','fuoco','fulmine','gelo','magia','oscura','cura','teletrasporto','mostro','mferito','drago','lupo'],n=Object.values(GROUPS).flat().filter(k=>!prima.includes(k)&&!S.vis.sfx.includes(k));S.vis.sfx.push(...n);(S.presets||[]).forEach(p=>p.vis.sfx.push(...n))}
prontaPlancia();
if(S.appMusic===undefined)S.appMusic=true;
/* plancia: per ogni scheda, i tasti mostrati e il loro ordine */
function prontaPlancia(){
  S.extra=S.extra||{};if(S.vis.plancia)return;
  const nascosti=['spada','fendente','scudo','freccia','pugno','ferito','urlo','esplosione','fuoco','fulmine','gelo','magia','oscura','cura','teletrasporto','mostro','mferito','drago','lupo'].filter(k=>!(S.vis.sfx||[]).includes(k));
  const miei=k=>S.fx[k]?.files?.length;S.vis.plancia={};
  for(const g in GROUPS){
    const ordine=[...GROUPS[g].filter(miei),...[...PRIMI[g],...GROUPS[g]].filter(k=>!nascosti.includes(k)),...PRIMI[g]].filter((k,i,a)=>a.indexOf(k)===i).slice(0,8);
    S.vis.plancia[g]=ordine.sort((a,b)=>GROUPS[g].indexOf(a)-GROUPS[g].indexOf(b));
  }
}
const save=()=>{try{localStorage.setItem('cantastorie',JSON.stringify(S))}catch(e){}};

const copia=o=>JSON.parse(JSON.stringify(o)),nuovoId=()=>Date.now()+Math.random();
/* luogo pronto all'uso: quello incluso, oppure la versione modificata o creata dal gestore */
const base=id=>{const L=LUOGHI[id]||{ic:'📍',nome:'Nuovo luogo',simile:'taverna',amb:[],ev:[],mondo:[]};
  return{ic:L.ic,nome:L.nome,simile:L.simile||id,amb:copia(L.amb),ev:L.ev,auto:!LUOGHI[id],
    mondo:L.mondo.map(m=>Array.isArray(m)?{id:m[0],ic:m[1],nome:m[2],strato:m[0].slice(1),files:[],mix:false}:{id:m,ic:SFX[m][0],nome:SFX[m][1],k:m,files:[],mix:false}).map((w,i)=>i<8?w:Object.assign(w,{via:true}))}};
const luogo=id=>S.luoghi[id]?Object.assign(S.luoghi[id],{ev:(LUOGHI[id]||{ev:[]}).ev}):base(id);
const modifica=id=>S.luoghi[id]||(S.luoghi[id]=base(id));
const tuttiLuoghi=()=>[...Object.keys(LUOGHI),...S.miei];
if(!tuttiLuoghi().includes(S.loc))S.loc='taverna';

/* ---------- audio ---------- */
let ac,master,bus={},rev,playing=false,timer,amb=null,globs={};
function gain(v,dest){const g=ac.createGain();g.gain.value=v;if(dest)g.connect(dest);return g}
function ramp(p,v,t=.4){p.cancelScheduledValues(ac.currentTime);p.setValueAtTime(p.value,ac.currentTime);p.linearRampToValueAtTime(v,ac.currentTime+t)}
function init(){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);
  master=gain(S.vol,comp);
  bus.base=gain(playing?1:0,master);bus.music=gain(1,bus.base);bus.duck=gain(1,bus.music);bus.loc=gain(1,bus.base);bus.glob=gain(1,bus.base);bus.sfx=gain(.9,master);
  const n=ac.sampleRate*3,ir=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
  rev=ac.createConvolver();rev.buffer=ir;rev.connect(gain(.5,master));
  loadSfx();
  balance();
}
/* ---------- campioni registrati (eco/) ---------- */
const COUNT={"spada": 10, "fendente": 8, "scudo": 8, "pugno": 5, "freccia": 1, "esplosione": 2, "crollo": 1, "corno": 1, "fuoco": 5, "fulmine": 4, "gelo": 3, "oscura": 3, "magia": 5, "cura": 3, "teletrasporto": 2, "ferito": 6, "mferito": 5, "mostro": 6, "drago": 4, "lupo": 1, "urlo": 2, "tuono": 1, "porta": 4, "ferro": 1, "monete": 3, "campana": 2, "passo": 8, "stoviglie": 6, "catena": 3, "legno": 3, "cane": 2, "martello": 4, "rutto": 2, "melma": 4, "sassi": 3, "serratura": 3, "tonfo": 2, "casse": 3, "insetti": 3, "vele": 3, "campanella": 2, "pentole": 3};
const BEDS={"pioggia": 45.0, "vento": 50.0, "notte": 40.0, "uccelli": 60.0, "onde": 55.0, "fiume": 40.0, "temporale": 90.0, "fuoco": 27.2635, "folla": 25.384, "gocce": 18.0631, "sotterraneo": 88.0};
const raw={},buf={},lastPick={};
const pack=fetch(BASE+'sfx.json').then(r=>r.json()).catch(()=>({}));
for(const n in COUNT)for(let i=1;i<=COUNT[n];i++)raw[n+i]=pack.then(p=>p[n+i]&&Uint8Array.from(atob(p[n+i]),c=>c.charCodeAt(0)).buffer);
const decode=a=>new Promise((ok,no)=>ac.decodeAudioData(a,ok,no));
/* suoni aggiunti (nuovi.json): [nome, inizio utile in secondi, volume] */
const NUOVI={"spada":[["ATTACK_SWORD_SLASH_01",0,0.45],["ATTACK_SWORD_SLASH_02",0.01,0.4],["ATTACK_SWORD_SLASH_03",0.01,0.35],["ATTACK_SWORD_SLASH_04",0.01,0.3],["ATTACK_SWORD_SLASH_05",0.06,0.36],["ATTACK_SWORD_HIT_02",0.01,0.98]],"fendente":[["ATTACK_DAGGER_SLASH_01",0.09,1.26],["ATTACK_DAGGER_HIT_01",0,1.02],["ATTACK_DAGGER_HIT_02",0,0.95],["CORE_WHOOSH_01",0.26,0.68],["CORE_WHOOSH_02",0.1,0.46],["CORE_WHOOSH_03",0.01,0.76]],"scudo":[["DAGGERHEART_ARMOR_USE_01",0,0.65],["DAGGERHEART_ARMOR_USE_02",0,0.43],["DAGGERHEART_ARMOR_USE_03",0,0.49],["DAGGERHEART_ARMOR_USE_04",0,0.66],["DAGGERHEART_ARMOR_USE_05",0,0.44]],"freccia":[["ATTACK_BOW_FIRE_01",0.01,0.62],["ATTACK_BOW_FIRE_02",0.41,0.95],["ATTACK_BOW_FIRE_03",0,0.49],["ATTACK_BOW_FIRE_04",0.18,0.77],["ATTACK_BOW_HIT_01",0.01,0.82],["ATTACK_BOW_HIT_02",0.01,1.0]],"pugno":[["CORE_HIT_01",0.72,0.33],["CORE_HIT_02",0.01,0.64],["CORE_HIT_04",0,0.52],["CORE_HIT_05",0,0.59],["ATTACK_BLUDGEON_HIT_01",0.01,0.68],["ATTACK_SLAM_02",0.18,1.0]],"mancato":[["CORE_MISS_01",0.01,0.49],["CORE_MISS_03",0.32,0.32],["CORE_MISS_04",0.07,0.9],["CORE_MISS_MAGIC_01",0,1.82],["CORE_MISS_RANGED_01",0.24,0.77],["CORE_MISS_RANGED_02",0.06,0.99]],"ferito":[["CORE_PAIN_MASCULINE_01",0.02,0.57],["CORE_PAIN_MASCULINE_03",0.1,1.7],["CORE_PAIN_MASCULINE_04",0.09,1.1],["CORE_PAIN_FEMININE_01",0.01,3.07],["CORE_PAIN_FEMININE_02",0,0.39],["CORE_PAIN_FEMININE_05",0,0.66]],"urlo":[["CORE_DEATH_MASCULINE_01",0.01,1.25],["CORE_DEATH_MASCULINE_02",0,1.06],["CORE_DEATH_MASCULINE_03",0,1.48],["CORE_DEATH_FEMININE_01",0.01,1.23],["CORE_DEATH_FEMININE_02",0,1.24],["CORE_DEATH_FEMININE_03",0,2.14]],"fuoco":[["SPELL_FIRE_01",0.01,0.43],["SPELL_FIRE_02",0.01,0.37],["SPELL_FIRE_03",0.01,0.55],["SPELL_FIRE_04",0.01,0.45],["SPELL_FIRE_05",0.03,0.42]],"fulmine":[["SPELL_LIGHTNING_01",0,0.76],["SPELL_LIGHTNING_02",0,0.85],["SPELL_LIGHTNING_03",0,0.49],["SPELL_LIGHTNING_04",0,0.52],["SPELL_LIGHTNING_05",0,0.56]],"gelo":[["SPELL_ICE_01",0.01,0.82],["SPELL_ICE_02",0,1.1],["SPELL_ICE_03",0,1.93],["SPELL_ICE_04",0.01,1.36],["SPELL_ICE_05",0.01,1.3]],"acido":[["SPELL_ACID_01",0,1.54],["SPELL_ACID_02",0.01,1.26],["SPELL_ACID_03",0.03,0.98],["SPELL_ACID_04",0,1.32],["SPELL_ACID_05",0,1.05]],"magia":[["CORE_HIT_MAGIC_01",0,0.35],["CORE_HIT_MAGIC_02",0,0.36],["CORE_HIT_MAGIC_03",0,0.42],["CORE_HIT_MAGIC_04",0,0.44],["SPELL_PSYCHIC_01",0.01,0.51],["SPELL_PSYCHIC_02",0,1.45]],"oscura":[["SPELL_VOID_02",0,0.4],["SPELL_VOID_03",0.01,1.17],["SPELL_VOID_05",0.01,0.63],["SPELL_TOLL_THE_DEAD_01",0,0.81],["SPELL_TOLL_THE_DEAD_03",0,1.09]],"cura":[["SPELL_HEAL_01",0.12,0.74],["SPELL_HEAL_02",0,0.76],["SPELL_HEAL_03",0.01,0.71],["SPELL_HEAL_04",0.01,0.79],["SPELL_HEAL_05",0,0.95]],"mostro":[["MONSTER_BEAST_01",0.01,1.69],["MONSTER_BEAST_02",0.01,1.73],["MONSTER_BEAST_03",0.01,1.5],["MONSTER_BEAST_04",0.01,1.73]],"mferito":[["CORE_MONSTER_PAIN_01",0.02,1.47],["CORE_MONSTER_PAIN_02",0.01,1.12],["CORE_MONSTER_PAIN_03",0.08,1.47],["CORE_MONSTER_PAIN_04",0.03,1.33],["CORE_MONSTER_DEATH_01",0.01,1.11],["CORE_MONSTER_DEATH_02",0.01,0.95]],"drago":[["MONSTER_DRAGON_01",0.02,1.32],["MONSTER_DRAGON_02",0,1.7],["MONSTER_DRAGON_03",0,1.83],["MONSTER_DRAGON_04",0,2.16],["MONSTER_DRAGON_05",0,1.62]],"lupo":[["MONSTER_WOLF_01",0,1.66],["MONSTER_WOLF_02",0,1.86],["MONSTER_WOLF_04",0,2.0]],"orso":[["MONSTER_BEAR_01",0.06,2.12],["MONSTER_BEAR_02",0,2.32],["MONSTER_BEAR_03",0,2.14],["MONSTER_BEAR_04",0,2.06]],"ragno":[["MONSTER_SPIDER_01",0.09,2.2],["MONSTER_SPIDER_02",0.01,2.87],["MONSTER_SPIDER_03",0.05,2.32],["MONSTER_SPIDER_04",0,2.0],["MONSTER_SPIDER_05",0.06,3.03]],"sciame":[["MONSTER_INSECT_01",0.01,3.13],["MONSTER_INSECT_02",0,2.87],["MONSTER_INSECT_03",0,2.37],["MONSTER_INSECT_04",0.02,4],["MONSTER_INSECT_05",0.04,3.03]],"rettile":[["MONSTER_REPTILE_01",0.02,2.76],["MONSTER_REPTILE_02",0,1.82],["MONSTER_REPTILE_03",0.01,1.63],["MONSTER_REPTILE_04",0,1.96],["MONSTER_REPTILE_05",0,2.83]],"goblin":[["MONSTER_GOBLIN_01",0,1.82],["MONSTER_GOBLIN_02",0,2.25],["MONSTER_GOBLIN_03",0,1.5],["MONSTER_GOBLIN_04",0,1.39]],"orco":[["MONSTER_ORC_01",0,2.2],["MONSTER_ORC_02",0,1.3],["MONSTER_ORC_03",0,1.43],["MONSTER_ORC_04",0,1.54],["MONSTER_ORC_05",0,1.19]],"bandito":[["MONSTER_HUMANOID_01",0.07,1.29],["MONSTER_HUMANOID_02",0,1.73],["MONSTER_HUMANOID_03",0,1.41],["MONSTER_HUMANOID_04",0,2.1],["MONSTER_HUMANOID_05",0,1.63]],"gigante":[["MONSTER_GIANT_01",0,1.08],["MONSTER_GIANT_02",0,1.68],["MONSTER_GIANT_03",0,1.49],["MONSTER_GIANT_04",0,1.0],["MONSTER_GIANT_05",0,1.36],["MONSTER_GIANT_06",0,2.2]],"licantropo":[["MONSTER_LYCANTHROPE_01",0,1.85],["MONSTER_LYCANTHROPE_02",0.04,1.93],["MONSTER_LYCANTHROPE_03",0,1.35]],"pianta":[["MONSTER_PLANT_01",0.11,2.51],["MONSTER_PLANT_02",0.24,3.16],["MONSTER_PLANT_03",0.01,3.49],["MONSTER_PLANT_04",0,4]],"costrutto":[["MONSTER_CONSTRUCT_01",0.01,1.76],["MONSTER_CONSTRUCT_02",0.01,2.06],["MONSTER_CONSTRUCT_03",0,2.27],["MONSTER_CONSTRUCT_04",0,2.3],["MONSTER_CONSTRUCT_05",0.04,2.51]],"elementale":[["MONSTER_ELEMENTAL_air_01",0,1.69],["MONSTER_ELEMENTAL_earth_01",0,1.39],["MONSTER_ELEMENTAL_earth_03",0,1.48],["MONSTER_ELEMENTAL_fire_01",0,1.38],["MONSTER_ELEMENTAL_fire_02",0,1.47],["MONSTER_ELEMENTAL_water_01",0,2.12]],"morso":[["ATTACK_BITE_01",0.17,0.85],["ATTACK_BITE_02",0.07,1.07],["ATTACK_BITE_03",0.16,1.47],["ATTACK_BITE_04",0.02,1.02],["ATTACK_BITE_05",0.01,0.57],["ATTACK_BITE_06",0.15,0.71]],"artigli":[["ATTACK_CLAW_01",0.02,0.41],["ATTACK_CLAW_02",0.04,0.38],["ATTACK_CLAW_03",0.1,0.44],["ATTACK_CLAW_04",0.09,0.39]],"tentacoli":[["ATTACK_TENTACLE_01",0.03,1.25],["ATTACK_TENTACLE_02",0.03,1.36],["ATTACK_TENTACLE_03",0.02,0.79],["ATTACK_TENTACLE_04",0.03,1.58]],"scheletro":[["MONSTER_SKELETON_01",0,2.27],["MONSTER_SKELETON_02",0,1.86],["MONSTER_SKELETON_03",0,2.14],["MONSTER_SKELETON_04",0,2.87],["MONSTER_SKELETON_05",0,2.91],["MONSTER_SKELETON_06",0,3.09]],"zombi":[["MONSTER_ZOMBIE_01",0,2.08],["MONSTER_ZOMBIE_02",0,1.41],["MONSTER_ZOMBIE_03",0,1.1],["MONSTER_ZOMBIE_04",0,1.62],["MONSTER_ZOMBIE_05",0,1.62]],"fantasma":[["MONSTER_GHOST_01",0,1.02],["MONSTER_GHOST_02",0,1.37],["MONSTER_GHOST_03",0,1.34],["MONSTER_GHOST_04",0,1.47],["MONSTER_GHOST_05",0,1.65]],"demone":[["MONSTER_DEMON_01",0,1.79],["MONSTER_DEMON_02",0,1.68],["MONSTER_DEMON_03",0,1.44],["MONSTER_DEMON_04",0,1.51],["MONSTER_FIEND_INTELLIGENT_01",0,1.34],["MONSTER_FIEND_INTELLIGENT_02",0,1.18]],"inizio":[["COMBAT_START_01",0.04,1.08],["COMBAT_START_02",0.01,0.88]],"vittoria":[["COMBAT_END_01",0.01,1.02],["COMBAT_END_02",0.01,1.02]],"critico":[["ROLL_CRIT_01",0,1.21],["ROLL_CRIT_02",0,0.86],["ROLL_CRIT_03",0,1.15],["ROLL_CRIT_04",0,1.15],["ROLL_CRIT_05",0,1.28]],"disastro":[["ROLL_FUMBLE_01",0,1.01],["ROLL_FUMBLE_02",0,0.96],["ROLL_FUMBLE_03",0,1.14],["ROLL_FUMBLE_04",0,1.21],["ROLL_FUMBLE_05",0,1.09]],"successo":[["DAGGERHEART_SUCCESS_01",0,0.45],["DAGGERHEART_SUCCESS_02",0,0.45],["DAGGERHEART_SUCCESS_03",0,0.52],["DAGGERHEART_SUCCESS_04",0,0.42],["DAGGERHEART_SUCCESS_05",0,0.67]],"fallimento":[["DAGGERHEART_FAIL_01",0.02,0.84],["DAGGERHEART_FAIL_02",0,0.82],["DAGGERHEART_FAIL_03",0,0.85],["DAGGERHEART_FAIL_04",0,0.87],["DAGGERHEART_FAIL_05",0,0.65]],"paura":[["DAGGERHEART_FEAR_USE_LARGE_11",0.01,0.8],["DAGGERHEART_FEAR_USE_LARGE_12",0.01,0.65],["DAGGERHEART_FEAR_USE_LARGE_13",0.03,0.86],["DAGGERHEART_FEAR_USE_MED_06",0.03,1.69],["DAGGERHEART_FEAR_USE_MED_07",0.03,1.47],["DAGGERHEART_FEAR_USE_MED_08",0.09,1.63]],"speranza":[["DAGGERHEART_HOPE_01",0,2.73],["DAGGERHEART_HOPE_02",0,2.91],["DAGGERHEART_HOPE_03",0,4],["DAGGERHEART_HOPE_05",0,1.74],["DAGGERHEART_HOPE_06",0,2.08]],"livello":[["LEVEL_UP_01",0,0.66]],"cavallo":[["MONSTER_HORSE_01",0,1.52],["MONSTER_HORSE_02",0,1.41],["MONSTER_HORSE_03",0,1.32],["MONSTER_HORSE_04",0,1.43]]};
const nuovi={},pacco2=fetch(BASE+'nuovi.json').then(r=>r.json()).catch(()=>({}));
function nuovo(n){return nuovi[n]||(nuovi[n]=pacco2.then(p=>p[n]&&decode(Uint8Array.from(atob(p[n]),c=>c.charCodeAt(0)).buffer)).catch(()=>null))}
async function suonaNuovo([n,da,g],dest){
  const b=await nuovo(n);if(!b){$('msg').textContent='Alcuni suoni non si sono caricati: ricarica la pagina';return}
  const s=ac.createBufferSource(),v=gain(g,dest);s.buffer=b;s.connect(v);v.connect(gain(.08,rev));s.start(0,da);
}
function loadSfx(){for(const k in raw)buf[k]=raw[k].then(a=>a&&decode(a)).catch(()=>null)}
/* suona una variante a caso, mai la stessa due volte di fila */
async function hit(dest,name,{v=1,rate=1,wet=.12,delay=0}={}){
  const n=COUNT[name];let i=1+Math.random()*n|0;if(n>1&&i===lastPick[name])i=i%n+1;lastPick[name]=i;
  const t=ac.currentTime+delay,b=await buf[name+i];if(!b){$('msg').textContent='Alcuni suoni non si sono caricati: ricarica la pagina';return}
  const s=ac.createBufferSource(),g=gain(v,dest);s.buffer=b;s.playbackRate.value=rate*rnd(.96,1.04);s.connect(g);g.connect(gain(wet,rev));s.start(Math.max(t,ac.currentTime));
}
/* ambiente continuo: il file contiene un margine di 0,3 s prima e dopo il punto di giunzione */
function bed(dest,name,v=1){
  let s,dead=false;
  fetch(`${BASE}amb_${name}.mp3`).then(r=>r.arrayBuffer()).then(decode).then(b=>{
    if(dead)return;s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.3;s.loopEnd=.3+BEDS[name];
    const g=gain(0,dest);s.connect(g);ramp(g.gain,v,1.5);s.start(0,.3+Math.random()*BEDS[name]*.9);
  }).catch(()=>{});
  return{stop(){dead=true;s?.stop()}};
}
/* suoni caricati dal gestore: varianti a caso, volume uniformato */
const mieiBuf={},ultimo={};
const fileDi=id=>tracks.find(t=>t.id===id);
function mioBuffer(id){
  return mieiBuf[id]||(mieiBuf[id]=(async()=>{const f=fileDi(id);if(!f)return null;
    const b=await decode(await f.blob.arrayBuffer()),d=b.getChannelData(0),n=Math.floor(b.sampleRate*.05);let max=0;
    for(let i=0;i+n<=d.length;i+=n){let q=0;for(let j=0;j<n;j++)q+=d[i+j]*d[i+j];max=Math.max(max,q/n)}
    return{b,v:Math.min(4,.26/Math.max(Math.sqrt(max),.01))}})().catch(()=>null));
}
async function suonaMio(id,dest,v=1){
  const m=await mioBuffer(id);if(!m){$('msg').textContent='Un suono non si apre su questo dispositivo: usa un MP3 o ricaricalo.';return}
  const s=ac.createBufferSource();s.buffer=m.b;s.connect(gain(v*m.v,dest));s.start();
}
/* strato continuo: 'folla' = incluso, numero = file del gestore */
function strato(dest,n,v){
  if(typeof n==='string')return bed(dest,n,v);
  const f=fileDi(n);if(!f)return{stop(){}};
  const u=URL.createObjectURL(f.blob),el=new Audio(u);el.loop=true;ac.createMediaElementSource(el).connect(gain(v*.7,dest));el.play().catch(()=>{});
  return{stop(){el.pause();URL.revokeObjectURL(u)}};
}
const stopAll=c=>{c.nodes.forEach(n=>n.stop());c.g.disconnect()};
function setAmb(){
  if(!ac)return;const old=amb,L=luogo(S.loc),g=gain(0,bus.loc),lp=ac.createBiquadFilter();lp.frequency.value=16000;lp.connect(g);
  const ev=L.ev.map(([n,p,v,rate=1,wet=.12])=>[p,d=>hit(d,n,{v,rate,wet})]);
  if(L.auto)L.mondo.filter(w=>!w.via&&!w.strato&&!w.continuo).forEach(w=>ev.push([.035,d=>suonaTasto(w,d,.35)]));
  amb={g,lp,ev,nodes:L.amb.map(([n,v])=>strato(lp,n,v))};ramp(g.gain,1,3);
  if(old){ramp(old.g.gain,0,3);setTimeout(()=>stopAll(old),3300)}
}
const GA={
 pioggia:[[['pioggia',1]],[]],vento:[[['vento',1]],[]],fuoco:[[['fuoco',1.3]],[]],notte:[[['notte',1]],[]],fiume:[[['fiume',1]],[]],
 temporale:[[['temporale',1.2],['pioggia',.6]],[[.05,g=>hit(g,'tuono',{v:.8})]]],
 battaglia:[[['folla',.8]],[[1.6,g=>hit(g,'spada',{v:rnd(.1,.35),wet:.5})],[.4,g=>hit(g,'scudo',{v:rnd(.1,.3),wet:.5})],[.3,g=>hit(g,'ferito',{v:rnd(.08,.25),wet:.5})]]]
};
function setGlob(){
  if(!ac)return;
  for(const k in GA){
    const lvl=S.glob[k];let c=globs[k];
    if(lvl!==undefined&&playing){
      if(!c){const g=gain(0,bus.glob);c=globs[k]={g,ev:GA[k][1],nodes:GA[k][0].map(b=>bed(g,...b))}}
      ramp(c.g.gain,lvl,1.2);
    }else if(c){delete globs[k];ramp(c.g.gain,0,1.5);setTimeout(()=>stopAll(c),1700)}
  }
}
/* effetti composti; gli altri suonano una variante singola */
const fx={
 spada(d){hit(d,'spada',{wet:.2});hit(d,'spada',{v:.8,delay:rnd(.28,.4),wet:.2});if(Math.random()<.6)hit(d,'spada',{v:.9,delay:rnd(.6,.8),wet:.2})},
 fendente(d){hit(d,'fendente');hit(d,'pugno',{v:.45,delay:.12})},
 freccia(d){hit(d,'freccia');hit(d,'pugno',{v:.6,rate:1.5,delay:.35})},
 fuoco(d){hit(d,'fuoco',{v:1.2,wet:.3});hit(d,'esplosione',{v:.6,delay:.45,wet:.3})},
 drago(d){hit(d,'drago',{v:1.2,rate:.55,wet:.6});hit(d,'mostro',{v:.6,rate:.45,wet:.6})},
 lupo(d){hit(d,'lupo',{wet:.5})},
 passi(d){for(let i=0;i<7;i++)hit(d,'passo',{v:i%2?.9:1.1,delay:i*.45})}
};
Object.assign(fx,{
 nave(d){hit(d,'legno',{rate:.5,wet:.4});hit(d,'legno',{rate:.42,delay:.7,wet:.4})},
 ancora(d){for(let i=0;i<9;i++)hit(d,'catena',{rate:.55,v:1.2,delay:i*.16,wet:.3});hit(d,'tonfo',{rate:.6,v:1.3,delay:1.6})},
 stoviglie(d){hit(d,'stoviglie',{v:2.2});hit(d,'stoviglie',{v:1.8,delay:.12})},
 catena(d){for(let i=0;i<3;i++)hit(d,'catena',{v:2,rate:.8,delay:i*.3,wet:.5})},
 martello(d){for(let i=0;i<3;i++)hit(d,'martello',{delay:i*.55,wet:.25})},
 vele(d){hit(d,'vele',{rate:.6,v:1.3});hit(d,'vele',{rate:.5,v:1.3,delay:.5})}
});
/* un tasto con suoni associati: {files, mix, k} */
function suonaTasto(t,dest,v=1){
  const mio=t.files?.filter(fileDi)||[],incl=t.k&&(t.mix||!mio.length);
  const extra=incl?NUOVI[t.k]||[]:[],orig=incl&&(COUNT[t.k]||fx[t.k])?1:0;
  const tot=mio.length+extra.length+orig;if(!tot)return false;
  let i=Math.random()*tot|0;const c=t.id??t.k;if(tot>1&&i===ultimo[c])i=(i+1)%tot;ultimo[c]=i;
  if(i<mio.length){suonaMio(mio[i],dest,v);return true}
  const g=v===1?dest:gain(v,dest);
  if(i<mio.length+extra.length)suonaNuovo(extra[i-mio.length],g);
  else fx[t.k]?fx[t.k](g):hit(g,t.k,{wet:.15});
  return true;
}
/* suoni continui accesi dai tasti del Mondo */
const accesi=new Map();
function spegni(id){const a=accesi.get(id);if(!a)return;accesi.delete(id);ramp(a.g.gain,0,1);setTimeout(()=>{a.n.stop();a.g.disconnect()},1200)}
function spegniMondo(){[...accesi.keys()].forEach(spegni)}
async function playMondo(w){
  if(!ac)init();await ac.resume();
  if(w.strato||w.continuo){
    if(accesi.has(w.id))spegni(w.id);
    else{const mio=(w.files||[]).filter(fileDi),n=mio.length?pick(mio):w.strato;
      if(!n){$('msg').textContent='«'+w.nome+'» non ha ancora suoni: tocca Personalizza e aggiungili.';return}
      const g=gain(0,bus.sfx);accesi.set(w.id,{g,n:strato(g,n,1)});ramp(g.gain,1,1.5)}
    draw();mini();return;
  }
  $('msg').textContent=suonaTasto(w,bus.sfx)?'':'«'+w.nome+'» non ha ancora suoni: tocca Personalizza e aggiungili.';
}
async function playSfx(k){
  if(!ac)init();await ac.resume();
  ramp(bus.duck.gain,.55,.1);clearTimeout(playSfx.t);playSfx.t=setTimeout(()=>ramp(bus.duck.gain,1,1),1200);
  suonaTasto(Object.assign({k},S.fx[k]),bus.sfx);
}
let lastEv=0;
function tick(){
  const now=ac.currentTime;
  const dt=Math.min(now-lastEv,.5);lastEv=now;
  if(amb){
    amb.lp.frequency.setTargetAtTime(S.mood<0?16000*Math.pow(10,S.mood):16000,now,.5);
    const k=.6+S.int*(S.sit==='action'?2:S.sit==='suspense'?.4:1);
    for(const[p,f]of amb.ev)if(Math.random()<p*k*dt)f(amb.lp);
  }
  for(const g in globs)for(const[p,f]of globs[g].ev)if(Math.random()<p*dt)f(globs[g].g);
}
async function toggle(){
  if(!ac)init();
  if(playing){stopKeys();playing=false;clearInterval(timer);cur?.el.pause();spegniMondo();ramp(bus.base.gain,0,.1);await new Promise(r=>setTimeout(r,150));if(!playing)await ac.suspend();draw()}
  else{await ac.resume();playing=true;ramp(bus.base.gain,1,.3);if(!amb)setAmb();setGlob();lastEv=ac.currentTime;timer=setInterval(tick,60);cur?.el.play();chooseTrack();try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(e){}}
  $('play').textContent=playing?'⏸ Pausa':'▶ Avvia';$('play').classList.toggle('on',playing);mini();
}
function balance(){
  if(!ac)return;const[m,l,g]=S.bal;
  ramp(bus.music.gain,Math.min(m*2.5,1.5)*(.45+.75*S.int));ramp(bus.loc.gain,Math.min(l*2.8,1.6));ramp(bus.glob.gain,Math.min(g*3,1.6));
}

/* ---------- brani personali ---------- */
let tracks=[],db,cur=null,history=[];
const idb=(mode,fn)=>new Promise((res,rej)=>{const tx=db.transaction('t',mode),r=fn(tx.objectStore('t'));tx.oncomplete=()=>res(r.result);tx.onerror=()=>rej(tx.error)});
try{const r=indexedDB.open('cantastorie',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=async()=>{db=r.result;tracks=await idb('readonly',s=>s.getAll());drawTracks();chooseTrack();draw()}}catch(e){}
/* musiche incluse: luoghi, situazione, intensità, umore */
const MUS=[['casolare',['taverna','citta'],'relaxed',.4,.2],['paese',['citta','taverna'],'relaxed',.6,.8],['bosco',['foresta','mare'],'relaxed',.4,.1],['natura',['foresta','mare'],'relaxed',.4,.7],['antico',['caverna','dungeon'],'relaxed',.3,-.3],
['mistero',null,'suspense',.6,-.4],['antico',null,'suspense',.3,0],['duello',null,'action',.3,.3],['mischia',null,'action',.55,0],['boss',null,'action',.9,-.5]]
.map(([n,locs,sit,int,mood])=>({id:'app:'+n,url:`${BASE}mus_${n}.mp3`,locs,sit,int,mood}));
const available=()=>{const own=matching();return own.length||!S.appMusic?own:MUS.filter(t=>t.sit===S.sit&&(!t.locs||t.locs.includes(luogo(S.loc).simile)))};
const matching=()=>tracks.filter(t=>t.loc===S.loc&&t.sit===S.sit);
function chooseTrack(force){
  if(!ac||!playing||[...live.values()].some(p=>p.music))return;
  const list=available();
  if(!list.length){stopTrack();return}
  const score=t=>Math.abs(t.mood-S.mood)/2+Math.abs(t.int-S.int)+(history.includes(t.id)?.15:0)+(force&&cur&&t.id===cur.id?5:0);
  const best=[...list].sort((a,b)=>score(a)-score(b))[0];
  if(cur&&list.some(t=>t.id===cur.id)&&!force){
    const c=list.find(t=>t.id===cur.id),dist=t=>Math.abs(t.mood-S.mood)/2+Math.abs(t.int-S.int);
    if(dist(c)-dist(best)<.2)return;
  }
  if(cur&&best.id===cur.id){if(force){cur.el.currentTime=0;cur.el.play()}return}
  stopTrack();
  const el=new Audio(best.url||URL.createObjectURL(best.blob)),g=gain(0,bus.duck);el.loop=list.length===1;el.onended=()=>chooseTrack(true);
  ac.createMediaElementSource(el).connect(g);el.play().catch(()=>{});ramp(g.gain,1,3);
  cur={id:best.id,el,g};history=[best.id,...history].slice(0,Math.max(0,list.length-1));
}
function stopTrack(){
  const o=cur;cur=null;if(!o)return;o.el.onended=null;ramp(o.g.gain,0,3);
  setTimeout(()=>{o.el.pause();URL.revokeObjectURL(o.el.src);o.g.disconnect()},3200);
}
$('file').onchange=async e=>{
  for(const f of e.target.files){
    const t={id:Date.now()+Math.random(),name:f.name,blob:f,loc:S.loc,sit:S.sit,int:S.int,mood:S.mood};
    tracks.push(t);try{await idb('readwrite',s=>s.put(t))}catch(err){$('msg').textContent='Brano non salvato: resterà solo fino alla chiusura'}
  }
  e.target.value='';drawTracks();chooseTrack();
};

/* ---------- tasti personalizzati ---------- */
S.keys=S.keys||[];
const live=new Map();let deleting=false;
function stopKey(id){const p=live.get(id);if(!p)return;live.delete(id);const end=()=>{p.el.pause();URL.revokeObjectURL(p.el.src);p.g.disconnect()};if(p.music&&ac.state==='running'){ramp(p.g.gain,0,2.5);setTimeout(end,2700)}else end();drawKeys()}
function stopKeys(){[...live.keys()].forEach(stopKey)}
async function pressKey(k){
  if(live.has(k.id)){stopKey(k.id);if(k.type==='music')chooseTrack();return}
  const t=tracks.find(x=>x.id===k.id);if(!t){$('kmsg').textContent='File non trovato su questo dispositivo: elimina il tasto e ricrealo.';$('kform').open=true;return}
  const music=k.type==='music';
  if(!playing&&music)await toggle();else{if(!ac)init();await ac.resume()}
  if(music){[...live].forEach(([id,p])=>p.music&&stopKey(id));stopTrack()}
  const el=new Audio(URL.createObjectURL(t.blob)),node=ac.createMediaElementSource(el);el.loop=music;
  const g=gain(music?0:1,music?bus.duck:bus.sfx);node.connect(g);if(music)ramp(g.gain,1,2);live.set(k.id,{el,g,music});mini();el.onended=()=>stopKey(k.id);el.play().catch(()=>stopKey(k.id));drawKeys();
}
async function openSpotify(){if(playing)await toggle();else{stopKeys();if(ac)await ac.suspend()}}
async function removeKey(k){
  stopKey(k.id);S.keys=S.keys.filter(x=>x!==k);tracks=tracks.filter(x=>x.id!==k.id);save();
  try{await idb('readwrite',s=>s.delete(k.id))}catch(e){}drawKeys();
}
function drawKeys(){
  const el=$('keys');el.innerHTML='';
  if(!S.keys.length)el.innerHTML='<span>Nessun tasto ancora: creane uno per la battaglia e uno per il viaggio.</span>';
  S.keys.forEach(k=>{
    const icon={fx:'💥',music:'🎵',spotify:'🟢'}[k.type];
    if(k.type==='spotify'&&!deleting){const a=document.createElement('a');a.href=k.url;a.target='_blank';a.rel='noopener';a.textContent=`${icon} ${k.name} · Spotify`;a.onclick=openSpotify;el.append(a)}
    else text(deleting?`✕ ${k.name}`:`${icon} ${k.name}`,live.has(k.id),()=>deleting?removeKey(k):pressKey(k),el);
  });
  $('kdel').textContent=deleting?'Fatto':'Elimina tasti';$('kdel').classList.toggle('on',deleting);$('kdel').hidden=!S.keys.length;
}
$('ktype').onchange=()=>{const sp=$('ktype').value==='spotify';$('kurl').hidden=!sp;$('kfile').hidden=sp};
$('kdel').onclick=()=>{deleting=!deleting;drawKeys()};
$('kadd').onclick=async()=>{
  const type=$('ktype').value,f=$('kfile').files[0],url=$('kurl').value.trim(),msg=m=>$('kmsg').textContent=m;
  if(type==='spotify'&&!/^https:\/\/open\.spotify\.com\//.test(url))return msg('Incolla un link che inizia con https://open.spotify.com/');
  if(type!=='spotify'&&!f)return msg('Scegli un file audio.');
  const k={id:Date.now()+Math.random(),type,name:$('kname').value.trim()||(f&&type!=='spotify'?f.name.replace(/\.[^.]+$/,''):'Playlist')};
  if(type==='spotify')k.url=url;
  else{const t={id:k.id,name:f.name,blob:f};tracks.push(t);try{await idb('readwrite',s=>s.put(t))}catch(e){msg('File non salvato: resterà solo fino alla chiusura.')}}
  S.keys.push(k);save();$('kname').value=$('kurl').value=$('kfile').value='';if(type==='spotify')msg('');drawKeys();
};

$('ktype').onchange();
/* ---------- interfaccia ---------- */
let editing=false,togliIn=null;
function btn(label,on,click,parent){const b=document.createElement('button');b.innerHTML=label;if(on)b.className='on';b.onclick=click;parent?.append(b);return b}
function text(label,on,click,parent){const b=btn('',on,click,parent);b.textContent=label;return b}
function setScene(p){setTimeout(mini);
  const locChanged=p.loc!==undefined&&p.loc!==S.loc;if(locChanged)spegniMondo();Object.assign(S,copia(p));if(!tuttiLuoghi().includes(S.loc))S.loc='taverna';save();draw();
  if(locChanged&&playing)setAmb();else if(locChanged&&amb){amb.nodes.forEach(n=>n.stop());amb.g.disconnect();amb=null}
  setGlob();balance();chooseTrack();
}
function list(el,arr,click){
  el.innerHTML='';
  arr.forEach((it,i)=>{const d=document.createElement('div');d.className='item';el.append(d);text(it.name,false,()=>click(it),d);
    btn('↑',false,()=>{if(i){[arr[i-1],arr[i]]=[arr[i],arr[i-1]];save();draw()}},d).ariaLabel='Sposta su';
    let armed=false;const x=btn('✕',false,()=>{if(!armed){armed=true;x.textContent='Elimina?';return}arr.splice(i,1);save();draw()},d);x.ariaLabel='Elimina'});
}
function drawTracks(){
  const el=$('tracks');el.innerHTML='';
  matching().forEach(t=>{const d=document.createElement('div');d.className='item';el.append(d);const s=document.createElement('span');s.textContent=t.name;s.style.overflowWrap='anywhere';d.append(s);
    btn('✕',false,async()=>{tracks=tracks.filter(x=>x!==t);try{await idb('readwrite',s=>s.delete(t.id))}catch(e){}if(cur?.id===t.id)stopTrack();drawTracks();chooseTrack()},d).ariaLabel='Elimina brano'});
}
function tessera(ic,nome,cl,click,parent){const b=document.createElement('button');b.type='button';b.className=cl;const i=document.createElement('b');i.textContent=ic;b.append(i,nome);b.onclick=click;parent.append(b);return b}
function gruppo(titolo,colore){const box=document.createElement('div');box.className='gr';box.style.setProperty('--c',colore);const h=document.createElement('h3');h.textContent=titolo;const d=document.createElement('div');d.className='grid';box.append(h,d);$('sfx').append(box);return d}
const piu=(d,titolo,click)=>{const b=text('+',false,click,d.parentNode);b.className='piu';b.type='button';b.ariaLabel='Aggiungi un tasto a '+titolo};
const info=k=>[S.fx[k]?.ic||SFX[k]?.[0]||'🔊',S.fx[k]?.nome||SFX[k]?.[1]||'Nuovo suono'];
/* il − accende sulla scheda le ✕: il tasto toccato torna dietro il + */
const meno=(d,titolo,scheda)=>{const on=togliIn===scheda,b=text(on?'✓':'−',on,()=>{togliIn=on?null:scheda;draw()},d.parentNode);b.className='meno'+(on?' on':'');b.type='button';b.ariaLabel=on?'Fine: smetti di togliere':'Togli tasti da '+titolo;if(on)d.parentNode.classList.add('togli')};
const tuttiDi=g=>[...GROUPS[g],...Object.keys(S.extra).filter(k=>S.extra[k]===g)];
function draw(){
  const w=$('wheel');w.querySelectorAll('button').forEach(b=>b.remove());
  const locs=tuttiLuoghi().filter(k=>editing||S.vis.loc.includes(k)),n=locs.length;w.classList.toggle('griglia',n>12);
  const lato=Math.min(26,72*Math.sin(Math.PI/Math.max(n,3))*.93);
  locs.forEach((k,i)=>{const a=i/n*2*Math.PI-Math.PI/2,L=luogo(k);
    const b=tessera(L.ic,L.nome,(S.loc===k?'on':'')+(S.vis.loc.includes(k)?'':' nascosto'),()=>{if(S.loc!==k)setScene({loc:k});if(editing)apriLuogo(k)},w);
    b.style.width=lato+'%';b.style.left=50+36*Math.cos(a)+'%';b.style.top=50+36*Math.sin(a)+'%'});
  $('mus').textContent=S.appMusic?'🎵 Musica sì':'🎵 Musica no';$('mus').classList.toggle('on',S.appMusic);
  $('now').textContent=luogo(S.loc).nome;
  $('sit').innerHTML='';for(const k in SIT)text(SIT[k],S.sit===k,()=>setScene({sit:k}),$('sit'));
  $('sfx').innerHTML='';
  const COL={Combattimento:'#a9402a',Incantesimi:'#7a4a8a',Creature:'#4c7630','Momenti di gioco':'#8a6116'};
  for(const gr in GROUPS){
    const d=gruppo(gr,COL[gr]);piu(d,gr,()=>{togliIn=null;draw();apriAggiungi(gr)});meno(d,gr,gr);
    for(const k of S.vis.plancia[gr])tessera(...info(k),'',()=>{if(togliIn===gr){const r=S.vis.plancia[gr];r.splice(r.indexOf(k),1);save();draw()}else if(editing)apriEffetto(k,gr);else playSfx(k)},d);
  }
  const L=luogo(S.loc),d=gruppo('Mondo · '+L.nome,'#1b6665');
  piu(d,'Mondo',()=>{togliIn=null;draw();apriAggiungiMondo(S.loc)});meno(d,'Mondo','Mondo');
  L.mondo.forEach((w,i)=>{if(!w.via)tessera(w.ic,w.nome,(accesi.has(w.id)?'on':'')+(w.strato||w.continuo?' continuo':''),()=>{if(togliIn==='Mondo'){spegni(w.id);modifica(S.loc).mondo[i].via=true;save();draw();mini()}else if(editing)apriMondo(S.loc,i);else playMondo(w)},d)});
  if(!L.mondo.some(w=>!w.via)){const p=document.createElement('p');p.textContent='Nessun suono: tocca + per aggiungerli.';d.append(p)}
  $('glob').innerHTML='';for(const k in GLOB){const d=document.createElement('div');d.className='glob';$('glob').append(d);
    const on=S.glob[k]!==undefined;
    text(GLOB[k],on,()=>{on?delete S.glob[k]:S.glob[k]=.6;save();setGlob();draw()},d);
    const r=document.createElement('input');r.type='range';r.min=0;r.max=100;r.value=(S.glob[k]??.6)*100;r.disabled=!on;r.ariaLabel='Livello '+GLOB[k];r.oninput=()=>{S.glob[k]=r.value/100;save();setGlob()};d.append(r)}
  $('int').value=S.int*100;$('mood').value=S.mood*100;$('vol').value=S.vol*100;
  list($('scenes'),S.scenes,s=>setScene(s.state));
  list($('presets'),S.presets,p=>{S.vis=Object.assign({},S.vis,copia(p.vis));save();if(!S.vis.loc.includes(S.loc))setScene({loc:S.vis.loc.find(x=>tuttiLuoghi().includes(x))||'taverna'});else draw()});
  $('edit').textContent=editing?'✓ Fine':'✏️ Personalizza';$('edit').classList.toggle('on',editing);$('guida').hidden=!editing;root.classList.toggle('modifica',editing);
  const[m,l,g]=S.bal;$('dot').setAttribute('cx',150*m+30*l+270*g);$('dot').setAttribute('cy',30*m+215*(l+g));
  drawTracks();
}
$('play').onclick=toggle;
$('mus').onclick=()=>{S.appMusic=!S.appMusic;save();draw();chooseTrack()};
$('vol').oninput=e=>{S.vol=e.target.value/100;if(ac)ramp(master.gain,S.vol,.1);save()};
for(const k of['int','mood']){$(k).oninput=e=>{S[k]=e.target.value/100;balance();save()};$(k).onchange=()=>chooseTrack()}
function tri(e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('tri').getScreenCTM().inverse());
  let m=(215-p.y)/185,g=(p.x-30-120*m)/240,l=1-m-g;
  const v=[m,l,g].map(x=>Math.max(0,x)),s=v[0]+v[1]+v[2]||1;S.bal=v.map(x=>x/s);
  $('dot').setAttribute('cx',150*S.bal[0]+30*S.bal[1]+270*S.bal[2]);$('dot').setAttribute('cy',30*S.bal[0]+215*(1-S.bal[0]));balance();save();
}
$('tri').onpointerdown=e=>{$('tri').setPointerCapture(e.pointerId);tri(e)};
$('tri').onpointermove=e=>{if(e.buttons)tri(e)};
$('ssave').onclick=()=>{const{loc,sit,int,mood,glob,bal}=S;S.scenes.push({name:$('sname').value.trim()||`${luogo(loc).nome} · ${SIT[sit]}`,state:JSON.parse(JSON.stringify({loc,sit,int,mood,glob,bal}))});$('sname').value='';save();draw()};
$('psave').onclick=()=>{S.presets.push({name:$('pname').value.trim()||'Preset '+(S.presets.length+1),vis:JSON.parse(JSON.stringify(S.vis))});$('pname').value='';save();draw()};
$('edit').onclick=()=>{editing=!editing;togliIn=null;draw()};
$('nuovoluogo').onclick=()=>{const id='l'+nuovoId();S.miei.push(id);S.luoghi[id]=base(id);S.vis.loc.push(id);editing=true;setScene({loc:id});apriLuogo(id)};

/* ---------- finestre di modifica ---------- */
const MAX=6,dlg=$('dlg');
function campo(testo,nodo,p){const l=document.createElement('label');l.append(testo,nodo);p.append(l);return nodo}
function scelta(testo,on,cambia,p){const l=document.createElement('label'),c=document.createElement('input');l.className='spunta';c.type='checkbox';c.checked=on;c.onchange=()=>cambia(c.checked);l.append(c,' '+testo);p.append(l)}
function titoletto(t,p){const h=document.createElement('h4');h.textContent=t;p.append(h)}
function nota(t,p){const e=document.createElement('p');e.className='mute';e.textContent=t;p.append(e);return e}
let prova=null;
async function ascolta(id){if(!ac)init();await ac.resume();prova?.pause();const f=fileDi(id);if(!f)return;prova=new Audio(URL.createObjectURL(f.blob));prova.play().catch(()=>{})}
async function aggiungiFile(files,p){
  const ids=[];
  for(const f of files){const t={id:nuovoId(),name:f.name,blob:f,suono:true};tracks.push(t);ids.push(t.id);
    try{await idb('readwrite',s=>s.put(t))}catch(e){nota('«'+f.name+'» non è stato salvato: la memoria del dispositivo è piena o bloccata. Resterà solo fino alla chiusura.',p)}}
  navigator.storage?.persist?.().catch(()=>{});return ids;
}
async function togliFile(id){tracks=tracks.filter(t=>t.id!==id);delete mieiBuf[id];try{await idb('readwrite',s=>s.delete(id))}catch(e){}}
/* finestra comune: icona, nome, contenuto, pulsanti */
function finestra(titolo,o,contenuto,extra){
  const scroll=dlg.scrollTop;dlg.innerHTML='';
  const h=document.createElement('h3');h.textContent=titolo;dlg.append(h);
  const r=document.createElement('div');r.className='row nome';dlg.append(r);
  const ic=document.createElement('input');ic.type='text';ic.value=o.ic;ic.maxLength=8;ic.className='icona';ic.oninput=()=>{o.ic=ic.value.trim()||'🔊';salva()};campo('Icona',ic,r);
  const nm=document.createElement('input');nm.type='text';nm.value=o.nome;nm.maxLength=28;nm.oninput=()=>{o.nome=nm.value.trim()||'Senza nome';salva()};campo('Nome',nm,r);
  const salva=()=>{save();draw()};
  contenuto(dlg,salva);
  const piede=document.createElement('div');piede.className='piede';dlg.append(piede);
  extra.forEach(([t,f])=>{let armato=false;const b=text(t,false,()=>{if(!armato){armato=true;b.textContent='Sicuro? Tocca ancora';return}f()},piede)});
  const ok=text('Fatto',false,()=>dlg.close(),piede);ok.className='fatto';
  if(!dlg.open)dlg.showModal();dlg.scrollTop=scroll;
}
dlg.onclose=()=>{prova?.pause();draw()};
/* elenco dei suoni associati a un tasto */
function elencoSuoni(o,p,salva,rifai){
  titoletto('I tuoi suoni ('+o.files.length+' di '+MAX+')',p);
  nota(o.continuo||o.strato?'Suono continuo: a ogni accensione ne parte uno a caso, in loop.':'A ogni tocco ne parte uno a caso, mai due volte di fila lo stesso.',p);
  o.files.forEach(id=>{const d=document.createElement('div');d.className='item';const n=document.createElement('span');n.textContent=fileDi(id)?.name||'File mancante su questo dispositivo';d.append(n);p.append(d);
    text('▶',false,()=>ascolta(id),d).ariaLabel='Ascolta';text('✕',false,async()=>{o.files=o.files.filter(x=>x!==id);await togliFile(id);salva();rifai()},d).ariaLabel='Togli'});
  if(o.files.length<MAX){const f=document.createElement('input');f.type='file';f.accept='audio/*';f.multiple=true;
    f.onchange=async()=>{const posto=MAX-o.files.length,scelti=[...f.files],ids=await aggiungiFile(scelti.slice(0,posto),p);o.files.push(...ids);salva();rifai();if(scelti.length>posto)dlg.querySelector('.piede').before(nota('Ho aggiunto i primi '+posto+': il massimo è '+MAX+' per tasto.',dlg))};campo('Aggiungi file audio (anche più di uno)',f,p)}
}
/* finestra del + : i tasti che stanno dietro, più un tasto nuovo con i propri file */
function apriAggiungi(gr){
  dlg.innerHTML='';const h=document.createElement('h3');h.textContent='Aggiungi a '+gr;dlg.append(h);
  const dietro=tuttiDi(gr).filter(k=>!S.vis.plancia[gr].includes(k));
  scorta(dietro.map(k=>({t:info(k),prova:()=>playSfx(k),metti:()=>{S.vis.plancia[gr].push(k);save();draw();apriAggiungi(gr)}})));
  chiudi('＋ Nuovo suono con i tuoi file',()=>{const k='c'+nuovoId();S.extra[k]=gr;S.fx[k]={ic:'🔊',nome:'Nuovo suono',files:[],mix:false};S.vis.plancia[gr].push(k);save();draw();apriEffetto(k,gr)});
}
function apriAggiungiMondo(loc){
  const L=luogo(loc);dlg.innerHTML='';const h=document.createElement('h3');h.textContent='Aggiungi a Mondo · '+L.nome;dlg.append(h);
  scorta(L.mondo.filter(w=>w.via).map(w=>({t:[w.ic,w.nome],prova:w.strato||w.continuo?null:()=>playMondo(w),metti:()=>{const x=modifica(loc).mondo.find(y=>y.id===w.id);delete x.via;save();draw();apriAggiungiMondo(loc)}})));
  chiudi('＋ Nuovo suono',()=>{const M=modifica(loc);M.mondo.push({id:'m'+nuovoId(),ic:'🔊',nome:'Nuovo suono',files:[],mix:false});save();draw();apriMondo(loc,M.mondo.length-1)});
}
function scorta(voci){
  if(!voci.length){nota('Tutti i tasti sono già sulla scheda.',dlg);return}
  nota('Tocca il nome per metterlo sulla scheda, ▶ per ascoltarlo.',dlg);
  const g=document.createElement('div');g.className='scorta';dlg.append(g);
  voci.forEach(v=>{const d=document.createElement('div');d.className='item';g.append(d);text(v.t[0]+' '+v.t[1],false,v.metti,d);if(v.prova)text('▶',false,v.prova,d).ariaLabel='Ascolta '+v.t[1]});
}
function chiudi(nuovo,crea){
  const piede=document.createElement('div');piede.className='piede';dlg.append(piede);
  text(nuovo,false,crea,piede);text('Fatto',false,()=>dlg.close(),piede).className='fatto';
  if(!dlg.open)dlg.showModal();
}
/* sostituisci o togli: il tasto non si perde, torna dietro il + */
function cambiaPosto(p,voci,sostituisci,togli){
  titoletto('Posto sulla scheda',p);
  if(voci.length){const sel=document.createElement('select');sel.add(new Option('Scegli…',''));voci.forEach(([v,t])=>sel.add(new Option(t,v)));sel.onchange=()=>{if(sel.value){sostituisci(sel.value);save();dlg.close()}};campo('Sostituisci con',sel,p)}
  text('Togli dalla scheda',false,()=>{togli();save();dlg.close()},p);
}
function apriEffetto(k,gr){
  const mio=!SFX[k],o=S.fx[k]||(S.fx[k]={ic:SFX[k][0],nome:SFX[k][1],files:[],mix:false}),rifai=()=>apriEffetto(k,gr);
  finestra('Personalizza il tasto',o,(p,salva)=>{
    elencoSuoni(o,p,salva,rifai);
    if(o.files.length&&!mio)scelta('Mescola anche i suoni inclusi',o.mix,v=>{o.mix=v;salva()},p);
    const riga=S.vis.plancia[gr],via=()=>riga.indexOf(k);
    cambiaPosto(p,tuttiDi(gr).filter(x=>!riga.includes(x)).map(x=>[x,info(x).join(' ')]),v=>riga.splice(via(),1,v),()=>riga.splice(via(),1));
  },[[mio?'Elimina tasto':'Ripristina originale',async()=>{for(const id of o.files)await togliFile(id);delete S.fx[k];
    if(mio){delete S.extra[k];S.vis.plancia[gr]=S.vis.plancia[gr].filter(x=>x!==k);S.presets.forEach(p=>{if(p.vis.plancia)p.vis.plancia[gr]=p.vis.plancia[gr].filter(x=>x!==k)})}
    save();dlg.close()}]]);
}
function apriMondo(loc,i){
  const M=modifica(loc),o=M.mondo[i];if(!o)return;const rifai=()=>apriMondo(loc,i);
  finestra('Suono del mondo · '+M.nome,o,(p,salva)=>{
    const sel=document.createElement('select'),voci=[['','Nessuno: solo i miei file']].concat(Object.keys(SFX).sort((a,b)=>SFX[a][1].localeCompare(SFX[b][1])).map(k=>[k,SFX[k][1]]),Object.keys(CONT).map(k=>['~'+k,CONT[k]+' (continuo)']));
    voci.forEach(([v,t])=>sel.add(new Option(t,v)));sel.value=o.strato?'~'+o.strato:o.k||'';
    sel.onchange=()=>{const v=sel.value;spegni(o.id);delete o.k;delete o.strato;if(v[0]==='~')o.strato=v.slice(1);else if(v)o.k=v;salva();rifai()};campo('Suono incluso',sel,p);
    if(!o.strato)scelta('Suono continuo (si accende e si spegne)',!!o.continuo,v=>{spegni(o.id);o.continuo=v;salva();rifai()},p);
    elencoSuoni(o,p,salva,rifai);
    if(o.files.length&&o.k&&!o.continuo)scelta('Mescola anche il suono incluso',o.mix,v=>{o.mix=v;salva()},p);
    cambiaPosto(p,M.mondo.filter(w=>w.via).map(w=>[w.id,w.ic+' '+w.nome]),
      v=>{const j=M.mondo.findIndex(w=>String(w.id)===v),n=M.mondo[j];delete n.via;o.via=true;spegni(o.id);[M.mondo[i],M.mondo[j]]=[n,o]},()=>{o.via=true;spegni(o.id)});
  },[['Elimina tasto',async()=>{spegni(o.id);for(const id of o.files)await togliFile(id);M.mondo.splice(i,1);save();dlg.close()}]]);
}
function apriLuogo(id){
  const o=modifica(id),mio=!LUOGHI[id],rifai=()=>apriLuogo(id);let t;
  const vivo=()=>{clearTimeout(t);t=setTimeout(()=>{if(S.loc===id&&playing)setAmb();else if(S.loc===id&&amb){stopAll(amb);amb=null}},400)};
  finestra(mio?'Il tuo luogo':'Modifica il luogo',o,(p,salva)=>{
    titoletto('Sottofondo',p);nota('Alza i suoni che vuoi sentire di continuo. Premi Avvia per ascoltare mentre regoli.',p);
    const riga=(nome,chiave,togli)=>{const d=document.createElement('div');d.className='strato';const n=document.createElement('span');n.textContent=nome;const r=document.createElement('input');r.type='range';r.min=0;r.max=150;r.ariaLabel='Volume '+nome;
      r.value=(o.amb.find(a=>a[0]===chiave)?.[1]||0)*100;r.onchange=()=>{o.amb=o.amb.filter(a=>a[0]!==chiave);if(+r.value||togli)o.amb.push([chiave,r.value/100]);save();vivo()};d.append(n,r);
      if(togli)text('✕',false,togli,d).ariaLabel='Togli';p.append(d)};
    for(const k in CONT)riga(CONT[k],k);
    const miei=o.amb.filter(a=>typeof a[0]==='number').map(a=>a[0]);
    miei.sort().forEach(f=>riga(fileDi(f)?.name||'File mancante',f,async()=>{o.amb=o.amb.filter(a=>a[0]!==f);await togliFile(f);save();vivo();rifai()}));
    if(miei.length<MAX){const f=document.createElement('input');f.type='file';f.accept='audio/*';f.multiple=true;f.onchange=async()=>{const ids=await aggiungiFile([...f.files].slice(0,MAX-miei.length),p);ids.forEach(x=>o.amb.push([x,1]));save();vivo();rifai()};campo('Aggiungi un tuo sottofondo (vocio, porto, pioggia…)',f,p)}
    titoletto('Altro',p);
    const sel=document.createElement('select');Object.keys(LUOGHI).filter(k=>!LUOGHI[k].simile).forEach(k=>sel.add(new Option(LUOGHI[k].nome,k)));sel.value=o.simile;sel.onchange=()=>{o.simile=sel.value;save();chooseTrack()};campo('Musica inclusa come in',sel,p);
    scelta('Fai partire ogni tanto, da soli e piano, i suoni del Mondo',!!o.auto,v=>{o.auto=v;save();vivo()},p);
    scelta('Mostra questo luogo',S.vis.loc.includes(id),v=>{if(!v&&S.vis.loc.length<2)return;S.vis.loc=S.vis.loc.filter(x=>x!==id);if(v)S.vis.loc.push(id);salva()},p);
    nota('I tasti di questo luogo si modificano nel riquadro «Mondo · '+o.nome+'».',p);
  },[[mio?'Elimina luogo':'Ripristina originale',async()=>{
    spegniMondo();for(const f of[...o.amb.map(a=>a[0]).filter(x=>typeof x==='number'),...o.mondo.flatMap(m=>m.files)])await togliFile(f);
    delete S.luoghi[id];if(mio){S.miei=S.miei.filter(x=>x!==id);S.vis.loc=S.vis.loc.filter(x=>x!==id);if(!S.vis.loc.length)S.vis.loc=['taverna'];dlg.close();setScene({loc:S.vis.loc[0]})}else{save();dlg.close();vivo()}
  }]]);
}

/* ---------- copia di sicurezza: 'ECO1' + lunghezza + JSON + file ---------- */
if(G.ECO_PROVA)$('copia').hidden=true;
$('esporta').onclick=()=>{
  const m=$('copiamsg'),meta=tracks.map(({blob,...t})=>Object.assign(t,{dim:blob.size,tipo:blob.type}));
  const j=new TextEncoder().encode(JSON.stringify({S,meta})),n=new Uint8Array(8);n.set([69,67,79,49]);new DataView(n.buffer).setUint32(4,j.length);
  const b=new Blob([n,j,...tracks.map(t=>t.blob)],{type:'application/octet-stream'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download='Eco-del-Drago-'+new Date().toLocaleDateString('sv')+'.eco';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  m.textContent='Copia preparata: '+tracks.length+' suoni, '+(b.size/1048576).toFixed(1)+' MB.';
};
let daCaricare=null;
$('importa').onchange=async e=>{
  const f=e.target.files[0],m=$('copiamsg');e.target.value='';if(!f)return;
  try{
    const h=new DataView(await f.slice(0,8).arrayBuffer());if(h.getUint32(0)!==0x45434f31)throw 0;
    const n=h.getUint32(4),d=JSON.parse(await f.slice(8,8+n).text());let p=8+n;
    const t=d.meta.map(({dim,tipo,...x})=>{const blob=f.slice(p,p+dim,tipo);p+=dim;return Object.assign(x,{blob})});if(p!==f.size||!d.S)throw 0;
    daCaricare={S:d.S,t};m.textContent='La copia contiene '+t.length+' suoni. Sostituirà tutto quello che c’è ora in Eco del Drago su questo dispositivo.';$('conferma').hidden=false;
  }catch(err){daCaricare=null;$('conferma').hidden=true;m.textContent='Questo file non è una copia valida di Eco del Drago.'}
};
$('conferma').onclick=async()=>{
  const m=$('copiamsg'),c=daCaricare;if(!c)return;daCaricare=null;$('conferma').hidden=true;m.textContent='Carico…';
  try{
    /* i contenuti vanno letti prima: su alcuni browser un pezzo di file non si può salvare così com'è */
    for(const t of c.t)t.blob=new Blob([await t.blob.arrayBuffer()],{type:t.blob.type});
    await idb('readwrite',s=>{s.clear();c.t.forEach(t=>s.put(t));return s.count()});
  }catch(e){m.textContent='Copia non caricata: spazio insufficiente o memoria bloccata. Non è cambiato nulla.';return}
  ferma();stopTrack();tracks=c.t;for(const k in mieiBuf)delete mieiBuf[k];
  S=Object.assign(copia(def),{luoghi:{},miei:[],fx:{},keys:[]},c.S);if(amb){stopAll(amb);amb=null}save();prontaPlancia();draw();drawKeys();if(ac)balance();m.textContent='Fatto: '+tracks.length+' suoni caricati.';
};
draw();drawKeys();

aggiornaMini=mini;
ferma=()=>{if($('dlg').open)$('dlg').close();spegniMondo();if(playing)toggle();else{stopKeys();if(ac)ac.suspend()}usata=false;mini()};
}
})(typeof globalThis !== 'undefined' ? globalThis : window);
