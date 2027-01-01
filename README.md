# AquaPulse IWS

**Saving Every Drop Before It Disappears Underground**

Surge-Aware IoT Leak & Contamination Early-Warning Platform for Intermittent Water Supply (IWS) Networks.

- **Team:** STORMBREAKER
- **Event:** INCURSION 2027
- **Institution:** SSBT's College of Engineering and Technology, Jalgaon

---

## Live Prototype

- **Shareable Preview:** https://ais-pre-ezldmtdn5o74mb64l64cbj-734533544638.asia-east1.run.app

---

## Problem & Core Innovation

Traditional leak detection fails during **intermittent water supply (1–3 hours/day)** because normal pipe-filling surges, air purging, and valve openings trigger constant false alarms.

AquaPulse IWS uses a **three-state surge-aware detection engine** paired with dual-point flow and pressure monitoring:

1. **State 1 — Dry Mode / Idle:** Pipeline is depressurized. Monitors for negative pressure and back-siphonage / groundwater intrusion risk while keeping IoT nodes in low-power sleep cycles.
2. **State 2 — Surge Masking / Pipe Filling:** Detects supply startup and suppresses transient pressure spikes during a configurable first **15-minute masking window** so normal filling does not trigger false leak alerts.
3. **State 3 — Steady Flow Monitoring:** Continuously compares inlet (`Q_in`) and outlet (`Q_out`) flow rates and pressure drop (`ΔP`) to detect persistent leakage patterns.

### Mass-Balance Formulas

```text
Water Imbalance = Q_in - Q_out
Water Loss Percentage = ((Q_in - Q_out) / Q_in) × 100
```

---

## Key Features

- **Role-Based Dashboards:** Super Admin / Municipal Authority, Monitoring Operator, and Field Technician views with instant Demo Role buttons and Firebase Auth support.
- **Interactive Pipeline Simulator:** Animated SVG pipeline (`Water Source → Inlet Sensor → Underground DMA → Outlet Sensor → Distribution Zone`) with controls for startup surge, steady flow, small leak, major burst, negative pressure, sensor failure, and live telemetry charts.
- **Three-State Engine Config:** Editable thresholds for surge masking window, water loss %, pressure drop (`bar`), negative pressure (`bar`), and minimum abnormal duration.
- **GIS Pipeline Map (Leaflet / OpenStreetMap):** Interactive map centered on Jalgaon (`Sector 1–5` DMAs) with color-coded pipeline segments (Green: healthy, Blue: supply active, Yellow: suspicious, Red: leak), sensor/technician markers, filters, and zone inspection drawer.
- **IoT Sensor Management:** Full CRUD for sensor nodes (add, edit, pause/activate, delete), search/filters, and historical reading charts.
- **Simulated AI Anomaly Engine:** Clearly labeled client-side simulation mirroring the proposed Python **Isolation Forest** anomaly scoring layer, with feature explanations.
- **Alert & Notification Center:** Triage workflows (Pending → Acknowledged → Assigned → Resolved), technician dispatch modal, and clearly labeled **simulated WhatsApp / SMS message previews**.
- **Contamination Early Warning:** Negative-pressure and draining risk monitoring (explicitly labeled as an early risk indicator, not a lab water-quality test).
- **Field Technician & Maintenance Tracking:** Crew roster, task creation, status progression, and verified post-repair water savings.
- **Water Flow Analytics & Reports:** Interactive Recharts visualizations (line, bar, pie), date filters (`Today`, `7 Days`, `30 Days`, `Custom`), CSV export, and printable reports.
- **Architecture, Economics, Impact & Roadmap:** 4-layer architecture diagram, projected cost/ROI comparison (`₹2,500–₹4,000` vs `₹40,000+` acoustic sensors), interactive water-saving calculator, and 4-phase AMRUT 2.0 rollout roadmap.
- **Admin Console:** User role management, DMA zone provisioning, system activity logs, and one-click Firestore demo seeding.

---

## Prototype Transparency Notes

- **AI Anomaly Detection:** Simulated in TypeScript on the client side; no live Python scikit-learn backend is connected in this prototype.
- **WhatsApp / SMS Notifications:** Rendered as UI previews only; no external messaging API is connected.
- **Contamination Monitoring:** Tracks negative-pressure risk factors only and does not replace laboratory water-quality testing.
- **Cost & ROI Figures:** All financial and ROI values are projected engineering estimates.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Charts & Icons:** Recharts, Lucide React
- **GIS Mapping:** Leaflet + OpenStreetMap
- **Backend & Persistence:** Firebase Authentication & Cloud Firestore (`firestore.rules` + `firebase-blueprint.json`)
- **Planned Production Extensions:** ESP32 + YF-S201 flow meters + 0–1.2 MPa pressure transducers, LoRaWAN, MQTT broker, Python Isolation Forest service

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` if needed for runtime configuration. Firebase client config is loaded from `firebase-applet-config.json`.

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

4. **Type-check & build**
   ```bash
   npm run lint
   npm run build
   ```

---

## Authentication & GitHub Login Setup

### In this prototype
- **One-Click Demo Login:** Super Admin, Monitoring Operator, and Field Technician buttons work immediately with local browser persistence.
- **Google Sign-In:** Configured with Firebase Authentication and syncs user profiles and workspace records to Cloud Firestore.
- **Email/Password Login:** Wired to Firebase Auth. To enable it in your own Firebase project, open **Firebase Console → Authentication → Sign-in method → Email/Password → Enable**.

### Pushing this repo to GitHub
1. Click the **GitHub** integration button in AI Studio (or connect via your GitHub account).
2. Authorize access and select a new or existing repository.
3. Push the workspace files (this `README.md` will automatically render on the repository homepage).

### Optional: Adding "Sign in with GitHub" inside the app
If you want app users to log in with GitHub via Firebase Auth:
1. Create a GitHub OAuth App at **GitHub → Settings → Developer settings → OAuth Apps**.
2. Set the Authorization callback URL to your Firebase handler:
   `https://<your-firebase-project-id>.firebaseapp.com/__/auth/handler`
3. In **Firebase Console → Authentication → Sign-in method → GitHub**, enable the provider and paste your Client ID and Client Secret.

---

## Recommended Hackathon Demo Sequence

1. Start in **Dry Mode** inside the **Pipeline Simulator**.
2. Click **Start Supply (Filling Surge)** and observe **State 2: Surge Masking** ignoring the startup pressure spike.
3. Wait or click **Skip to Steady Flow** to enter **State 3: Steady Flow Monitoring**.
4. Click **Simulate Small Leak** or **Major Pipeline Burst** to see real-time `Q_in - Q_out` imbalance and loss %.
5. Confirm the automatic alert in **Alert Center** (including simulated WhatsApp/SMS preview).
6. Open **GIS Pipeline Map** to view the highlighted red/yellow pipeline segment.
7. **Assign a Field Technician** from the map drawer or alert card.
8. Mark the task/alert **Resolved / Repaired** and review updated **Water Saved** totals on the Overview dashboard.

---

## Security Note

Please review and customize `firestore.rules` for your specific municipality, organization roles, and production compliance requirements before deploying publicly.

---

## License

Developed for **INCURSION 2027** by **Team STORMBREAKER** — SSBT's College of Engineering and Technology, Jalgaon.
