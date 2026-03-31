# Plan: Default Pricing Table v4 UI Update

## Overview

Update the default pricing table for v4 shops to match the new design. The design shows three cards (Free, Starter/featured, Custom/Enterprise) with revised feature lists, updated feature labels, a new footnote text, and a "Javascript SDK - Storefront API" enterprise feature replacing "APIs & Webhooks". Key changes are concentrated in the plan data config, PlanCard component, and translation files.

## Complexity: S

Single layer of changes across config, component, and i18n files. No new backend logic or API calls needed.

---

## Design Analysis (from `/docs/features/pricing-v4/designs/default-pricing-table.png`)

### Free Card
- Title: "Free" with "For development store" badge
- Price: $0/month
- Button: "Select plan" (disabled/greyed)
- Section header: "All in **Starter**, exclude"
- Excluded feature list (red X icons):
  1. Migration from other apps
  2. Customer portal customization
  3. Analytics
  4. Automation
  5. Shipping management
  6. Priority support

### Starter Card (featured — "Best value for you" banner)
- Title: "Starter"
- Price: $0/month with "+0% transaction fee*" below
- Button: "Start 14-day FREE trial" (primary, full-width)
- Section header: "Includes"
- Included feature list (green check icons):
  1. Widget customization
  2. Product bundles
  3. Subscription box
  4. Analytics
  5. Inventory forecast
  6. Customer portal customization
  7. Shipping management
  8. Automation
  9. Cancelation flow
  10. Subscription reward
  11. Payment recovery (Dunning)
  12. Upsell & Cross-sell tools
  13. Translation
  14. Live chat + Priority support

### Custom/Enterprise Card
- Title: "Custom"
- Large text: "Let's chat 💬"
- Button: "Contact us >"
- Section header: "All in **Starter**, plus exclusive feature"
- Feature list (custom icons):
  1. Full customization (color/paint icon)
  2. Priority feature request (support/headset icon)
  3. Javascript SDK - Storefront API (webhook/API icon)
- Gradient background (warm amber + purple radial)

### Footer
- "*0% transaction fee for your first 6 months, or until your store reaches $1,000,000 in subscription revenue. After that, the **transaction fee will be 1.5%**"

---

## Gap Analysis: Current Code vs Design

### 1. FREE_PLAN_V4.notIncludedFeatureList (in `plans.js`)

**Current:**
```js
notIncludedFeatureList: [
  'migration-from-other-apps',
  'customer-portal-customization',
  'advanced-analytics',
  'bulk-update-features',
  'auto-sync-product-price',
  'live-chat'
]
```

**Design requires:**
```js
notIncludedFeatureList: [
  'migration-from-other-apps',
  'customer-portal-customization',
  'analytics',           // was 'advanced-analytics' — needs new key matching the label "Analytics"
  'automation',          // replaces 'bulk-update-features' + 'auto-sync-product-price'
  'shipping-management', // new key — replaces 'live-chat' exclusion
  'priority-support'     // new exclusion
]
```

Note: "Analytics" maps to existing key `advanced-analytics` in the JSON (label "Analytics"). The other two removed items (`bulk-update-features`, `auto-sync-product-price`) are collapsed into a single `automation` entry. A new display-only key `shipping-management` is needed (no equivalent in current featureList).

The simplest approach: reuse existing feature keys that already have the correct display labels, and add one new translation key for "Automation" and "Shipping management" (which already exist in `PlanCard.features` as `automation` and `shipping-profiles`).

**Revised mapping:**
- `advanced-analytics` → label is already "Analytics" in `PlanCard.json` — keep this key
- `automation` → already present in `PlanCard.json` as "Automation" — use this key
- `shipping-profiles` → label is "Shipping management" in `PlanCard.json` — use this key

So the updated `notIncludedFeatureList`:
```js
notIncludedFeatureList: [
  'migration-from-other-apps',
  'customer-portal-customization',
  'advanced-analytics',    // displays as "Analytics"
  'automation',            // displays as "Automation"
  'shipping-profiles',     // displays as "Shipping management"
  'priority-support'       // displays as "Priority support"
]
```

### 2. STARTER_PLAN_V4.featureList (in `plans.js`)

**Current:**
```js
featureList: [
  'migration-from-other-apps',
  'advanced-analytics',
  'customer-portal-customization',
  'bulk-update-features',
  'auto-sync-product-price',
  'live-chat',
  'priority-support',
  'custom-smtp',
  'full-order-management',
  'translation'
]
```

**Design requires (14 items in order):**
1. Widget customization → `widget-customization`
2. Product bundles → `product-bundles`
3. Subscription box → `subscription-box`
4. Analytics → `advanced-analytics`
5. Inventory forecast → `inventory-forecast` (NEW key needed)
6. Customer portal customization → `customer-portal-customization`
7. Shipping management → `shipping-profiles`
8. Automation → `automation`
9. Cancelation flow → `cancelation-flow` (NEW key needed)
10. Subscription reward → `subscription-reward` (NEW key needed)
11. Payment recovery (Dunning) → `recovery-payments-dunning`
12. Upsell & Cross-sell tools → `upsell-cross-sell`  (NEW key needed)
13. Translation → `translation`
14. Live chat + Priority support → `live-chat-priority-support` (NEW combined key)

Note: Items 5, 9, 10, 12, 14 are brand new feature keys that need translation entries added to `PlanCard.json`. Item 11 maps to the existing key `recovery-payments-dunning` (already in the JSON as "Recovery payments (Dunning)").

**Updated featureList:**
```js
featureList: [
  'widget-customization',
  'product-bundles',
  'subscription-box',
  'advanced-analytics',
  'inventory-forecast',
  'customer-portal-customization',
  'shipping-profiles',
  'automation',
  'cancelation-flow',
  'subscription-reward',
  'recovery-payments-dunning',
  'upsell-cross-sell',
  'translation',
  'live-chat-priority-support'
]
```

### 3. ENTERPRISE_PLAN.featureList (in `plans.js`)

**Current:**
```js
featureList: ['full-customization', 'priority-feature-request', 'api-webhook']
```

**Design requires:**
```
1. Full customization
2. Priority feature request
3. Javascript SDK - Storefront API
```

The third item needs a new key `javascript-sdk` (or reuse `headless-sdk` with a different label). The design label is "Javascript SDK - Storefront API" which is different from existing `headless-sdk` ("Headless SDK") and `api-webhook` ("APIs & Webhooks"). A new key should be added.

**Updated featureList:**
```js
featureList: ['full-customization', 'priority-feature-request', 'javascript-sdk-storefront-api']
```

### 4. PlanCard.json — new translation keys needed

New keys to add to `PlanCard.features`:
```json
"inventory-forecast": "Inventory forecast",
"cancelation-flow": "Cancelation flow",
"subscription-reward": "Subscription reward",
"upsell-cross-sell": "Upsell & Cross-sell tools",
"live-chat-priority-support": "Live chat + Priority support",
"javascript-sdk-storefront-api": "Javascript SDK - Storefront API"
```

Note: `automation` already exists in `PlanCard.features` as "Automation". `shipping-profiles` exists as "Shipping management".

### 5. PlanCard.js — getFeatureIcon() for new enterprise feature key

The `getFeatureIcon()` function maps feature keys to icons. The new key `javascript-sdk-storefront-api` should use `WebhookIcon` (same as former `api-webhook`).

**Current:**
```js
if (feature === 'api-webhook') {
  return WebhookIcon;
}
```

**Updated:**
```js
if (feature === 'api-webhook' || feature === 'javascript-sdk-storefront-api') {
  return WebhookIcon;
}
```

### 6. No changes needed to PricingTable.js

The `PricingTable` component already:
- Filters to `[FREE, STARTER, ENTERPRISE]` for v4 shops
- Shows `gracePeriodFootnote` when `!shop.gracePeriodEnded` — matches the design footnote
- Passes each plan to `PlanCard` unchanged

The footnote text in `PricingTable.json` already matches the design exactly:
```
"*0% transaction fee for your first 6 months, or until your store reaches $1,000,000 in subscription revenue. After that, the transaction fee will be 1.5%"
```

### 7. No SCSS changes needed

The existing `PlanCard.scss` Enterprise gradient, featured border, and card min-height styles already match the design visual treatment.

---

## Implementation Steps

### Step 1 — Update `FREE_PLAN_V4.notIncludedFeatureList` in `plans.js`

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/functions/src/config/plans.js`

Replace the `notIncludedFeatureList` array in `FREE_PLAN_V4`:

```js
// Before
notIncludedFeatureList: [
  'migration-from-other-apps',
  'customer-portal-customization',
  'advanced-analytics',
  'bulk-update-features',
  'auto-sync-product-price',
  'live-chat'
],

// After
notIncludedFeatureList: [
  'migration-from-other-apps',
  'customer-portal-customization',
  'advanced-analytics',
  'automation',
  'shipping-profiles',
  'priority-support'
],
```

### Step 2 — Update `STARTER_PLAN_V4.featureList` in `plans.js`

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/functions/src/config/plans.js`

Replace the `featureList` array in `STARTER_PLAN_V4`:

```js
// Before
featureList: [
  'migration-from-other-apps',
  'advanced-analytics',
  'customer-portal-customization',
  'bulk-update-features',
  'auto-sync-product-price',
  'live-chat',
  'priority-support',
  'custom-smtp',
  'full-order-management',
  'translation'
],

// After
featureList: [
  'widget-customization',
  'product-bundles',
  'subscription-box',
  'advanced-analytics',
  'inventory-forecast',
  'customer-portal-customization',
  'shipping-profiles',
  'automation',
  'cancelation-flow',
  'subscription-reward',
  'recovery-payments-dunning',
  'upsell-cross-sell',
  'translation',
  'live-chat-priority-support'
],
```

### Step 3 — Update `ENTERPRISE_PLAN.featureList` in `plans.js`

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/functions/src/config/plans.js`

Replace the `featureList` array in `ENTERPRISE_PLAN`:

```js
// Before
featureList: ['full-customization', 'priority-feature-request', 'api-webhook'],

// After
featureList: ['full-customization', 'priority-feature-request', 'javascript-sdk-storefront-api'],
```

### Step 4 — Add new translation keys to `PlanCard.json`

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/components/molecules/PlanCard/PlanCard.json`

Add to the `features` object (after existing entries):

```json
"inventory-forecast": "Inventory forecast",
"cancelation-flow": "Cancelation flow",
"subscription-reward": "Subscription reward",
"upsell-cross-sell": "Upsell & Cross-sell tools",
"live-chat-priority-support": "Live chat + Priority support",
"javascript-sdk-storefront-api": "Javascript SDK - Storefront API"
```

### Step 5 — Update `getFeatureIcon()` in `PlanCard.js`

**File:** `/Users/tuyenhm/Projects/subscriptions/packages/assets/src/components/molecules/PlanCard/PlanCard.js`

Update the `api-webhook` icon branch to also cover the new key:

```js
// Before
if (feature === 'api-webhook') {
  return WebhookIcon;
}

// After
if (feature === 'api-webhook' || feature === 'javascript-sdk-storefront-api') {
  return WebhookIcon;
}
```

---

## Files Modified

| File | Change |
|------|--------|
| `packages/functions/src/config/plans.js` | Update `FREE_PLAN_V4.notIncludedFeatureList`, `STARTER_PLAN_V4.featureList`, `ENTERPRISE_PLAN.featureList` |
| `packages/assets/src/components/molecules/PlanCard/PlanCard.json` | Add 6 new feature translation keys |
| `packages/assets/src/components/molecules/PlanCard/PlanCard.js` | Extend `getFeatureIcon()` to map `javascript-sdk-storefront-api` to `WebhookIcon` |

## Files NOT Changed

| File | Reason |
|------|--------|
| `PricingTable.js` | Already filters correct v4 plans, renders footnote correctly |
| `PlanCard.scss` | Enterprise gradient, featured styles, card height already match design |
| `PricingTable.json` | Footnote text already matches design exactly |
| `PricingTableComparison.js` | Comparison table is a separate section, not part of default pricing table |

---

## Testing Checklist

- [ ] V4 shop (pricingVersion: 'v4' or installed after GO_LIVE_PRICING_V4): verify Free card shows 6 excluded items with correct labels and red X icons
- [ ] V4 shop: verify Starter card shows 14 included features with green check icons, in correct order
- [ ] V4 shop: verify Enterprise/Custom card shows 3 exclusive features — third item uses WebhookIcon and displays "Javascript SDK - Storefront API"
- [ ] V4 shop with `gracePeriodEnded: false`: verify footnote appears below the cards
- [ ] Legacy shop (pre-v4): verify no regression — legacy plan cards (Starter, Advanced, Enterprise) unchanged
- [ ] Dev store v4 shop: verify Free card button is enabled (not disabled); non-dev store v4: Free button disabled
- [ ] Verify no missing translation fallbacks (all new keys render labels, not raw key strings)
