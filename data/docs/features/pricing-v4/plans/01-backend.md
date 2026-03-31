# Phase 1: Backend — Logic, Cron Jobs & Billing

## Task 1.1: Update Plan Config (`packages/functions/src/config/plans.js`)

### 1.1.1 — Define v4 plan constants & go-live date

Add new go-live date constant for pricing v4:

```javascript
export const GO_LIVE_PRICING_V4 = new Date('YYYY-MM-DDTHH:mm:ss.000Z'); // TBD
```

### 1.1.2 — Update `FREE_PLAN_V4`

Current state already has `price: 0, transactionFee: 0`. Update to:

```javascript
const FREE_PLAN_V4 = {
  id: FREE,
  handle: FREE,
  name: FREE_NAME,
  price: 0,
  priceAnnually: 0,
  trialDays: 0,
  shopifyTrialDays: 0,
  circleDays: 0,
  circleYears: 0,
  type: RECURRING,
  transactionFee: 0,
  maxRevenue: null,          // No revenue cap in v4
  devStoreOnly: true,        // NEW: flag for dev-store restriction
  featureList: [],            // Free is "All in Starter, exclude..."
  notIncludedFeatureList: [   // Features excluded from Free
    'migration-from-other-apps',
    'customer-portal-customization',
    'advanced-analytics',
    'bulk-update-features',
    'auto-sync-product-price',
    'priority-support',
    'shipping-profile',
    'shipping-setup',
    'product-fixed-bundle'
  ],
  features: {},
  includeText: 'All in Starter, exclude'
};
```

### 1.1.3 — Update `STARTER_PLAN_V4`

```javascript
const STARTER_PLAN_V4 = {
  id: STARTER,
  handle: STARTER,
  name: STARTER_NAME,
  price: 0,
  startingPrice: 0,
  priceAnnually: 0,
  cappedAmount: 5000,
  transactionFee: 1.5,              // Actual fee (applied after grace period)
  gracePeriodTransactionFee: 0,     // NEW: fee during grace period
  gracePeriodMonths: 6,             // NEW: grace period duration
  maxRevenueGrace: 1000000,         // NEW: lifetime revenue cap for grace period ($1M)
  trialDays: 14,
  shopifyTrialDays: 14,
  circleDays: 30,
  circleYears: 1,
  type: RECURRING,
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
    'shipping-profile',
    'shipping-setup',
    'product-fixed-bundle'
  ],
  features: {},
  includeText: 'Includes',
  includePlan: FREE
};
```

### 1.1.4 — Update `ENTERPRISE_PLAN`

Add base price and transaction fee for the Custom plan:

```javascript
const ENTERPRISE_PLAN = {
  ...existingFields,
  price: 499,              // Changed from null → $499 base
  transactionFee: 0.75,    // Changed from null → 0.75%
  // Keep null behavior for UI "Let's chat" via a separate flag or customPricing override
};
```

> **Decision needed**: Should Enterprise `price: 499` be the default and "Let's chat" shown only when `customPricing` is not enabled? Or keep `price: null` and handle $499 as a custom pricing preset? Recommend keeping `price: null` in the plan definition and using `customPricing` to set per-shop Enterprise pricing, since Enterprise is always a sales conversation.

### 1.1.5 — Update `featureMapping`

Rewrite the feature mapping to match the new v4 matrix. Key changes:

| Feature | Old gating | New gating |
|---|---|---|
| Migration from other apps | FREE+ | STARTER+ |
| Customer portal customization | ADVANCED+ | STARTER+ |
| Subscription box | ADVANCED+ | FREE+ |
| Recovery payments (Dunning) | ADVANCED+ | FREE+ |
| Tag management | ADVANCED+ | FREE+ |
| Widget design/customization | ADVANCED+ | FREE+ |
| Country availability | ADVANCED+ | FREE+ |
| Secure login with OTP | STARTER+ | FREE+ |
| Store owner notifications | STARTER+ | FREE+ |
| Custom sender email | ADVANCED+ | FREE+ |
| Custom SMTP | ADVANCED+ | FREE+ |
| Full customer portal permissions | ADVANCED+ | FREE+ |
| Multi-language translations | Tiered (1/2/unlimited) | FREE+ (unlimited all) |
| Manage all order statuses | STARTER+ | FREE+ |
| Edit address/payment (orders) | ADVANCED+ | FREE+ |
| Add/Remove one-time purchase | ADVANCED+ | FREE+ |
| Manage subscriber address/payment | STARTER+ | FREE+ |
| Shipping profile/setup | ADVANCED+ | STARTER+ |
| Bulk update features | ADVANCED+ | STARTER+ |
| Auto-sync product price | ADVANCED+ | STARTER+ |
| Product fixed bundle | N/A (new) | STARTER+ |
| Quick checkout link | STARTER+ | FREE+ |
| Product bundles | STARTER+ | FREE+ |
| Priority support | ENTERPRISE | STARTER+ |
| Headless SDK | N/A (new) | ENTERPRISE |

### 1.1.6 — Keep legacy plan objects

Keep `FREE_PLAN`, `STARTER_PLAN`, `ADVANCED_PLAN` objects in the file (do NOT delete). They are needed for old customers.

Add a new helper to resolve plans for a given shop:

```javascript
export const getPlansForShop = (shop) => {
  // New shops (installed after GO_LIVE_PRICING_V4) always get v4 plans
  if (isNewPricingV4Shop(shop)) {
    return [FREE_PLAN_V4, STARTER_PLAN_V4, ENTERPRISE_PLAN];
  }
  // Old shops on legacy plans keep their plan set
  // If they have ADVANCED plan, include it in their available plans
  if (shop.plan === ADVANCED) {
    return [FREE_PLAN, STARTER_PLAN, ADVANCED_PLAN, ENTERPRISE_PLAN];
  }
  // Old shops on FREE or STARTER see the legacy plan set
  return [FREE_PLAN, STARTER_PLAN, ADVANCED_PLAN, ENTERPRISE_PLAN];
};

export const isNewPricingV4Shop = (shop) => {
  if (shop.pricingVersion === 'v4') return true; // Explicit flag
  const installedDate = adjustToTimezone(shop.installedAtTest || shop.installedAt, 'Etc/UTC');
  const goLivePricingV4 = adjustToTimezone(GO_LIVE_PRICING_V4, 'Etc/UTC');
  return installedDate >= goLivePricingV4;
};
```

Update `findPlan(shop)` to use `getPlansForShop(shop)` instead of the global `plans` array.

Update `transformPlans(shop)` similarly.

### Files to modify

- `packages/functions/src/config/plans.js`

---

## Task 1.2: Grace Period Logic (NEW)

### 1.2.1 — New shop fields

Add these fields to the shop document (set during `afterCharge` on first Starter charge):

```javascript
{
  gracePeriodStartDate: Date | null,   // When grace period started (first charge approval)
  gracePeriodEndDate: Date | null,     // gracePeriodStartDate + 6 months
  gracePeriodEnded: boolean,           // true when grace period is over
  lifetimeSubscriptionRevenue: number, // Running total of all subscription revenue ever
  pricingVersion: 'v4'                 // Explicit pricing version marker
}
```

### 1.2.2 — Grace period helper functions

Add to `plans.js`:

```javascript
/**
 * Check if shop is currently in the grace period (0% transaction fee)
 * Grace period = first 6 months AND lifetime revenue < $1M
 */
export const isInGracePeriod = (shop) => {
  if (!isNewPricingV4Shop(shop)) return false;
  if (shop.plan !== STARTER) return false;
  if (shop.gracePeriodEnded) return false;
  if (!shop.gracePeriodStartDate) return true; // Not yet started billing = still in grace

  const now = new Date();
  const endDate = new Date(shop.gracePeriodEndDate);
  const lifetimeRevenue = shop.lifetimeSubscriptionRevenue || 0;
  const maxRevenueGrace = STARTER_PLAN_V4.maxRevenueGrace; // $1M

  return now < endDate && lifetimeRevenue < maxRevenueGrace;
};

/**
 * Check if grace period has just ended (for showing warning banner)
 * Returns true in the billing cycle when grace transitions to active fee
 */
export const isGracePeriodJustEnded = (shop) => {
  if (!isNewPricingV4Shop(shop)) return false;
  if (shop.plan !== STARTER) return false;
  return shop.gracePeriodEnded && !shop.gracePeriodEndedAcknowledged;
};

/**
 * Get the effective transaction fee for a shop (considering grace period)
 */
export const getEffectiveTransactionFee = (shop) => {
  const planData = findPlan(shop);
  if (isInGracePeriod(shop)) {
    return planData.gracePeriodTransactionFee || 0;
  }
  return planData.transactionFee || 0;
};
```

### Files to modify

- `packages/functions/src/config/plans.js`

---

## Task 1.3: Update `afterCharge` Service

### 1.3.1 — Set grace period fields on first Starter charge

In `afterChargeService.js`, after a successful Starter charge approval:

```javascript
// In afterCharge(), when creating the first charge for a v4 Starter shop:
if (isNewPricingV4Shop(shop) && shop.plan === STARTER && !shop.gracePeriodStartDate) {
  const gracePeriodStartDate = new Date();
  const gracePeriodEndDate = new Date();
  gracePeriodEndDate.setMonth(gracePeriodEndDate.getMonth() + STARTER_PLAN_V4.gracePeriodMonths);

  toUpdateShop.gracePeriodStartDate = gracePeriodStartDate;
  toUpdateShop.gracePeriodEndDate = gracePeriodEndDate;
  toUpdateShop.gracePeriodEnded = false;
  toUpdateShop.pricingVersion = 'v4';
}
```

### 1.3.2 — Handle plan change for v4 shops

When a v4 shop changes plans, update feature gating using the v4 rules (not legacy rules):

```javascript
// afterChangePlan should check isNewPricingV4Shop before calling updateFeaturesByPlan
// to determine which feature gating rules to apply
```

### Files to modify

- `packages/functions/src/services/afterChargeService.js`

---

## Task 1.4: Update `chargeUsageFee` (Transaction Fee Cron)

### 1.4.1 — Use effective transaction fee

In `subscriptionService.js`, update `chargeUsageFee` to use `getEffectiveTransactionFee(shop)` instead of `planData.transactionFee`:

```javascript
// Current:
const {transactionFee} = planData;

// New:
const transactionFee = getEffectiveTransactionFee(shop);
```

This ensures:
- Grace period shops → 0% fee → chargeAmount = 0 → skip
- Post-grace shops → 1.5% fee → normal charge flow
- Free plan → 0% → skip
- Enterprise → custom negotiated rate

### 1.4.2 — Check and end grace period

Add a grace period check at the start of `chargeUsageFee`:

```javascript
// At the beginning of chargeUsageFee, check if grace period should end
if (isNewPricingV4Shop(shop) && shop.plan === STARTER && !shop.gracePeriodEnded) {
  const now = new Date();
  const endDate = new Date(shop.gracePeriodEndDate);
  const lifetimeRevenue = shop.lifetimeSubscriptionRevenue || 0;

  if (now >= endDate || lifetimeRevenue >= STARTER_PLAN_V4.maxRevenueGrace) {
    // Grace period has ended — update shop
    await updateByIdShop(shop.id, {
      gracePeriodEnded: true,
      gracePeriodEndedAt: now
    });
    shop.gracePeriodEnded = true;
  }
}
```

### 1.4.3 — Update `calculateUsageFee` helper

```javascript
export const calculateUsageFee = (shop, includeDunning = true) => {
  const transactionFee = getEffectiveTransactionFee(shop);
  const {cycleRevenue} = shop;
  const chargeAmount = (cycleRevenue * transactionFee) / 100;
  // ... rest unchanged
};
```

### Files to modify

- `packages/functions/src/services/subscriptionService.js`
- `packages/functions/src/config/plans.js` (for `calculateUsageFee`)

---

## Task 1.5: Update `updateFeaturesByPlan`

### 1.5.1 — v4 feature gating rules

For v4 shops, the feature gating is much simpler since almost everything is unlocked:

```javascript
export const updateFeaturesByPlan = async ({shop, shopInfo}) => {
  if (isNewPricingV4Shop(shop)) {
    return updateFeaturesByPlanV4({shop, shopInfo});
  }
  // Legacy path — keep existing logic unchanged
  return updateFeaturesByPlanLegacy({shop, shopInfo});
};
```

**v4 gating rules:**
- **FREE plan**: Block `migration-from-other-apps`, `customer-portal-customization`, `advanced-analytics`, `bulk-update-features`, `auto-sync-product-price`, `shipping-profile`, `shipping-setup`, `product-fixed-bundle`. Block `priority-support`.
- **STARTER plan**: All features unlocked except Enterprise-only features.
- **ENTERPRISE plan**: Everything unlocked.

Rename existing `updateFeaturesByPlan` to `updateFeaturesByPlanLegacy` and add new `updateFeaturesByPlanV4`.

### Files to modify

- `packages/functions/src/services/subscriptionService.js`

---

## Task 1.6: Dev Store Detection & Plan Enforcement

### 1.6.1 — Add dev store check helper

```javascript
export const isDevStore = (shop) => {
  const devPlans = ['partner_test', 'affiliate', 'staff', 'development'];
  return devPlans.includes(shop.shopifyPlan);
};
```

### 1.6.2 — Enforce plan restrictions

In the subscribe flow (via `@avada/core` middleware config or in `afterCharge`):

- If a non-dev store tries to select FREE plan → reject or redirect to Starter
- If a dev store selects FREE plan → allow (no Shopify charge needed)

This may need a middleware or validation in the subscription controller, or the `plans` array passed to `shopifyCharge` middleware could be dynamically filtered:

```javascript
// In handlers/api.js and handlers/apiSa.js:
shopifyCharge({
  plans: (ctx) => {
    const shop = ctx.state.shop;
    if (isNewPricingV4Shop(shop)) {
      return isDevStore(shop)
        ? [FREE_PLAN_V4, STARTER_PLAN_V4, ENTERPRISE_PLAN]
        : [STARTER_PLAN_V4, ENTERPRISE_PLAN]; // Non-dev can't select Free
    }
    return plans; // Legacy plans
  },
  // ...
});
```

> **Note**: Check if `@avada/core`'s `shopifyCharge` accepts a function for `plans` or if this needs a wrapper middleware.

### Files to modify

- `packages/functions/src/config/plans.js`
- `packages/functions/src/handlers/api.js`
- `packages/functions/src/handlers/apiSa.js`

---

## Task 1.7: Update `limitPlanCal` & Revenue Tracking

### 1.7.1 — Update `limitPlanCal` for v4

For v4 Starter shops, the "limit" concept changes to the $1M lifetime revenue cap (grace period trigger, not a feature block):

```javascript
export const limitPlanCal = (shop, isSubCard = false) => {
  if (isNewPricingV4Shop(shop) && shop.plan === STARTER) {
    const lifetimeRevenue = shop.lifetimeSubscriptionRevenue || 0;
    const maxRevenue = STARTER_PLAN_V4.maxRevenueGrace; // $1M
    const usagePercentage = (lifetimeRevenue / maxRevenue) * 100;

    return {
      isActiveStarterProgram: false,
      displayLimitWarningBanner: false,
      recurringOrderRevenue: lifetimeRevenue,
      isApproachingLimit: false,  // No limit block in v4
      isLimitReached: false,       // No limit block in v4
      usagePercentage,
      maxRevenue,
      isGracePeriod: isInGracePeriod(shop),
      isGracePeriodJustEnded: isGracePeriodJustEnded(shop)
    };
  }

  // Legacy path unchanged
  // ...existing code...
};
```

### 1.7.2 — Track lifetime subscription revenue

Add a mechanism to increment `lifetimeSubscriptionRevenue` whenever a subscription order is created. This likely already exists as `recurringOrderRevenue` or `totalRevenue` — verify and map appropriately.

If `totalRevenue` already tracks lifetime revenue, alias it:

```javascript
const lifetimeRevenue = shop.lifetimeSubscriptionRevenue ?? shop.totalRevenue ?? 0;
```

### Files to modify

- `packages/functions/src/config/plans.js`
- Potentially `packages/functions/src/services/orderService.js` (to update `lifetimeSubscriptionRevenue`)

---

## Task 1.8: Update Billing History for Grace Period

### 1.8.1 — New billing transaction status

Add a new status for grace period months:

```javascript
// In billingHistoryRepository.js, when grace period causes $0 charge:
status: 'grace_period',
statusReason: 'grace-period-active'
```

### 1.8.2 — Grace period end notification

When `gracePeriodEnded` transitions to `true`, create a billing history record marking the transition and optionally send a notification email to the merchant.

### Files to modify

- `packages/functions/src/repositories/billingHistoryRepository.js`
- `packages/functions/src/services/subscriptionService.js`

---

## Task 1.9: Cron Job — Grace Period Checker (Optional)

Consider adding a daily cron job (or extending `triggerShopUsageCharge`) to check and mark shops whose grace period has ended:

```javascript
// In index.js, add scheduled function:
export const checkGracePeriodSchedule = functions.pubsub
  .schedule('0 2 * * *')  // Daily at 2am
  .onRun(async () => {
    // Query: plan === STARTER, gracePeriodEnded === false, gracePeriodEndDate <= now
    // For each: set gracePeriodEnded = true, optionally send notification
  });
```

Alternatively, this can be checked lazily in `chargeUsageFee` (Task 1.4.2) — simpler but only runs monthly.

### Files to modify

- `packages/functions/src/index.js`
- `packages/functions/src/services/subscriptionService.js` (new service function)

---

## Task 1.10: Migration Support

### 1.10.1 — When old customer upgrades/downgrades

When an old customer (legacy plan) changes their plan after `GO_LIVE_PRICING_V4`:

```javascript
// In afterCharge, detect migration:
if (!isNewPricingV4Shop(shop)) {
  // They are upgrading/downgrading — migrate to v4
  toUpdateShop.pricingVersion = 'v4';
  // Set grace period if moving to Starter
  if (newPlan === STARTER) {
    // Set grace period fields
  }
}
```

### 1.10.2 — Handle ADVANCED → STARTER migration

Old Advanced customers who downgrade to Starter (v4) lose the Advanced plan. Their features are already a superset, so no features are lost — Starter v4 includes everything Advanced v3 had.

### Files to modify

- `packages/functions/src/services/afterChargeService.js`

---

## Backend Task Summary

| Task | Description | Priority | Files |
|---|---|---|---|
| 1.1 | Update plan config & constants | Critical | `config/plans.js` |
| 1.2 | Grace period logic & helpers | Critical | `config/plans.js` |
| 1.3 | Update afterCharge service | Critical | `services/afterChargeService.js` |
| 1.4 | Update chargeUsageFee cron | Critical | `services/subscriptionService.js` |
| 1.5 | Update feature gating (v4 rules) | Critical | `services/subscriptionService.js` |
| 1.6 | Dev store detection & enforcement | High | `config/plans.js`, `handlers/api.js`, `handlers/apiSa.js` |
| 1.7 | Update limitPlanCal & revenue tracking | High | `config/plans.js` |
| 1.8 | Billing history for grace period | Medium | `repositories/billingHistoryRepository.js` |
| 1.9 | Grace period checker cron (optional) | Medium | `index.js`, `services/subscriptionService.js` |
| 1.10 | Migration support for old customers | High | `services/afterChargeService.js` |
