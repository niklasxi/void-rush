# Void Rush

[**Play Void Rush in your browser**](https://niklasxi.github.io/void-rush/)

![The courier and the night train above Veyra](src/art/cover.png)

Veyra, 2089. Director Voss has taken over every broadcast in the city. Step off the U1 in Cinder and find Nix under the Redline sign, or stay on the train and start somewhere else.

## Playing offline

Open `dist/Void-Rush.html` in a desktop browser. This file includes the artwork and all 27 recordings. Enter or click to begin. The game also supports touch controls in landscape and rotates its canvas on portrait screens.

- Walk up through an open train door and continue up the stairs. Walk down the marked steps to return. U1 has four trains on a clockwise loop and stops for about seven seconds per station.
- Follow the gold dots or set your own waypoint on the map. Choose a district, then a venue, platform, contact, clinic or hidden tape. You can cross the city without boarding a train.
- Talk to local residents, run courier jobs, find recordings and spend credits at a clinic. Patrols respond to trouble. The underground gives you a place to wait out a pursuit.
- Clear each occupied venue and use its radio to put the resistance on air. Revisit liberated areas to see residents return. Once all eight signals are live, reach the Ministry in Axiom by road and make the last broadcast. You can keep roaming afterward.

| Input | Action |
| --- | --- |
| WASD or arrows | Walk, drive or navigate menus |
| Mouse | Aim |
| Left or right click | Fire or slash |
| Space | Rush on foot or brake while driving |
| E | Talk, use a relay, enter or leave a car, use the U1 or pick up gear |
| Tab | City map and waypoint planner |
| B | Pirate radio |
| Q | Next recording |
| M or F | Mute or toggle fullscreen |
| Esc | Back or pause |
| R after defeat | Recover at the last station |

## Music and saves

Leerfahrt is the main theme. City Mix follows the journey. Radio selection locks a song on repeat until you choose City Mix or skip with Q. Switch tapes using the left and right arrows to browse Nachtschicht, Night Edition and Blackout.

The game saves in this browser under `voidrush.veyra.1`. Continue starts on the train at the last saved station. Districts, defeated venue guards, contacts, deliveries, credits, jacket upgrades and tapes persist. Street traffic, loose items, the current car and temporary effects reset on a fresh page load. Clearing browser data or changing the browser or file location can affect local saves.

## Local development

Use Node.js 20 or newer. No packages are required.

```sh
npm test
npm run build
```

The build produces a self-contained game in `dist/` and a smaller version in `docs/` with relative soundtrack paths for local HTTP preview. Source lives in `src/`. Audio masters for playback are under `docs/music/`. The optional Blackout synthesizer in `scripts/render.cjs` requires FFmpeg with libmp3lame.
