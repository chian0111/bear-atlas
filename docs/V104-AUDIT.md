# V104 — World Depth, Phase 0

## Baseline verified 2026-12-07
Production product V103/platform122; runtime72ada11745e849ec488b6cf0878ddd0cbd15226b, saved version appgprj_6af26b560248819190b1dc4fdcf765b2~appgver_1d47295cb8c081918f9500ea5bc38091, successful deployment appgdep_6b1620ef4c148191b32245b35f4b66e5. Sites source3ae9db3e334f053290bb37cb7545515020eab75a contains publication provenance; GitHub main6298d9785ee0f370c037cb57f770a750b9993f59 mirrors that source with separate connector lineage. Read CHANGELOG, release-history, V102/103 acceptance and source before edits. Branch feature/v104-world-depth; rollback/v104-before-depth pins3ae9db3.

## Scene and feature audit
A reusable; B refine; C form/text interaction; D risk/defer. Multiple labels indicate separate concerns.

| Scene/system | Actual implementation | Grade | Phase1 decision |
|---|---|---|---|
| Main island | SVG projected buildings, route graph resortGeometry, clickable facilities; bounded strolling49 portraits | A/B | Reuse vocabulary; do not replace navigation |
| Nomad House | Cuboid furniture renderer, nomadProject, authored collision-cleared waypoint paths, seat transition state, animated shared paws/legs; visibility/quiet and opt-in audio | A/B | Extract existing path runner and cuboid face renderer for shared use |
| Cottage | Canvas/WebGL room plus SVG fallback, furniture-aware grid paths, sit/sleep/read poses, persistent per-room JSON/revisions | A/D | Preserve controller/editor; future adapter, not wholesale migration |
| Cafe self-service | Existing illustrated cafe, drink selection and cup/sip CSS | B/C | Preserve free drink interaction |
| Barista | V103 prepare/serve HTML forms, atomic account-scoped job state and wage receipts; small sip effect | C/A | One coffee slice on first order, same prepare/serve backend, no wage changes |
| Garden | Illustrated plot states, server-timed growth, native forms and partial-update garden client; no walking/watering-pose sequence | C/B | Phase2; no new watering controller now |
| Beach/forest | Six/three daily scene objects, pick forms, transactional inventory/ledger; no embodied pickup | C | Phase3 |
| Shop/market | Cards, prices, confirmation/forms, inventory reservations; market/supper narrative feedback | C/A | Reuse transactions; Phase3 for scene actions |
| Plaza | V102 three canonical residents on bounded disjoint road routes; time-of-day activities, native profile links; display projection, not full simulation | A/B | Preserve; greetings/seating future |
| Nature/sports | Public SVG scenes, bounded NPC movement; golf has approach/strike/rolling, stretching changes pose | A/B | Reuse motion/portrait vocabulary; leave existing game unchanged |
| Day/night | islandSecretClock Taipei phase schedule, plaza tint and existing cabin lights | A/B | Reuse cafe time phase for windows/lamp; no global rewrite |
| Character assets | Shared memberAvatar/fullBody with bear/cat/rabbit, outfits/paws/legs | A | Preserve IDs, fur and outfit; pose existing SVG groups |
| NPCs |49 canonical harborNeighbors; local scripts/quest state, no global agent runtime | A/D | Owen0-1 cafe encounter only; no identity duplication or global-location claim |
| Audio | Nomad opt-in WebAudio, quiet preference; no shared island mixer | A/D | Cafe silent; no autoplay/new audio or forced preference changes |

## Persistence and risks
Existing D1 binding DB; no migrations. Passports/credentials, room layouts, inventory/reservations, collection wallet and ledger, adventure/quest records and species growth remain authoritative. V103 job state in jobs:barista:v1 namespace uses revision/token guards and D1.batch; wage12 after3 orders, max3 paid shifts/rolling24h. Keep unchanged. No animation frame writes to database; server acknowledgments determine prepared/served state, animations only present it. Snapshot reconciliation must handle interrupted/lost response without retrying a wage or pretending a failure rolled back.

Do not move all room/navigation controllers into one new engine: existing coordinate/collision models differ. Extract Nomad waypoint travel runner and box face renderer with identical behavior, then adapt cafe. This makes a real shared base without breaking cottage physics. Cafe uses a small authored clear corridor and one player/NPC/machine/cup/table. Only first existing coffee order uses the slice; remaining tea/cocoa orders keep their original flow and wages. No new building, paid asset, dependency, model API, multiplayer, AI loop, recipe or XP database.

## Visual specification
Same nomadProject axes (38.1px/18.5px, height37.4), 3-face cuboids and warm wood/sage materials. Floor thickness and contact shadows, raised bar/table with legs, framed back window, machine/nozzle, tabletop cup anchored in world coordinates; avatar feet share the floor projection. Explicit depth sorting of actor, bar and table by world x+z. Cup has exactly one owner: rack/machine/hand/table/NPC. Warm night window uses existing Taipei phase. Ambient steam/breeze is CSS-only and paused while hidden; no audio. Reduced motion retains ordered action poses/object ownership without travel tweening.

## Devices and cost
Worker dependency-free ESM; no install/build-engine change. One shared runner using one requestAnimationFrame only during travel/timed actions, CSS ambient loops, no per-frame DOM layout queries/network. Scrollable narrow scene with native44px targets and keyboard alternatives. Existing low-cost projected renderer is appropriate for the first slice; actual iPhone Safari, installed PWA, device FPS/memory and sound-preference integration cannot be certified without physical devices. Desktop isolated browser verification required; do not equate constrained390px content to iPhone.

Proceed Phase1 only. Stop any proposal requiring new 3D engine, remodeled roster or large data migration. Phase2–4 remain unimplemented and must be reported honestly.
