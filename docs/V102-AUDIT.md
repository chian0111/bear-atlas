# V102 — Living Plaza, Phase 0 and Phase 1

## Phase 0: audited baseline

Sites main 8c898fa3a8c26ea7b89d77d600c09ff3174ee326 contains the V101 publication record. GitHub main f970c460781ba3dcdcb6ac81f8df034cb68cdfbf has the same V101 release. Production platform120 / saved version appgprj_6af26b560248819190b1dc4fdcf765b2~appgver_e43986bab2608191b7014abe66997eb4 / runtime 7fda50108ac67ea48d69a8eb216007cd69bf2fb8 / deployment appgdep_6b019fabf39c8191a659311529843964 is confirmed succeeded. Product V102 does not replace V100/V101 history. Development branch feature/v102-living-plaza; baseline retained.

The current square is a server-rendered community board with an optional 760×405 SVG isometric walk view, not a continuous 3D player world. Resort map has its own projected renderer/path graph; Nomad House already has six residents, seats and collision-safe routes. Reuse those precedents without transplanting a second engine. Existing square art/roads, fullBody/neighborAvatar portraits, canonical harborNeighbors identities, native resident chat links, islandSecretClock (Taipei 06/11/17/22 phase boundaries), CSP, external scripts and shared localization catalog are reused.

49 canonical IDs/names/species/fur/wardrobe indices are inventoried in V102-RESIDENT-AUDIT.json. These canonical harbour NPC portraits are bears; cat/rabbit are supported player species, not an invented replacement NPC roster. The map's 49 stroll assignments, Nomad activities and Hugo/Liv/Ari quest schedules remain unchanged. No identity rows, AI API calls, migrations, background server jobs or new persistence. Only a square display projection of Clara 0-0, Nora 1-3, Camille 2-0.

## Minimal plan and risks

Keep the existing square scene and add a display-only, three-resident schedule layer. Use existing clock and external scripts;3 short disjoint road sections; native chat profiles. No schema or account changes. Core risks: scenery intersection, small touch targets, shared SVG styling, runtime translation, duplicate timers and date-sensitive legacy tests. Check these before publishing. Player approach/seating/camera work is deferred to later phases; no large refactor is needed.
