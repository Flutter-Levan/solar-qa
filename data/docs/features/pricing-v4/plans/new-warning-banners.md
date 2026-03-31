# Plan: Update Grace Period Banners in PlanUsageCardAdvanced

## Overview

Update the ending grace period banners in `PlanUsageCardAdvanced.js` to match new designs.
The new designs split a single "ending soon" banner into two contextually distinct variants:

- **Banner 1 (time-based)**: Shown when 10 or fewer days remain in the grace period and the shop
  has NOT yet hit the $1M revenue threshold. Shows days remaining and the exact fee-start date.
- **Banner 2 (revenue-based)**: Shown when the shop's lifetime revenue is approaching the $1M
  threshold (regardless of time elapsed). Shows revenue used and the fee threshold.

The existing `gracePeriodEndedBanner` (grace already ended, fee is now active) is NOT being
changed by this task. Only the "ending soon" logic is being redesigned.

## Complexity: S

3-4 targeted changes: logic derivation, new i18n keys, component JSX update, translation files.

---

## Research Findings

### Existing Patterns Found

- Component: `packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.js`
- i18n (component scope): `packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.json`
- i18n (global translations): `packages/assets/src/locale/translations/en.json` (plus `es`, `fr`, `de`, `it`, `ja`, `origin`)
- Grace period config: `packages/functions/src/config/plans.js` — `STARTER_PLAN_V4`, `isInGracePeriod`, `isGracePeriodJustEnded`
- Grace period fields written to Firestore in: `packages/functions/src/services/afterChargeService.js`

### Key Data Available on `shop` Object

| Field | Type | Source | Purpose |
|---|---|---|---|
| `shop.gracePeriodStartDate` | Date | Firestore (set on first charge) | Grace period start |
| `shop.gracePeriodEndDate` | Date | Firestore (set on first charge) | Grace period end (start + 6 months) |
| `shop.gracePeriodEnded` | boolean | Firestore | Whether grace has been terminated |
| `shop.totalRevenue` | number | Firestore | Lifetime subscription revenue in dollars |
| `STARTER_PLAN_V4.maxRevenueGrace` | number (1000000) | plans.js constant | $1M revenue threshold |
| `STARTER_PLAN_V4.transactionFee` | number (1.5) | plans.js constant | Fee rate after grace ends |

The component already has access to all of these:
- `shop` is constructed from `activeShop` and `subscription.shop`
- `lifetimeRevenue = shop.totalRevenue || 0` — already computed on line 89
- `maxLifetimeRevenue = 1000000` — already defined on line 90
- `isInGracePeriodV4Starter` — already derived on line 71
- `shop.gracePeriodEndDate` — available directly from shop

### Grace Period Logic Summary

Grace period is active when ALL of the following are true:
1. `isNewPricingV4Shop(shop)` — shop installed after `GO_LIVE_PRICING_V4` (or `pricingVersion === 'v4'`)
2. `shop.plan === STARTER`
3. `shop.gracePeriodEnded` is falsy
4. `now < shop.gracePeriodEndDate` (time has not elapsed)
5. `shop.totalRevenue < 1000000` (revenue threshold not hit)

The banner trigger is now day-based: show Banner 1 when `graceDaysRemaining <= 10`, not when
`isInMonth6OfGrace`. The `isInMonth6OfGrace` variable is no longer needed for banner logic.

### Interpolation Pattern

The `@shopify/react-i18n` library supports named interpolation tokens in translation strings:
```
"key": "Some text with {variable} embedded"
```
Called as:
```javascript
i18n.translate('Scope.key', {variable: value})
```
Existing examples in the codebase:
- `'PlanCard.trialLeft'` → `"{trialLeft}-day trial left"`
- `'PlanUsageCardAdvanced.approachingLimit'` → `"You're approaching the ${limitMrr} monthly limit..."`

---

## Two Banner Conditions

### Banner 1: Time-Based (10 or Fewer Days Remaining, Revenue Not Near Limit)

**When to show:** Grace period is active AND `graceDaysRemaining <= 10` AND lifetime revenue is
below the approaching threshold (e.g., below 90% of $1M = $900,000).

**Design text:**
> "Your 0% transaction fee period will end in 10 days. Starting Jun 07, a 1.5% transaction fee will apply."

**Dynamic values needed:**
- `daysRemaining` — exact days from today to `shop.gracePeriodEndDate`
- `feeStartDate` — formatted `shop.gracePeriodEndDate` (e.g., "Jun 07")
- `transactionFee` — `1.5` (from `STARTER_PLAN_V4.transactionFee`)

### Banner 2: Revenue-Based (Approaching $1M Threshold)

**When to show:** Lifetime revenue is approaching the $1M threshold (e.g., >= 90% of $1M = $900,000)
AND grace period is still active (`isInGracePeriodV4Starter === true`).

**Design text:**
> "You've used $900,000 of the $1,000,000 free threshold. Once reached, a 1.5% transaction fee will apply."

**Dynamic values needed:**
- `usedRevenue` — formatted `lifetimeRevenue` (e.g., "$900,000")
- `maxRevenue` — formatted `1,000,000` (e.g., "$1,000,000")
- `transactionFee` — `1.5` (from `STARTER_PLAN_V4.transactionFee`)

### Priority / Mutual Exclusivity

When both conditions could theoretically be true (10 or fewer days remaining AND revenue >= 90%),
show Banner 2 (revenue-based) as it is the more urgent signal — the shop may hit the threshold
before the time deadline. Banner 1 only shows when revenue is below the approaching threshold.

Logic:
```
isApproachingRevenueGrace = isInGracePeriodV4Starter && lifetimeRevenue >= 900000
isTimedGraceEndingSoon    = isInGracePeriodV4Starter && graceDaysRemaining <= 10 && !isApproachingRevenueGrace
```

The 90% threshold (`900,000 / 1,000,000`) mirrors the existing pattern used by `isApproachingLimit`
in non-v4 logic (80%), but the design screenshot shows $900,000 explicitly — use 90%.

---

## Implementation Steps

### Step 1: Derive New Boolean Values in PlanUsageCardAdvanced.js

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.js`

After the existing grace period variables (around line 87), add the following. `isInMonth6OfGrace`
is no longer referenced for banner logic — the time-based trigger now uses `graceDaysRemaining`
directly. Compute `graceDaysRemaining` first so it can be used in `isTimedGraceEndingSoon`:

```javascript
// Days remaining until grace period ends (for Banner 1 trigger and display)
const graceDaysRemaining = (() => {
  if (!shop.gracePeriodEndDate) return 0;
  const now = new Date();
  const endDate = new Date(shop.gracePeriodEndDate);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(0, Math.ceil((endDate - now) / msPerDay));
})();

// Revenue-based: approaching $1M threshold while still in grace period
const approachingRevenueThreshold = 0.9; // 90% of $1M = $900,000
const isApproachingRevenueGrace =
  isInGracePeriodV4Starter && lifetimeRevenue >= maxLifetimeRevenue * approachingRevenueThreshold;

// Time-based: grace period is active, 10 or fewer days remain, revenue not approaching threshold
const isTimedGraceEndingSoon =
  isInGracePeriodV4Starter && graceDaysRemaining <= 10 && !isApproachingRevenueGrace;
```

Compute remaining display values for the banners:

```javascript
// Fee start date formatted as "Jun 07" (for Banner 1)
const graceFeeStartDate = shop.gracePeriodEndDate
  ? new Date(shop.gracePeriodEndDate).toLocaleDateString('en-US', {month: 'short', day: '2-digit'})
  : '';

// Transaction fee rate (for both banners)
const gracePeriodTransactionFee = STARTER_PLAN_V4.transactionFee; // 1.5
```

Note: `STARTER_PLAN_V4` is already exported from `@functions/config/plans` — add it to the
existing named import on line 4-17.

### Step 2: Update `hasContentBelowGridBox` Derivation

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.js`

Current (line 99-101):
```javascript
const hasContentBelowGridBox = isV4StarterUI
  ? isGraceEndedV4Starter || isInMonth6OfGrace
  : isStarterPlan;
```

Updated to use the new variables:
```javascript
const hasContentBelowGridBox = isV4StarterUI
  ? isGraceEndedV4Starter || isTimedGraceEndingSoon || isApproachingRevenueGrace
  : isStarterPlan;
```

### Step 3: Replace Banner JSX in PlanUsageCardAdvanced.js

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.js`

Current (lines 365-377):
```jsx
{(isInMonth6OfGrace || isGraceEndedV4Starter) && (
  <Box paddingInline="600" paddingBlock="400">
    <Banner tone="warning">
      <Text variant="bodyMd">
        {i18n.translate(
          isGraceEndedV4Starter
            ? 'PlanUsageCardAdvanced.gracePeriodEndedBanner'
            : 'PlanUsageCardAdvanced.gracePeriodEndingSoonBanner'
        )}
      </Text>
    </Banner>
  </Box>
)}
```

Replace with:
```jsx
{(isTimedGraceEndingSoon || isApproachingRevenueGrace || isGraceEndedV4Starter) && (
  <Box paddingInline="600" paddingBlock="400">
    <Banner tone="warning">
      <Text variant="bodyMd">
        {isGraceEndedV4Starter
          ? i18n.translate('PlanUsageCardAdvanced.gracePeriodEndedBanner')
          : isApproachingRevenueGrace
          ? i18n.translate('PlanUsageCardAdvanced.gracePeriodEndingRevenuesBanner', {
              usedRevenue: formatNumber(lifetimeRevenue),
              maxRevenue: formatNumber(maxLifetimeRevenue),
              transactionFee: gracePeriodTransactionFee
            })
          : i18n.translate('PlanUsageCardAdvanced.gracePeriodEndingTimeBanner', {
              daysRemaining: graceDaysRemaining,
              feeStartDate: graceFeeStartDate,
              transactionFee: gracePeriodTransactionFee
            })}
      </Text>
    </Banner>
  </Box>
)}
```

Note: The existing `gracePeriodEndingSoonBanner` key is replaced by two new specific keys:
- `gracePeriodEndingTimeBanner` — for Banner 1 (time-based)
- `gracePeriodEndingRevenuesBanner` — for Banner 2 (revenue-based)

The old `gracePeriodEndingSoonBanner` key becomes unused and can be removed from all files.

### Step 4: Update Import in PlanUsageCardAdvanced.js

Add `STARTER_PLAN_V4` to the existing import from `@functions/config/plans` (lines 4-17):

```javascript
import {
  STARTER,
  ENTERPRISE,
  STARTER_PLAN_V4,           // ADD THIS
  findPlan,
  getNextPaymentInfo,
  getUsagePeriod,
  limitPlanCal,
  calculateUsageFee,
  plans,
  isShopOnTrial,
  isNewPricingV4Shop,
  isInGracePeriod,
  isGracePeriodJustEnded
} from '@functions/config/plans';
```

### Step 5: Update Component i18n JSON

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.json`

Remove old key `gracePeriodEndingSoonBanner`. Add two new keys:

```json
{
  ...existing keys...,
  "gracePeriodEndedBanner": "Your 0% transaction fee promo has ended. From your next billing cycle, the transaction fee will be 1.5%",
  "gracePeriodEndingTimeBanner": "Your 0% transaction fee period will end in {daysRemaining} days. Starting {feeStartDate}, a {transactionFee}% transaction fee will apply.",
  "gracePeriodEndingRevenuesBanner": "You've used ${usedRevenue} of the ${maxRevenue} free threshold. Once reached, a {transactionFee}% transaction fee will apply."
}
```

### Step 6: Update Global Translation Files

All 7 translation files need updating. The token-interpolated keys only need the English source
as a guide — other locales will need translation. For now, add the English strings to all
locale files and note that localization team should provide translated strings.

**Files to update (same change pattern in each):**
- `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/locale/translations/en.json`
- `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/locale/translations/origin.json`
- `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/locale/translations/es.json`
- `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/locale/translations/fr.json`
- `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/locale/translations/de.json`
- `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/locale/translations/it.json`
- `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/locale/translations/ja.json`

In each file, under `"PlanUsageCardAdvanced"`, remove `gracePeriodEndingSoonBanner` and add the two new keys. For `en.json` and `origin.json` use the English strings above. For other locales, use the English strings as a placeholder until translated.

---

## Summary of All File Changes

| File | Change |
|---|---|
| `PlanUsageCardAdvanced.js` | Add `STARTER_PLAN_V4` to import |
| `PlanUsageCardAdvanced.js` | Add `graceDaysRemaining` computed value (used as trigger and in banner text) |
| `PlanUsageCardAdvanced.js` | Add `isApproachingRevenueGrace`, `isTimedGraceEndingSoon` booleans (no `isInMonth6OfGrace` dependency) |
| `PlanUsageCardAdvanced.js` | Add `graceFeeStartDate`, `gracePeriodTransactionFee` computed values |
| `PlanUsageCardAdvanced.js` | Update `hasContentBelowGridBox` to use new variables |
| `PlanUsageCardAdvanced.js` | Replace banner JSX block with two-condition logic |
| `PlanUsageCardAdvanced.json` | Remove `gracePeriodEndingSoonBanner`, add 2 new keys |
| `en.json` + `origin.json` | Same key replacement as JSON above |
| `es.json`, `fr.json`, `de.json`, `it.json`, `ja.json` | Same key replacement (English placeholder strings) |

---

## Edge Cases and Notes

### gracePeriodEndDate Missing
If `shop.gracePeriodEndDate` is null/undefined (e.g., trial shop that has not yet had a charge
approved), `isInGracePeriodV4Starter` will still be true per `isInGracePeriod()` in `plans.js`
(line 913: `if (!shop.gracePeriodStartDate) return true`). In this case:
- `graceDaysRemaining` defaults to `0` (guarded by the null check in the IIFE)
- `isTimedGraceEndingSoon` evaluates to `false` because `graceDaysRemaining <= 10` is true but
  `isInGracePeriodV4Starter` still requires `gracePeriodEndDate` to be set for a meaningful
  comparison — and with 0 days remaining due to a missing date, no fee-start date can be shown
- Neither new banner shows until the date is set after first charge

No code change needed — existing guards handle this correctly.

### Both Conditions True Simultaneously
If a shop has 10 or fewer days remaining AND has revenue >= 90% of $1M, Banner 2 (revenue) takes
priority via the `!isApproachingRevenueGrace` guard in `isTimedGraceEndingSoon`. This is
intentional — the revenue signal is more urgent as it can trigger immediately regardless of time.

### `formatNumber` for Revenue Display
`formatNumber` from `@avada/utils` is already imported and used in the component. It formats
numbers with commas (e.g., `900000` → `"900,000"`). This is appropriate for the revenue banner.

### No Backend Changes Required
All data needed (`gracePeriodEndDate`, `totalRevenue`) is already stored in Firestore and
already available on the `shop` object in the component. No API changes are needed.

### Transaction Fee Value in Banner
Using `STARTER_PLAN_V4.transactionFee` (1.5) as a dynamic token rather than hardcoding "1.5%"
in the string makes the banner future-proof if the fee rate ever changes, and consistent with
how `plans.find(item => item.id === STARTER).transactionFee` is used elsewhere in the file.

---

## Questions / Clarifications Needed

1. **90% threshold for Banner 2**: The design shows $900,000 which is 90% of $1M. Is 90% the
   intended trigger or should it be a different value (e.g., 80% to match the non-v4 `isApproachingLimit` pattern)?

2. **Localization**: Should the non-English translation files get placeholder English strings now,
   or should this be blocked on translations from the localization team?

3. **"Jun 07" date format**: The design shows `Jun 07` (abbreviated month, zero-padded day).
   The proposed format uses `toLocaleDateString('en-US', {month: 'short', day: '2-digit'})`.
   Confirm this is the desired format and whether timezone should be normalized (e.g., shop's
   timezone vs UTC).

4. **Remove old `gracePeriodEndingSoonBanner` key**: Confirm it is safe to remove — no other
   component or screen references it.
