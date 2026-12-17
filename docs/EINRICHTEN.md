# Coach einrichten – Schritt für Schritt

Dauer: ca. 15 Minuten. Du brauchst das iPhone (iOS 16.4 oder neuer) und einmal GitHub (geht auch am iPhone in Safari).

> **Stand 17.12.2026: alles eingerichtet** (Pages, Secrets, Wecker). Diese Anleitung braucht es erst wieder bei neuem iPhone,
> abgelaufenem Abo (Schritt 3) oder abgelaufenem Wecker-Schlüssel (Schritt 7, **17.12.2027**).
> Adresse der App: **https://wolfgangbreinbauer.github.io/coach-app/**

## 1. Auf den Home-Bildschirm
1. Am iPhone **Safari** öffnen (nicht Chrome) und die Adresse oben aufrufen.
2. Unten auf **Teilen** (Quadrat mit Pfeil) → **Zum Home-Bildschirm** → **Hinzufügen**.
3. Ab jetzt die App **nur über das Symbol am Home-Bildschirm** öffnen (Mond-Symbol „Coach“). Nur so gehen Mitteilungen.

## 2. Mitteilungen erlauben
1. In der App unten **Einstellungen** → **Mitteilungen einschalten** → bei der Frage **Erlauben**.
2. Es erscheint der **Abo-Code** (langer Text). **Kopieren** tippen.
3. Zur Probe: **Probe: Abend** tippen – eine Mitteilung erscheint direkt am iPhone.

## 3. Abo-Code bei GitHub hinterlegen (einmalig)
Der Code sagt GitHub, an welches iPhone die Erinnerungen gehen. Er bleibt geheim.
1. In Safari **github.com/WolfgangBreinbauer/coach-app** öffnen, anmelden.
2. **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
3. Name: `PUSH_ABO` · Secret: den kopierten Code einfügen → **Add secret**.
4. Test: **Actions** → links **Erinnerungen** → **Run workflow** → Typ `test` → **Run workflow**.
   Nach ca. 30 Sekunden kommt „Test: Mitteilungen kommen an. Passt.“

Zweites Gerät (z. B. iPad)? Beide Codes als Liste eintragen: `[ Code1 , Code2 ]`.

## 4. Fokus-Ausnahme (sonst schweigt der Coach abends)
1. iPhone-**Einstellungen** → **Fokus** → den Fokus, der um 21:30 an ist (z. B. **Schlafen** oder **Nicht stören**).
2. **Apps** → **Hinzufügen** → **Coach** auswählen → **Fertig**.
3. Außerdem: Einstellungen → **Mitteilungen** → **Coach**: Sperrbildschirm, Banner und Töne an.

## 5. Sätze eintragen
In der App **Sätze**: bis zu zehn Sätze, positiv und in der Gegenwart. Sie bleiben **nur auf dem iPhone** – nichts davon geht ins Netz.
Ein Satz ist erfüllt? **✓ erfüllt – ersetzen** tippen: er wandert ins Archiv „Erfüllt“, an seine Stelle kommt der neue.

## 6. Sicherung (wichtig)
Alles liegt nur im iPhone. Wird die App vom Home-Bildschirm gelöscht, sind Sätze und Tagebuch weg.
- **Tagebuch** → **Sicherung speichern** → **In Dateien sichern** → z. B. iCloud Drive. Am besten einmal pro Woche.
- Zurückholen: **Wiederherstellen** → die Datei wählen → bestätigen.

## 7. Wecker einrichten (einmalig, sonst kommen keine Erinnerungen)
GitHubs eigener Zeitplan startet Läufe oft stundenlang zu spät. Deshalb weckt ein kostenloser Dienst, **cron-job.org**,
den Workflow alle 30 Minuten. Der Workflow schaut in `erinnerungen.json`, ob gerade etwas dran ist – sonst tut er nichts.

**A. Schlüssel bei GitHub erstellen** (darf nur Läufe dieses Repos starten, sonst nichts)
1. github.com → rechts oben dein Bild → **Settings** → ganz unten **Developer settings**
   → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Name: `coach-wecker` · Expiration: **1 Jahr** (Kalender-Erinnerung zum Erneuern eintragen).
3. Repository access: **Only select repositories** → `coach-app`.
4. Permissions → Repository permissions → **Actions: Read and write**. Sonst nichts ändern.
5. **Generate token** → den Schlüssel (`github_pat_…`) kopieren. Er wird nur einmal gezeigt – nirgends sonst ablegen.

**B. Wecker bei cron-job.org anlegen**
1. Auf cron-job.org ein kostenloses Konto anlegen und anmelden.
2. **Cronjob erstellen**, Reiter **Allgemein**:
   - Titel: `Coach Wecker`
   - URL: `https://api.github.com/repos/WolfgangBreinbauer/coach-app/actions/workflows/erinnerungen.yml/dispatches`
   - Terminplan: **Alle 30 Minuten**
3. Reiter **Erweitert**:
   - Anfrage-Methode: **POST**
   - Header (Key und Wert):
     - `Authorization` · `Bearer github_pat_…` (der Schlüssel aus A)
     - `Accept` · `application/vnd.github+json`
     - `X-GitHub-Api-Version` · `2022-11-28`
     - `Content-Type` · `application/json`
   - Anfrage-Body: `{"ref":"main","inputs":{"typ":"auto"}}`
4. Reiter **Benachrichtigungen**: „die Ausführung des Cronjobs fehlschlägt“ einschalten.
5. **Erstellen**. Prüfen: zur nächsten vollen/halben Stunde erscheint bei GitHub → Actions ein Lauf „Erinnerung auto“;
   im Protokoll steht z. B. `Wecker – Ortszeit 15:30 (UTC+1): nichts fällig`. Im Verlauf bei cron-job.org: **204** = passt.
   (Der „Testlauf“-Knopf bei cron-job.org scheiterte an der Mensch-Prüfung – nicht nötig.)
6. **Schlüssel erneuern** (vor Ablauf): Teil A wiederholen, dann bei cron-job.org im Job den Header `Authorization` ersetzen.

Antwort **401** = Schlüssel falsch oder abgelaufen → neuen Schlüssel (A) und im Header ersetzen.
Antwort **404** = URL falsch oder Schlüssel ohne Zugriff auf `coach-app`.

## Zeiten ändern
Die Zeiten stehen in `erinnerungen.json` (Abend 21:30, Mo–Fr 08:00 · 10:00 · 12:00 · 14:00 · 16:00 · 18:00).
Ändern und auf `main` committen – fertig, am Wecker ändert sich nichts. Oder einfach Claude bitten.
Erlaubt sind nur Zeiten zur vollen oder halben Stunde (Wecker-Takt). Sommer-/Winterzeit stellt sich selbst um.
Kommt der Wecker mehr als 14 Minuten zu spät, wird die Erinnerung ausgelassen statt verspätet geschickt.

## Wenn keine Erinnerung kommt
- **cron-job.org** → Verlauf des Jobs: steht dort ein Fehler (401, 404, Zeitüberschreitung)? Siehe Abschnitt 7.
- GitHub → **Actions** → **Erinnerungen**: letzter Lauf rot? Die Zeile „FEHLER“ sagt, was los ist.
  - „Abo abgelaufen“ → in der App **Einstellungen → Abo erneuern**, neuen Code in `PUSH_ABO` ersetzen.
  - „Kein Push-Abo“ → Schritt 3 fehlt.
- Fokus-Ausnahme (Schritt 4) und Mitteilungs-Einstellungen prüfen.
- Bei roten Läufen schickt GitHub dir eine Mail, bei Weckerfehlern cron-job.org.

## Veröffentlichen (deine Entscheidung)
Mit dem kostenlosen GitHub-Konto geht GitHub Pages nur bei **öffentlichem** Repo. Im Repo liegt nur Programmcode, **keine** Sätze, kein Tagebuch, keine Schlüssel (die sind Secrets).
1. Repo **Settings** → ganz unten **Change visibility** → **Public**.
2. **Settings** → **Pages** → Source: **Deploy from a branch** → Branch **main**, Ordner **/ (root)** → **Save**.
3. Nach 1–2 Minuten ist die Adresse oben erreichbar. Weiter mit Schritt 1.
