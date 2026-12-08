# JAM Nail Spa Christmas Raffle

Run the raffle on the host laptop with Node.js 22.12+ and a modern browser.

```sh
npm install
npm run dev
```

Open the local URL Vite prints. Use the following commands to build and preview the production files.

```sh
npm run build
npm run preview
```

The build is in `dist/`. Once dependencies are installed, the raffle can run offline. Keep using the same browser profile and local URL (including its port) throughout the event so the app can find its saved progress.

Select **Fullscreen** for the projector, **Spin the Wheel** to draw, and **×** to close each winner announcement and advance. A reload during a spin restores the selected winner and shows the result. **Organizer** shows the prize order, eligibility, and results. Use **Download CSV** to save a copy before confirming **Reset Raffle**.

Edit roster names, stable IDs, and the ordered prizes in [src/raffle-data.ts](src/raffle-data.ts) before starting a new raffle. Keep participant and prize IDs unique. The organizer panel is a display control. The full roster and eligibility data are included in the client app.

Run `npm test` for the draw, persistence, CSV, and wheel alignment checks.

