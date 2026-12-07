# V105 Phase0 — First Living Street

Baseline2026-12-07: production V104/platform123, runtime6721b7e36ade22be930f7b58030e83487a8ea3b5; saved version appgprj_6af26b560248819190b1dc4fdcf765b2~appgver_892e24d4ef1c81919cf84728b69c0652. Sites source bf717d752bac0270de942d0b9edcf52e175de1ad. GitHub main remains V103/6298d9785ee0f370c037cb57f770a750b9993f59; V104 lives on feature/v104-world-depth and PR2/c51848ccd597dd6e4be1b759161cd38109bd7eee. Do not overwrite stable source with older main. Branch feature/v105-living-street, rollback/v105-before-street.

| Component | Actual technique | Decision |
|---|---|---|
| Cottage reference | Canvas2D rasterizer of explicit three-coordinate boxes/cylinders/polygons; yaw/pitch orthographic projection, face depth sort; SVG initial fallback | Reuse geometry/material vocabulary; no Three.js needed |
| Island/street | Existing SVG projected facade/road art and route graph | Extend one small authored street, preserve old map |
| Nomad/cafe | Three-coordinate cuboids projected into SVG, depth layers; V104 shared waypoint runner and sampled collision validation | Directly reuse for first street |
| Characters | Cottage teddy built from procedural solid geometry; shared island fullBody is layered2D/2.5D SVG with species, palette, clothes and paws | Preserve shared identity/outfit sprite; disclose billboard limitation. Full multi-angle model replacement is higher cost |
| Furniture/saves | Existing room JSON coordinates, revision/CAS edits and footprint collisions | No editor or save replacement |
| Movement/actions | Cottage grid pathfinding, Nomad/cafe shared authored routes, sit/sleep/paw poses and cup ownership | Extend shared motion with street graph pathfinding and action sequencing, not second asset system |
| Storage | Existing D1 passports, inventory, wallet/ledger, job state, tasks/XP, invitations and index simulation | Reuse untouched, no migrations |
| Camera | Fixed projected view on street; cottage already rotates within limits | Reserve fixed interaction close-up only; no claim of first person |

Selected technology: existing lightweight projected solid geometry + SVG avatars and shared V104 movement. This is a2.5D/orthographic diorama using3D coordinates, not a full WebGL3D world. No engine/dependency download or global replacement. First street connects existing cafe work entrance and existing cottage route, uses two canonical residents and one bench. Physical Safari/PWA/FPS/memory remain unmeasured; compare isolated desktop and narrow content. No main/default-branch merge or production deploy before acceptance.

Art spec: cream#eee4ce, light wood#cfb18a, sage#9dad8b, stone#d6d5c5, warm lamp#ffe3a4. Existing nomadProject fixed axes; character height~1.5world units, door2.2, bar1.1. Ground thickness.22; stairs.12–.24; facade walls2.5, roof eaves.2. Ground-contact shadows and explicit world-depth layers. Shared IDs/colors/outfits preserved. One street only; cafe first-coffee remains V104 for the interaction slice, no new wage system. Phase2–5 deferred.
