# Coach einrichten – Schritt für Schritt

Dauer: ca. 15 Minuten. Du brauchst das iPhone (iOS 16.4 oder neuer) und einmal GitHub (geht auch am iPhone in Safari).

> **Vorher (einmalig):** 1. Den Pull Request des Zweigs `claude/A-20261215-05` nach `main` mergen – erst dann gibt es unter Actions den Workflow „Erinnerungen“ und die Zeitpläne laufen.
> 2. Die App im Netz erreichbar machen (GitHub Pages) – das schaltest du selbst ein, siehe ganz unten „Veröffentlichen“.
> Adresse danach: **https://wolfgangbreinbauer.github.io/coach-app/**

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

## Zeiten ändern
Die Erinnerungen kommen aus GitHub (Abend 21:30, Mo–Fr 08:00 · 10:00 · 12:00 · 14:00 · 16:00 · 18:00). Ändern:
1. `erinnerungen.json` anpassen, 2. `node werkzeuge/zeitplan.mjs` ausführen, 3. auf `main` committen.
Oder einfach Claude bitten. Hinweis: GitHub startet geplante Läufe oft **einige Minuten später** (selten bis ~30 min). Läufe mit über 2 h Verspätung schicken nichts mehr.
Sommer-/Winterzeit stellt sich selbst um.

## Wenn keine Erinnerung kommt
- GitHub → **Actions** → **Erinnerungen**: letzter Lauf rot? Die Zeile „FEHLER“ sagt, was los ist.
  - „Abo abgelaufen“ → in der App **Einstellungen → Abo erneuern**, neuen Code in `PUSH_ABO` ersetzen.
  - „Noch kein Push-Abo“ → Schritt 3 fehlt.
- Fokus-Ausnahme (Schritt 4) und Mitteilungs-Einstellungen prüfen.
- Bei roten Läufen schickt GitHub dir eine Mail.

## Veröffentlichen (deine Entscheidung)
Mit dem kostenlosen GitHub-Konto geht GitHub Pages nur bei **öffentlichem** Repo. Im Repo liegt nur Programmcode, **keine** Sätze, kein Tagebuch, keine Schlüssel (die sind Secrets).
1. Repo **Settings** → ganz unten **Change visibility** → **Public**.
2. **Settings** → **Pages** → Source: **Deploy from a branch** → Branch **main**, Ordner **/ (root)** → **Save**.
3. Nach 1–2 Minuten ist die Adresse oben erreichbar. Weiter mit Schritt 1.
