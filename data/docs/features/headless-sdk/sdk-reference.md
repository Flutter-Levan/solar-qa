# SDK Reference

## Installation

```bash
npm install @avada/subscription-sdk
# or
yarn add @avada/subscription-sdk
```

## Configuration

```typescript
interface SDKConfig {
  // Required
  shopDomain: string;                    // e.g., 'store.myshopify.com'

  // Shopify Storefront API (for selling plans, products, cart)
  storefrontToken: string;               // Shopify Storefront Access Token
  storefrontApiVersion?: string;         // Default: '2024-01'

  // Custom API (for widget settings, bundles, subscriptions)
  appApiUrl: string;                     // e.g., 'https://app.joysubscription.com/storefrontApi/v1'

  // Optional
  locale?: string;                       // Default: 'en'
  currency?: string;                     // Default: shop currency
}
```

---

## SubscriptionSDK

Main SDK class that wraps both Shopify Storefront API and Custom API.

### Constructor

```typescript
import { SubscriptionSDK } from '@avada/subscription-sdk';

const sdk = new SubscriptionSDK({
  shopDomain: 'store.myshopify.com',
  storefrontToken: 'your-storefront-access-token',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
});
```

### Methods

#### getSellingPlans(productId)

Lấy selling plans cho product (via Shopify Storefront API - no rate limit).

```typescript
const { sellingPlanGroups } = await sdk.getSellingPlans('gid://shopify/Product/123');

// Response
interface SellingPlanGroup {
  id: string;
  name: string;
  options: SellingPlanOption[];
  sellingPlans: {
    nodes: SellingPlan[];
  };
}

interface SellingPlan {
  id: string;
  name: string;
  description: string;
  options: { name: string; value: string }[];
  priceAdjustments: PriceAdjustment[];
  recurringDeliveries: boolean;
}
```

#### getProduct(productId)

Lấy thông tin product (via Shopify Storefront API).

```typescript
const product = await sdk.getProduct('gid://shopify/Product/123');
```

#### getWidgetSettings()

Lấy widget settings (via Custom API).

```typescript
const settings = await sdk.getWidgetSettings();

// Response
interface WidgetSettings {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  texts: {
    subscriptionLabel: string;
    oneTimePurchaseLabel: string;
    frequencyLabel: string;
  };
  styles: {
    borderRadius: string;
    fontFamily: string;
  };
  features: {
    showSavingsPercentage: boolean;
    showCompareAtPrice: boolean;
    defaultToSubscription: boolean;
  };
}
```

#### getBundles(productHandle)

Lấy bundles chứa product (via Custom API).

```typescript
const bundles = await sdk.getBundles('my-product');
```

#### getBundle(bundleId)

Lấy chi tiết bundle (via Custom API).

```typescript
const bundle = await sdk.getBundle('bundle_123');
```

---

## Customer Operations

### sdk.customer

Namespace cho customer subscription operations.

#### getSubscriptions(customerToken)

```typescript
const subscriptions = await sdk.customer.getSubscriptions(customerAccessToken);
```

#### getSubscription(customerToken, subscriptionId)

```typescript
const subscription = await sdk.customer.getSubscription(token, 'sub_123');
```

#### pauseSubscription(customerToken, subscriptionId, reason?)

```typescript
await sdk.customer.pauseSubscription(token, 'sub_123', 'Going on vacation');
```

#### resumeSubscription(customerToken, subscriptionId)

```typescript
await sdk.customer.resumeSubscription(token, 'sub_123');
```

#### cancelSubscription(customerToken, subscriptionId, data?)

```typescript
await sdk.customer.cancelSubscription(token, 'sub_123', {
  reason: 'Too expensive',
  feedback: 'Great product but need to cut costs',
});
```

#### updateSubscription(customerToken, subscriptionId, data)

```typescript
await sdk.customer.updateSubscription(token, 'sub_123', {
  lineItems: [{ variantId: 'gid://...', quantity: 2 }],
  billingPolicy: { interval: 'WEEK', intervalCount: 2 },
});
```

#### skipNextOrder(customerToken, subscriptionId)

```typescript
await sdk.customer.skipNextOrder(token, 'sub_123');
```

---

## React Hooks

Import from `@avada/subscription-sdk/react`.

### SDKProvider

Wrap your app with SDKProvider to use hooks.

```tsx
import { SDKProvider } from '@avada/subscription-sdk/react';

function App() {
  return (
    <SDKProvider
      config={{
        shopDomain: 'store.myshopify.com',
        storefrontToken: 'token',
        appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
      }}
    >
      <YourApp />
    </SDKProvider>
  );
}
```

### useSellingPlans(productId)

```tsx
import { useSellingPlans } from '@avada/subscription-sdk/react';

function ProductPage({ productId }) {
  const { plans, loading, error, refetch } = useSellingPlans(productId);

  if (loading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return (
    <div>
      {plans.map(plan => (
        <PlanOption key={plan.id} plan={plan} />
      ))}
    </div>
  );
}
```

### useWidgetSettings()

```tsx
import { useWidgetSettings } from '@avada/subscription-sdk/react';

function SubscriptionWidget() {
  const { settings, loading } = useWidgetSettings();

  return (
    <div style={{ color: settings?.colors.primary }}>
      {settings?.texts.subscriptionLabel}
    </div>
  );
}
```

### useCustomerSubscriptions(customerToken)

```tsx
import { useCustomerSubscriptions } from '@avada/subscription-sdk/react';

function CustomerPortal({ customerToken }) {
  const { subscriptions, loading, error, refetch } = useCustomerSubscriptions(customerToken);

  return (
    <div>
      {subscriptions.map(sub => (
        <SubscriptionCard key={sub.id} subscription={sub} />
      ))}
    </div>
  );
}
```

### useSubscription(customerToken, subscriptionId)

```tsx
import { useSubscription } from '@avada/subscription-sdk/react';

function SubscriptionDetail({ token, id }) {
  const {
    subscription,
    loading,
    pause,
    resume,
    cancel,
    update,
    skip,
  } = useSubscription(token, id);

  return (
    <div>
      <h1>{subscription?.lineItems[0]?.title}</h1>
      <p>Status: {subscription?.status}</p>

      <button onClick={() => pause('Going on vacation')}>Pause</button>
      <button onClick={() => resume()}>Resume</button>
      <button onClick={() => skip()}>Skip Next Order</button>
      <button onClick={() => cancel({ reason: 'Other' })}>Cancel</button>
    </div>
  );
}
```

### useBundles(productHandle)

```tsx
import { useBundles } from '@avada/subscription-sdk/react';

function BundleOptions({ productHandle }) {
  const { bundles, loading } = useBundles(productHandle);

  return (
    <div>
      {bundles.map(bundle => (
        <BundleCard key={bundle.id} bundle={bundle} />
      ))}
    </div>
  );
}
```

---

## Components

### SubscriptionWidget

Pre-built widget component.

```tsx
import { SubscriptionWidget } from '@avada/subscription-sdk';

// Imperative mounting
const widget = new SubscriptionWidget({
  shopDomain: 'store.myshopify.com',
  storefrontToken: 'token',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
  productId: 'gid://shopify/Product/123',
  variantId: 'gid://shopify/ProductVariant/456',
  onPlanSelect: (plan) => {
    console.log('Selected plan:', plan);
  },
  onAddToCart: (data) => {
    // { variantId, quantity, sellingPlanId }
    addToCart(data);
  },
});

widget.mount('#subscription-widget');

// Later
widget.unmount();
```

#### Widget Options

```typescript
interface WidgetOptions {
  // Required
  shopDomain: string;
  storefrontToken: string;
  appApiUrl: string;
  productId: string;

  // Optional
  variantId?: string;
  quantity?: number;
  locale?: string;

  // Callbacks
  onPlanSelect?: (plan: SellingPlan) => void;
  onAddToCart?: (data: AddToCartData) => void;
  onError?: (error: Error) => void;

  // Styling
  theme?: 'light' | 'dark' | 'auto';
  customStyles?: CSSProperties;
}
```

### CustomerPortal

Pre-built customer portal component.

```tsx
import { CustomerPortal } from '@avada/subscription-sdk';

const portal = new CustomerPortal({
  shopDomain: 'store.myshopify.com',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
  customerToken: 'customer-access-token',
  onSubscriptionUpdate: (subscription) => {
    console.log('Subscription updated:', subscription);
  },
  onError: (error) => {
    console.error('Portal error:', error);
  },
});

portal.mount('#customer-portal');
```

#### Portal Options

```typescript
interface PortalOptions {
  // Required
  shopDomain: string;
  appApiUrl: string;
  customerToken: string;

  // Optional
  locale?: string;
  initialView?: 'list' | 'detail';
  initialSubscriptionId?: string;

  // Callbacks
  onSubscriptionUpdate?: (subscription: Subscription) => void;
  onSubscriptionCancel?: (subscription: Subscription) => void;
  onError?: (error: Error) => void;

  // Styling
  theme?: 'light' | 'dark' | 'auto';
  customStyles?: CSSProperties;
}
```

---

## Plugin System

Extend widget behavior with plugins.

### Creating a Plugin

```typescript
interface SubscriptionPlugin {
  name: string;
  hooks?: {
    beforeRender?: (context: RenderContext) => void;
    afterRender?: (context: RenderContext) => void;
    priceFormatter?: (price: number, currency: string) => string;
    onVariantChange?: (variant: Variant) => void;
    onPlanSelect?: (plan: SellingPlan) => void;
    onQuantityChange?: (quantity: number) => void;
  };
}

// Example: Analytics plugin
const analyticsPlugin: SubscriptionPlugin = {
  name: 'analytics',
  hooks: {
    onPlanSelect: (plan) => {
      gtag('event', 'subscription_plan_selected', {
        plan_id: plan.id,
        plan_name: plan.name,
      });
    },
    onVariantChange: (variant) => {
      gtag('event', 'variant_changed', {
        variant_id: variant.id,
      });
    },
  },
};
```

### Using Plugins

```typescript
const widget = new SubscriptionWidget(config);

widget.use(analyticsPlugin);
widget.use(customPriceFormatterPlugin);

widget.mount('#widget');
```

---

## TypeScript Types

Full type definitions included.

```typescript
import type {
  SDKConfig,
  SellingPlan,
  SellingPlanGroup,
  Subscription,
  WidgetSettings,
  Bundle,
  CustomerSubscription,
} from '@avada/subscription-sdk';
```
