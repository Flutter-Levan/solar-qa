# Headless SDK Implementation Plan

## Overview

Xây dựng SDK cho phép headless stores sử dụng subscription features mà không cần Liquid/ScriptTag.

## Phases

### Phase 1: Custom API (2-3 weeks)

Tạo API endpoints **CHỈ CHO** data không có trong Shopify Storefront API.

#### Ưu tiên dùng Shopify Storefront API

Data có thể fetch từ Storefront API (không rate limit):

```graphql
# Shop subscription data
query ShopSubscriptionData {
  shop {
    subscriptionSettings: metafield(namespace: "avada_subscription_settings", key: "data") { value }
    widgetSettings: metafield(namespace: "avada_widget_settings", key: "data") { value }
    planStatuses: metafield(namespace: "avada_subscription_plan_v2", key: "statuses") { value }
    translation: metafield(namespace: "avada_translation", key: "data") { value }
    bundleSettings: metafield(namespace: "avada_product_bundle_settings", key: "data") { value }
  }
}

# Product subscription plans
query ProductSubscription($handle: String!) {
  product(handle: $handle) {
    subscriptionPlanV2: metafield(namespace: "avada_subscription_plan_v2", key: "data") { value }
    subscriptionPlanV1: metafield(namespace: "avada_subscription_plan", key: "data") { value }
  }
}
```

**Yêu cầu:** Expose metafields trong Shopify Admin > Settings > Custom data > Storefront access.

#### Custom API Endpoints (chỉ cho customer subscriptions)

```
/storefrontApi/v1/
├── GET  /customer/subscriptions               # Customer's subscriptions
├── GET  /customer/subscription/:id            # Single subscription detail
├── POST /customer/subscription/:id/pause      # Pause subscription
├── POST /customer/subscription/:id/resume     # Resume subscription
├── POST /customer/subscription/:id/cancel     # Cancel subscription
├── PUT  /customer/subscription/:id            # Update subscription
└── POST /customer/subscription/:id/skip       # Skip next order
```

**Fallback endpoints** (nếu metafields chưa được expose):
```
/storefrontApi/v1/
├── GET  /widget/settings                      # Widget UI settings (fallback)
├── GET  /bundle/:bundleId                     # Bundle configuration (fallback)
└── GET  /bundle/by-product/:productHandle     # Bundles by product (fallback)
```

#### Files cần tạo

| File | Mô tả |
|------|-------|
| `packages/functions/src/routes/storefrontApi.js` | Route definitions |
| `packages/functions/src/controllers/storefrontApiController.js` | Controller logic |
| `packages/functions/src/middleware/storefrontAuth.js` | Authentication middleware |

#### Authentication

```javascript
// middleware/storefrontAuth.js

const validateCustomerToken = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Missing authorization token' });
  }

  try {
    // Validate token with Shopify
    const customer = await shopifyClient.query({
      data: {
        query: `
          query {
            customer(customerAccessToken: "${token}") {
              id
              email
              firstName
              lastName
            }
          }
        `,
      },
    });

    if (!customer.data?.customer) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.customer = customer.data.customer;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token validation failed' });
  }
};
```

#### Rate Limiting

```javascript
// Apply rate limiting to custom API
const rateLimit = require('express-rate-limit');

const storefrontApiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: { error: 'Too many requests, please try again later' },
});

app.use('/storefrontApi/v1', storefrontApiLimiter);
```

---

### Phase 2: Refactor Preact → SDK (4-6 weeks)

Tận dụng Preact hiện tại nhưng refactor để remove window object dependencies.

#### 2.1 Remove Window Object Coupling

**Files cần refactor:**
- `packages/scripttag/src/subscription/managers/DisplayManager.js`
- `packages/scripttag/src/subscription/helper/makeRequest.js`

**Before:**
```javascript
// DisplayManager.js
const shopId = window.AVADA_SUBSCRIPTION.shopId;
const product = window.AVADA_SUBSCRIPTION.product;
```

**After:**
```javascript
// DisplayManager.js
class DisplayManager {
  constructor(config) {
    this.shopId = config.shopId;
    this.product = config.product;
  }
}
```

#### 2.2 Create Plugin System

**File cần refactor:**
- `packages/scripttag/src/subscription/custom/getConfig.js` (468 lines of hardcoded merchant IDs)

**Before:**
```javascript
// getConfig.js - 468 lines
if (shopId === 'ELDERMUSHROOM') {
  hooks.afterRender = () => { ... };
}
if (shopId === 'THEON_COFFEE') {
  hooks.priceFormatter = (price) => { ... };
}
// ... 70+ more merchant-specific conditions
```

**After:**
```javascript
// Plugin interface
interface SubscriptionPlugin {
  name: string;
  hooks?: {
    beforeRender?: (context) => void;
    afterRender?: (context) => void;
    priceFormatter?: (price: number) => string;
    onVariantChange?: (variant) => void;
    onPlanSelect?: (plan) => void;
  };
}

// Usage
const widget = new SubscriptionWidget(config);
widget.use(new CustomPricePlugin());
widget.use(new AnalyticsPlugin());
```

#### 2.3 Bundle Size Optimization

**Current bundle:** 3.9MB (too large)
**Target:** < 100KB gzipped

**Actions:**
1. Remove unused dependencies (firebase)
2. Lazy load heavy libraries (react-slick, react-datepicker)
3. Tree-shake unused code
4. Extract shop-specific code to plugins

---

### Phase 3: SDK Package (2-3 weeks)

Tạo NPM package từ refactored code.

#### Package Structure

```
packages/sdk/
├── src/
│   ├── client/
│   │   ├── SubscriptionClient.ts      # API client
│   │   ├── StorefrontClient.ts        # Shopify Storefront API
│   │   └── types.ts
│   ├── hooks/
│   │   ├── useSellingPlans.ts
│   │   ├── useCustomerSubscriptions.ts
│   │   ├── useWidgetSettings.ts
│   │   └── useBundles.ts
│   ├── components/
│   │   ├── SubscriptionWidget.tsx
│   │   ├── CustomerPortal.tsx
│   │   ├── PlanSelector.tsx
│   │   └── SubscriptionList.tsx
│   └── index.ts
├── package.json
├── tsconfig.json
└── rollup.config.js
```

#### SDK API Design

```typescript
// @avada/subscription-sdk

// Client (headless, no UI)
export class SubscriptionClient {
  constructor(config: ClientConfig);

  // Shopify Storefront API (no rate limit)
  getSellingPlans(productId: string): Promise<SellingPlanGroup[]>;
  getProduct(productId: string): Promise<Product>;

  // Custom API
  getWidgetSettings(): Promise<WidgetSettings>;
  getBundles(productHandle: string): Promise<Bundle[]>;

  // Customer operations
  customer: {
    getSubscriptions(token: string): Promise<Subscription[]>;
    getSubscription(token: string, id: string): Promise<Subscription>;
    pauseSubscription(token: string, id: string): Promise<void>;
    resumeSubscription(token: string, id: string): Promise<void>;
    cancelSubscription(token: string, id: string): Promise<void>;
    updateSubscription(token: string, id: string, data: UpdateData): Promise<Subscription>;
  };
}

// Widget component
export class SubscriptionWidget {
  constructor(config: WidgetConfig);
  mount(selector: string): void;
  unmount(): void;
  use(plugin: SubscriptionPlugin): void;
}

// Portal component
export class CustomerPortal {
  constructor(config: PortalConfig);
  mount(selector: string): void;
  unmount(): void;
}

// React hooks
export function useSellingPlans(productId: string): UseSellingPlansResult;
export function useCustomerSubscriptions(token: string): UseSubscriptionsResult;
export function useWidgetSettings(): UseWidgetSettingsResult;
```

---

### Phase 4: Customer Portal SDK (2-3 weeks)

Refactor customer portal thành embeddable SDK.

#### Files cần refactor

- `packages/scripttag/src/customerPortal/managers/CustomerPortalManager.js`
- `packages/scripttag/src/customerPortal/pages/SubscriptionManagement.js`
- `packages/scripttag/src/customerPortal/pages/SubscriptionDetail.js`
- `packages/scripttag/src/customerPortal/pages/OrderDetails.js`

#### Portal Features

| Feature | API Endpoint |
|---------|-------------|
| List subscriptions | `GET /customer/subscriptions` |
| View subscription detail | `GET /customer/subscription/:id` |
| Pause subscription | `POST /customer/subscription/:id/pause` |
| Resume subscription | `POST /customer/subscription/:id/resume` |
| Cancel subscription | `POST /customer/subscription/:id/cancel` |
| Update subscription | `PUT /customer/subscription/:id` |
| Skip next order | `POST /customer/subscription/:id/skip` |
| View order history | `GET /customer/subscription/:id/orders` |

---

### Phase 5: Documentation & Examples (1-2 weeks)

Viết documentation và examples cho các framework phổ biến.

#### Documentation Files

```
docs/features/headless-sdk/
├── README.md                    # Overview & quick start
├── plans/
│   └── implementation-plan.md   # This file
├── api-reference.md             # Custom API endpoints
├── sdk-reference.md             # SDK methods & hooks
└── examples/
    ├── nextjs.md                # Next.js integration
    ├── hydrogen.md              # Shopify Hydrogen
    └── vanilla-js.md            # Vanilla JS
```

---

## Technical Decisions

### Tại sao ưu tiên Shopify Storefront API?

1. **Không có rate limit** - Bucket points unlimited
2. **Đã có sẵn data** - Selling plans, products, variants, prices
3. **Được Shopify maintain** - Reliable, documented
4. **Caching built-in** - Shopify CDN

### Tại sao cần Custom API?

Một số data không có trong Storefront API:
- Widget settings (colors, texts, styles)
- Bundle configurations
- Customer subscription management (pause, cancel, update)

### Tại sao dùng Preact?

1. **Bundle size nhỏ** - 3.2KB core (vs React 42KB)
2. **Đã có sẵn** - Code hiện tại dùng Preact
3. **Compatible với React** - Dùng preact/compat

---

## Verification Plan

### 1. API Testing

```bash
# Test widget settings
curl -X GET https://app.joysubscription.com/storefrontApi/v1/widget/settings \
  -H "X-Shop-Domain: store.myshopify.com"

# Test customer subscriptions
curl -X GET https://app.joysubscription.com/storefrontApi/v1/customer/subscriptions \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com"
```

### 2. SDK Testing

```javascript
// Unit tests
describe('SubscriptionClient', () => {
  it('should fetch selling plans from Storefront API', async () => {
    const client = new SubscriptionClient(config);
    const plans = await client.getSellingPlans(productId);
    expect(plans).toBeDefined();
  });

  it('should fetch customer subscriptions from Custom API', async () => {
    const subs = await client.customer.getSubscriptions(token);
    expect(subs).toBeInstanceOf(Array);
  });
});
```

### 3. Integration Testing

1. Create sample Next.js store
2. Create sample Hydrogen store
3. Test full flow:
   - Product page với subscription widget
   - Add to cart với selling plan
   - Checkout
   - Customer portal - manage subscription

### 4. Performance Testing

- Bundle size < 100KB gzipped
- First render < 500ms
- API response < 200ms (p95)
