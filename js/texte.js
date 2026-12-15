// Mitteilungstexte. Klassisches Skript: läuft in der Seite, im Service Worker (importScripts)
// und in den Tests (setzt globalThis.CoachTexte). Ton: direkt, freundlich, kurz.
(function (g) {
  function minutenSeit(iso, jetzt) {
    return Math.max(0, Math.round((jetzt.getTime() - new Date(iso).getTime()) / 60000));
  }

  function dauerText(min) {
    if (min < 50) return min + ' Minuten';
    if (min < 75) return 'gut einer Stunde';
    const h = Math.floor(min / 60);
    const rest = min - h * 60;
    if (rest < 15) return h + ' Stunden';
    if (rest < 45) return 'gut ' + h + (h === 1 ? ' Stunde' : ' Stunden');
    return 'fast ' + (h + 1) + ' Stunden';
  }

  // Wie lange sitzt er schon? Seit der letzten Dehnpause heute, sonst seit Arbeitsbeginn.
  function sitzMinuten(dehnen, jetzt) {
    const heute = jetzt.getFullYear() + '-' + String(jetzt.getMonth() + 1).padStart(2, '0') + '-' + String(jetzt.getDate()).padStart(2, '0');
    if (dehnen && dehnen.letzte) {
      const l = new Date(dehnen.letzte);
      const lTag = l.getFullYear() + '-' + String(l.getMonth() + 1).padStart(2, '0') + '-' + String(l.getDate()).padStart(2, '0');
      if (lTag === heute) return minutenSeit(dehnen.letzte, jetzt);
    }
    const [h, m] = String((dehnen && dehnen.arbeitsbeginn) || '08:00').split(':').map(Number);
    const beginn = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate(), h || 0, m || 0);
    return Math.max(0, Math.round((jetzt - beginn) / 60000));
  }

  function tagText(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Der Spiegel stammt vom letzten Öffnen der App. Ist er von einem früheren Tag:
  // war der Abend damals erledigt, ist heute der damalige „morgen“-Satz dran, sonst noch derselbe.
  function aufHeute(z, jetzt) {
    if (!z || !z.abend || !z.datum || z.datum === tagText(jetzt)) return z;
    const a = z.abend;
    const neu = a.erledigt
      ? { hatSaetze: a.hatSaetze, erledigt: false, heuteNr: a.morgenNr, richtung: a.morgenRichtung || 'vorwaerts' }
      : { hatSaetze: a.hatSaetze, erledigt: false, heuteNr: a.heuteNr, richtung: a.richtung };
    return Object.assign({}, z, { datum: tagText(jetzt), abend: neu });
  }

  function abend(z) {
    const a = (z && z.abend) || {};
    if (!a.hatSaetze) {
      return { title: 'Zeit für deinen Satz', body: 'So, jetzt kurz Ruhe. Trag zuerst deine zehn Sätze ein – dann geht es los.' };
    }
    if (a.erledigt) {
      return { title: 'Heute schon erledigt', body: 'Stark. Morgen ist Satz Nr. ' + a.morgenNr + ' dran.' };
    }
    const rueck = a.richtung === 'rueckwaerts' ? ' (Sinne rückwärts)' : '';
    return { title: 'Zeit für deinen Satz, heute Nr. ' + a.heuteNr, body: 'So, jetzt du. Handy weg vom Rest, Satz Nr. ' + a.heuteNr + rueck + ' – Sinn für Sinn.' };
  }

  function dehnen(z, jetzt) {
    const min = sitzMinuten(z && z.dehnen, jetzt || new Date());
    if (min < 20) return { title: 'Dehnpause', body: 'Kurz aufstehen, 3 Übungen, 2 Minuten. Los geht’s.' };
    return { title: 'Steh auf', body: 'Du sitzt seit ' + dauerText(min) + '. So, jetzt aufstehen – 3 Übungen, 2 Minuten.' };
  }

  function mitteilung(typ, z, jetzt) {
    if (typ === 'abend') return Object.assign(abend(aufHeute(z, jetzt || new Date())), { url: './#abend', tag: 'abend' });
    if (typ === 'dehnen') return Object.assign(dehnen(z, jetzt), { url: './#dehnen', tag: 'dehnen' });
    return { title: 'Coach', body: 'Test: Mitteilungen kommen an. Passt.', url: './', tag: 'test' };
  }

  g.CoachTexte = { mitteilung: mitteilung, abend: abend, dehnen: dehnen, dauerText: dauerText, sitzMinuten: sitzMinuten, aufHeute: aufHeute };
})(typeof self !== 'undefined' ? self : globalThis);
