# La Forgia degli Eroi – messa online con accesso riservato

L'app resta un sito statico (si pubblica su GitHub Pages), ma i personaggi non stanno più nel browser: sono salvati su **Firebase** (gratuito per questi volumi) e si vedono solo dopo il login.

- **Gestori**: vedono, modificano ed eliminano i personaggi di tutti, e creano gli accessi dei genitori.
- **Genitori**: vedono, modificano ed eliminano solo i personaggi che hanno creato loro.

Finché `firebase-config.js` contiene `null`, l'app funziona come prima, in modalità locale e senza login.

## 1. Crea il progetto Firebase (una volta sola)

1. Vai su <https://console.firebase.google.com> → **Aggiungi progetto** (es. `forgia-argini`). Google Analytics non serve.
2. **Build → Authentication → Inizia → Email/Password** → abilita il primo interruttore (non quello "link via email") → Salva.
3. **Build → Firestore Database → Crea database** → sede `eur3 (europe-west)` → *modalità di produzione*.
4. Nella scheda **Regole** di Firestore cancella tutto, incolla il contenuto del file `firestore.rules` e premi **Pubblica**.
5. **Impostazioni progetto (ingranaggio) → Le tue app → icona Web `</>`** → registra l'app (senza Hosting). Copia l'oggetto `firebaseConfig` e incollalo in `firebase-config.js` al posto di `null`:
   `window.FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", ... };`
   (Non sono segreti: la sicurezza sta nelle regole del punto 4.)

## 2. Crea il primo gestore (tu)

1. **Authentication → Utenti → Aggiungi utente**: email `redy@forgia.argini` (lo username è la parte prima della chiocciola; puoi scegliere un altro nome) e una password. Copia lo **UID** che compare accanto all'utente.
2. **Firestore Database → Avvia raccolta** → ID raccolta `utenti` → ID documento: incolla lo UID. Aggiungi i campi:
   - `nome` (stringa): `Redy Tieghi`
   - `username` (stringa): `redy`
   - `ruolo` (stringa): `gestore`
   - `attivo` (booleano): `true`
3. Da qui in poi gli altri account (altri gestori, genitori) li crei **dall'app**: pulsante **Accessi → Nuovo accesso**, scegliendo il ruolo **Gestore**. Ogni amministratore ha il suo username e la sua password (e può cambiarla dal proprio profilo). Finché l'app è solo per gli amministratori non creare accessi con ruolo *Genitore*.

## 3. Pubblica su GitHub Pages

1. Crea un repository (es. `forgia-personaggi`), carica **tutti i file di questa cartella** (compreso `firebase-config.js` già compilato), poi **Settings → Pages → Branch: main / root**.
2. L'indirizzo sarà `https://tredy83.github.io/forgia-personaggi/`.
3. In Firebase: **Authentication → Impostazioni → Domini autorizzati** → aggiungi `tredy83.github.io`.

## 4. Consigli di sicurezza

- Nella **Google Cloud Console → API e servizi → Credenziali**, limita la *chiave API* del browser ai referrer `https://tredy83.github.io/*`.
- Il **sito** (cioè il codice con i testi degli incantesimi) è pubblico per chi conosce l'indirizzo: sono protetti solo i **personaggi** e gli **account**. Chiunque potrebbe registrare un account Firebase con la chiave, ma senza il documento in `utenti` creato da un gestore non può leggere né scrivere nulla (lo garantiscono le regole).
- Lo username "mario.rossi" diventa internamente `mario.rossi@forgia.argini` (indirizzo finto). Per chi usa un indirizzo email vero come username è disponibile «Password dimenticata» tramite il pulsante *Invia reset password* nella pagina Accessi.
- Se un genitore dimentica la password e non ha email: **Authentication → Utenti → ⋮ → Reimposta password** nella console, oppure disattiva l'accesso e creane uno nuovo.
- Per sicurezza i dati dell'archivio locale di un account vengono cancellati dal dispositivo quando si preme **Esci**.


## 5. Bestiario del DM (solo gestori)

Il pulsante **Bestiario** (nella barra in alto, visibile solo ai gestori) apre il bestiario: ricerca per nome, filtri per tipo/taglia/grado di sfida, scheda completa del mostro, **carte da stampare** (fronte = statistiche, retro = immagine per i ragazzi) e **liste d'avventura** (scegli i mostri di un'avventura e stampa tutte le carte in un colpo solo). Il formato della carta (piccola 63×88, media 95×135, grande 190×135, foglio intero) viene scelto in automatico in base alla quantità di testo.

**Prima messa in funzione**
1. In Firebase → Firestore → **Regole** incolla di nuovo il contenuto aggiornato di `firestore.rules` (ci sono le regole per `mostri`, `mostriImg`, `mostriMeta`, `avventure`: tutte leggibili e scrivibili solo dai gestori) e premi **Pubblica**.
2. Accedi come gestore → **Bestiario → Dati e immagini → Importa mostri** e scegli il file `mostri-manuale-dei-mostri.json` (si consegna a parte: **non va caricato su GitHub**, così i testi del manuale non diventano pubblici). L'importazione scrive circa 11 blocchi di documenti in Firestore, una volta sola.
   Poi importa nello stesso modo `mostri-mordenkainen-multiverso.json` (*Mordenkainen presenta: Mostri del Multiverso*, 261 schede, circa 7 blocchi): l'importazione è **additiva**, i mostri già presenti e le avventure restano. Ogni scheda mostra manuale e pagina (carta piccola: «Man. Mostri · p. 168», le altre il titolo intero), e in Cerca c'è il filtro «Ogni manuale». Importare di nuovo lo stesso file aggiorna solo quei mostri.
   Nella scheda di un mostro che lancia incantesimi compare un avviso giallo «🔮 Questo mostro lancia incantesimi»: cliccandolo si stampano le sue carte incantesimo semplici (bianco e nero, 9 per foglio, senza retro, ritagliabili). Gli incantesimi sono riconosciuti dal testo del mostro: se uno non è tra quelli del programma, l'avviso lo elenca sotto («Non trovati…»).
3. **Carica immagine** (per singolo mostro) oppure **Carica più immagini**: il nome del file deve assomigliare al nome del mostro (es. `goblin.jpg`, `drago-rosso-antico.png`). Le immagini vengono ridotte nel browser (max 800 px) e salvate in Firestore, visibili solo ai gestori. Senza immagine la carta si può stampare comunque (retro con logo, bianco o nessun retro).
4. **Elenco senza immagine** dà la lista dei mostri ancora privi di figura, con il link di ricerca immagini per ciascuno.

**Attenzione**: le illustrazioni trovate in rete sono coperte da diritti d'autore. Vanno bene per l'uso privato in sala; non pubblicarle in un repository pubblico.

**Modalità locale** (senza Firebase): dati e immagini restano nel browser (IndexedDB) di quel dispositivo.

**Avventure e immagini**: nella scheda Cerca, sopra l'elenco, trovi le intestazioni «Selezionare per stampare» (caselle) e «Selezionare per aggiungere ad avventura» (＋). Dopo aver messo ＋ ai mostri premi **Avanti**: il sito chiede se creare una nuova avventura o aggiungere a una esistente (menu a tendina). I nomi delle avventure devono essere tutti diversi.

**Testi dei mostri**: vengono dalla lettura automatica (OCR) dei PDF, quindi possono contenere piccoli refusi; le cifre stampate in modo anomalo sul manuale sono state mantenute come stampate.

## 6. Campagna e Party Tracker (solo gestori)

- **Campagna**: nella scheda *Identità* di ogni personaggio c'è il campo facoltativo «Campagna». Mentre scrivi propone le campagne già esistenti (basta la «D» per vedere «Discesa nell'Avernus»); se non la compili resta vuoto. Nell'elenco personaggi c'è la colonna Campagna e la ricerca la considera.
- **Party Tracker** (pulsante nella barra dell'elenco): cerchi per campagna, nome del PG o nome del giocatore, selezioni i personaggi (o «Seleziona tutti quelli in elenco») e il foglio si compila da solo: livello, CA, PF, percezione passiva, attacchi e un unico riquadro **Note** (scurovisione, velocità, iniziativa, tiri salvezza, stile di combattimento, incantesimi con CD, risorse, privilegi e tratti utili al gioco; niente lingue).
- Le note di ogni PG si possono riscrivere (✎ Note) e si salvano sul personaggio; «Ripristina il testo automatico» le rigenera. Le note del gruppo (riquadro in alto) si ricordano solo su questo dispositivo.
- **Apri** e **⬆ Livello** portano alla scheda del PG e «← Personaggi» riporta al Party Tracker.
- Il foglio usa come fondo il party tracker cartaceo fornito dal DM (`party-sfondo.svg`, 8 PG per foglio) e ci scrive sopra i dati. Il nome della campagna compare in grande nel riquadro «Party notes».
- Stampa: A4 orizzontale, 8 PG per foglio; margini «nessuno» e «Grafica di sfondo» attiva.
- Nessuna modifica alle regole Firestore: il campo `campagna` viaggia nel documento del personaggio.

## 7. Incontri e iniziativa (solo gestori)

Sezione a parte, pulsante **Incontri** (accanto a Bestiario). Flusso: crei l'avventura e scegli i suoi mostri con ＋ (solo quali, senza quantità; premendo ✔ lo togli) → in Incontri scegli l'avventura, crei un incontro (nome unico, note libere) → spunti i mostri (in ordine alfabetico) che partecipano e indichi **quanti** sono in quell'incontro: entrano nella griglia con l'iniziativa già tirata (d20 + Destrezza, un solo tiro per tipo) → stampi la **griglia A4** (iniziativa fissa da 20 a −5, mostri già nella loro riga, righe vuote per i personaggi) e le **carte dei mostri** dell'incontro. Gli incontri sono salvati dentro l'avventura.

Nel **Bestiario → Cerca** puoi anche spuntare dei mostri e stampare direttamente le loro carte, senza avventura.

## Cosa NON è stato provato

Il collegamento reale a Firebase non si può provare senza il tuo progetto: la logica dell'app è stata verificata con un Firebase simulato, il Bestiario con Firestore vero non è ancora stato provato; le regole di sicurezza vanno provate con tre accessi di prova (gestore, genitore A, genitore B): il genitore B non deve vedere i personaggi del genitore A.

**Menu e Home**: in alto, al centro, le sezioni Personaggi · Party Tracker · Bestiario · Avventure · Incontri; a destra utente, Profilo, Account, Esci. Dopo il login si apre la Home «Che cosa vuoi fare?» (cliccando il logo ci torni).

**Ritratti**: scelta Genere (Maschio/Femmina) nella scheda Identità; con razza+classe+genere compare il disegno nel riepilogo e, spuntando «Metti questo disegno nella scheda», nello spazio Aspetto (pagina 2). Al momento: solo Umani (cartella ritratti/).

**Simbolo**: scheda Scheda → «Simbolo e nome»: genera uno stemma e un nome d'ordine a caso (coerente con la classe); la casella lo inserisce nel riquadro Simbolo (pagina 2).

## Stampa da iPad / iPhone
Su iPad e iPhone il tasto Stampa crea un **PDF A4** (pagine fedeli, senza tagli): si apre con «Apri PDF», poi *Condividi → Stampa* e si sceglie la stampante. Sugli altri dispositivi si apre il normale dialogo di stampa. Per forzare un metodo: aggiungere `?pdf=1` (PDF) o `?pdf=0` (stampa diretta) all'indirizzo. Le librerie (cartella `lib/`) vanno caricate insieme al resto.

## Crea mostro (mostri personalizzati)
Nel **Bestiario** c'è la scheda **✚ Crea mostro**: serve per i mostri unici di un'avventura. Si compila la maschera (nome, tipo, taglia, CA, PF, velocità, caratteristiche, sfida, tratti, azioni, reazioni…), si può partire da un mostro esistente («Copia i suoi dati»), si vede l'**anteprima della carta** e con **Salva** il mostro entra nell'elenco, con la sua carta pronta da stampare (fronte statistiche, retro con immagine facoltativa). I mostri creati sono visibili e modificabili da **tutti i gestori**, si trovano nella ricerca (filtro «Mostro personalizzato») e si aggiungono alle avventure come gli altri.
**Una volta sola:** in Firebase → Firestore → **Regole** incolla di nuovo il contenuto di `firestore.rules` (c'è la nuova raccolta `mostriPers`) e premi **Pubblica**; senza questo passaggio il salvataggio online dà «permessi insufficienti».

## Correggere un mostro del manuale (errori di lettura)
Nella scheda di un mostro, in **Cerca**, il pulsante **✎ Correggi i dati** apre la stessa maschera di «Crea mostro» con i dati del mostro. Prima di aprirla l'app chiede **due conferme** («stai modificando un mostro esistente, vale per tutti i gestori…» e «procedo con la modifica? sarà definitiva»). Salvando, la correzione vale per tutti i gestori; la scheda riporta «scheda corretta a mano». I dati originali del manuale non vengono cancellati: nella maschera c'è **↩ Ripristina i dati originali**. Le correzioni restano anche se si reimportano i file dei mostri.
**Una volta sola:** ripubblica `firestore.rules` in Firebase → Firestore → Regole (nuova raccolta `mostriMod`).

## Risorse con cerchietti da annerire
Nella pagina «Privilegi e tratti» (e nella scheda semplice) le risorse a usi limitati hanno i cerchietti da annerire quando si consumano, come gli slot incantesimo: Ki del Monaco, Punti Stregoneria, Ira, Ispirazione Bardica, Incanalare Divinità, Forma Selvatica, Recuperare Energie, Azione Impetuosa, Indomito, Recupero Arcano.

## Manuali opzionali (Xanathar, Tasha e futuri)
All'inizio della creazione (scheda «Razza») c'è la card **«Manuali opzionali»**, con un interruttore per ogni manuale aggiuntivo. Spenti, la Forgia usa solo il Manuale del Giocatore. Per ora ci sono la **Guida Omnicomprensiva di Xanathar** (testo italiano con l'errata 2020) e il **Calderone Omnicomprensivo di Tasha** (errata 08/2022).

**Xanathar**, acceso: compaiono le **31 sottoclassi** del capitolo 1 (segnate «Xanathar»), con incantesimi di sottoclasse, scelte vere (**Opzioni di Tiro Arcano** dell'Arciere Arcano, **Affinità** dell'Anima Divina) e cerchietti per i privilegi a usi limitati; le **14 nuove Suppliche Occulte**; i **15 Talenti Razziali**. Gli incantesimi di Xanathar hanno l'errata applicata (Arma Sacra, Spirito Guaritore, Trasferimento di Vita). Le scelte di abilità/linguaggi/strumenti di alcune sottoclassi (es. Competenza Bonus del Samurai, armi da kensei) restano a testo, da annotare a mano.

**Tasha**, acceso:
- compare la classe **Artefice** (Infusioni scelte una a una, con le repliche di oggetti magici; Alchimista, Armaiolo, Artigliere, Fabbro da Battaglia) e le **26 nuove sottoclassi** delle altre classi (segnate «Tasha»), con incantesimi di sottoclasse, scelte (Rune, Tipo di Genio, Modello di Armatura) e cerchietti per i privilegi a usi limitati;
- si attivano i nuovi **stili di combattimento**, le **manovre**, le **Metamagie**, il **Patto del Talismano** e le nuove **Suppliche Occulte**, i **talenti** (con il testo) e gli **incantesimi aggiuntivi** di ogni classe;
- nella scheda Classe compare la card **«Privilegi di classe opzionali»** (da attivare se il DM li permette; quelli che sostituiscono un privilegio nascondono l'originale, compreso il Compagno Primordiale del Signore delle Bestie).
Un personaggio con elementi di un manuale già scelti li mantiene anche se si spegne l'interruttore. I testi sono sintesi nostre; i numeri vanno confrontati col libro.

### Come aggiungere un nuovo manuale (per chi mantiene il programma)
1. Registrarlo: `D.registraManuale('id', { nome, sigla, desc })` (vedi `manuali.js`).
2. Creare un file di dati (come `tasha.js`, `tasha_sub.js`, `tasha_extra.js`) e caricarlo in `index.html` dopo `manuali.js`.
3. Marcare ogni elemento con `fonte: 'id'`: classi, sottoclassi, razze, stili e manovre (4° elemento della riga), opzioni dentro un gruppo di scelta (`D.OPZ_FONTE['gruppo/opzione'] = 'id'`), talenti (`D.TALENTI_FONTE`, `D.TALENTI_DESC`), incantesimi aggiuntivi per classe (`D.INC_FONTE.id`), privilegi opzionali (`D.OPZIONALI.push({..., fonte:'id'})`), cerchietti dei privilegi (`D.RIS_PRIV['classe/Nome']`).
4. Gli incantesimi del manuale vanno nell'elenco incantesimi con `man: 'id'`. La casella compare da sola.


## Novità della v1.20
- **Party Tracker più essenziale**: nelle note automatiche non compaiono più i tratti e i privilegi "semi-meccanici" che servono ai personaggi ma non al DM (esplorazione, nascondersi, lingue, mestieri, curiosità). Per esempio: Nemico Prescelto, Esploratore Nato, Mimetismo Naturale, Furtività Naturale, Agilità Halfling, Velocità Costante, Affinità con la Pietra, Robustezza Nanica, Parlare con le Piccole Bestie. Restano le meccaniche di gioco (risorse, resistenze, vantaggi ai tiri salvezza, danni extra, CD). Le voci tolte restano sulla scheda del personaggio, e le note si possono sempre modificare a mano.

## Foglio «Incantesimi del gruppo» (v1.19)
Nel **Party Tracker**, sotto le note del gruppo, c'è la casella **«Aggiungi il foglio Incantesimi del gruppo»**. Se attiva, dopo i fogli del tracker si stampano uno o più fogli A4 orizzontali con, per ogni incantatore selezionato, i suoi trucchetti e gli incantesimi conosciuti/preparati divisi per livello, con CD, bonus di attacco e slot, e per ciascuno una riga essenziale su cosa fa (la stessa sintesi delle carte per bambini). Con pochi incantesimi stanno 4 incantatori per foglio; con liste lunghe il programma ne mette meno per foglio. Il foglio si può stampare anche sul retro del tracker (fronte-retro).

## Novità della v1.19
- **Party Tracker**: foglio opzionale «Incantesimi del gruppo», promemoria veloce per il DM degli incantesimi scelti dagli incantatori.

## Carte incantesimo per bambini (v1.18)
Nella sezione **Carte incantesimo** c'è la nuova scelta **«Testo delle carte»**: «Completo» (come prima) oppure «Per bambini (solo cosa succede in combattimento)». Con la versione bambini la carta riporta, in carattere più grande e con le etichette in grassetto, solo l'essenziale: **Colpire** (tiro per colpire), **Salvezza** (quale tiro e quanti danni), **Danni**, **Cura**, **Area**, **Effetto** e **Slot alto** / **Cresce** (cosa cambia salendo di livello). I testi sono scritti a mano per tutti gli incantesimi dei livelli 0–9; per eventuali incantesimi aggiunti in futuro viene ricavato un riassunto automatico. Nuovi file: `carte_bimbi.js` e `carte_bimbi_testi.js`.

## Novità della v1.18
- **Carte incantesimo per bambini** con testi essenziali (vedi sopra), stampabili dalla stessa sezione delle carte normali.

## Scheda per bambini (v1.17)
In **Scheda → Opzioni di stampa → Modello di scheda** puoi scegliere tra «Ufficiale D&D» (normale) e «Ufficiale D&D per bambini». La versione bambini è **identica alla scheda WotC**, ma con le sezioni della prima pagina colorate: Iniziativa = giallo, Classe Armatura = blu, Punti Ferita = rosso, Armi = verde, Abilità = azzurro, Caratteristiche (e Tiri Salvezza) = viola. Una striscia con la legenda dei colori è stampata sotto l'intestazione. I colori sono nell'immagine della scheda, quindi escono in stampa; se la legenda in alto non appare colorata, attiva «Grafica di sfondo» nel dialogo di stampa.
Scegliendo il modello bambini compare in automatico il flag **«Stampa legenda scheda per DM»**: se attivo, in fondo alla stampa si aggiunge una pagina con la legenda dei colori per il master (cosa dire al tavolo e cosa fa il giocatore). Il pulsante **«Stampa solo la legenda per il DM»** stampa soltanto quella pagina.

## Novità della v1.17
- **Scheda per bambini**: scheda ufficiale WotC con le sezioni riempite a colori (Iniziativa, CA, Punti Ferita, Armi, Abilità, Caratteristiche), legenda in alto e pagina «Legenda colori per il DM» opzionale.
- **Testi più leggibili** (scheda ufficiale e bambini): intestazione su due righe quando il testo è lungo; armi con bonus e dadi dei danni in evidenza; Tratti, Ideali, Legami e Difetti con carattere che si adatta alla casella.
- **Party Tracker**: la classe non riporta più il livello, numero del livello e della CA centrati, razza e altri campi su due righe quando troppo lunghi.
- **Carte dei mostri**: l'immagine sul retro non viene più deformata, mantiene sempre le proporzioni.
- **Guida Omnicomprensiva di Xanathar** come manuale opzionale (v1.15) e rimozione degli incrementi personalizzati di Tasha.
