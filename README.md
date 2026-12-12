# Void Rush

[**Play Void Rush in your browser**](https://niklasxi.github.io/void-rush/)

![The courier and the night train above Veyra](src/art/cover.png)

Veyra, 2089. Director Voss has taken over every broadcast in the city. Step off the U1 in Cinder and find Nix under the Redline sign, or stay on the train and start somewhere else.

## Playing offline

Open `dist/Void-Rush.html` in a desktop browser. This file includes the artwork and all 28 recordings. Enter or click to begin. New players arrive on the night train as Director Voss addresses the city. Press I at the title screen to replay the intro with an existing save. Enter or a tap skips the scene. The game also supports touch controls in landscape and rotates its canvas on portrait screens.

- Walk left or right through the lit passageways between all three U1 cars, even in transit. At a stop, walk up through any open door or press E beside it. Follow the street signs to the stairs opposite car 02. Walk down the steps to return and board through any open door. U1 has four trains on a clockwise loop and stops for about seven seconds per station.
- Set a route by choosing a map destination, accepting a delivery or asking a resident for directions. Tracking starts off. Press T to hide or resume the route without dropping a job. Navigation dots disappear inside buildings and while clearing a venue.
- Explore 76 buildings with 221 floors. Cyan entrances lead to civilian spaces and pink ones to Warden territory. Walk up through an illuminated doorway to enter. Follow the arrows up or down the stairs and walk down the ground-floor steps to leave. Walk into the clinic to open its counter. Look for stashes on the top floor. Redline, opposite the Cinder U1 exit, has three floors.
- Residents can talk, flee, fight back or call attention to an incident. Use E to calm or help them. Hurt contacts recover so their jobs stay available. Vipers and Bastions patrol occupied districts and respond as heat rises. The U1 leaves street patrols behind. Attacks on the platform and aboard the train can injure passengers, frighten witnesses and raise fresh heat in occupied districts. Press E near an injured passenger to help them. Closed doors separate the platform from the carriage.
- Talk to people on the U1 and listen for clues to the resistance meeting room. Three people there offer optional jobs. Choose **Accept only** to keep navigation off. After discovery, use the map to revisit the meeting room or see job details in the relevant district.
- Patch sells gear for credits and remembers your last selection. The supply locker refills once per completed job.
- All 108 cars can be driven. Traffic queues at lights and yields to pedestrians. Taking a car with a driver raises heat. Brake before a tight turn to avoid a spin. Crashes can disable the engine. Use E to repair it.
- Clear each occupied venue and use its radio to put the resistance on air. Revisit liberated areas to see residents return. Once all eight signals are live, reach the Ministry in Axiom by road and make the last broadcast. You can keep roaming afterward.

| Input | Action |
| --- | --- |
| WASD or arrows | Walk, drive or navigate menus |
| Mouse | Aim |
| Left or right click, or J or K | Fire or slash |
| Space | Rush on foot or brake while driving |
| E | Talk, help, open stashes, repair, board, drive or use nearby objects |
| G | Use the nearest car or get out, even when another prompt is visible |
| Tab | City map and waypoint planner |
| T | Hide or resume the route, or open the map to choose one |
| B | Pirate radio |
| Q | Next recording |
| M or F | Mute or toggle fullscreen |
| Esc | Back or pause |
| R after defeat | Recover at the last station |

## Music and saves

Leerfahrt is the main theme. The lower-left display shows the current track. Click or tap it to open Pirate Radio. City Mix follows the journey. Radio selection locks a song on repeat until you choose City Mix or skip with Q. Switch tapes using the left and right arrows to browse Nachtschicht, Night Edition and Blackout.

City Mix starts **Sperrkreis** as you cross into occupied Axiom. It keeps playing through the Ministry gates until you leave the district or make the final broadcast. For a manual listen, press B during play and select **Blackout → 09**.

The game saves in this browser under `voidrush.veyra.1`. Continue starts on the train at the last saved station. Districts, defeated venue guards, secured floors, collected stashes, contacts, deliveries, credits, jacket upgrades and tapes persist. Street traffic, loose items, the current car and temporary effects reset on a fresh page load. Clearing browser data or changing the browser or file location can affect local saves.

## Local development

Use Node.js 20 or newer. No packages are required.

```sh
npm test
npm run build
```

The build produces a self-contained game in `dist/` and a smaller version in `docs/` with relative soundtrack paths for local HTTP preview. Source lives in `src/`. Audio masters for playback are under `docs/music/`. The optional Blackout synthesizer in `scripts/render.cjs` requires FFmpeg with libmp3lame.
