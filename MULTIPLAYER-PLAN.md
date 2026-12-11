# Grüne Bande Spielesammlung – Plan für echten Multiplayer über Lobby-Codes (kostenlos)

## 1. Architektur-Empfehlung

**Empfehlung: Firebase Realtime Database (Spark-Tarif, kostenlos)**, dazu ein kleiner Schritt in Richtung
„Server prüft die Züge“ mit Firebase-Security-Rules. Später optional: Cloudflare Worker + Durable Object.

| Option | Kosten | Passt zu reinem HTML/JS? | Bewertung |
|---|---|---|---|
| **Firebase Realtime Database** | Spark gratis: 1 GB Speicher, 10 GB/Monat Download, 100 gleichzeitige Verbindungen | Ja, auch ganz ohne SDK über REST + Server-Sent-Events | **Beste Wahl.** Die Datei hat schon einen fertigen Adapter (`fbAdapter`) und den Dialog „⚙ Server“. Ein Spiel = ein JSON-Dokument, das passt genau zum Datenmodell. |
| Supabase Realtime | Free: 500 MB DB, 200 gleichzeitige Realtime-Verbindungen, **Projekt pausiert nach 7 Tagen ohne Aktivität** | Ja, über `supabase-js` | Gut, aber es braucht Tabellen, SQL und RLS-Policies. Fürs Adventstreffen (selten genutzt) ist die Pause nervig. |
| Eigener WebSocket-Server (Node auf Render/Fly/Glitch) | Gratis-Tarife schlafen ein oder haben Limits | Ja | Volle Kontrolle (echte Server-Autorität), aber Hosting, Kaltstart (≈ 30–60 s bei Render Free) und Wartung. |
| Cloudflare Worker + Durable Objects | Free-Tarif reicht für Hobby-Nutzung | Ja, WebSocket | Technisch am saubersten (ein Objekt pro Lobby = autoritativer Spielserver), aber mehr Aufwand. Guter **Schritt 2**, wenn Schummeln wirklich ein Thema wird. |

Begründung für Firebase: Es gibt keinen Server, den man betreiben muss. Es läuft sofort mit dem vorhandenen Code
(nur die URL eintragen), Echtzeit-Updates kommen per Streaming, und 100 gleichzeitige Verbindungen reichen locker
für mehrere Tische der Grünen Bande.

### Datenmodell (so wie es der Code schon nutzt)
```
games/
  uno_ABCD/
    d            -> JSON-String des ganzen Spielstands {phase, host, order, hands, deck, seq, gid, round, auto, ...}
    p/
      u1a2b3c4/d -> {"id":"u1a2b3c4","name":"Mattis","t":...}
      bot1/d     -> {"id":"bot1","name":"Bot 1","bot":true}
```
* **Lobby-Code** = Schlüssel `uno_ABCD`. 4 Zeichen aus 32 Symbolen ergeben ≈ 1 Mio Codes. `GB.newCode` prüft, dass der Code frei ist.
* **seq/gid/round**: Jeder Schreibvorgang erhöht `seq`. Clients verwerfen ältere Stände (`GB.stale`). `gid` trennt Partien voneinander.

## 2. Schritt-für-Schritt-Umsetzung

### Schritt 1 – Firebase einrichten (15 Minuten)
1. Auf console.firebase.google.com ein Projekt anlegen (ohne Analytics). Dann **Build → Realtime Database → Datenbank erstellen**, Region `europe-west1`.
2. Die Datenbank-URL kopieren (`https://<projekt>-default-rtdb.europe-west1.firebasedatabase.app`).
3. Die URL in der HTML-Datei bei `const EXT_URL=''` eintragen. Dann brauchen die Mitspieler nichts einzustellen. Alternativ trägt jeder die URL im Menü unter „⚙ Server“ ein.
4. Statt des Testmodus diese Regeln setzen (Grundschutz, siehe Schritt 4):
```json
{
  "rules": {
    ".read": false, ".write": false,
    "games": {
      "$g": {
        ".read": true,
        "d": {
          ".write": true,
          ".validate": "newData.isString() && newData.val().length < 60000"
        },
        "p": { "$pid": { "d": {
          ".write": true,
          ".validate": "newData.isString() && newData.val().length < 300"
        } } }
      }
    },
    "_test": { ".read": true, ".write": true }
  }
}
```
   Damit kann niemand die ganze Datenbank auslesen oder löschen, und die Größe der Daten ist begrenzt.

### Schritt 2 – Lobby & Beitritt (im Code schon umgesetzt)
* **Erstellen**: `GB.newCode` sucht einen freien Code, legt `games/<spiel>_<CODE>` mit `phase:'lobby', host:<id>` an und trägt den Spieler unter `p/<id>` ein.
* **Beitreten**: Code oder Link (`#uno-ABCD`) → Name eingeben → Eintrag unter `p/<id>`. Die Spieler-ID gilt **pro Browser-Tab** (sessionStorage), sodass zwei Fenster zwei Spieler sind.
* **Wiedereinstieg**: Kommt jemand mit gleichem Namen in eine laufende Partie zurück, übernimmt er seinen Platz (`GB.claim`).
* **Verlassen**: Wer zurück zur Kiste geht oder den Tab schließt, wird aus der Lobby ausgetragen. Wer als Gastgeber in der Lobby geht, gibt die Rolle weiter. Fehlt der Gastgeber, kann jeder „Selbst Gastgeber werden“.
* **Anzeigename**: höchstens 16 Zeichen und HTML-escaped. Optional später: doppelte Namen in einer Lobby mit „(2)“ kennzeichnen.

### Schritt 3 – Synchronisation der Züge
Aktuell gilt: *Der Client am Zug berechnet den neuen Zustand und schreibt das ganze Dokument.* Alle anderen bekommen
das Update per Stream. Für eine Hobby-Runde ist das robust genug. Verbesserungen in dieser Reihenfolge:
1. **Konfliktschutz per ETag** (Firebase REST kann das ohne SDK): `GET` mit Header `X-Firebase-ETag: true`, dann `PUT` mit `if-match: <etag>`. Antwortet der Server mit 412, wurde inzwischen ein anderer Zug geschrieben. Dann den neuen Stand laden und den Zug neu prüfen. So geht kein Zug verloren, wenn zwei Geräte gleichzeitig schreiben (z. B. Bot-Backup und Mensch).
2. **Zug-Log statt Zustand** (optional): `games/x/moves/<seq>` = `{by, type, args}`. Jeder Client wendet die Züge deterministisch an. Dafür braucht es einen gemeinsamen Zufalls-Seed pro Runde (`gid`), damit das Mischen überall gleich ist.
3. **Präsenz**: `p/<id>/last = Date.now()` alle 20 s. Wer > 60 s still ist, wird grau angezeigt. Nach einiger Zeit kann der Gastgeber einen Bot einsetzen (der Knopf „🤖 Bot spielt für …“ ist schon eingebaut).

### Schritt 4 – Bots im Multiplayer
* Bots sind Einträge `bot1…bot8` mit `bot:true`. Die Bot-Züge rechnet **ein** Gerät: der Gastgeber, sonst der nächste Mensch am Tisch, sonst ein Zuschauer (`GB.drivers`). Die Backup-Geräte warten jeweils 4 s länger und greifen nur ein, wenn sich der Zustand nicht geändert hat.
* `GB.botRunner` versucht erst den normalen Zug, dann einen Notfall-Zug und danach alle 1,5 s erneut. So bleibt ein Bot nicht hängen.
* Menschen, die weg sind, kann jeder am Tisch durch einen Bot vertreten lassen (`auto`). Der Mensch kann jederzeit mit „Wieder selbst spielen“ zurück.

### Schritt 5 – Schutz gegen ungültige Züge
* **Stufe 1 (eingebaut)**: Jede Zugfunktion prüft selbst: Ist der Spieler dran? Ist es die richtige Phase? Ist die Karte erlaubt? Bei UNO zum Beispiel Farbe/Zahl/Symbol, +4 nur ohne passende Farbe und nach dem Ziehen nur die gezogene Karte. Auch manipulierte Klicks oder veraltete Dialoge werden so verworfen.
* **Stufe 2 (Empfangsprüfung)**: Jeder Client prüft eingehende Zustände auf Plausibilität, bevor er sie übernimmt: Kartenanzahl gleich (UNO 108, Skip-Bo 162, Skyjo 150), `seq` genau +1, nur die Hand des Spielers am Zug hat sich verändert. Unplausible Stände werden verworfen und gemeldet. Die Simulation in `test/sim.js` prüft genau diese Invarianten.
* **Stufe 3 (echte Autorität, später)**: Ein Cloudflare Worker mit Durable Object pro Lobby nimmt nur Züge `{type, args}` entgegen, prüft sie mit **derselben** Spiellogik und schreibt den Zustand. Die Clients bekommen dann auch nur ihre eigene Hand zu sehen. Gegen Schummeln über die Entwicklertools hilft nur diese Stufe.

## 3. Kostenloses Hosting & Testplan

### Frontend (eine einzige HTML-Datei)
* **GitHub Pages** (empfohlen): Repo anlegen, die Datei als `index.html` hochladen, dann *Settings → Pages → Branch main*. Die URL lautet dann `https://<name>.github.io/<repo>/`. Kostenlos und mit HTTPS.
* Alternativen: Netlify Drop (Datei per Drag & Drop auf app.netlify.com/drop) oder Cloudflare Pages.
* Als Claude-Artifact veröffentlicht kann die Seite auch die eingebaute Claude-Datenbank nutzen (`claude.use('db')`). Dann braucht es dort gar keinen eigenen Server.

### Backend
* Firebase Realtime Database (Spark). Kein eigener Server nötig, die Datenbank wird direkt aus dem Browser per REST/SSE angesprochen.

### Testplan
1. **Lokal, ein Gerät**: Seite öffnen → Spiel wählen → Lobby erstellen → 3 Bots → Spiel starten. Eine Runde bis zum Ende spielen, auch die Sonderkarten (+2, +4 und Farbwahl bei UNO; voller Haufen bei Skip-Bo; Spalte abräumen und Rundenende bei Skyjo).
2. **Mehrere Fenster, ein Rechner**: Fenster A erstellt die Lobby, Fenster B (normales Fenster oder Inkognito) tritt mit dem Code bei. Dank der Tab-ID sind das zwei Spieler. Prüfen: Spielerliste live, Start nur beim Gastgeber, Züge erscheinen in < 1 s im anderen Fenster.
3. **Abbruch-Fälle**: Fenster B während der Partie schließen. In A „🤖 Bot spielt für B“ wählen, die Partie läuft weiter. B wieder öffnen (gleicher Name, Link), dann „Wieder selbst spielen“. Den Gastgeber in der Lobby schließen, B wird Gastgeber.
4. **Mehrere Geräte**: Den Link per Messenger an 2–3 Handys schicken (WLAN und Mobilfunk). Auf Reconnect achten (Flugmodus kurz an und aus).
5. **Automatisiert**: `node test/sim.js uno 50 3` (analog `skipbo`, `skyjo`). Die Simulation spielt komplette Partien und prüft Kartenzahl, Hänger und Fehler. Optional Playwright mit 2 Browser-Kontexten gegen die gehostete Seite und eine Test-Firebase-DB.
6. **Last/Limits**: 100 gleichzeitige Verbindungen ≈ 100 offene Spieler-Tabs. Für die Grüne Bande reicht das sicher.
