# AI Video Studio

Responsive Web-App (PWA) für Handy und PC. Enthält Text-zu-Video und Bild-zu-Video über die Runway-Dev-API, Statusabfrage, Videovorschau und Download.

## Lokal starten
- Node.js 20 oder neuer
- `npm install`
- `.env.example` nach `.env` kopieren und `RUNWAYML_API_SECRET` setzen
- `npm start`
- Browser: `http://localhost:3000`

## Online veröffentlichen
Dieses Repository enthält Frontend und Node.js-Backend. GitHub speichert den Quellcode; GitHub Pages kann das Node-Backend nicht ausführen. Für eine funktionierende öffentliche App muss der Node-Service bei einem Node.js-Host (z. B. Render) bereitgestellt werden.

Eine Render-Service-Vorlage liegt in `render.yaml`. Beim Einrichten muss `RUNWAYML_API_SECRET` als geheime Umgebungsvariable im Hosting-Dashboard hinterlegt werden. Niemals einen echten API-Schlüssel in GitHub hochladen.

## Enthalten
- Text-zu-Video
- Bild-zu-Video mit öffentlich erreichbarer HTTPS-Bildadresse
- 16:9, 9:16 und 1:1
- 5- oder 10-Sekunden-Clips
- Statusabfrage, Vorschau und Download
- Installierbare PWA-Grundstruktur

Voiceover, Musik-Mixing, Timeline-Editor, Konten und dauerhafte Projektbibliothek sind noch nicht integriert.

## Sicherheit
Dies ist ein Starterprojekt, keine fertige SaaS-Plattform. Vor einem öffentlichen Start sollten unter anderem Authentifizierung, Rate-Limits, Kostenlimits, Moderation und Datenschutz ergänzt werden. Generierungen können Anbieter-Credits verbrauchen.
