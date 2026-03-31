# Pricing v4 — Implementation Order & Dependencies

## Dependency Graph

```
Phase 1: Backend
  1.1 Plan config & constants ─────────────┐
  1.2 Grace period logic & helpers ─────────┤
                                            ▼
  1.3 afterCharge service ──────────── depends on 1.1, 1.2
  1.4 chargeUsageFee cron ─────────── depends on 1.1, 1.2
  1.5 updateFeaturesByPlan ─────────── depends on 1.1
  1.6 Dev store detection ──────────── depends on 1.1
  1.7 limitPlanCal & revenue ───────── depends on 1.1, 1.2
  1.8 Billing history updates ──────── depends on 1.2
  1.9 Grace period cron (optional) ── depends on 1.2
  1.10 Migration support ───────────── depends on 1.1, 1.2, 1.3

Phase 2: Frontend (depends on all of Phase 1)
  2.8 i18n keys ────────────────────────┐
  2.6 usePaidPlanFeature hook ──────────┤
                                        ▼
  2.2 PlanCard ─────────────────── depends on 2.8
  2.1 PricingTable ─────────────── depends on 2.2, 2.8
  2.3 PlanUsageCardAdvanced ────── depends on 2.8
  2.4 PlanUsageCard ────────────── depends on 2.8
  2.5 PricingTableComparison ───── depends on 2.8
  2.7 UpgradePlanModal ─────────── depends on 2.8
  2.9 Pricing page ─────────────── depends on 2.1-2.5
  2.10 Dev store restrictions ──── depends on 2.2, 2.9
  2.11 Backward compat testing ─── depends on ALL above
```

## Recommended Implementation Order

### Sprint 1: Core Backend (Tasks 1.1 → 1.2 → 1.5 → 1.6 → 1.7)

1. **1.1** — Update `plans.js`: v4 plan objects, `featureMapping`, `getPlansForShop`, `isNewPricingV4Shop`, keep legacy plans
2. **1.2** — Add grace period helpers: `isInGracePeriod`, `isGracePeriodJustEnded`, `getEffectiveTransactionFee`, new shop fields definition
3. **1.5** — Split `updateFeaturesByPlan` into `updateFeaturesByPlanLegacy` + `updateFeaturesByPlanV4`
4. **1.6** — Add `isDevStore` helper, update `shopifyCharge` middleware plan filtering
5. **1.7** — Update `limitPlanCal` for v4, set up `lifetimeSubscriptionRevenue` tracking

### Sprint 2: Billing Backend (Tasks 1.3 → 1.4 → 1.8 → 1.9 → 1.10)

6. **1.3** — Update `afterCharge`: set grace period fields on first Starter charge, handle v4 migration
7. **1.4** — Update `chargeUsageFee`: use `getEffectiveTransactionFee`, add grace period end check
8. **1.8** — Update billing history: grace period status, transition records
9. **1.9** — (Optional) Grace period checker cron
10. **1.10** — Migration path for old customers upgrading/downgrading

### Sprint 3: Frontend Foundation (Tasks 2.8 → 2.6 → 2.2 → 2.10)

11. **2.8** — Add all new i18n keys (PlanCard, PlanUsageCardAdvanced, PricingTable, PricingTableComparison, Common)
12. **2.6** — Update `usePaidPlanFeature` hook for v4 feature gating
13. **2.2** — Update `PlanCard`: badges, buttons, feature list, transaction fee subtitle
14. **2.10** — Dev store UI restrictions (Free card disabled for non-dev)

### Sprint 4: Frontend Pages (Tasks 2.1 → 2.3 → 2.4 → 2.5 → 2.7 → 2.9)

15. **2.1** — Update `PricingTable`: footnote, fee display, "Best value for you" label
16. **2.3** — Update `PlanUsageCardAdvanced`: 3-state rendering (trial / grace / active fee)
17. **2.4** — Update `PlanUsageCard`: simplify for v4 Free (dev stores)
18. **2.5** — Update `PricingTableComparison`: new pricing rows, new feature rows
19. **2.7** — Update `UpgradePlanModal`: $0 Starter, remove ADVANCED references
20. **2.9** — Update `Pricing.js`: branching logic, subcard visibility

### Sprint 5: Testing & QA (Task 2.11)

21. **2.11** — Full test matrix for all plan states (legacy + v4), all UI states, all transitions

## Key Decisions Needed Before Implementation

| # | Decision | Options | Recommendation |
|---|---|---|---|
| 1 | `GO_LIVE_PRICING_V4` date | Specific date TBD | Must be set before deploy |
| 2 | Enterprise plan `price` field | `null` (keep "Contact us") vs `499` (show price) | Keep `null`, use `customPricing` for actual deals |
| 3 | Grace period check: lazy vs cron | Check in `chargeUsageFee` only vs daily cron | Lazy check in `chargeUsageFee` (simpler) + frontend-side display check |
| 4 | `lifetimeSubscriptionRevenue` tracking | Reuse existing `totalRevenue` vs new field | New field — `totalRevenue` may include non-subscription revenue |
| 5 | `@avada/core` `shopifyCharge` middleware | Does it accept a function for `plans`? | Needs investigation — may need wrapper middleware |
| 6 | Subcard for v4 Starter users | Show or hide | Hide — no revenue limit to warn about |
| 7 | Legacy shop plan migration trigger | On any plan change vs explicit "Upgrade to v4" | On any plan change (automatic migration) |

## Risk Areas

1. **`@avada/core` dependency**: The `shopifyCharge` middleware is from an external package. Dynamic plan filtering may require changes there or a wrapper.
2. **Grace period timing accuracy**: Using `setMonth()` can have edge cases (e.g., Jan 31 + 6 months = Jul 31 vs Aug 1). Use a date library or test edge cases.
3. **Backward compatibility**: Legacy shops must see zero UI changes. All branching must be airtight.
4. **Revenue tracking accuracy**: `lifetimeSubscriptionRevenue` must be accurate and updated on every order. Verify the existing revenue tracking flow.
5. **Dunning + grace period interaction**: If a shop is in grace period, `chargeAmount = 0`, so no dunning should accumulate. Verify the existing dunning logic handles `0` correctly.
