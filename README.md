# Tooling Management Trivia

Live trivia for trainings and events. The big screen hosts; players join from their phones with a QR code.

## Deploy (same as your other apps)
1. Create a new GitHub repository named `tm-trivia` and upload everything in this folder (src, public, db, wrangler.toml, README.md).
2. Cloudflare dashboard → Workers & Pages → Create → Import a repository → choose `tm-trivia` → Deploy.
   (No build command needed. The database `tm-trivia` is already created and loaded with the 25 questions.)
3. Open https://tm-trivia.<your-subdomain>.workers.dev → create your admin PIN the first time.

## Use
- Nuevo juego → choose Grupo 1–5 (the least played group is preselected) → Abrir sala.
- Players scan the QR, build their character, and join.
- Space / Enter / → on the keyboard advances: start → reveal → podium → next question → final winner.
- F = full screen. Questions, icons and fun facts can be edited in "Preguntas". History keeps every game (CSV export).

## Búsqueda en el mapa (map game)
- Main menu → "Búsqueda en el mapa" (or open /map).
- "Marcar zonas": click on the map where each device is. Up to 2 spots per device (✓ working and ⚠ off/missing); with 2 spots players must find the pair.
- Choose devices, seconds per round (15–120), Abrir sala. Players use the same QR. Wrong tap = 3 s lock.
- "Modo exhibición": full-screen animated map for when nobody is playing.
