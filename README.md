# Grüne Bande Adventstreffen 3 – Spielesammlung

UNO, Skip-Bo und Skyjo im Browser: Lobby-Code, Anzeigenamen, Bots, kein Zeitlimit.

**Spielen:** Seite öffnen → auf die Kiste tippen → Spiel wählen → Namen eingeben → „Neue Lobby erstellen“ → Code an die anderen schicken → „Beitreten“.

Online-Mehrspieler läuft über einen kostenlosen öffentlichen Echtzeit-Server (MQTT). Es braucht keine Anmeldung und kein Konto.
Ohne Internet spielt man im Offline-Modus auf einem Gerät mit Bots.

Tests: `node test/unit.js`, `node test/sim.js uno 20 3` (vorher `index.html`-Skript nach `test/app.js` extrahieren). Details und Ausbauplan: `MULTIPLAYER-PLAN.md`.
