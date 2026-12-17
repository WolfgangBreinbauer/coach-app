# Coach

Private Web-App (PWA) fürs iPhone: erinnert per Mitteilung an die **Abendübung** (Satz-Übung Sinn für Sinn, Erfolgstagebuch) und an **Dehnpausen** am Arbeitstag. Plain HTML/CSS/JS ohne Build-Kette. Daten (Sätze, Tagebuch) bleiben nur auf dem Gerät.

**Einrichten:** [docs/EINRICHTEN.md](docs/EINRICHTEN.md) · **Aufbau:** [docs/PLAN.md](docs/PLAN.md) · **Entscheidungen:** [docs/CONCLUSIO.md](docs/CONCLUSIO.md)

| Startseite | Abendübung | Dehnpause |
|---|---|---|
| ![](docs/bilder/1-startseite.jpg) | ![](docs/bilder/2-abend-sinn.jpg) | ![](docs/bilder/5-dehnpause-uebung.jpg) |

Dehnpausen: 23 Übungen mit selbst gezeichnetem Übungsbild (`js/figuren.js`): Starthaltung blass, Endhaltung kräftig, Pfeil für die Bewegung. Je Pause eine Übung aus oben · Mitte · unten:

![](docs/bilder/8-uebungen-alle.jpg)

Helle Fassung (Übungsblatt): [docs/bilder/9-uebungen-hell.jpg](docs/bilder/9-uebungen-hell.jpg)

## Wie die Erinnerungen ankommen
1. Ein externer Wecker (cron-job.org) startet alle 30 Minuten den Workflow `.github/workflows/erinnerungen.yml`; `werkzeuge/zeitplan.mjs` prüft anhand von `erinnerungen.json` (Ortszeit, Sommer/Winter automatisch), ob etwas fällig ist. GitHubs eigener Zeitplan war stundenlang verspätet und wird nicht benutzt.
2. `werkzeuge/senden.mjs` schickt einen Web-Push (VAPID) mit nur `{ typ, zeit }` an das Abo im Secret `PUSH_ABO`.
3. Der Service Worker (`sw.js`) baut den Text selbst aus dem lokalen Stand („heute Nr. 4“, „Du sitzt seit …“). Nichts Persönliches verlässt das iPhone.

Secrets: `VAPID_PRIVATE_KEY`, `PUSH_ABO` (beide gesetzt; Abo erneuern siehe EINRICHTEN.md). Der öffentliche Schlüssel steht in `js/konfig.js`.
Wecker: cron-job.org, Job „Coach Wecker“; dessen GitHub-Schlüssel läuft am **17.12.2027** ab (EINRICHTEN.md Abschnitt 7).

## Lokal starten und testen
```
npm install
npm start          # http://localhost:8080
npm test           # Logik, Texte, Zeitplan, Service Worker, Push gegen Attrappe
```
Selbsttest in Actions (echtes Secret gegen die Attrappe, keine Mitteilung): Tag `selbsttest-<n>` pushen oder PR öffnen.
Handversand: Actions → **Erinnerungen** → Run workflow → Typ `test`, `abend` oder `dehnen` (sofort) bzw. `auto` (nur wenn fällig).

## Erweitern
Neuer Baustein (Wasser, Feierabend, Wochenrückblick …): Karte in `js/bausteine.js`, Ansicht in `js/app.js` (`ANSICHTEN`), Mitteilungstext in `js/texte.js`, Typ in `erinnerungen.json` und `werkzeuge/zeitplan.mjs` (`ladeKonfig`) zulassen.
Nach Änderungen an App-Dateien `VERSION` in `sw.js` erhöhen, sonst sieht das iPhone die neue Fassung erst beim zweiten Öffnen.

## Dateien
`index.html` · `css/app.css` · `js/app.js` (Oberfläche) · `js/logik.js` (testbare Logik) · `js/texte.js` (Mitteilungstexte) · `js/bausteine.js` · `js/figuren.js` (Übungsbilder) · `js/konfig.js` · `sw.js` · `manifest.webmanifest` · `icons/` (`werkzeuge/icons.py`) · `werkzeuge/` (Versand, Zeitplan, Attrappe, lokaler Server) · `test/`
