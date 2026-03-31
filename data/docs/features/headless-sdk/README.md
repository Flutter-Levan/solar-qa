# Headless SDK

SDK cho phép headless stores (Next.js, Hydrogen, Gatsby, ...) sử dụng subscription features.

## Vấn đề

Các extensions hiện tại (widget, bundle, customer portal) không hoạt động với headless stores vì chúng dựa vào:
- Liquid rendering (Theme App Extension)
- DOM injection (ScriptTag)
- Window objects (`window.AVADA_SUBSCRIPTION`)

Headless stores không có những thứ này.

## Giải pháp

Xây dựng **Headless SDK** gồm 3 layers:

```
┌─────────────────────────────────────────────────────────────────┐
│                    HEADLESS ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Headless Storefront          Your Backend          Shopify   │
│   (Next.js, Hydrogen...)      (Firebase)            APIs       │
│                                                                 │
│   ┌─────────────┐         ┌─────────────┐      ┌──────────┐   │
│   │ SDK         │  ───►   │ Custom API  │      │Storefront│   │
│   │ (NPM pkg)   │         │ /storefront │      │ API      │   │
│   │ - Widgets   │         │ Api/v1/*    │      │          │   │
│   │ - Hooks     │         │             │      │          │   │
│   │ - Client    │         │             │      │          │   │
│   └─────────────┘         └─────────────┘      └──────────┘   │
│         │                       │                    │         │
│         └───────────────────────┴────────────────────┘         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Strategy

**Nguyên tắc:** Ưu tiên Shopify Storefront API vì **KHÔNG CÓ RATE LIMIT**

App lưu subscription data trong **metafields** (không dùng native Shopify selling plans trực tiếp).

| Data | Nguồn | Metafield | Ghi chú |
|------|-------|-----------|---------|
| **Subscription settings** | Storefront API | `avada_subscription_settings.data` | shopId, customCSS, etc. |
| **Subscription plans** | Storefront API | `avada_subscription_plan_v2.data` | Product metafield |
| **Plan statuses** | Storefront API | `avada_subscription_plan_v2.statuses` | Shop metafield |
| **Widget settings** | Storefront API | `avada_widget_settings.data` | Layout, colors |
| **Translations** | Storefront API | `avada_translation.data` | UI texts |
| **Bundle configs** | Storefront API | `avada_product_bundle_settings.data` | Bundle settings |
| Products/Variants | Storefront API | - | `product` query |
| Cart operations | Storefront API | - | `cartCreate`, `cartLinesAdd` |
| **Customer subscriptions** | Custom API | - | Không có trong Storefront API |
| **Subscription actions** | Custom API | - | Pause, cancel, update |

**Yêu cầu:** Expose metafields trong Shopify Admin > Settings > Custom data > Storefront access

## Quick Start

### Installation

```bash
npm install @avada/subscription-sdk
# hoặc
yarn add @avada/subscription-sdk
```

### Basic Usage (Hydrogen Example)

```javascript
// Query subscription data từ metafields
const SUBSCRIPTION_QUERY = `#graphql
  query ProductWithSubscription($handle: String!) {
    shop {
      subscriptionSettings: metafield(namespace: "avada_subscription_settings", key: "data") { value }
      widgetSettings: metafield(namespace: "avada_widget_settings", key: "data") { value }
      planStatuses: metafield(namespace: "avada_subscription_plan_v2", key: "statuses") { value }
      translation: metafield(namespace: "avada_translation", key: "data") { value }
    }
    product(handle: $handle) {
      id
      title
      variants(first: 100) { nodes { id title price { amount currencyCode } } }
      subscriptionPlanV2: metafield(namespace: "avada_subscription_plan_v2", key: "data") { value }
    }
  }
`;

// Trong loader function
export async function loader({params, context}) {
  const {storefront} = context;
  const data = await storefront.query(SUBSCRIPTION_QUERY, {
    variables: {handle: params.handle},
  });

  // Parse JSON metafield values
  const subscriptionPlans = data.product.subscriptionPlanV2?.value
    ? JSON.parse(data.product.subscriptionPlanV2.value)
    : null;

  const widgetSettings = data.shop.widgetSettings?.value
    ? JSON.parse(data.shop.widgetSettings.value)
    : {};

  return json({product: data.product, subscriptionPlans, widgetSettings});
}

// Get widget settings (via Custom API)
const settings = await sdk.getWidgetSettings();

// Get customer subscriptions (via Custom API)
const subscriptions = await sdk.customer.getSubscriptions(customerAccessToken);
```

### React Hooks

```javascript
import { useSellingPlans, useCustomerSubscriptions } from '@avada/subscription-sdk/react';

function ProductPage({ productId }) {
  const { plans, loading, error } = useSellingPlans(productId);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {plans.map(plan => (
        <button key={plan.id} onClick={() => addToCart(plan)}>
          {plan.name} - {plan.priceAdjustments[0].value}
        </button>
      ))}
    </div>
  );
}
```

### Widget Component

```javascript
import { SubscriptionWidget } from '@avada/subscription-sdk';

// Mount widget to a container
const widget = new SubscriptionWidget({
  shopDomain: 'store.myshopify.com',
  storefrontToken: 'token',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
  productId: '123',
  onPlanSelect: (plan) => {
    // Add to cart with selling plan
    addToCart({
      merchandiseId: variantGid,
      sellingPlanId: plan.id,
    });
  },
});

widget.mount('#subscription-widget');
```

### Customer Portal

```javascript
import { CustomerPortal } from '@avada/subscription-sdk';

const portal = new CustomerPortal({
  shopDomain: 'store.myshopify.com',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
  customerToken: customerAccessToken,
  onSubscriptionUpdate: (subscription) => {
    console.log('Subscription updated:', subscription);
  },
});

portal.mount('#customer-portal');
```

## Documentation

- [Dev Setup Guide](./dev-setup.md) - Setup headless dev environment
- [Implementation Plan](./plans/implementation-plan.md)
- [API Reference](./api-reference.md) - Custom API endpoints
- [SDK Reference](./sdk-reference.md) - SDK methods & hooks
- Examples:
  - [Next.js](./examples/nextjs.md)
  - [Hydrogen](./examples/hydrogen.md)
  - [Vanilla JS](./examples/vanilla-js.md)

## Cart Integration

Headless stores thêm subscription vào cart bằng Shopify Storefront API:

```javascript
const ADD_TO_CART = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 10) {
          edges {
            node {
              id
              quantity
              merchandise {
                ... on ProductVariant {
                  id
                  title
                }
              }
              sellingPlanAllocation {
                sellingPlan {
                  id
                  name
                }
              }
            }
          }
        }
      }
    }
  }
`;

// Add subscription to cart
await storefront.query(ADD_TO_CART, {
  variables: {
    cartId: cart.id,
    lines: [{
      merchandiseId: variantGid,
      quantity: 1,
      sellingPlanId: sellingPlanGid, // This enables subscription
    }],
  },
});
```

## Authentication Flow

```
1. Customer logs in on headless store
   └── Shopify Storefront API → customerAccessTokenCreate

2. Get Customer Access Token
   └── Response: { accessToken: "xxx", expiresAt: "..." }

3. Use token with Custom API
   └── Authorization: Bearer {accessToken}

4. Custom API validates token
   └── Calls Shopify Admin API to verify customer

5. Return customer's subscription data
```
