# SNOWFALL — Definitive Edition

A browser-based, procedural 3D snowy stealth-survival game built with HTML, CSS, JavaScript and Three.js.

## Run
Open the repository with GitHub Pages, or serve the folder through a local HTTP server (ES modules do not work reliably from `file://`).

Example:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.\n\n## Publish on GitHub Pages\nA deployment workflow is included at `.github/workflows/pages.yml`. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source. After that, pushes to `main` trigger deployment. The public game address will appear in the Pages settings and in the workflow deployment environment.

## Controls
- **WASD** — move
- **Mouse** — look around
- **Shift** — sprint (uses stamina)
- **Ctrl** — crouch
- **C** — toggle prone snow concealment
- **E** — interact with the relay when close
- **Esc** — pause

## Current playable systems
- Procedural 16,500 × 16,500 snowy terrain with rolling elevation.
- Procedural pine forest, roads, outposts, a lake and a river.
- First-person movement, stamina, crouch and prone modes.
- Footstep/noise levels and distinct water movement sounds.
- Patrol NPCs with basic line-of-sight, hearing, investigation, search and return-to-patrol states.
- Snowfall particles, fog, directional lighting and a patrolling searchlight helicopter.
- A complete objective loop: reach the relay and deactivate it.

## Scope and limitations
This is the first playable foundation, not a finished AAA simulation. Terrain is generated as one mesh at present; water is a visual surface rather than a fluid simulation; NPC perception and pathfinding are intentionally lightweight; the helicopter is a visual patrol; and there is no multiplayer or vehicle driving yet. The project uses procedural geometry and generated audio, with Three.js loaded from jsDelivr.

The game focuses on stealth, exploration and evasion rather than realistic weapon handling or combat instruction.
