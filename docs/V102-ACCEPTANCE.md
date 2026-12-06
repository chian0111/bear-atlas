# V102 — Living Plaza, Phase 0 and Phase 1

## Phase 0: audited baseline

Sites main 8c898fa3a8c26ea7b89d77d600c09ff3174ee326 contains the V101 publication record. GitHub main f970c460781ba3dcdcb6ac81f8df034cb68cdfbf has the same V101 release. Production platform120 / saved version appgprj_6af26b560248819190b1dc4fdcf765b2~appgver_e43986bab2608191b7014abe66997eb4 / runtime 7fda50108ac67ea48d69a8eb216007cd69bf2fb8 / deployment appgdep_6b019fabf39c8191a659311529843964 is confirmed succeeded. Product V102 does not replace V100/V101 history. Development branch feature/v102-living-plaza; baseline retained.

The current square is a server-rendered community board with an optional 760×405 SVG isometric walk view, not a continuous 3D player world. Resort map has its own projected renderer/path graph; Nomad House already has six residents, seats and collision-safe routes. Reuse those precedents without transplanting a second engine. Existing square art/roads, fullBody/neighborAvatar portraits, canonical harborNeighbors identities, native resident chat links, islandSecretClock (Taipei 06/11/17/22 phase boundaries), CSP, external scripts and shared localization catalog are reused.

49 canonical IDs/names/species/fur/wardrobe indices are inventoried in V102-RESIDENT-AUDIT.json. These canonical harbour NPC portraits are bears; cat/rabbit are supported player species, not an invented replacement NPC roster. The map's 49 stroll assignments, Nomad activities and Hugo/Liv/Ari quest schedules remain unchanged. No identity rows, AI API calls, migrations, background server jobs or new persistence. Only a square display projection of Clara 0-0, Nora 1-3, Camille 2-0.

## Phase 1: implementation

The square shows the existing illustrated environment above the community features. Three canonical residents follow reproducible 120-second routes with distinct offsets. Each walks out for24seconds, pauses36seconds, returns24seconds and pauses36seconds. Cosine interpolation eases departure and arrival. Road sections are disjoint and constrained to clear portions of the existing quadratic path, avoiding houses, trees and the fountain. Depth is sorted by foot position. Morning pauses watch the world, afternoon pauses read/drink, evening/night pauses rest; positions remain continuous at time boundaries. Reading/drinking props and gentle walking motion indicate activities. This is a bounded autonomous display prototype, not a navigation/AI simulation or persistent NPC state.

Existing native resident links remain available via the scene and a stable textual roster. Hover/focus pauses motion so targets stay usable. Manual pause and OS reduced-motion preference stop movement. Hidden tabs/pagehide stop the single10Hz timer; pageshow restores only one timer. No continuous AI/network calls or writes. Runtime words come from the existing bilingual catalog and update on language changes. No-JS visitors retain a static timestamped scene and links. Evening/night tint is a small reuse of the shared clock, not a separate lighting engine.

Changed files: worker/living-plaza.js; worker/index.js; scripts/build.sh; worker/locales/core.json; generated worker/i18n-catalog.js; scripts/test-living-plaza.mjs; scripts/test-plaza-client.mjs; scripts/test-bear-world.mjs; docs/V102-AUDIT.md; docs/V102-RESIDENT-AUDIT.json; this report; CHANGELOG.md; docs/release-history.json.

## Validation

Passed: deterministic schedule and phase-boundary continuity; sampled road/scenery clearance and NPC separation; full49 identity count; bounded smooth motion; client pause/focus/visibility/reduced-motion/BFCache lifecycle; source bear-world integration; V101 supper transactions; V100 character/shop/furniture; garden; collection; adventure/account isolation; navigation; task return; garden and pocket inline; i18n; build/ESM artifact.

The unmodified farm-orders test also fails on baseline V101 on2026-12-06: fixtures issue an order at an old fixed week, while route rendering uses the real current date, so it is correctly expired. The full existing suite passes when Date.now is pinned to its own fixture timestamp (economyConfig.baseStart+weekMs+1000). No production expiry behavior was changed to accommodate tests.

Browser checks and publication results are recorded below when completed. No production player rows were read or mutated for testing. No real iPhone Safari, PWA, long-duration memory benchmark or real-player enjoyment/retention acceptance is claimed.

## Deferred and rollback

Phase2 player approach/greeting, existing-seat interaction and contextual feedback; Phase3 player acceleration/camera follow, seat poses, richer depth/lighting and transitions remain unimplemented. No changes outside the square. Broad Phase4 physical-device/performance/player acceptance remains pending. Do not describe this as the full Living Island release.

Rollback: redeploy the exact saved platform120 version above. No database reversal or save reset is needed. Source rollback point 8c898fa3a8c26ea7b89d77d600c09ff3174ee326; retain the feature branch. The existing V101 story namespace, V100 wardrobe/tickets, inventories, wallets, invitations and house layouts remain untouched.

Browser QA: isolated signed-in Chromium desktop scene, full portraits, native Clara profile/chat destination, live Traditional Chinese/English switching, pause/resume, and390px-constrained plaza container/roster inspected. This is not mobile viewport or iPhone emulation. Existing narrow community-board columns are unchanged. Physical Safari and long-run memory measurements remain pending. Phase0 audit commit b0520a8. Native GitHub sync helper lacked gh authentication; connector-based non-force source mirroring is used instead.

## Verified publication

Product V102 / platform121 deployed successfully at2026-12-06 18:04 Asia/Taipei. Runtime commit91e467b4fe2a0724ed3c890e59f284a4cbafe081. Saved version appgprj_6af26b560248819190b1dc4fdcf765b2~appgver_439cb80239b081919b2a6ed1dd8a79b8. Deployment appgdep_6b15331a4124819185cbbe004b1b702d. Archive sha256:609d44273536662488fa969671c3284bf5f21647adb4c1c576c53feea64ff3b8. Public audience and existing bindings retained. GitHub source mirror implementation commit ab54e882d349f082ed21f44072676df99da45548 on feature/v102-living-plaza (connector lineage differs from Sites). Phase0 commit b0520a8; Phase1 commit91e467b. Rollback remains the exact platform120 saved version documented above. This publication contains Phase0/1 only.
