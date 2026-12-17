# Push-Erinnerungen per GitHub Actions kommen nicht pünktlich – Problem und Lösungsvorschlag

Stand 17.12.2026, so umgesetzt (PR #6) mit einer Änderung: **ein** Wecker-Job alle 30 min mit `typ=auto` statt fester Jobs je Zeit
(der Workflow entscheidet aus `erinnerungen.json`). Gegengeprüft mit einer zweiten KI. Enthält keine Schlüssel oder persönlichen Daten.

## 1. Ausgangslage

- **App:** private Web-App (PWA, reines HTML/JS, kein Server) für Dehnpausen und eine Abendübung.
  Gehostet auf **GitHub Pages** (öffentliches Repo). Auf dem iPhone als Home-Bildschirm-App installiert.
- **Mitteilungen:** echte **Web-Push** (VAPID). Das iPhone liefert ein Push-Abo (Endpoint bei Apple + Schlüssel),
  das als GitHub-Secret `PUSH_ABO` liegt; der private VAPID-Schlüssel als Secret `VAPID_PRIVATE_KEY`.
  Es gibt nur ein Gerät, also ein Abo.
- **Absender:** GitHub-Actions-Workflow `erinnerungen.yml`. Er führt `node werkzeuge/senden.mjs` aus und schickt
  per `web-push` eine kleine Nachricht `{typ, zeit}`; den Text baut der Service Worker auf dem iPhone.
- **Auslöser bisher:** `on: schedule` (cron, UTC) plus `workflow_dispatch` (Handstart mit Auswahl `typ: test | abend | dehnen`).
- **Gewünschte Zeiten (Europe/Vienna):**
  - Abend: täglich 21:30
  - Dehnen: Mo–Fr 08:00, 10:00, 12:00, 14:00, 16:00, 18:00
- **Sommer-/Winterzeit:** cron kennt nur UTC. Deshalb stehen je Ortszeit zwei cron-Zeilen (UTC+1 und UTC+2) im Workflow;
  das Skript prüft beim Lauf, welche Zeile heute zuständig ist, und sendet nur dann.
- **Schutz gegen Verspätung:** Startet ein geplanter Lauf mehr als **120 min** nach der Sollzeit, sendet er nichts
  (eine Dehn-Erinnerung um 15 Uhr für 10 Uhr ist sinnlos).

## 2. Problem

Die Kette selbst funktioniert: Ein Handstart (`workflow_dispatch`) startet sofort, Apple nimmt die Nachricht an (HTTP 201)
und sie kommt am iPhone an. Auch die Probe-Mitteilung aus der App kommt an.

Die **geplanten** Läufe aber starten bei GitHub stundenlang zu spät oder gar nicht. Ausschnitt aus den Logs:

| Sollzeit (Ortszeit) | cron (UTC) | Start (UTC) | Verspätung | Ergebnis |
|---|---|---|---|---|
| 15.12. 21:30 | `30 20 * * *` | – | Lauf fehlt | nichts |
| 16.12. 18:00 | `0 17 * * *` | 16.12. 23:21 | 381 min | verworfen (zu spät) |
| 16.12. 21:30 | `30 20 * * *` | 17.12. 01:32 | 302 min | verworfen |
| 17.12. 08:00 | `0 7 * * *` | – | bis 12 Uhr kein Lauf | nichts |
| 17.12. 10:00 / 12:00 | `0 9` / `0 11` | – | kein Lauf | nichts |

Am 16.12. früh lagen die Verspätungen sogar bei 976–1033 min (16–17 h).
Repo ist neu (seit 15.12.) und öffentlich; die Zeitpläne liegen auf dem Standardzweig `main`.

**Einordnung:** Die GitHub-Doku sagt sinngemäß, dass `schedule`-Läufe bei hoher Last verzögert werden können
(besonders zur vollen Stunde) und bei sehr hoher Last auch ganz entfallen. Für minutengenaue Erinnerungen ist
`schedule` damit ungeeignet. Ob sich das bei diesem Repo von selbst bessert, ist nicht belegt.

## 3. Rahmenbedingungen

- Absender soll **GitHub** bleiben (keine iPhone-Kurzbefehle, kein eigener Server, PC läuft abends nicht).
- Kostenlos, wenig Pflege.
- Schlüssel nur als Secret, nie im Repo.
- Repo ist öffentlich (wegen GitHub Pages im Gratis-Plan).

## 4. Lösungsvorschlag: externer Wecker startet den Workflow über die API

Ein externer Cron-Dienst (Vorschlag: **cron-job.org**, kostenlos) ruft zu jeder Sollzeit die GitHub-REST-API auf
und startet den vorhandenen Workflow per `workflow_dispatch`. Solche Läufe startet GitHub sofort (beobachtet: Sekunden).

**Aufruf je Weckzeit:**

```
POST https://api.github.com/repos/<OWNER>/<REPO>/actions/workflows/erinnerungen.yml/dispatches
Header:  Authorization: Bearer <TOKEN>
         Accept: application/vnd.github+json
         X-GitHub-Api-Version: 2022-11-28
Body:    {"ref":"main","inputs":{"typ":"dehnen"}}     (bzw. "abend")
Antwort: 204 No Content = angenommen
```

**Jobs bei cron-job.org** (Zeitzone im Job auf Europe/Vienna → Sommer-/Winterzeit erledigt der Dienst):

| Job | Zeit | Tage | Body `typ` |
|---|---|---|---|
| Dehnen 08 | 08:00 | Mo–Fr | dehnen |
| Dehnen 10 | 10:00 | Mo–Fr | dehnen |
| Dehnen 12 | 12:00 | Mo–Fr | dehnen |
| Dehnen 14 | 14:00 | Mo–Fr | dehnen |
| Dehnen 16 | 16:00 | Mo–Fr | dehnen |
| Dehnen 18 | 18:00 | Mo–Fr | dehnen |
| Abend | 21:30 | täglich | abend |

(Alternativ ein Job „Dehnen“ mit Stunden 8,10,12,14,16,18 – dann nur 2 Jobs.)

**Token:** GitHub *fine-grained personal access token*, nur für dieses eine Repo,
Berechtigung nur **Actions: Read and write** (zum Starten von Läufen), mit Ablaufdatum.
Liegt nur bei cron-job.org. Missbrauch könnte höchstens Läufe dieses Repos starten
(also Erinnerungen auslösen) – keinen Code ändern, keine Secrets lesen.

**Änderung im Repo:**
- Den `schedule`-Block entfernen, damit verspätete GitHub-Läufe keine **doppelten** Mitteilungen schicken.
- Damit entfällt auch der „Wachhalter“ (GitHub schaltet nur *geplante* Workflows nach 60 Tagen ohne Commit ab;
  `workflow_dispatch` ist davon nicht betroffen).
- `erinnerungen.json` bleibt als Liste der Zeiten (die App zeigt sie an) und als Vorlage für die Wecker-Jobs.
- Anleitung `docs/EINRICHTEN.md` um die Einrichtung von Token und cron-job.org ergänzen.

**Überwachung:** cron-job.org zeigt je Job den Antwortcode (204 = ok) und kann bei Fehlern per Mail melden
(z. B. abgelaufenes Token → 401).

## 5. Verworfene oder schwächere Alternativen

| Weg | Bewertung |
|---|---|
| GitHub `schedule` behalten, Minute verschieben (z. B. 07:57) | Von GitHub empfohlen gegen Last zur vollen Stunde, hilft aber nicht gegen Stunden Verspätung. Höchstens Zusatz. |
| Verspätungsgrenze erhöhen | Bringt Erinnerungen zur falschen Zeit – sinnlos. |
| **Cloudflare Worker mit Cron Trigger** sendet direkt Web-Push | Technisch die sauberste Lösung (ein Glied weniger, minutengenau). Aber neues Konto, VAPID-Schlüssel läge bei Cloudflare, Umbau des Senders; GitHub wäre nicht mehr Absender. |
| Zeitplan auf dem eigenen PC | PC läuft abends nicht. |
| iPhone-Kurzbefehle (Automation) | Funktioniert lokal zuverlässig, ist aber nicht gewünscht. |
| Lokale geplante Mitteilungen in der Web-App | iOS-Web-Apps können keine Mitteilungen im Voraus planen (keine Notification Triggers). |

## 6. Fragen zum Gegenprüfen

1. Ist ein externer Trigger per `workflow_dispatch` der übliche/beste Weg, wenn GitHub der Absender bleiben soll?
2. Gibt es einen GitHub-eigenen Weg zu pünktlichen Zeitplänen (ohne bezahlte Runner)?
3. Ist die Token-Berechtigung (fine-grained, ein Repo, nur Actions: write) minimal und richtig?
4. Ist cron-job.org eine gute Wahl, oder gibt es einen zuverlässigeren Gratis-Wecker?
5. Wäre Cloudflare Worker (direkter Versand) langfristig klar besser?
