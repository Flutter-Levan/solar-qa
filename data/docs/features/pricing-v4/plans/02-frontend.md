# Phase 2: Frontend — UI Components & i18n

## Design States Reference

The pricing page has **4 distinct states** based on the Starter plan lifecycle:

| #   | State                                              | Plan Usage Card               | Pricing Table                    | Design files                                                                           |
| --- | -------------------------------------------------- | ----------------------------- | -------------------------------- | -------------------------------------------------------------------------------------- |
| 1   | **Default** (new visitor, not subscribed)          | N/A                           | `default-pricing-table.png`      | Free: "Select plan", Starter: "Start 14-day FREE trial", Custom: "Contact us"          |
| 2   | **On trial** (14-day trial active)                 | `trial-plan-usage.png`        | `trial-pricing-table.png`        | Shows "X-day trial left" badge, Lifetime revenue progress bar, "+0% transaction fee\*" |
| 3   | **Grace period ending** (6 months or \$1M reached) | `ending_grace-plan-usage.png` | `ending_grace-pricing-table.png` | Warning banner about fee ending, "Current plan" badge, "+0% transaction fee\*"         |
| 4   | **Active transaction fee** (post-grace)            | `plan-usage.png`              | `pricing-table.png`              | Shows MRR + estimated charge, "+1.5% transaction fee"                                  |

---

## Task 2.1: Update `PricingTable.js`

### 2.1.1 — Dynamic transaction fee display on Starter card

The Starter plan card shows different transaction fee text based on state:

| State                                 | Subtitle under "\$0/month"                   |
| ------------------------------------- | -------------------------------------------- |
| Default / Trial / Grace period active | `+0% transaction fee*`                       |
| Grace period just ended               | `+0% transaction fee*` (same, with footnote) |
| Post-grace (fee active)               | `+1.5% transaction fee`                      |

Add logic to compute effective fee display:

```javascript
const effectiveFeeText =
  isInGracePeriod(shop) || isOnTrial
    ? '+0% transaction fee*'
    : `+${planData.transactionFee}% transaction fee`;
```

### 2.1.2 — Update footnote

All states show a footnote below the table:

> \*0% transaction fee for your first 6 months, or until your store reaches \$1,000,000 in subscription revenue. After that, **the transaction fee will be 1.5%**

Only show this footnote when the shop is in grace period or on trial. Hide when post-grace (fee already active).

### 2.1.3 — Free card "For development store" badge

The Free card shows a `For development store` badge (green/info badge) next to the plan name. This badge should always appear on the Free plan card.

### Files to modify

- `packages/assets/src/components/molecules/PricingTable/PricingTable.js`

---

## Task 2.2: Update `PlanCard.js`

### 2.2.1 — Transaction fee subtitle

Add a new line below the price showing the transaction fee:

```jsx
{
  plan.id === STARTER && (
    <Text variant="bodyMd" tone="subdued">
      {effectiveFeeText}
    </Text>
  );
}
```

### 2.2.2 — Free plan badge

Show "For development store" badge on Free card:

```jsx
{
  plan.id === FREE && <Badge tone="info">{i18n.translate('PlanCard.forDevStore')}</Badge>;
}
```

### 2.2.3 — Button text updates

Update the button state machine for v4:

| Condition                              | Button text                        |
| -------------------------------------- | ---------------------------------- |
| FREE card + non-dev store              | Hidden or "Select plan" (disabled) |
| FREE card + dev store + not current    | "Select plan"                      |
| FREE card + current plan               | "Current plan" (disabled)          |
| STARTER + not subscribed               | "Start 14-day FREE trial"          |
| STARTER + on trial                     | "X-day trial left" (disabled)      |
| STARTER + current plan (post-trial)    | "Current plan" (disabled)          |
| STARTER + lower than current           | "Downgrade plan"                   |
| ENTERPRISE                             | "Contact us >"                     |
| Current plan is higher + viewing lower | "Downgrade plan"                   |

### 2.2.4 — Feature list display changes

**Free card**: Shows "All in **Starter**, exclude" heading with X-mark icons for excluded features.

**Starter card**: Shows "Includes" heading with checkmark icons for all features.

**Custom card**: Shows "All in **Starter**, plus exclusive feature" heading with special icons.

### 2.2.5 — Dev store restriction

If shop is NOT a dev store, the Free plan card should show "Select plan" as disabled/grayed out, or hide the button entirely.

### Files to modify

- `packages/assets/src/components/molecules/PlanCard/PlanCard.js`
- `packages/assets/src/components/molecules/PlanCard/PlanCard.json` (i18n)

---

## Task 2.3: Update `PlanUsageCardAdvanced.js` (Starter Plan Usage)

This is the main plan usage card for Starter plan users. It has **3 distinct states**:

### State A: On Trial (`trial-plan-usage.png`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Starter   [5-day trial left]                                    │
│                                                                 │
│ ┌─ Subscription fee ───────────┐  ┌─ Usage ────────────────────┐│
│ │ Next payment    Subscription │  │ Lifetime subscription      ││
│ │ Jun 07 2025     fee          │  │ revenue ($)   8,245/1M     ││
│ │ 4:45 AM         $0           │  │ [===---progress bar---]    ││
│ └──────────────────────────────┘  └────────────────────────────┘│
│                                                                 │
│ 👤 Member info          [Discount code        ] [Apply]         │
└─────────────────────────────────────────────────────────────────┘
```

**Key elements:**

- Badge: green "X-day trial left"
- Left section: "Subscription fee" — Next payment date + \$0
- Right section: "Usage" — Lifetime subscription revenue with progress bar (out of \$1,000,000)
- Bottom: Member info + Discount code input

### State B: Grace Period Ending (`ending_grace-plan-usage.png`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Starter   [Current plan]                                        │
│                                                                 │
│ ┌─ Subscription fee ───────────┐  ┌─ Usage ────────────────────┐│
│ │ Next payment    Subscription │  │ Lifetime subscription      ││
│ │ Jun 07 2024     fee          │  │ revenue ($)   8,245/1M     ││
│ │ 4:45 AM         $0           │  │ [===---progress bar---]    ││
│ └──────────────────────────────┘  └────────────────────────────┘│
│                                                                 │
│ ⚠ Your 0% transaction fee promo has ended. From your next      │
│   billing cycle, the transaction fee will be 1.5%               │
│                                                                 │
│ 👤 Member info          [Discount code        ] [Apply]         │
└─────────────────────────────────────────────────────────────────┘
```

**Key elements:**

- Badge: green "Current plan"
- Same left/right sections
- NEW: Warning banner (tone="warning") about grace period ending
- Bottom: Member info + Discount code

### State C: Active Transaction Fee (`plan-usage.png`)

```
┌─────────────────────────────────────────────────────────────────┐
│ Starter   [Current plan]                                        │
│                                                                 │
│ ┌─ Subscription fee ─────────────┐  ┌─ Usage fee (period) ────┐│
│ │ Next payment    Subscription   │  │ MRR    Estimated charge ││
│ │ Jun 07 2024     fee            │  │ $1000  $27          (i) ││
│ │ 4:45 AM         $0             │  │                         ││
│ └────────────────────────────────┘  └─────────────────────────┘│
│                                                                 │
│ *Transaction fees are charged at the start of each month...     │
│                                                                 │
│ 👤 Member info          [Discount code        ] [Apply]         │
└─────────────────────────────────────────────────────────────────┘
```

**Key elements:**

- Badge: green "Current plan"
- Left: Same subscription fee section
- Right: **Changed** — "Usage fee (May 1, 2025 - May 31, 2025)" with MRR value + Estimated charge (with info tooltip for dunning breakdown)
- Note: "\*Transaction fees are charged at the start of each month, only when the total reaches $10. Amounts under $10 are transferred to the next month."

### 2.3.1 — Implementation approach

The component needs to branch on 3 states:

```javascript
const isOnTrial = isShopOnTrial(shop);
const gracePeriod = isInGracePeriod(shop);
const gracePeriodJustEnded = isGracePeriodJustEnded(shop);
const isTransactionFeeActive = !isOnTrial && !gracePeriod;

// Right section rendering:
if (isOnTrial || gracePeriod) {
  // Show: "Usage" → Lifetime subscription revenue with progress bar
  return <UsageLifetimeRevenue />;
} else {
  // Show: "Usage fee (period)" → MRR + Estimated charge
  return <UsageFeeSection />;
}

// Warning banner:
if (gracePeriodJustEnded) {
  return <Banner tone="warning">Your 0% transaction fee promo has ended...</Banner>;
}
```

### 2.3.2 — New sub-components needed

- `UsageLifetimeRevenue` — Progress bar showing lifetime revenue out of \$1M
- `UsageFeeSection` — MRR + Estimated charge cards (similar to existing but with v4 data)
- Grace period warning banner

### Files to modify

- `packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.js`
- `packages/assets/src/components/molecules/PlanUsageCardAdvanced/PlanUsageCardAdvanced.json` (i18n)

---

## Task 2.4: Update `PlanUsageCard.js` (Free Plan Usage)

### 2.4.1 — Simplify for v4

For v4 Free plan (dev stores only), the usage card is simpler:

- No revenue limit tracking (no `maxRevenue`)
- No approaching/reached limit banners
- Just show "Free" plan with basic info

For legacy Free plan shops, keep existing behavior unchanged.

### 2.4.2 — SubCard behavior

The sub-card (`isSubCard=true`) shown below the pricing table for paid plan users:

- For v4 shops: may not be needed since there's no revenue limit to warn about
- Consider hiding the sub-card for v4 Starter users, or repurposing it to show grace period info

### Files to modify

- `packages/assets/src/components/molecules/PlanUsageCard/PlanUsageCard.js`
- `packages/assets/src/components/molecules/PlanUsageCard/PlanUsageCard.json`

---

## Task 2.5: Update `PricingTableComparison.js`

### 2.5.1 — Update displayed plans

Already shows `[FREE, STARTER, ENTERPRISE]` — no change needed for column structure.

### 2.5.2 — Update pricing rows

The pricing section rows need to reflect v4:

| Row                  | Free               | Starter   | Custom    |
| -------------------- | ------------------ | --------- | --------- |
| Subscription revenue | Free for dev store | Unlimited | Unlimited |
| Subscription fee     | -                  | \$0/mo    | \$499/mo  |
| Transaction fee      | -                  | 1.5%\*    | 0.75%     |

### 2.5.3 — Update feature rows

Many features that were previously gated to STARTER+ or ADVANCED+ are now available on FREE. Update `featureMapping` in `plans.js` (Task 1.1.5) and the comparison table will auto-update since it reads from `planHasFeature` / `getFeatureValue`.

### 2.5.4 — Add new feature rows

New features to add:

- "Product fixed bundle" (STARTER+)
- "Headless SDK" (ENTERPRISE)
- "Store credit" (FREE+)
- "Dynamic box" (FREE+)
- "Frequency bought together" (FREE+)

### Files to modify

- `packages/assets/src/components/molecules/PricingTableComparison/PricingTableComparison.js`
- `packages/assets/src/components/molecules/PricingTableComparison/PricingTableComparison.json`

---

## Task 2.6: Update `usePaidPlanFeature.js` (Feature Gating Hook)

### 2.6.1 — v4 feature gating

For v4 shops, most features are unlocked on all plans. Only a few features require Starter:

```javascript
const usePaidPlanFeature = feature => {
  // ...existing store read...

  if (isNewPricingV4Shop(shop)) {
    // v4: Most features available on Free
    // Only gate features in Free's notIncludedFeatureList
    const upgradePlan = findUpgradePlanV4(feature);
    const isBlocked = upgradePlan && !isPlanOrHigher(shop.plan, upgradePlan);
    // ...
  }

  // Legacy path unchanged
  // ...
};
```

### 2.6.2 — Update badge icons

Since ADVANCED plan is removed from v4, the ADVANCED badge icon (`AirplaneIcon`) is no longer needed for v4 shops. Map:

- STARTER → PaperPlaneIcon
- ENTERPRISE → RocketIcon

### Files to modify

- `packages/assets/src/hooks/usePaidPlanFeature.js`

---

## Task 2.7: Update `UpgradePlanModal.js`

### 2.7.1 — Adapt for \$0 Starter price

Since Starter is \$0/month, the modal should emphasize the transaction fee model instead of the subscription price:

- Show "\$0/month + 1.5% transaction fee" (or "+0% for first 6 months" if applicable)
- Adjust the value proposition text

### 2.7.2 — Remove ADVANCED references

For v4 shops, `higherPlans(plan)` may return ADVANCED in the plan order. Filter it out:

```javascript
const availablePlans = isNewPricingV4Shop(shop)
  ? planFiltered.filter(p => p.id !== ADVANCED)
  : planFiltered;
```

### Files to modify

- `packages/assets/src/components/organisms/UpgradePlanModal/UpgradePlanModal.js`
- `packages/assets/src/components/organisms/UpgradePlanModal/UpgradePlanModal.json`

---

## Task 2.8: i18n — New Translation Keys

### 2.8.1 — `PlanCard.json` additions

```json
{
  "forDevStore": "For development store",
  "transactionFee": "+{{fee}}% transaction fee",
  "transactionFeeGrace": "+0% transaction fee*",
  "selectPlan": "Select plan",
  "allInStarterExclude": "All in <b>Starter</b>, exclude",
  "allInStarterPlusExclusive": "All in <b>Starter</b>, plus exclusive feature",
  "includes": "Includes"
}
```

### 2.8.2 — `PlanUsageCardAdvanced.json` additions

```json
{
  "lifetimeRevenue": "Lifetime subscription revenue ($)",
  "usageFee": "Usage fee ({{period}})",
  "mrr": "MRR",
  "estimatedCharge": "Estimated charge",
  "gracePeriodEndedBanner": "Your 0% transaction fee promo has ended. From your next billing cycle, the transaction fee will be 1.5%",
  "transactionFeeNote": "*Transaction fees are charged at the start of each month, only when the total reaches $10. Amounts under $10 are transferred to the next month.",
  "subscriptionFee": "Subscription fee",
  "nextPayment": "Next payment"
}
```

### 2.8.3 — `PricingTable.json` additions

```json
{
  "PricingTable": {
    "gracePeriodFootnote": "*0% transaction fee for your first 6 months, or until your store reaches $1,000,000 in subscription revenue. After that, the <b>transaction fee will be 1.5%</b>",
    "bestValueForYou": "Best value for you"
  }
}
```

### 2.8.4 — `PricingTableComparison.json` updates

Add new feature row labels:

- `productFixedBundle`, `headlessSdk`, `storeCredit`, `dynamicBox`, `frequencyBoughtTogether`

### Files to modify

- All `.json` i18n files listed above

---

## Task 2.9: Update `Pricing.js` (Main Page)

### 2.9.1 — Plan usage card branching

Update the top-level branch to handle v4 states:

```javascript
// Current:
plan === FREE ? <PlanUsageCard /> : <PlanUsageCardAdvanced />;

// New (for v4 shops):
if (isNewPricingV4Shop(shop)) {
  if (plan === FREE) {
    return <PlanUsageCard />; // Simplified for dev stores
  }
  return <PlanUsageCardAdvanced />; // Handles trial/grace/active states internally
}
// Legacy path unchanged
```

### 2.9.2 — SubCard visibility

For v4 Starter users, the free plan sub-card may not be relevant. Consider hiding:

```javascript
{
  !isNewPricingV4Shop(shop) && plan !== FREE && <PlanUsageCard isSubCard={true} />;
}
```

### Files to modify

- `packages/assets/src/pages/Pricing/Pricing.js`

---

## Task 2.10: Dev Store UI Restrictions

### 2.10.1 — Pass `isDevStore` to components

The shop's `shopifyPlan` field determines if it's a dev store. Pass this as context:

```javascript
const isDevStore = ['partner_test', 'affiliate', 'staff', 'development'].includes(shop.shopifyPlan);
```

### 2.10.2 — Free card conditional rendering

In `PlanCard.js`, disable the Free card's action button for non-dev stores:

```javascript
if (plan.id === FREE && !isDevStore) {
  // Show "Select plan" as disabled
  buttonProps.disabled = true;
}
```

### Files to modify

- `packages/assets/src/components/molecules/PlanCard/PlanCard.js`
- `packages/assets/src/pages/Pricing/Pricing.js` (pass isDevStore prop)

---

## Task 2.11: Backward Compatibility (Legacy Shop UI)

### 2.11.1 — Legacy shops see old UI

For shops where `isNewPricingV4Shop(shop) === false`:

- Keep showing the old plan cards (Free/Starter $29/Advanced $99/Enterprise)
- Keep old feature gating, limit bars, banners
- No grace period UI
- No "For development store" badge

This is achieved by the `getPlansForShop(shop)` helper (from backend Task 1.1.6) being used in `transformPlans(shop)`, which feeds into all UI components.

### 2.11.2 — Test matrix

Ensure these scenarios work:

- Legacy Free shop → sees old Free card + old Starter ($29) + old Advanced ($99)
- Legacy Starter shop → sees old pricing table, usage card with MRR limit
- Legacy Advanced shop → sees old pricing table, usage card with unlimited MRR
- New v4 Starter (trial) → sees trial UI
- New v4 Starter (grace period) → sees grace UI with progress bar
- New v4 Starter (grace ending) → sees warning banner
- New v4 Starter (post-grace) → sees MRR + estimated charge
- Dev store on Free → sees simplified usage card

### Files to modify

- All components already handle this via `isNewPricingV4Shop` branching

---

## Frontend Task Summary

| Task | Description                                                 | Priority | Files                                |
| ---- | ----------------------------------------------------------- | -------- | ------------------------------------ |
| 2.1  | Update PricingTable (fee display, footnote, badges)         | Critical | `PricingTable.js`                    |
| 2.2  | Update PlanCard (buttons, badges, feature lists)            | Critical | `PlanCard.js`, `PlanCard.json`       |
| 2.3  | Update PlanUsageCardAdvanced (3 states: trial/grace/active) | Critical | `PlanUsageCardAdvanced.js`, `.json`  |
| 2.4  | Update PlanUsageCard (simplify for v4 Free)                 | Medium   | `PlanUsageCard.js`, `.json`          |
| 2.5  | Update PricingTableComparison (new features, pricing rows)  | High     | `PricingTableComparison.js`, `.json` |
| 2.6  | Update usePaidPlanFeature hook (v4 gating)                  | High     | `usePaidPlanFeature.js`              |
| 2.7  | Update UpgradePlanModal (\$0 price, no ADVANCED)            | Medium   | `UpgradePlanModal.js`, `.json`       |
| 2.8  | Add all new i18n translation keys                           | High     | All `.json` files                    |
| 2.9  | Update Pricing page (branching, subcard)                    | Medium   | `Pricing.js`                         |
| 2.10 | Dev store UI restrictions                                   | High     | `PlanCard.js`, `Pricing.js`          |
| 2.11 | Backward compatibility (legacy shop UI)                     | Critical | All components (via branching)       |
