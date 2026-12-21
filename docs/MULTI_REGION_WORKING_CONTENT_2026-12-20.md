# Cardbound multi-Region working content

## Purpose and authority

Setetchie requested a concrete first pass of the additional Regions and their cards for later review. This document records working implementation choices, not finalized names, story, values, odds, art, Raid mechanics, or Pets. The current design authority remains the original content-development handoff, decision ledger, and linear Region architecture in the original checkout; this working sheet does not supersede them.

The staged prototype introduces Stoneveil Range (Mountain), Tidemark Reach (Coast), and Wildtrace Expanse (later Huntsmanship) as **working names**. The intended order is Greenwake, Mountain, Coast, then the working Huntsmanship Region. Exploration is a lightweight investigation view, not the finished map. Existing illustrations from the Regional Trails build are restored where they have a matching established use; newer cards without their own matched art use marked shared illustrations. See `docs/ARTWORK_PRESERVATION_2026-12-20.md`. The current Region sizes, reward values, 10% regional combat affinity, 5% foil benefit, and Pack weights are test values.

## Rules retained

- Ordinary idle actions award Skill XP and Pack Points, not materials, item drops, or Bindings. Story and milestone flags do not grant Bindings.
- Bindings come from eligible Region Packs or the test Forge. Each Region Pack tier uses the same eligible global plus selected-Region pool; only rarity weights differ between its tiers. In this build all tiers share the same test price and card count. The Forge consolidates older per-rarity balances into universal Fragments, uses Pristine Fragments for foils, preserves the last copy of each variant, and draws from the current eligible pool. Craft costs and selection remain provisional.
- Global Mining, Fishing, Sailing, and Huntsmanship cards enter the active catalog only once their introducing Region is unlocked. Earlier Regions' return activities are still regional cards and must be acquired normally.
- Standard and foil copies remain separate for display and collection; either can satisfy the same Binding requirement. Foil benefits and 10x testing acceleration remain provisional.
- Combat armour is Region-themed and supplies general Combat power plus a modest test affinity in its own Region. Skilling gear is themed to its activity and applies to that activity across Regions. Its power and tiers are provisional.

## Progression and Region boundaries

1. **Greenwake Frontier:** existing Waystone, Bramblewood, Thornshell Matriarch, Glasswater and Oldwatch chain. Clearing the Warden unlocks the Mountain. Greenwake's initial pool gains broadly useful universal equipment, activity gear, and encounters, but not later-capability content.
2. **Stoneveil Range:** complete Read the Shale Face to reveal the Cragkeeper encounter; clearing the Glyphbound Cragkeeper unlocks the Coast. The Region introduces Mining, Caravans, and Construction. Its investigations describe the Oldwatch signal passing through the stone. Greenwake adds Softstone and Gloam Mining activities and an Outpost Caravan return route.
3. **Tidemark Reach:** Fishing and Shipbuilding begin here. Complete Prepare a First Vessel before starting Sailing or the Tidebound Sentinel. Clearing that encounter opens the Huntsmanship Region and a sea Ascendant discovery in the World view. Greenwake gains Fishing and Sailing return activities, and Mountain gains a Fishing return activity.
4. **Wildtrace Expanse:** Tracking, Stalking, Hunting and a Special Hunt are sequential idle actions requiring their own Bindings and prior action gates. Earlier Greenwake, Mountain, and Coast each gain a Huntsmanship return activity. The Veilhart encounter is a working challenge.

The Region selector in World and Packs changes the active Region; locked Regions cannot be selected or purchased. Region-specific activities appear in the selected Region. Existing saves, standard/foil counts, 10x acceleration, and Greenwake investigation flags are retained. Unlocking a Region does not grant its cards; players use points and its Packs or the Forge.

## Working card roster

The machine-readable first-pass roster, IDs, rarity, pools, requirements, and provisional values are in `progression/regions-expansion.js`. The roster is the implementation inventory; names remain changeable without changing stable IDs or existing saves.

### Expanded universal pool

General combat equipment includes Traveler Guard, Roadward Hood, Weathered Cape, Pathfinder Boots, Binder Charm, Fieldward Coat, Routekeeper Blade, Waylight Mantle, Wayfarer Helm, Traveler Boots, Fieldguard Legs, and Warded Pendant. Hedge Runner, Waystone Mote, and Weathered Sentinel provide broadly useful creature Bindings. Woodcutting, Trails, and Artisanry gain activity-themed apparel.

### Mountain and return cards

- Generic Mining: Field Pick, Delver Pick, Survey Pick, Miner Lamp Cap, Miner Work Coat, Miner Grip Boots, Read the Shale Face, Survey an Ironvein, and Study a Glyph Seam.
- Generic Caravans and Construction: Routekeeper Kit, Caravan Guide Hood and Coat, Guide the Foothill Caravan, Bracing Kit, Builder Survey Cap, Builder Brace Coat, and Brace the Mountain Pass.
- Mountain regional: Stoneveil and Highwatch combat armour families; Cross the High Pass; Restore the Span; Scree Skitter; Ridgeback Ram; and Glyphbound Cragkeeper.
- Greenwake return: Inspect the Softstone Outcrop, Read the Gloam Seam, and Reconnect the Outpost Road.

### Coastal and return cards

- Generic Fishing: Reedline Rod, Currentreader Rod, Fisher Reed Hat, Fisher Wading Coat and Boots, Watch the Silverfin Shoal, and Study the Tideglass School.
- Generic Sailing and Shipbuilding: Charting Kit, Sailor Chart Cap, Sailor Weather Coat, Chart the Harbor Route, Hullwright Kit, Hullwright Cap, Hullwright Apron, and Maintain a Hull.
- Coastal regional: Tidemark and Deepcurrent combat armour families; Prepare a First Vessel; Survey the Outer Island; Reedjaw; Tideclaw; and Tidebound Sentinel.
- Earlier-Region return: Observe the Reedscale Pool, Follow the Glasswater Eel Run, Chart the Glasswater Route, and Study the Coldwater Shoal.

### Huntsmanship and return cards

- Generic: Field Tracking Kit, Signreader Kit, Tracker Sign Cap, Tracker Field Coat, Tracker Soft Boots, Read the Trackline, Stalk the Quiet Glade, and Hunt the Marked Quarry.
- Wildtrace regional: Wildtrace and Signwarden combat armour families, Follow the Elusive Sign, Mossrunner, and Veilhart.
- Earlier-Region return: Track the Thornshell Brood, Track a Ridgeback, and Follow Tideclaw Signs.

## Implemented prototype boundaries and remaining work

- Region milestones cover discovery, a first capability action, an earlier-Region return action, and a local encounter; they are progress markers, not the final achievement system.
- The Mountain first Raid remains a candidate; no completed Raid or Raid-attempt consumable is implemented. Existing older Raid screens remain fixtures.
- The sea Ascendant is a story discovery only; name, effects, allegiance, and a full Ascendant system are not implemented.
- Vessel preparation is a gated Shipbuilding activity and story flag; vessel ownership, navigation, island maps, and an expanded sailing system are not complete.
- Huntsmanship is a gated activity chain, not a completed tracking simulation, creature AI, or Pet acquisition system.
- Gathering, Travel, and Craftsmanship now expose their available subsets; Combat, Travel, and Craftsmanship gain parent XP alongside their test subset counters. Full parent mastery, Combat presentation, and cross-Region participation remain incomplete legacy test models.
- Add richer per-Region Location graphs, environmental clues, story writing, encounter mechanics, appropriate Pack and Forge UI, calibrated economy, and original production art before representing this as finished content.
- Exact Region count, final names, final pool counts, tier odds, art clearance, Pets, and numerical balance remain open to Setetchie's review.
