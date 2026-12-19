# Cardbound Decision Ledger

Canonical reconciliation index for Cardbound product and architecture decisions. Detailed source documents retain the decision content; this ledger records authority and conflicts.

**Owner:** Setetchie

**Last reconciled:** 2026-08-19

**Coverage:** Governance and the known conflicts below only. The roughly 300 recovered historical decisions have **not** all been audited.

## Precedence

1. Setetchie's latest explicit instruction for the current task.
2. Latest explicitly accepted `CURRENT` ledger/current review decision.
3. `docs/DESIGN_PROPOSAL_BOARD.md`.
4. Current specialized system document, such as `docs/TRADING_SYSTEM.md`.
5. `docs/ARCHITECTURE_DECISIONS.md`, `docs/WORLD_BIBLE.md`, and supporting documentation.
6. Historical handoffs, extractions, chats, and notes.
7. Code, tests, and `README.md` as implementation evidence, not product authority.

Newer explicitly accepted decisions override conflicting older text. If this ordering cannot resolve a conflict, add an `OPEN` entry and ask Setetchie.

## Statuses

| Status | Meaning | Rule |
|---|---|---|
| `CURRENT` | Accepted and authoritative | May implement within approved scope |
| `SUPERSEDED` | Replaced historical decision | Preserve and link; do not implement |
| `OPEN` | Unresolved/conflicting | Ask Setetchie; do not choose |
| `BALANCE` | Direction exists; tuning is undecided | Do not invent final values |
| `FUTURE` | Intentionally deferred | Do not implement without approval |
| `REJECTED` | Explicitly declined | Do not implement unless reopened |

## Required entry fields

Every durable entry must include: Decision ID; system/category; decision; status; authoritative source; supersedes/superseded by; implementation status/stage where applicable; and notes/open questions. Retain superseded/rejected entries and update the ledger when a decision changes.

## Governance and engineering state

| ID | System/category | Decision | Status | Authoritative source | Supersession | Implementation/status | Notes/open questions |
|---|---|---|---|---|---|---|---|
| GOV-001 | Governance | Repository decision documents outrank chat memory; this ledger controls reconciliation using the precedence above. | `CURRENT` | Setetchie's 2026-08-18 instruction; `AGENTS.md` | Supersedes ad hoc chat reliance | Documented | Detailed sources retain content authority at their tier. |
| GOV-002 | Testing | Preserve accepted regressions; never weaken tests merely to obtain green. | `CURRENT` | `docs/V44_REVIEW_DECISIONS_AND_STAGE_BOARD.md`; `docs/v43-first-test-pass-baseline.md` | None | Applies to corrections | Stale assertions change only for accepted behavior with equivalent coverage. |
| OPS-001 | PR state | PR #5 on `agent/v44-ux-test-pass` remains intentionally unmerged; merge requires Setetchie's explicit approval. | `CURRENT` | v44 review board; Setetchie's instruction | None | Current stop | Documentation work does not authorize promotion. |
| OPS-002 | Validation | Diagnose/patch, run a complete 1× gate, fix and restart if red, and run 50× only after fully green 1×. | `CURRENT` | v44 review board, Testing process/current action state | Supersedes run #74 workflow | Satisfied: 1× 37/37 and fresh 50× 1,850/1,850 green | Any later code change resets both validation gates. |
| OPS-003 | Validation state | Run #74/ID `32073559950`: five named shards failed and `v43-structure` was cancelled. | `SUPERSEDED` | v44 review board; `docs/CARDBOUND_NEW_CHAT_HANDOFF_2026-08-18.md` | Superseded by `OPS-004` | Root causes repaired in the working tree | Historical failure evidence: `prototype-core`, `v44-ux`, `greenwake-progression`, `greenwake-terminology`, `prototype-ui`; `v43-structure` timed out on its incompatible bootstrap fixture. |
| OPS-004 | Validation state | The corrective working tree passed the complete 1× Cardbound gate and one fresh complete 50× gate. | `CURRENT` | Setetchie's 2026-08-18 approvals; `coordination/results/CB-PR5-STRESS50-005.md` | Supersedes `OPS-003` | Green: 37/37 at 1× and 1,850/1,850 at 50× | 1× completed in 17.4s; fresh 50× completed across all 11 shards in 1,384.9s with no failures, flakes, skips, retries, or hangs. |

## Reconciled product entries

| ID | System/category | Decision | Status | Authoritative source | Supersession | Implementation/status | Notes/open questions |
|---|---|---|---|---|---|---|---|
| COMBAT-001 | Skills/Combat | Melee, Ranged, and Magic are separate permanent Skills or player-selected family/subset navigation. | `SUPERSEDED` | Historical prototype/`README.md`; older architecture wording | Superseded by `COMBAT-002` | Legacy internals only | Do not restore the split from old code/prose. |
| COMBAT-002 | Skills/Combat | Combat is one broad category; player selects an enemy/encounter and equipped weapon/loadout determines style. | `CURRENT` | `docs/DESIGN_PROPOSAL_BOARD.md` A1; v44 review board | Supersedes `COMBAT-001` | Accepted target/test behavior | Styles remain combat concepts, not separate permanent paths. |
| EQUIP-001 | Equipment | Gloves are an equipment/utility slot. | `SUPERSEDED` | `docs/ARCHITECTURE_DECISIONS.md`, Utility slots | Superseded by `EQUIP-002` | Historical only | Old glove references are non-authoritative. |
| EQUIP-002 | Equipment | Slots: Head, Body, Legs, Main Hand, Off Hand, Boots, Jewelry, Cape/Back; no Gloves. | `CURRENT` | Design board C2; v44 review board §4 | Supersedes `EQUIP-001` | Accepted v44 structure | Two-handed Main Hand may disable Off Hand. |
| MON-001 | Monetization/idle | Paid convenience may add offline accumulation capacity, never superior equal-time reward/progression rates or direct XP/hr, Pack Points/hr, speed, odds, or power. | `CURRENT` | Architecture idle guardrails; v44 monetization principle | Supersedes/rejects older paid-rate proposals | Product guardrail | Exact packaging is `MON-002`. |
| MON-002 | Monetization/idle | Exact idle windows, extensions, limits, and pricing remain tuning work. | `BALANCE` | `docs/ARCHITECTURE_DECISIONS.md` | None | Not finalized | Must obey `MON-001`. |
| TERM-001 | Terminology | Vault, Bindery, and rarity-specific Essence Fragments are working/historical UI terms. | `SUPERSEDED` | `docs/WORLD_BIBLE.md` §§11–12 | Superseded by `TERM-002` | Historical/world context | Lowercase “vault” may remain visual flavor. |
| TERM-002 | Terminology/economy | v44 UI terms: Bank, Forge, universal normal Fragments, Prismatic Essence, and Star Fragments. | `PARTIALLY SUPERSEDED by TERM-003` | Design board E2/F1–F4; v44 review board §5 | Supersedes `TERM-001` | Accepted v44 terminology | Exact costs are balance work. |
| TERM-003 | Terminology/economy | Current player-facing Forge currencies are universal normal Fragments, Pristine Fragments for Foil/Perfect duplicates, and Star Fragments. | `CURRENT` | Setetchie's v45 owner feedback `V45-OWNER-010`; Setetchie's 2026-08-20 instruction to freeze and begin implementation | Supersedes the `Prismatic Essence` portion of `TERM-002`; retains Bank, Forge, universal Fragments, and Star Fragments | Approved for the next scoped implementation batch | Exact conversion yields, costs, odds, and Star Fragment effects remain `BALANCE`; do not invent them. |
| PET-001 | Pets/Companions | Final XP, milestones, duplicate conversion, Codex treatment, equipment requirements, pack ownership behavior, and architecture require explicit reconciliation. | `OPEN` | Known continuity conflict; partial v43/v44 coverage | None | QA fixtures exist; final design incomplete | Do not promote QA-only names/rates/values. |
| PET-002 | Pets/DLC | Exact Pet XP curves, milestones, drop rates, DLC price, and rewards are not final. | `BALANCE` | v43 navigation scope/interface coverage | None | Provisional QA only | Does not resolve `PET-001`. |
| TEST-001 | Testing sequence | After the next architecture-stable owner build, Setetchie completes another hands-on app-testing pass before sustained original-IP/content production. | `CURRENT` | Setetchie's 2026-08-19 instruction | Refines the release roadmap | Planned after Stage 0 build publication | Publication remains a protected explicit boundary. |
| ALPHA-001 | Friends & Family entry gate | Friends & Family testing begins only after the test build has zero prohibited player-facing RuneScape/OSRS/Jagex-derived content or third-party game assets, multiple complete original Regions, the complete selected alpha card/Pack scope with appropriate pools, and a mostly fleshed-out Pet Expansion. | `CURRENT` | Setetchie's 2026-08-19 instruction; `docs/TESTING_RELEASE_MARKETING_ROADMAP.md` | Supersedes the earlier plan to test externally immediately after the first UI/UX pass | Pre-alpha production target | Exact counts and balance remain unresolved; the gate itself is accepted. |
| REGION-001 | Original Regions | Multiple original Regions must be designed end-to-end for Friends & Family, spanning Exploration, Locations, Skill/subset content, activities, progression, encounters, rewards, and regional presentation. | `CURRENT` | Setetchie's 2026-08-19 instruction | None | Planned after owner testing | Exact number/roster/order/themes are `OPEN`; “multiple” means more than one. |
| CONTENT-001 | Cards/Packs | Every card and Pack selected for the Friends & Family build must be developed with explicit acquisition/progression roles and appropriate eligible Pack pools. | `CURRENT` | Setetchie's 2026-08-19 instruction | None | Scope definition and production pending | Exact catalog size, Pack roster, pools, distributions, and cadence remain `OPEN`/`BALANCE`. |
| PET-003 | Pet Expansion | The Pet Expansion must be mostly fleshed out and included in proper internal/Friends & Family testing rather than remaining only a thin QA fixture. | `CURRENT` | Setetchie's 2026-08-19 instruction | Advances the target beyond the v44 QA fixture without resolving `PET-001`/`PET-002` | Full design reconciliation required before implementation | Acquisition, progression, equipment, bonuses, Codex treatment, gating, roster, values, and price still require explicit resolution. |
| ART-001 | Original visuals | Original image design should proceed gradually alongside IP/content production; no third-party-derived game art may remain in the Friends & Family build. Owned original placeholders may be used where the Friends & Family art-finality threshold has not yet been set. | `CURRENT` | Setetchie's 2026-08-19 instruction; IP conversion ground rules | None | Visual Bible/art pipeline pending | Exact final-versus-placeholder threshold remains `OPEN`. |

## Audit queue

This seed is not complete reconciliation. Before changing an unaudited system: inventory relevant accepted-looking statements; create one entry per durable decision/conflict; link supersession chains; return unresolved choices to Setetchie. Priority: full Pet/Companion audit, then systematic review of the remaining recovered decisions. Some historical proposal dates/provenance are still missing.

## Detailed entry template

### [Decision ID] Title

- **System/category:**
- **Decision:**
- **Status:** `CURRENT` | `SUPERSEDED` | `OPEN` | `BALANCE` | `FUTURE` | `REJECTED`
- **Owner/date:** Setetchie / YYYY-MM-DD or Unknown
- **Authoritative source:**
- **Supersedes / superseded by:**
- **Implementation status/stage and evidence:**
- **Validation gate:**
- **Notes/open questions:**

## Handoff checkpoint

- Repository/branch/PR/latest commit
- Completed work/files and exact stop
- Complete 1× gate command/result/evidence
- 50× status (blocked until green 1× unless already authorized)
- Open decision IDs/blockers
- Prohibitions: do not merge PR #5; do not run 50× before green 1×; do not infer unresolved decisions
- One concrete next action

### 2026-12-18 • V45-OWNER-010 implementation note
TERM-003 supersedes only the premium currency name in TERM-002. Historical feedback retains its original wording. Design F2–F4 describe the selection preview. Costs, final effects and spending remain pending Setetchie. Legacy rarity amounts contribute to one displayed total without a save rewrite. New normal credits use fragments.universal. Foil credits keep the foilFragments storage key. Existing one-per-copy test yields are unchanged and provisional. Store fixtures remain separate from earned balances. Only the test Star balance is shown because no earned Star source is configured. Validate migration and spending before release.

### December 18, 2026 • Original owner preview

- CURRENT • Setetchie requested an environment and skill theme, coding before the next owner review. Preserve accepted gameplay and keep commercial deployment separate.
- OPEN • Greenwake Frontier, Oldwatch Depths and Glasswater Coast are playable groupings for review. Their names, location order, final availability and art are provisional. See GREENWAKE_VISUAL_BIBLE.md.
- BALANCE • Existing prototype rates and a two-hour exploration fixture are test inputs only. Discovery records locations without new payouts. Sample allegiance favor uses the existing test increment of five per success. No sample binding enters the live pack pool.
- OPEN • Final Pet roster, paid entitlements, Forge costs, trading service, final brand and full regional unlock schedule remain unresolved. ALPHA-001 continues to apply.
