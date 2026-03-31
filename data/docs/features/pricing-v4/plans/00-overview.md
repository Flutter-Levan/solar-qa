# Pricing v4 — Overview & New Rules

## Summary

Pricing v4 completely removes the old revenue limits and plan-gated features model. The new model is:

- **FREE**: Development stores only. $0/month, 0% transaction fee. Subset of features.
- **STARTER**: $0/month + 1.5% transaction fee (with 6-month grace period at 0%). All non-dev stores MUST use this plan. 14-day free trial.
- **CUSTOM (Enterprise)**: $499/month + 0.75% transaction fee. Full customization, API, headless. Contact sales.

## Key Rule Changes

### 1. Free Plan — Dev Store Only

- Only available to Shopify development/partner_test stores
- Non-dev stores cannot select this plan
- $0/month, 0% transaction fee
- Has most Starter features EXCEPT a specific exclusion list (see feature matrix below)

### 2. Starter Plan — Mandatory for Production Stores

- All non-dev stores MUST sign up with a Shopify charge (even though price is $0)
- 14-day free trial (still required for Shopify charge flow)
- $0/month subscription fee
- **Grace period**: 0% transaction fee for the first 6 months
- **After grace period**: 1.5% transaction fee kicks in
- **Lifetime revenue cap**: $1,000,000 — after reaching this, transaction fee activates regardless of grace period

### 3. Custom (Enterprise) Plan

- $499/month + 0.75% transaction fee (or custom-negotiated deal)
- Includes: full customization, priority feature request, APIs & Webhooks, Headless SDK
- "Contact us" / "Let's chat" flow (no self-serve)

### 4. Grace Period (NEW concept)

The "grace period" is a 6-month window from the shop's first Shopify charge approval where the Starter plan has 0% transaction fee.

**Grace period ends when EITHER:**
- 6 months have passed since charge activation, OR
- Lifetime subscription revenue reaches $1,000,000

**After grace period ends:**
- Transaction fee becomes 1.5%
- Warning banner shown: "Your 0% transaction fee promo has ended. From your next billing cycle, the transaction fee will be 1.5%"

### 5. Backward Compatibility (Old Customers)

Old customers (installed before `GO_LIVE_PRICING_V4` date) who do NOT upgrade or downgrade keep their current plan:

| Old Plan | Behavior |
|---|---|
| Free (legacy) | Keep legacy free plan with old limits ($1K revenue cap, 1.5% fee). `isFreeForever` logic still applies for pre-Nov-2025 shops. |
| Starter (legacy $29/mo) | Keep $29/mo + 1.5% fee + $2K MRR cap until they manually change plan |
| Advanced (legacy $99/mo) | Keep $99/mo + 1.0% fee + unlimited MRR until they manually change plan |
| Enterprise (custom) | Unchanged — custom pricing overrides remain |

When an old customer upgrades or downgrades, they move to the v4 plan set.

## New Feature Matrix (from CSV)

### Features available on ALL plans (Free + Starter + Custom)

- Auto-charges: Pay as you go / Prepaid
- Customer portal (+ Full customer portal permissions + Secure login with OTP + Store credit)
- Merchant/Subscriber notifications (+ Customer/Store owner notifications + Custom sender email + Custom SMTP)
- Product bundles (Frequency bought together + Dynamic box)
- Subscription box
- Recovery payments (Dunning)
- Quick checkout link
- Tag management
- Renewal day, Cut-off day, Discount tier/Free shipping, Min/Max order requirements
- Widget design + Widget customization + Country availability
- Multi-language translations
- Edit/Swap products, Place a subscription order, Edit frequency/schedule, Edit address/payment
- Manage all order statuses, Edit address/payment (orders), Add/Remove one-time purchase
- Manage subscriptions, Manage subscriber address/payment, Edit recurring order
- Shopify POS, Loyalty/Klaviyo/Pickup, Bundle/Cart drawer
- Live chat

### Features EXCLUDED from Free (only on Starter + Custom)

- Migration from other apps
- Customer portal customization
- Analytics (advanced)
- Bulk update features
- Auto-sync product price
- Priority support
- Subscription shipping profile
- Subscription shipping setup
- Product fixed bundle (bundles)

### Features ONLY on Custom (Enterprise)

- Full customization
- Priority feature request
- APIs & Webhooks
- Headless SDK

## Design References

| State | Design file |
|---|---|
| Default pricing table (new visitor) | `designs/default-pricing-table.png` |
| Trial period — plan usage card | `designs/trial-plan-usage.png` |
| Trial period — pricing table | `designs/trial-pricing-table.png` |
| Grace period ending — plan usage | `designs/ending_grace-plan-usage.png` |
| Grace period ending — pricing table | `designs/ending_grace-pricing-table.png` |
| Active transaction fee — plan usage | `designs/plan-usage.png` |
| Active transaction fee — pricing table | `designs/pricing-table.png` |

## Implementation Phases

- **Phase 1: Backend** — Plan config, grace period logic, billing cron changes, feature gating, backward compat
- **Phase 2: Frontend** — UI components, i18n, design implementation for all states
