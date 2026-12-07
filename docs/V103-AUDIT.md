# V103 Bear Jobs — Phase 0

## Verified baseline (2026-12-07)
Sites main afe3f5f74db0d4ff30e92176d357ac62279fa85b; production platform121 / product V102, runtime91e467b4fe2a0724ed3c890e59f284a4cbafe081, saved version appgprj_6af26b560248819190b1dc4fdcf765b2~appgver_439cb80239b081919b2a6ed1dd8a79b8, deployment appgdep_6b15331a4124819185cbbe004b1b702d. GitHub main f970c460781ba3dcdcb6ac81f8df034cb68cdfbf is older V101. Develop from Sites stable source on feature/v103-bear-jobs; local rollback/v103-before-jobs preserves the full source. Do not restore GitHub main over production.

V102 only implemented three display-only square residents. Navigation is several existing scene renderers, not continuous multiplayer. Work reuses /dock/career and Hugo; no map changes or second cafe. Canonical nearby regulars Owen, Mina, Emi are separate from the three square projections. Their work-scene visit is per-player narrative, not a change to global NPC location.

## Economy inventory (source values, not player telemetry)
| Activity / goods | Coins / constraints |
|---|---|
| Beach | six objects/day, five worth2 and one worth3:13 gross |
| Forest | three objects/day worth2 each:6 gross |
| Pond | six/day, alternating fish worth3/4,20s ready plus2min between catches:21 gross/day |
| Herb | seed2, sell3,5min growing:1 net/unit |
| Carrot | seed2, sell4,15min:2 net/unit |
| Tomato / rice | seed3, sell6/8,30/60min:3/5 net/unit |
| Resident orders | three/week, quote approx0.8–1.5 times crop sell value, produce required; unchanged |
| Adventure card bonus |10 once per eligible earned keepsake; no repeat income |
| Snacks / furniture / clothing / accessories |3–5 /8–20 /22–26 /12–16 |

Three vegetable plots and one paddy exist; offline growth is supported. A10–15min first session selling all beach/forest finds can gross19, plus roughly3–4 pond catches gross10–14 if evenly spaced, or29–33 total before seeds/snacks. This is an explicit routing estimate, not measured average or guarantee. Existing users may have exhausted daily finds; seed reinvestment and fragmentary claim/sell screens reduce perceived reward. Buying an8–20 decor can take part of one session; reliable ordinary income is still limited. No observed player averages exist. Do not claim measured purchase time or enjoyment.

## Minimal balance and cost decision
Keep all existing rewards and prices. Proposed cafe shift12 coins for3 orders, estimated2–3min at a relaxed pace, to be timed with users. Thus one shift buys a tray/vase, two buy most decor or a sweater.60 would buy3–7 decor in one shift. Cap3 completed shifts per rolling24h (36 wage coins), one active shift/account; no attendance, time limit, paid ingredients or penalty. No forced countdown or cooldown; cancellations do not consume paid quota. Rolling cap prevents midnight double allowance.

Reuse account-owned island_adventure_actions as namespaced state and short-lived form tokens, island_collection_wallets and island_collection_ledger for atomic wages and unique receipts. Existing D1.batch compare-and-swap patterns support this without migrations or external APIs. Existing island_character_growth is deployed V100; if present add knowledge3, wealth1 per completed shift under its existing20/day presentation cap; no new XP database. Do not require optional XP tables to work. No new dependencies/assets/AI/model calls or background jobs. Scope is one Worker module, route integration, bilingual keys and transaction tests: reasonable incremental cost.

BBI/BCPI come from economy-engine.js official-island-simulation with versioned base goods, deterministic weekly scenarios and stored official snapshots. They do not read player wallets/ledger. Wages remain one ledger transfer with a matching service receipt recording source=player, service=barista, completedOrders=3, wage, countedInIndices=false. Do not invent NPC revenue, goods sales or GDP from wages; do not change index formulas. Post carrier and production careers remain roadmap only.

Rollback: redeploy the exact platform121 saved version above. No migrations, deleted tables, asset resets or player-data reversal. Newly stored jobs records remain inert under old code.
