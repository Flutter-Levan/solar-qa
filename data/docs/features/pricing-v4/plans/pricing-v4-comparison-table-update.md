# Plan: Pricing V4 Comparison Table Update

## Overview

Update the pricing v4 feature comparison table to match a new CSV specification. The changes affect
the feature mapping config, i18n translations, and the React component's collapsed-section state
initialization. No new backend routes, Firestore collections, or Shopify API calls are needed — this
is a pure config and UI change.

## Complexity: S

Four files, no new layers, no external API impact. All changes are contained within the pricing
comparison table subsystem.

---

## Research Findings

### Files involved

| File | Role |
|------|------|
| `packages/functions/src/config/plans.js` lines 497–748 | Source of truth for which plans see which features |
| `packages/assets/src/components/molecules/PricingTableComparison/PricingTableComparison.json` | i18n keys for category labels and feature names |
| `packages/assets/src/components/molecules/PricingTableComparison/PricingTableComparison.js` | Renders the table; drives collapse state from `collapsedSections` |
| `packages/assets/src/components/molecules/PricingFaqs/PricingFaqs.json` | FAQ content (no changes required) |

### Key observation: collapsedSections is self-contained

`collapsedSections` state is only read and written inside `PricingTableComparison.js`. The keys must
match the top-level keys of `featureMappingV4` exactly, because the table iterates
`Object.entries(activeMapping)` and reads `collapsedSections[categoryKey]` dynamically (lines
173–177). Any category key present in the mapping but absent from `collapsedSections` will render
as `undefined` (falsy), meaning those sections start expanded by default — not a hard crash, but
inconsistent UX. New keys must be added with an explicit initial value.

### v4 plans displayed

The component already correctly filters to `[FREE, STARTER, ENTERPRISE]` for v4 shops (line 55).
No change needed there. The plan arrays in `featureMappingV4` still reference `ADVANCED` in several
places today — those need to be stripped since ADVANCED is not displayed for v4.

### Analytics category

`analytics` exists both as a key in `featureMappingV4` and in `collapsedSections`. It must be
removed from both. No other file references `featureMappingV4.analytics`.

### FAQ review

The existing FAQ entries remain accurate for the new pricing structure. No FAQ changes are required.

---

## Implementation Steps

All four tasks below are independent and can be done in any order, but **complete Task 1 before
validating the UI** since the component reads the mapping at render time.

---

### Task 1 — `packages/functions/src/config/plans.js`

Replace the entire `featureMappingV4` object (lines 497–748) with the structure below.

Key rules applied throughout:
- All plan arrays use only `[FREE, STARTER, ENTERPRISE]` (ADVANCED removed from every entry)
- Category keys are the exact camelCase identifiers the component iterates over
- Feature keys are the slug strings used as i18n lookup keys

```javascript
export const featureMappingV4 = {
  coreFeatures: {
    'auto-charges': {
      name: 'Auto-charges: Pay as you go/ Prepaid',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'migration-from-other-apps': {
      name: 'Migration from other apps',
      plans: [STARTER, ENTERPRISE]
    },
    'customer-portal': {
      name: 'Customer portal',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'merchant-subscriber-notifications': {
      name: 'Merchant/ Subscriber notifications',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'product-bundles': {
      name: 'Product bundles',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'subscription-box': {
      name: 'Subscription box',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'recovery-payments': {
      name: 'Recovery payments (Dunning)',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'quick-checkout-link': {
      name: 'Quick checkout link',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'tag-management': {
      name: 'Tag management',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  subscriptionPlan: {
    'renewal-day': {
      name: 'Renewal day',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'cut-off-day': {
      name: 'Cut-off day',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'discount-tier-free-shipping': {
      name: 'Discount tier/ Free shipping',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'min-max-order-requirements': {
      name: 'Min/Max order requirements',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  widget: {
    'widget-design-auto-fit': {
      name: 'Widget design',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'widget-customization': {
      name: 'Widget customization',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'country-availability': {
      name: 'Country availability',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  customerPortal: {
    'secure-login-with-otp': {
      name: 'Secure login with OTP',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'customer-portal-customization': {
      name: 'Customer portal customization',
      plans: [STARTER, ENTERPRISE]
    },
    'full-customer-portal-permissions': {
      name: 'Full customer portal permissions',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'store-credit': {
      name: 'Store credit',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  notifications: {
    'customer-notifications': {
      name: 'Customer notifications',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'store-owner-notifications': {
      name: 'Store owner notifications',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'custom-sender-email': {
      name: 'Custom sender email',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'custom-smtp': {
      name: 'Custom SMTP',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  translations: {
    'multi-language-translations': {
      name: 'Multi-language translations',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  productBundles: {
    'frequency-bought-together': {
      name: 'Frequency bought together',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'product-fixed-bundle': {
      name: 'Product fixed bundle',
      plans: [STARTER, ENTERPRISE]
    }
  },
  subscriptionBox: {
    'dynamic-box': {
      name: 'Dynamic box',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'cancelation-flow': {
      name: 'Cancelation flow',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  subscriptionManagement: {
    'edit-swap-products': {
      name: 'Edit/Swap products',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'place-subscription-order': {
      name: 'Place a subscription order',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'edit-frequency-and-order-schedule': {
      name: 'Edit frequency and order schedule',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'edit-customer-address-and-payment': {
      name: 'Edit customer address and payment',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  recurringOrderManagement: {
    'manage-all-order-statuses': {
      name: 'Manage all order statuses',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'edit-customer-address-and-payment-orders': {
      name: 'Edit customer address and payment',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'add-remove-one-time-purchase': {
      name: 'Add/Remove one-time purchase product',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  subscribersManagement: {
    'manage-subscriptions': {
      name: 'Manage subscriptions',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'manage-subscriber-address-and-payment': {
      name: 'Manage subscriber address and payment',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'edit-recurring-order': {
      name: 'Edit recurring order',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  shippingManagement: {
    'shipping-profile': {
      name: 'Subscription shipping profile',
      plans: [STARTER, ENTERPRISE]
    },
    'shipping-setup': {
      name: 'Subscription shipping setup',
      plans: [STARTER, ENTERPRISE]
    }
  },
  automation: {
    'bulk-update-features': {
      name: 'Bulk update features',
      plans: [STARTER, ENTERPRISE]
    },
    'auto-sync-product-price': {
      name: 'Auto-sync product price',
      plans: [STARTER, ENTERPRISE]
    }
  },
  integration: {
    'shopify-pos': {
      name: 'Shopify POS',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'loyalty-klaviyo-pickup': {
      name: 'Loyalty, Klaviyo, Pickup & delivery date app',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'bundle-cart-drawer': {
      name: 'Bundle, Cart drawer',
      plans: [FREE, STARTER, ENTERPRISE]
    }
  },
  enterpriseFeatures: {
    'full-customization': {
      name: 'Full customization',
      plans: [ENTERPRISE]
    },
    'priority-feature-request': {
      name: 'Priority feature request',
      plans: [ENTERPRISE]
    },
    'javascript-sdk-storefront-api': {
      name: 'Javascript SDK - Storefront API',
      plans: [ENTERPRISE]
    }
  },
  support: {
    'live-chat': {
      name: 'Live chat',
      plans: [FREE, STARTER, ENTERPRISE]
    },
    'priority-support': {
      name: 'Priority support',
      plans: [STARTER, ENTERPRISE]
    }
  }
};
```

**Do not touch** `featureMapping` (the non-v4 mapping above line 497) or the `planHasFeature` /
`getFeatureValue` helpers below line 750.

---

### Task 2 — `PricingTableComparison.js` (`collapsedSections` state)

Replace the `collapsedSections` initial state (lines 34–51) to match the new category keys exactly.

Old state:
```javascript
const [collapsedSections, setCollapsedSections] = useState({
  pricing: false,
  coreFeatures: false,
  subscriptionPlan: true,
  widget: true,
  customerPortal: true,
  notifications: true,
  translations: true,
  subscriptionManagement: true,
  ordersManagement: true,        // REMOVE — key no longer exists in v4 mapping
  subscribersManagement: true,
  automation: true,
  integration: true,
  enterpriseFeatures: true,
  support: true,
  analytics: true,               // REMOVE — category deleted
  shippingManagement: true
});
```

New state:
```javascript
const [collapsedSections, setCollapsedSections] = useState({
  pricing: false,
  coreFeatures: false,
  subscriptionPlan: true,
  widget: true,
  customerPortal: true,
  notifications: true,
  translations: true,
  productBundles: true,          // NEW
  subscriptionBox: true,          // NEW
  subscriptionManagement: true,
  recurringOrderManagement: true, // RENAMED from ordersManagement
  subscribersManagement: true,
  shippingManagement: true,
  automation: true,
  integration: true,
  enterpriseFeatures: true,
  support: true
});
```

Note: the key order inside `collapsedSections` does not affect rendering since the table iterates
`Object.entries(activeMapping)` for display order. The order in the state object is just for
readability, but keeping it aligned with the mapping order avoids confusion.

Also note: `collapsedSections` is shared between v4 and non-v4 paths (the same component handles
both via `activeMapping`). The non-v4 mapping still has `ordersManagement` and `analytics` as
category keys. After this change those keys are missing from state, so non-v4 sections would
default to expanded (undefined is falsy). See Risk 1 below for the mitigation.

---

### Task 3 — `PricingTableComparison.json` (i18n)

Apply the following changes to the `"categories"` and `"features"` objects.

#### categories — remove, rename, add

```jsonc
"categories": {
  "coreFeatures": "Core features",
  "subscriptionPlan": "Subscription plan",
  "widget": "Widget",
  "customerPortal": "Customer portal",
  "notifications": "Notifications",
  "translations": "Translations",
  "productBundles": "Product bundles",       // ADD
  "subscriptionBox": "Subscription box",     // ADD
  "subscriptionManagement": "Subscription management",
  "recurringOrderManagement": "Recurring order management",  // ADD (replaces ordersManagement)
  "subscribersManagement": "Subscribers management",
  "shippingManagement": "Shipping management",
  "automation": "Automation",
  "integration": "Integration",
  "enterpriseFeatures": "Enterprise features",
  "support": "Support"
  // REMOVE: "ordersManagement", "analytics"
}
```

#### features — removals, additions, updates

Remove these keys (no longer in featureMappingV4):
- `"auto-charges-pay-as-you-go"`
- `"auto-charges-prepaid"`
- `"basic-notifications"`
- `"full-subscription-management"`
- `"discount-percentage-fixed"`
- `"discount-free-shipping"`
- `"tiered-subscription-discount"`
- `"new-and-legacy-customer-account"`
- `"with-reviews-loyalty-page-builder"`
- `"api-webhook"`
- `"headless-sdk"`
- `"advanced-analytics"`
- `"widget-layout-options"` (was already not in featureMappingV4, safe to leave or remove)
- `"customer-portal-permission"` (was already not in featureMappingV4, safe to leave or remove)
- `"basic-analytics"` (was already commented out in old mapping, safe to remove)

Add these keys:
```jsonc
"auto-charges": "Auto-charges: Pay as you go/ Prepaid",
"merchant-subscriber-notifications": "Merchant/ Subscriber notifications",
"discount-tier-free-shipping": "Discount tier/ Free shipping",
"store-credit": "Store credit",                        // already present — keep
"edit-recurring-order": "Edit recurring order",
"cancelation-flow": "Cancelation flow",
"loyalty-klaviyo-pickup": "Loyalty, Klaviyo, Pickup & delivery date app",
"bundle-cart-drawer": "Bundle, Cart drawer",
"javascript-sdk-storefront-api": "Javascript SDK - Storefront API"
```

Update these keys (name changed):
```jsonc
"shipping-profile": "Subscription shipping profile",
"shipping-setup": "Subscription shipping setup"
```

Note: there is a duplicate `"store-credit"` entry in the current JSON (lines 69 and 97). Remove the
duplicate — keep only one.

---

### Task 4 — `PricingFaqs.json`

No changes required. The FAQ content remains accurate for the new pricing structure. The
`usage_fee_calculation_v4` and `exceed_revenue_limit_v4` entries correctly describe the v4 Starter
transaction fee behaviour.

---

## Risk Assessment

| # | Risk | Impact | Mitigation |
|---|------|--------|------------|
| 1 | Non-v4 mapping still has `ordersManagement` and `analytics` keys; removing them from `collapsedSections` makes those sections start expanded for non-v4 shops | Low — cosmetic, not a crash; non-v4 shops simply see two sections expanded by default instead of collapsed | Add `ordersManagement: true` and `analytics: true` back to the state initialiser. The component reads `collapsedSections[categoryKey]` dynamically so extra keys that don't exist in the active mapping are harmlessly ignored. This is the simplest fix. |
| 2 | `store-credit` key appears twice in `PricingTableComparison.json` (lines 69 and 97) | Low — only last value wins in JSON parsers, but it is invalid JSON per spec and will cause linting errors | Remove the duplicate during Task 3. |
| 3 | Feature keys removed from v4 mapping but still present in `featureMapping` (non-v4) — `planHasFeature` lookups iterate all categories, so orphaned translation keys cause no runtime issue | None | No action required; stale i18n keys are harmless. |
| 4 | `ADVANCED` plan stripped from all v4 entries | None — ADVANCED is not in the v4 display list (`[FREE, STARTER, ENTERPRISE]`) already, so it was never rendered | Verify with a dev store flagged as v4. |
| 5 | New category key `subscriptionBox` conflicts with existing usage of `subscriptionBox` as a route/context identifier in other parts of the codebase | None — `collapsedSections.subscriptionBox` is purely local component state, no global collision | Confirm by searching for any global store key named `subscriptionBox` if uncertain. |

---

## Validation Checklist (manual QA)

- [ ] Open pricing page on a v4-flagged dev store; all new categories appear with correct labels
- [ ] Confirm `productBundles` and `subscriptionBox` sections are collapsed by default
- [ ] Confirm `recurringOrderManagement` section appears (replacing "Orders management")
- [ ] Confirm `analytics` section no longer appears for v4 shops
- [ ] Confirm non-v4 shop still shows `ordersManagement` and `analytics` sections (collapsed)
- [ ] Confirm `auto-charges` shows a single merged row (not two separate rows)
- [ ] Confirm `custom-smtp` shows a checkmark for FREE plan (was previously only STARTER+)
- [ ] Confirm `shipping-profile` and `shipping-setup` display updated names
- [ ] Confirm `javascript-sdk-storefront-api` row appears under Enterprise Features for ENTERPRISE only
- [ ] Confirm no JSON lint errors in `PricingTableComparison.json` (duplicate key resolved)
