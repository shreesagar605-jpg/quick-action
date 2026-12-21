# QUICK ACTION — Connected Road-Safety & Civic Ecosystem

Interactive web platform prototype implementing the complete 5-stage **QUICK ACTION** ecosystem:

1. **Vehicle Owner & Hardware Portal** (`index.html` / `js/app.js`) — Vehicle owner onboarding, Indian RTO registration, ICE emergency contacts, and AI dashcam / 6-axis IMU pairing.
2. **QUICK ACTION AI** (`js/canvas-sim.js`) — Animated Indian corridor dashcam feed + custom road photo upload with real-time CV bounding boxes, G-force shockwave telemetry, and Road Roughness Index (IRI).
3. **QUICK ACTION RESPONSE** (`js/crypto-utils.js`) — Crash & critical hazard incident creation, 112/108/ICE dispatch tracking, and tamper-evident SHA-256 Evidence Preservation Vault with exportable JSON bundles.
4. **QUICK ACTION CIVIC** — Automated triage and SLA tracking across BBMP Bengaluru, Greater Chennai Corp, NHAI Highway Authority, and BMC Mumbai.
5. **Verification Loop** — Closed-loop Before vs. After surface & IRI audit to prevent unverified or substandard repair closures.
6. **Market & IP Matrix** — Side-by-side comparison against Nayan Tech, RoadMetrics, RoadBounce, and NHAI's dashcam drive, plus a persistent prior-art & readiness checklist.

## Run Locally

No Node.js or Python installation is required.

- **Option A (Local HTTP Server on Windows PowerShell):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\start-server.ps1
  ```
  Then open `http://localhost:8765/` in your browser.
- **Option B (Direct File):**
  Open `index.html` directly in Microsoft Edge or Google Chrome.

## Live Demo & GitHub Sync

- **Public URL (GitHub Pages):** https://shreesagar605-jpg.github.io/quick-action/
- **Repository:** https://github.com/shreesagar605-jpg/quick-action

Whenever you make local edits, push them directly to `main` (which automatically updates the live GitHub Pages site) using:
```powershell
powershell -ExecutionPolicy Bypass -File .\sync-github.ps1 -Message "Describe your change"
```
