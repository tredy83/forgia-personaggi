/* Carte incantesimo "per bambini": al posto del testo completo, solo ciò che succede in gioco.
   Il riassunto si ricava dalla descrizione (tiro per colpire, tiro salvezza, danni, cure, condizioni, area, potenziamento);
   D.CARTA_BIMBI (in carte_bimbi_testi.js) contiene i testi scritti a mano che hanno la precedenza. */
(function (G) {
  const D = (G.DND = G.DND || {}); const X = (G.FORGIA_X = G.FORGIA_X || {});
  const ABIL = ['Forza', 'Destrezza', 'Costituzione', 'Intelligenza', 'Saggezza', 'Carisma'];
  const COND = ['accecato', 'affascinato', 'assordato', 'spaventato', 'afferrato', 'incapacitato', 'paralizzato', 'pietrificato', 'avvelenato', 'prostrato', 'trattenuto', 'stordito', 'privo di sensi', 'invisibile', 'addormentato'];
  const DADO = '\\d+d\\d+(?:\\s*[+\\-−]\\s*\\d+)?';
  const abbrevia = (t) => String(t || '')
    .replace(/il tuo modificatore di caratteristica da incantatore/gi, 'mod. da incantatore')
    .replace(/il modificatore di caratteristica da incantatore/gi, 'mod. da incantatore')
    .replace(/il tuo modificatore di caratteristica/gi, 'mod. caratteristica')
    .replace(/\s+/g, ' ').trim();
  const frasi = (txt) => String(txt || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý])/);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const uniq = (a) => a.filter((x, i) => a.indexOf(x) === i);

  function riassunto(s) {
    const man = D.CARTA_BIMBI && D.CARTA_BIMBI[s.id]; if (man) return man.map((r) => ({ e: r[0], t: r[1] }));
    const righe = []; const testo = abbrevia((s.desc || []).join(' ')); const alto = abbrevia(s.alto || '');
    // 1) tiro per colpire
    let att = null; const ma = /(?:attacco|tiro per colpire)[^.]{0,40}?(a distanza o in mischia|a distanza|in mischia)[^.]{0,30}?con (?:un )?incantesimo/i.exec(testo)
      || /(?:attacco|tiro per colpire) con (?:un )?incantesimo (a distanza|in mischia)/i.exec(testo);
    if (ma) att = ma[1].toLowerCase();
    // 2) tiro salvezza
    const ts = uniq([...testo.matchAll(/tiro salvezza (?:su|di|sulla|sull['’]) ?([A-Za-zàèéìòù]+)/gi)].map((m) => cap(m[1].toLowerCase())).filter((a) => ABIL.includes(a)));
    // 3) danni
    const dan = []; for (const m of testo.matchAll(new RegExp('(' + DADO + ')\\s+danni\\s+(?:da\\s+|di\\s+)?([a-zàèéìòù]+)', 'gi'))) { const v = m[1].replace(/\s+/g, '') + ' danni ' + (/^(necrotic|radios|radiant|psichic|contundent|perforant|taglient)/i.test(m[2]) ? m[2] : 'da ' + m[2]); if (!dan.includes(v)) dan.push(v); }
    const meta = /(la metà|metà) (di questi |dei )?danni|la metà di quel/i.test(testo);
    const nullo = /(non subisce danni|nessun danno)/i.test(testo) && !meta;
    const dm = dan.slice(0, 2).join(' + ');
    if (att) righe.push({ e: 'Colpire', t: 'Tiro per colpire ' + (att === 'a distanza o in mischia' ? 'a distanza o in mischia' : att) + (dm ? ' → ' + dm : '') + '.' });
    else if (ts.length && dm) righe.push({ e: 'Salvezza', t: ts.join(' o ') + ' (contro la tua CD): se fallisce ' + dm + (meta ? '; metà se supera' : nullo ? '; niente se supera' : '') + '.' });
    else if (dm) righe.push({ e: 'Danni', t: dm + '.' });
    // 4) cure
    const cu = /recupera[^.]*?(\d+d\d+(?:\s*\+\s*[^.]{0,40})?)\s*(?:punti ferita|PF)|recupera (?:un numero di )?punti ferita (?:pari a|uguali a)\s*(\d+d\d+(?:\s*\+\s*[^.]{0,40})?)/i.exec(testo);
    if (cu) righe.push({ e: 'Cura', t: (cu[1] || cu[2]).replace(/[,;]\s*$/, '') + ' punti ferita.' });
    const tmp = /(\d+d\d+(?:\s*\+\s*\d+)?|\d+) punti ferita temporanei/i.exec(testo); if (tmp) righe.push({ e: 'PF temporanei', t: tmp[1] + '.' });
    // 5) condizioni
    if (!att || !dm || !ts.length) {
      const cond = uniq(COND.filter((c) => new RegExp('(?:restare|essere|diventa|diventare|resta|è|sia|sono|rimane|rimanere|ha la condizione)\\s+(?:\\w+\\s+)?' + c + '|condizione di ' + c, 'i').test(testo)));
      if (cond.length) righe.push({ e: 'Condizione', t: cap(cond.slice(0, 3).join(', ')) + (ts.length && !righe.some((r) => r.e === 'Salvezza') ? ' (se fallisce la salvezza ' + ts[0] + ')' : '') + '.' });
    }
    if (ts.length && !righe.some((r) => r.e === 'Salvezza') && !righe.some((r) => r.e === 'Condizione')) righe.push({ e: 'Salvezza', t: ts.join(' o ') + ' (contro la tua CD).' });
    // 6) area
    const ar = /(sfera|cono|cubo|linea|cilindro|emanazione|quadrato)[^.]{0,60}?(\d+(?:,\d+)?)\s*(?:metri|m)\b/i.exec(testo);
    if (ar && (dm || ts.length)) righe.push({ e: 'Area', t: cap(ar[1].toLowerCase()) + ' di ' + ar[2] + ' m.' });
    // 7) se non c'è altro: l'effetto in una frase
    if (!righe.length) {
      const fr = frasi(testo).filter((f) => f.length > 12); const utile = fr.find((f) => /\d|bonus|vantaggio|svantaggio|velocità|CA\b|resistenza|immun|vedi|volare|nasc|apr|illumin|luce|crea|evoca/i.test(f)) || fr[0] || '';
      let t = utile; if (t.length > 130) t = t.slice(0, 127).replace(/\s+\S*$/, '') + '…';
      righe.push({ e: 'Effetto', t: t });
    }
    // 8) cosa cambia con uno slot più alto / ai livelli alti
    const sc = /(\d+d\d+)\s+(?:per ogni|per ciascun)/i.exec(alto); const ci = /aumenta di (\d+d\d+)[^.]*?(\d+°) livello[^.]*?\((\d+d\d+)\)[^.]*?(\d+°) livello[^.]*?\((\d+d\d+)\)[^.]*?(\d+°) livello[^.]*?\((\d+d\d+)\)/i.exec(testo)
      || /(\d+°) livello \((\d+d\d+)\)[^.]*?(\d+°) livello \((\d+d\d+)\)[^.]*?(\d+°) livello \((\d+d\d+)\)/i.exec(testo);
    if (s.liv === 0 && ci) { const v = ci.slice(1).filter((x) => /°|d/.test(x)); const cop = []; for (const m of testo.matchAll(/(\d+°) livello \((\d+d\d+)\)/g)) cop.push(m[1] + ': ' + m[2]); if (cop.length) righe.push({ e: 'Cresce', t: cop.join(' · ') + '.' }); }
    else if (s.liv > 0 && alto) {
      if (sc) righe.push({ e: 'Slot alto', t: '+' + sc[1] + ' per ogni livello dello slot sopra il ' + s.liv + '°.' });
      else if (/(creatura|bersaglio|dardo|raggio|bersagli|creature) aggiuntiv/i.test(alto)) righe.push({ e: 'Slot alto', t: '+1 bersaglio per ogni livello sopra il ' + s.liv + '°.' });
      else righe.push({ e: 'Slot alto', t: 'Più potente con uno slot di livello più alto.' });
    }
    return righe;
  }
  X.riassuntoBimbi = riassunto;
  X.riassuntoBimbiHtml = (s) => riassunto(s).map((r) => '<p><b>' + String(r.e).replace(/&/g, '&amp;') + '</b> ' + String(r.t).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>').join('');
})(typeof window !== 'undefined' ? window : globalThis);
