# Next.js Integration

Hướng dẫn integrate Subscription SDK với Next.js headless store.

## Setup

### 1. Install SDK

```bash
npm install @avada/subscription-sdk
```

### 2. Environment Variables

```env
# .env.local
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=store.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=your-storefront-access-token
NEXT_PUBLIC_APP_API_URL=https://app.joysubscription.com/storefrontApi/v1
```

### 3. Setup Provider

```tsx
// app/providers.tsx
'use client';

import { SDKProvider } from '@avada/subscription-sdk/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SDKProvider
      config={{
        shopDomain: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN!,
        storefrontToken: process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN!,
        appApiUrl: process.env.NEXT_PUBLIC_APP_API_URL!,
      }}
    >
      {children}
    </SDKProvider>
  );
}
```

```tsx
// app/layout.tsx
import { Providers } from './providers';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

## Product Page with Subscription Widget

### Using React Hooks (Custom UI)

```tsx
// app/products/[handle]/page.tsx
import { getProduct } from '@/lib/shopify';
import { SubscriptionOptions } from './subscription-options';

export default async function ProductPage({ params }) {
  const product = await getProduct(params.handle);

  return (
    <div className="product-page">
      <h1>{product.title}</h1>
      <ProductImages images={product.images} />

      {/* Subscription options */}
      <SubscriptionOptions productId={product.id} />

      <AddToCartButton product={product} />
    </div>
  );
}
```

```tsx
// app/products/[handle]/subscription-options.tsx
'use client';

import { useState } from 'react';
import { useSellingPlans, useWidgetSettings } from '@avada/subscription-sdk/react';

export function SubscriptionOptions({ productId }: { productId: string }) {
  const { plans, loading } = useSellingPlans(productId);
  const { settings } = useWidgetSettings();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [purchaseType, setPurchaseType] = useState<'one-time' | 'subscription'>('one-time');

  if (loading) {
    return <div className="animate-pulse h-32 bg-gray-100 rounded" />;
  }

  if (!plans.length) {
    return null; // No subscription available
  }

  return (
    <div className="subscription-options space-y-4">
      {/* Purchase Type Toggle */}
      <div className="flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="purchaseType"
            checked={purchaseType === 'one-time'}
            onChange={() => setPurchaseType('one-time')}
          />
          <span>{settings?.texts.oneTimePurchaseLabel || 'One-time purchase'}</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="purchaseType"
            checked={purchaseType === 'subscription'}
            onChange={() => setPurchaseType('subscription')}
          />
          <span>{settings?.texts.subscriptionLabel || 'Subscribe & Save'}</span>
          {settings?.features.showSavingsPercentage && (
            <span className="text-green-600 text-sm">Save 10%</span>
          )}
        </label>
      </div>

      {/* Plan Selection */}
      {purchaseType === 'subscription' && (
        <div className="plan-selector">
          <label className="block text-sm font-medium mb-2">
            {settings?.texts.frequencyLabel || 'Delivery every'}
          </label>
          <select
            value={selectedPlan || ''}
            onChange={(e) => setSelectedPlan(e.target.value)}
            className="w-full p-2 border rounded"
          >
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
```

### Using Pre-built Widget

```tsx
// app/products/[handle]/subscription-widget.tsx
'use client';

import { useEffect, useRef } from 'react';
import { SubscriptionWidget } from '@avada/subscription-sdk';

export function SubscriptionWidgetComponent({
  productId,
  variantId,
  onPlanSelect,
}: {
  productId: string;
  variantId: string;
  onPlanSelect: (plan: any) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<SubscriptionWidget | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    widgetRef.current = new SubscriptionWidget({
      shopDomain: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN!,
      storefrontToken: process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN!,
      appApiUrl: process.env.NEXT_PUBLIC_APP_API_URL!,
      productId,
      variantId,
      onPlanSelect,
    });

    widgetRef.current.mount(containerRef.current);

    return () => {
      widgetRef.current?.unmount();
    };
  }, [productId, variantId, onPlanSelect]);

  return <div ref={containerRef} />;
}
```

## Add to Cart with Subscription

```tsx
// lib/cart.ts
import { createStorefrontClient } from '@shopify/hydrogen-react';

const client = createStorefrontClient({
  storeDomain: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN!,
  publicStorefrontToken: process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN!,
});

const ADD_TO_CART = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 100) {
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
      userErrors {
        field
        message
      }
    }
  }
`;

export async function addToCart({
  cartId,
  variantId,
  quantity,
  sellingPlanId,
}: {
  cartId: string;
  variantId: string;
  quantity: number;
  sellingPlanId?: string;
}) {
  const response = await client.query(ADD_TO_CART, {
    variables: {
      cartId,
      lines: [
        {
          merchandiseId: variantId,
          quantity,
          ...(sellingPlanId && { sellingPlanId }),
        },
      ],
    },
  });

  return response.data.cartLinesAdd.cart;
}
```

```tsx
// components/add-to-cart-button.tsx
'use client';

import { useState } from 'react';
import { useCart } from '@/hooks/use-cart';
import { addToCart } from '@/lib/cart';

export function AddToCartButton({
  variantId,
  selectedPlanId,
}: {
  variantId: string;
  selectedPlanId?: string;
}) {
  const { cart, refreshCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      await addToCart({
        cartId: cart.id,
        variantId,
        quantity: 1,
        sellingPlanId: selectedPlanId, // Pass selling plan ID for subscription
      });
      await refreshCart();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={loading}
      className="w-full bg-black text-white py-3 rounded hover:bg-gray-800 disabled:opacity-50"
    >
      {loading ? 'Adding...' : selectedPlanId ? 'Subscribe' : 'Add to Cart'}
    </button>
  );
}
```

## Customer Portal Page

```tsx
// app/account/subscriptions/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useCustomerSubscriptions } from '@avada/subscription-sdk/react';
import { useCustomer } from '@/hooks/use-customer';
import { SubscriptionCard } from './subscription-card';

export default function SubscriptionsPage() {
  const { customer, accessToken } = useCustomer();
  const { subscriptions, loading, error, refetch } = useCustomerSubscriptions(accessToken);

  if (!customer) {
    return <LoginPrompt />;
  }

  if (loading) {
    return <SubscriptionsSkeleton />;
  }

  if (error) {
    return <ErrorMessage error={error} />;
  }

  if (!subscriptions.length) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium">No active subscriptions</h2>
        <p className="text-gray-500 mt-2">Start a subscription to see it here</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Subscriptions</h1>
      <div className="grid gap-4">
        {subscriptions.map((subscription) => (
          <SubscriptionCard
            key={subscription.id}
            subscription={subscription}
            onUpdate={refetch}
          />
        ))}
      </div>
    </div>
  );
}
```

```tsx
// app/account/subscriptions/subscription-card.tsx
'use client';

import { useSubscription } from '@avada/subscription-sdk/react';
import { useCustomer } from '@/hooks/use-customer';
import { formatDate, formatPrice } from '@/lib/utils';

export function SubscriptionCard({
  subscription,
  onUpdate,
}: {
  subscription: any;
  onUpdate: () => void;
}) {
  const { accessToken } = useCustomer();
  const { pause, resume, cancel, skip } = useSubscription(accessToken, subscription.id);

  const handlePause = async () => {
    await pause('Pausing temporarily');
    onUpdate();
  };

  const handleResume = async () => {
    await resume();
    onUpdate();
  };

  const handleSkip = async () => {
    await skip();
    onUpdate();
  };

  const handleCancel = async () => {
    if (confirm('Are you sure you want to cancel this subscription?')) {
      await cancel({ reason: 'Customer requested' });
      onUpdate();
    }
  };

  return (
    <div className="border rounded-lg p-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-medium">{subscription.lineItems[0]?.title}</h3>
          <p className="text-sm text-gray-500">
            {formatPrice(subscription.lineItems[0]?.price)} / {subscription.billingPolicy.interval.toLowerCase()}
          </p>
        </div>
        <StatusBadge status={subscription.status} />
      </div>

      <div className="mt-4 text-sm text-gray-600">
        <p>Next billing: {formatDate(subscription.nextBillingDate)}</p>
      </div>

      <div className="mt-4 flex gap-2">
        {subscription.status === 'active' && (
          <>
            <button onClick={handlePause} className="btn-secondary">
              Pause
            </button>
            <button onClick={handleSkip} className="btn-secondary">
              Skip Next
            </button>
            <button onClick={handleCancel} className="btn-danger">
              Cancel
            </button>
          </>
        )}
        {subscription.status === 'paused' && (
          <button onClick={handleResume} className="btn-primary">
            Resume
          </button>
        )}
      </div>
    </div>
  );
}
```

## Server-Side Data Fetching

For better SEO and performance, fetch subscription data server-side:

```tsx
// app/products/[handle]/page.tsx
import { SubscriptionSDK } from '@avada/subscription-sdk';

const sdk = new SubscriptionSDK({
  shopDomain: process.env.SHOPIFY_STORE_DOMAIN!,
  storefrontToken: process.env.SHOPIFY_STOREFRONT_TOKEN!,
  appApiUrl: process.env.APP_API_URL!,
});

export default async function ProductPage({ params }) {
  const product = await getProduct(params.handle);

  // Fetch selling plans server-side
  const { sellingPlanGroups } = await sdk.getSellingPlans(product.id);

  return (
    <ProductPageClient
      product={product}
      sellingPlanGroups={sellingPlanGroups}
    />
  );
}
```

## File Structure

```
app/
├── layout.tsx
├── providers.tsx
├── products/
│   └── [handle]/
│       ├── page.tsx
│       ├── subscription-options.tsx
│       └── subscription-widget.tsx
├── account/
│   └── subscriptions/
│       ├── page.tsx
│       ├── subscription-card.tsx
│       └── [id]/
│           └── page.tsx
├── cart/
│   └── page.tsx
lib/
├── shopify.ts
├── cart.ts
└── utils.ts
hooks/
├── use-cart.ts
└── use-customer.ts
```
