# Entscheidungen (Repo-Besitzer)

Neueste oben. Technische Begründungen: [PLAN.md](PLAN.md) · Wecker-Hintergrund: [wecker-problem-und-loesung.md](wecker-problem-und-loesung.md)

## 17.12.2026
- **Erinnerungen über einen externen Wecker:** GitHubs eigener Zeitplan war 5–17 h verspätet. Jetzt startet **cron-job.org**
  (Job „Coach Wecker“, alle 30 min, Fehler-Mail an) den Workflow mit `typ=auto`; der Workflow entscheidet aus `erinnerungen.json`.
  Gewählt: **ein** Job alle 30 min statt fester Jobs je Zeit – Zeiten ändern nur im Repo. Zeiten nur :00/:30.
- **Schlüssel `coach-wecker`** (GitHub fine-grained, nur `coach-app`, nur Actions: Read and write) **läuft am 17.12.2027 ab**
  → vorher neuen Schlüssel erstellen und bei cron-job.org im Header `Authorization` ersetzen (EINRICHTEN.md Abschnitt 7).
- **Nicht** über iPhone-Kurzbefehle; GitHub bleibt Absender. Cloudflare-Worker nur, falls der Wecker sich nicht bewährt.
- **Dehnpause:** Bei Übungen „je Seite“ kurzer Piep zur Halbzeit; jede Übung erst lesen (Uhr steht), Start per Knopf oder Tipp auf den Ring.

## 16.12.2026
- **Dehnzeiten:** Mo–Fr 08:00 · 10:00 · 12:00 · 14:00 · 16:00 · 18:00. **Abend:** täglich 21:30.
- Bei neuem Home-Bildschirm-Symbol entsteht ein neues Push-Abo → Abo-Code neu als Secret `PUSH_ABO` eintragen.
  Die App deshalb **nicht** löschen und neu anlegen (Sätze und Tagebuch liegen nur im Gerät).

## 15.12.2026
- Repo **öffentlich**, **GitHub Pages** an (Free-Plan). Im Repo nur Code – keine Sätze, kein Tagebuch, keine Schlüssel.
- Übungsbilder selbst gezeichnet (keine fremden Bilder), Stil Übungsblatt mit Pfeilen.
