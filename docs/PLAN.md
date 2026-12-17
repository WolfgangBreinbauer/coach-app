# Plan – Coach-App (A-20261215-05)

Private Web-App (PWA) fürs iPhone. Plain HTML/CSS/JS, keine Build-Kette. Daten nur am Gerät.

## Aufbau

| Teil | Datei(en) | Aufgabe |
|---|---|---|
| Oberfläche | `index.html`, `css/app.css`, `js/app.js` | Startseite, Abendübung, Dehnpause, Tagebuch, Einstellungen |
| Logik (testbar) | `js/logik.js` (ES-Modul) | Rotation, Tage in Folge, Zeitaufteilung je Sinn, Sicherung prüfen |
| Texte | `js/texte.js` (klassisch) | Mitteilungstexte; von App, Service Worker und Tests genutzt |
| Bausteine | `js/bausteine.js` | Liste der Bausteine – neue (Wasser, Feierabend …) hier eintragen |
| Offline + Push | `sw.js`, `manifest.webmanifest`, `icons/` | Cache, Push-Empfang, Text aus lokalem Zustand bauen |
| Versand | `.github/workflows/erinnerungen.yml`, `werkzeuge/senden.mjs` | Wecker cron-job.org alle 30 min → workflow_dispatch typ=auto → Web-Push mit VAPID |
| Zeiten | `erinnerungen.json`, `werkzeuge/zeitplan.mjs` | Ortszeiten (Zeitzone aus der Datei) → `faellig()` entscheidet je Weckruf |
| Tests | `test/*.test.mjs` | `node --test`: Logik, Texte, Zeitplan, Push gegen Attrappe |

## Entscheidungen (umkehrbar)
- **Speicher:** `localStorage` in der App; Spiegel für den Service Worker in der Cache-API (Satz-Nr., letzte Dehnpause), damit die Mitteilung „heute Nr. X“ ohne Server kennt.
- **Push ohne eigenen Server:** Die App zeigt das Push-Abo als Text; du legst es als GitHub-Secret `PUSH_ABO` ab. Privater VAPID-Schlüssel nur als Secret `VAPID_PRIVATE_KEY`, öffentlicher in `js/konfig.js`.
- **Zeitplan (geändert 17.12.):** GitHub-`schedule` startete 5–17 h zu spät oder gar nicht. Jetzt weckt cron-job.org alle 30 min per `workflow_dispatch` (typ=auto); `faellig()` sendet, was laut `erinnerungen.json` dran ist (Fenster −3/+14 min, nie doppelt). Zeiten ändern = `erinnerungen.json` auf `main` committen; nur :00/:30.
- **„Später erinnern“:** iPhone-Web-Apps können keine Mitteilung selbst zeitversetzt planen. Daher: Erinnerung in 20 min, solange die App offen ist; sonst kommt die nächste geplante Dehnpause.
- **Tests in Actions** nur über Tag `selbsttest-*` oder PR (spart Minuten); Wecker-Läufe starten den Workflow auf `main`.

## Etappen
1. Plan (diese Datei) ✓
2. App-Gerüst, Logik + Tests, Startseite ✓
3. Abendübung (Sinn für Sinn, Zeitgeber, Tagebuch, Rotation, rückwärts, Satz erfüllt) ✓
4. Dehnpause (3 Übungen, 30-s-Zeitgeber, Erledigt/Später) ✓
5. Service Worker, Manifest, Icons, Sicherung/Wiederherstellung ✓
6. Push: Versandskript, Workflow, Zeitplan, Test gegen Attrappe, Selbsttest in Actions ✓
7. `docs/EINRICHTEN.md`, README, Bildschirmfotos, Prüfer, PR ✓
8. Übungsbilder (A-07), Dehnzeiten, Halbzeit-Piep + Lese-Ansicht, Wecker statt GitHub-Zeitplan ✓ (Entscheidungen: `CONCLUSIO.md`)

## Veröffentlichen (nur der Repo-Besitzer entscheidet)
Repo öffentlich / GitHub Pages einschalten = Veröffentlichung → Frage 🔴 im Protokoll. Free-Plan: Pages nur bei öffentlichem Repo. (Die 60-Tage-Abschaltung betrifft nur `schedule`, nicht mehr relevant.)
