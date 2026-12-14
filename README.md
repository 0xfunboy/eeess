<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=160&section=header&text=eeess&fontSize=60&fontColor=fff&animation=fadeIn&fontAlignY=38" width="100%"/>

<img src="https://skillicons.dev/icons?i=ts,js,html,nodejs&theme=dark" alt="Tech stack"/>

</div>

# eeess

**Entropy & Emergence Simulation Survival** is an interactive lab for a
question about exploration. When agents can meet their basic needs, how
does taking risks affect the way their behavior diverges?

The paper proposes a link between survival, voluntary exploration and identity.
The [simulation](components/SimulationPage.tsx) lets you examine that hypothesis
within a simplified model. Start with a baseline run, then increase scarcity
while holding the other controls fixed. Compare survival and divergence at
the same tick across several runs. Individual outcomes vary with random events.

## What this is

The React and TypeScript app has three views.

1. Paper
A clean, readable “paper page” that states the thesis and frames the experiment.

2. Simulation
A real-time, parameter-driven simulation that runs populations of abstract agents (Human Child, Canine Puppy, Artificial Neural Network), rotates them across different environment regimes, and visualizes emergent divergence over time.

3. The Hive
A UI concept for a distributed participation layer: identity, node ID, local telemetry, and a “join the grid” call-to-action. In this repo it’s presented as a productized interface concept (not a real distributed compute network yet).

---

## Quick start

### Requirements
- Ubuntu / Linux
- Node.js 23.3 (or any modern Node that supports Vite)
- pnpm recommended (required for backend install below)

### Run locally

Install dependencies once with `pnpm install`. Start the two processes
from the repository root in separate terminals.

| Process | Command | Address |
| --- | --- | --- |
| [API and simulation worker](server/index.js) | `pnpm dev:server` | `http://localhost:8787/api/global/live` |
| [Vite frontend](vite.config.ts) | `pnpm dev` | `http://localhost:5173` |

Vite forwards `/api` calls to the worker. To preview a production build,
run `pnpm build` followed by `pnpm preview --port 4173`. A separate web
server needs its own route to the API.

### Backend API and worker

- The global rolling simulation runs inside the backend worker and pushes live updates via SSE `/api/stream`.
- Persistence: `data/eeess.db` (SQLite via sql.js). Snapshots every 5 minutes.
- Systemd service example (user): `~/.config/systemd/user/eeess-backend.service`.

Key API routes
- `GET /api/global/live` current global state
- `GET /api/stream` SSE stream (1–2s cadence)
- `GET /api/epochs` / `GET /api/epochs/:id`
- `GET /api/reports` / `GET /api/reports/:id`
- `POST /api/runs` (config, seed, userId, epochId?) → run_id
- `GET /api/runs/:id`
- `POST /api/runs/:id/close` (status, metrics[])
- `POST /api/findings` (runId?, epochId?, score, tags[], evidence, contributorId)
- `GET /api/leaderboard`
- `GET /api/feed` (latest findings)

Global worker behavior
- Continuous “mother” simulation ticking every second.
- Weekly epochs (ISO week). Auto-rotate when week ends; generates a markdown report and seeds the next epoch params.
- EmergenceScore combines stability, entropy thresholding, divergence, and efficiency robustness.
- Params auto-mutated per epoch based on findings (deterministic small deltas).
- Snapshots to DB every 5 minutes.

---

## Optional: AI Insights (Gemini)
This project supports optional AI-generated commentary and report output via Gemini.

Create or edit:
.env.local

Add:
VITE_GEMINI_API_KEY=your_key_here

If the key is missing, the simulation still runs, but the “insight/report” generation will be limited or disabled. Keys are injected client-side; do not use production secrets here.

---

## Repository structure

- App.tsx
Main app shell and navigation between Paper / Simulation / The Hive.

- index.tsx, index.html, vite.config.ts, tsconfig.json
Standard Vite React setup.

- constants.tsx
Shared constants for UI and simulation defaults.

- types.ts
Shared TypeScript types for agent state, environment settings, metrics, and Hive model.

- components/
  - PaperPage.tsx
  Renders the conceptual paper content in a clean, readable layout.

  - SimulationPage.tsx
  The live simulation dashboard, controls, and charts.

  - HivePage.tsx
  The “distributed grid” participation UI (identity, telemetry, contributions, and status panels).

- services/
  - HiveService.ts
  Client-side service that manages Hive identity and local node state (seed phrase, node id, contributions).

- metadata.json
Project metadata used for labeling/versioning.

---

## The experimental concept (what the simulation is trying to show)

### Agents
The simulation uses three agent archetypes:
- Human Child
- Canine Puppy
- Artificial Neural Network

They are intentionally modeled as functionally comparable “systems”:
no language, no explicit self-model, no symbolic reasoning, no external knowledge.

Each agent starts with a survival constraint:
maintain energy above a threshold while minimizing risk.

### Environments
Agents are exposed to varying regimes, conceptually representing environments like:
stable, chaotic, hostile, rich, social.

Key point:
environments are not permanently assigned to a given agent type.
They are rotated over time to isolate the effect of environment statistics vs. “organism identity”.

### Core hypothesis
Early behavior is dominated by low-entropy optimization (stability and survival).
Individuality and “mind-like” divergence emerges when a system can afford to voluntarily engage with entropy:
explore, accept inefficiency, take controlled risk, and produce irreversible deviations.

Identity in this framing is an “entropic trace”:
the historical record of entropy embraced.

---

## How the simulation works (high level)

The simulation runs in ticks.
Each tick:
1. Each living agent updates its energy and internal variables based on the current environment regime.
2. The agent chooses between conservative behavior vs. exploratory behavior.
3. Exploratory behavior increases risk and can reduce short-term efficiency but increases divergence (identity drift).
4. The dashboard aggregates population-level metrics and renders them live.

The parameters you control from the UI directly influence:
- how costly or rewarding entropy engagement is
- how quickly agents adapt
- how lethal the environment is
- how often the environment rotates

---

## UI: Paper, Simulation, The Hive

### Global navigation
Top navigation exposes the three modes:
- PAPER
- SIMULATION
- THE HIVE

A status indicator and version string appear on the top-right (e.g. “Distributed Grid v1.1.0” as a product concept label).

---

## UI: Simulation dashboard (what you’re seeing)

The Simulation page is designed like an operations console.

### 1. Execution Control Center
This is the top control strip.

- Live trial indicator
Signals that the simulation is running in real-time mode.

- Global ticks
A counter of the simulation progression.

- Pause / Reset
Pause freezes time (no tick updates).
Reset reinitializes the simulation state (agents, metrics, casualties).

- Parameter sliders (core experimental levers)
  - Entropy
Controls how strongly the environment injects uncertainty/noise and how much “entropy engagement” matters.
Higher values typically produce higher variance and more divergence (and more risk).

  - Plasticity
Controls adaptation speed (how quickly agents change internal state based on outcomes).
Low plasticity yields rigidity, high plasticity yields rapid behavioral shifts.

  - Scarcity
Controls resource availability.
Higher scarcity reduces energy gains and increases survival pressure.

  - Mortality
Controls lethality (how harsh failure is).
Higher mortality increases casualties and biases toward conservative strategies.

  - Rotation
Controls how often environments rotate among agents.
High rotation tests generalization; low rotation enables specialization/overfitting.

### 2. Population Vitality Map
A compact heatmap-like grid showing many individuals at once.

Purpose:
a fast visual read of population health distribution and clustering.
You can visually spot:
- stable blocks (homogeneous survival)
- stress zones (decline)
- divergence patterns (some clusters thriving while others collapse)

### 3. Agent group panels
Three cards represent the three archetypes:
- Human Child
- Canine Puppy
- Artificial Neural Network

Each panel summarizes the current state:
- Status (e.g. SURVIVING)
- Curiosity choice (how often entropy/exploration is selected)
- Entropy tolerance (how much chaos is currently tolerated)
- “Alpha leader” label (identifies the leading exemplar in the group)

These panels exist to show relative trajectories:
it’s not about “who is smarter”, it’s about how policies drift under environmental statistics.

### 4. Observer Module
A narration panel that reports what phase the system is in.
This is where short “interpretive” statements appear, like:
parallel trials launched, survival stabilization, onset of drift, etc.

### 5. Swarm Status
A concise population health widget:
- Survivors
- Casualties
- Evolved
- Stagnant

This is the clearest “headline metric” for outcomes.

### 6. Evolutionary Drift Analysis
A line chart panel (Recharts) showing population-level divergence metrics over time.

Typical plotted measures include:
- Divergence
- Variance

This is where you see the core claim:
divergence stays low under pure survival optimization,
then begins to climb once agents can afford exploratory entropy engagement.

---

## UI: The Hive (distributed participation concept)

The Hive page is a product concept layer:
it frames the simulation as something a global network of participants could run together.
In this repo it is a UI + local identity model (not a real grid yet).

### 1. Your Hive Identity panel
- Private seed phrase (save this)
A locally-generated identity seed.
In the current implementation it’s managed client-side (HiveService).

- Node ID
A short node identifier derived from identity.

- Contributions
A counter representing participation / work contributed.
In this prototype it is a local metric placeholder.

- Participate with GPU/CPU button
A call-to-action that, in a production system, would start a worker process.
In this prototype it primarily demonstrates the UX flow.

- Wipe node identity
Resets local identity (useful for testing and demonstrating identity persistence).

### 2. Hive core output console
A terminal-like panel with status (STANDBY) and output area.
In a real implementation this would show worker logs, job assignments, tick hashes, etc.

### 3. Device Telemetry
Local telemetry widgets:
- GPU synthesis load
- hashes/sec
- local ticks

In this prototype, these numbers are presented as UI scaffolding.
The intent is to plug real telemetry later (WebGPU, native worker, or backend agent).

### 4. Top Contributors / Recent Discoveries
Leaderboard and feed panels meant to give the “global grid” feeling:
- top contributors list
- recent discoveries feed (“exploring parameter space…”)

### 5. Footer stats strip
A bottom strip of large global counters (active nodes, total simulations, AGI signal probability).
These are presented as narrative metrics in the UI concept.

---

## What this repo is not (yet)
- Not a validated biological model
- Not a true distributed compute network
- Not a reproducible scientific framework with seeding, run exporting, and controlled experiments baked in

It is an interactive conceptual laboratory:
built to make the hypothesis visible, testable, and communicable.

---

## Suggested improvements (next steps)

### 1. Deterministic seeding and run reproducibility
Introduce a seeded PRNG and save:
seed, params, timestamps, metrics timeline.
This enables “Run #42 seed 91321” reproducibility and real experiment comparison.

### 2. Separate simulation engine from UI
Move the tick/agent update logic into a pure module (src/sim/engine.ts),
keep SimulationPage as a renderer/controller.
This improves testability and makes it easier to scale complexity.

### 3. Export and compare runs
Add:
- export JSON/CSV
- overlay charts (compare two runs)
- shareable run links

### 4. WebWorker for performance
For long runs and larger populations:
run the simulation loop in a Worker so UI stays smooth.

### 5. Make The Hive real
Replace placeholders with:
- backend coordinator (task queue)
- node worker protocol
- signed contribution records
- real telemetry collection

---

## License
Eligible original material uses the [0xfunboy Non-Commercial License](LICENSE.md). See [LICENSING.md](LICENSING.md) for scope and third-party permissions.

---

## Credits
Concept + UI: Entropy & Emergence Simulation Survival
Implementation: eeess repository
