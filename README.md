# SNOWFALL — Definitive Edition

A browser-based, procedural 3D snowy stealth-survival game built with HTML, CSS, JavaScript and Three.js.

## Run
Open the repository with GitHub Pages, or serve the folder through a local HTTP server (ES modules do not work reliably from `file://`).

Example:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.\n\n## Publish on GitHub Pages\nA deployment workflow is included at `.github/workflows/pages.yml`. **One-time setup is required:** open the repository's **Settings → Pages** page, find **Build and deployment**, set **Source** to **GitHub Actions**, and save. The workflow token cannot create the Pages site automatically unless repository administration permission is granted, so this setting must be enabled once by the repository owner. After saving, open **Actions**, select **Deploy Snowfall to GitHub Pages**, and run **Run workflow** (or push a new commit). The public game address will appear in Settings → Pages after a successful deployment.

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
- Procedural pine forest, mountain silhouettes, roads, outposts, rocky fields, shrubs, a lake and a river.
- Four wooden shelters with warm lights and interiors to explore.
- First-person movement, stamina, crouch and prone modes.
- Cold survival meter: warmth decreases outdoors and recovers inside shelters; extreme cold slows stamina recovery.
- Footstep/noise levels and distinct water movement sounds.
- Patrol NPCs with basic line-of-sight, hearing, investigation, search and return-to-patrol states.
- Wind-driven snowfall particles, fog, cold directional lighting and a patrolling searchlight helicopter.
- A complete objective loop: reach the relay and deactivate it.

## Scope and limitations
This is the first playable foundation, not a finished AAA simulation. Terrain is generated as one mesh at present; water is a visual surface rather than a fluid simulation; NPC perception and pathfinding are intentionally lightweight; the helicopter is a visual patrol; and there is no multiplayer or vehicle driving yet. The project uses procedural geometry and generated audio, with Three.js loaded from jsDelivr.

The game focuses on stealth, exploration and evasion rather than realistic weapon handling or combat instruction.
