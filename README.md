# VOID RUNNER: SPACE SURVIVAL

An original HTML5 Canvas arcade space survival shooter (Vanilla ES6+, CSS3, procedural Canvas/Web Audio). No frameworks, no external image or audio files.

Project backup (pre-update): `C:\Users\Aakash\Downloads\void-runner-backup-20261210`

---

## Running locally

ES modules require HTTP, not `file://`.

Python 3:

```bash
cd "void runner 1"
python -m http.server 8080
```

Open `http://localhost:8080`.

Node:

```bash
npx serve .
```

`index.html` stays at the project root.

---

## Lobby

Pixel-art hangar with animated stars, VOID RUNNER logo, Space Coins, hamburger menu, ship carousel, difficulty, best score, and PLAY.

- **Hamburger:** Controls, Settings, Hangar Shop.
- **Space Coins / +:** Opens the hangar shop (next-mission hull or shield). Coins are earned when a run ends.
- **Select Ship:** Left/right arrows cycle SHARKFIN, NOVA WING, IRON COMET. Preview, name, and Bullet/Speed/Shield pips update immediately. The chosen ship is the ship you fly.
- **Difficulty:** EASY, MEDIUM, HARD. Magenta highlight is the active mode.
- **PLAY:** Starts a mission with the selected ship and difficulty.

---

## Ships

| Ship | Role | Gameplay |
| --- | --- | --- |
| **SHARKFIN** | Balanced | 100 hull, 50 shield, 295 speed, 4.4 fire rate, 16 damage |
| **NOVA WING** | Attack speed and mobility | 88 hull, 38 shield, 315 speed, 6.2 fire rate, twin barrels, 12 damage |
| **IRON COMET** | Hull and shield | 130 hull, 72 shield, 270 speed, 3.7 fire rate, 19 damage |

Each ship has a distinct pixel silhouette in the lobby and in combat.

---

## Difficulty

Modes stay different at every wave.

**EASY**
- 3–5 enemies on wave 1
- Slow spawning
- Lower enemy health, damage, and speed
- Almost no early shooter drones; slower enemy fire

**MEDIUM**
- 6–9 enemies on wave 1
- Moderate spawning
- Baseline enemy health and aggression

**HARD**
- 10–14 enemies on wave 1
- Fast spawning
- Higher enemy health and speed
- More shooter drones, faster fire, extra projectiles

**Progressive waves (all modes)**
- Higher active-enemy caps
- Shorter spawn intervals
- Gradual health and speed increases
- More shooter drones, then Void Cruisers on later waves (sooner on Hard)

---

## Combat controls (manual only)

The ship does **not** auto-aim or auto-fire.

### Desktop
- **WASD / Arrow keys** — Move
- **Mouse** — Aim
- **Left click** — Shoot (hold for continuous fire)
- **Space / Shift** — Boost
- **Esc / P** — Pause
- **1 / 2 / 3** — Upgrade cards

### Mobile
- **Left joystick** — Move
- **Right joystick** — Aim
- **FIRE** — Shoot (hold for continuous fire)
- **BOOST** — Boost
- **Pause** — Top-right HUD button

---

## In-mission HUD

All values come from live game state:

- Hull bar and Shield bar
- Level / XP
- Score, Wave, Survival timer, Best score
- Weapon upgrade and Speed upgrade
- Boost meter
- Pause

---

## Project structure

```text
index.html
styles/main.css
src/main.js
src/config/constants.js
src/core/   GameEngine, InputManager, AudioSystem, StorageService, PlatformBridge
src/entities/ Player, Enemy, Projectile, Pickup, Particle
src/systems/ Renderer, SpawnSystem, CollisionSystem, UpgradeSystem, ShipArt
src/ui/UIManager.js
README.md
```

---

## ZIP for hosting

Keep `index.html` at the archive root (no extra parent folder).

Windows PowerShell:

```powershell
Compress-Archive -Path index.html, styles, src, README.md -DestinationPath .\void-runner-space-survival.zip -Force
```
