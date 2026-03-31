# Shopify Hydrogen Integration

Hướng dẫn integrate Subscription SDK với Shopify Hydrogen.

## Hydrogen có sẵn Selling Plans

Hydrogen/Remix đã có built-in support cho selling plans qua Storefront API. SDK chủ yếu cần cho:
- Widget settings (colors, texts)
- Bundle configurations
- Customer subscription management

## Setup

### 1. Install SDK

```bash
npm install @avada/subscription-sdk
```

### 2. Environment Variables

```env
# .env
PUBLIC_APP_API_URL=https://app.joysubscription.com/storefrontApi/v1
```

### 3. Setup SDK Client

```tsx
// app/lib/subscription-sdk.server.ts
import { SubscriptionSDK } from '@avada/subscription-sdk';

export function getSubscriptionSDK(context: AppLoadContext) {
  return new SubscriptionSDK({
    shopDomain: context.env.PUBLIC_STORE_DOMAIN,
    storefrontToken: context.env.PUBLIC_STOREFRONT_API_TOKEN,
    appApiUrl: context.env.PUBLIC_APP_API_URL,
  });
}
```

## Product Page with Selling Plans

Hydrogen đã fetch selling plans qua `product.sellingPlanGroups`:

```tsx
// app/routes/products.$handle.tsx
import { json, type LoaderFunctionArgs } from '@shopify/remix-oxygen';
import { useLoaderData } from '@remix-run/react';
import { getSubscriptionSDK } from '~/lib/subscription-sdk.server';

// GraphQL query đã có sẵn selling plans
const PRODUCT_QUERY = `#graphql
  query Product($handle: String!) {
    product(handle: $handle) {
      id
      title
      description
      variants(first: 100) {
        nodes {
          id
          title
          price {
            amount
            currencyCode
          }
        }
      }
      # Selling plans đã có sẵn trong Storefront API
      sellingPlanGroups(first: 10) {
        nodes {
          name
          options {
            name
            values
          }
          sellingPlans(first: 10) {
            nodes {
              id
              name
              description
              options {
                name
                value
              }
              priceAdjustments {
                adjustmentValue {
                  ... on SellingPlanPercentagePriceAdjustment {
                    adjustmentPercentage
                  }
                  ... on SellingPlanFixedAmountPriceAdjustment {
                    adjustmentAmount {
                      amount
                      currencyCode
                    }
                  }
                }
                orderCount
              }
              recurringDeliveries
            }
          }
        }
      }
    }
  }
`;

export async function loader({ params, context }: LoaderFunctionArgs) {
  const { handle } = params;
  const { storefront } = context;

  const { product } = await storefront.query(PRODUCT_QUERY, {
    variables: { handle },
  });

  if (!product) {
    throw new Response('Product not found', { status: 404 });
  }

  // Fetch widget settings từ Custom API
  const sdk = getSubscriptionSDK(context);
  const widgetSettings = await sdk.getWidgetSettings();

  return json({ product, widgetSettings });
}

export default function ProductPage() {
  const { product, widgetSettings } = useLoaderData<typeof loader>();

  return (
    <div className="product-page">
      <ProductMain product={product} widgetSettings={widgetSettings} />
    </div>
  );
}
```

### Subscription Options Component

```tsx
// app/components/SubscriptionOptions.tsx
import { useState } from 'react';
import type { Product, SellingPlanGroup } from '@shopify/hydrogen/storefront-api-types';

type WidgetSettings = {
  texts: {
    subscriptionLabel: string;
    oneTimePurchaseLabel: string;
    frequencyLabel: string;
  };
  features: {
    showSavingsPercentage: boolean;
  };
};

export function SubscriptionOptions({
  product,
  widgetSettings,
  onSellingPlanChange,
}: {
  product: Product;
  widgetSettings: WidgetSettings;
  onSellingPlanChange: (sellingPlanId: string | null) => void;
}) {
  const [purchaseType, setPurchaseType] = useState<'one-time' | 'subscription'>('one-time');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const sellingPlanGroups = product.sellingPlanGroups.nodes;

  if (!sellingPlanGroups.length) {
    return null;
  }

  const handlePurchaseTypeChange = (type: 'one-time' | 'subscription') => {
    setPurchaseType(type);
    if (type === 'one-time') {
      setSelectedPlanId(null);
      onSellingPlanChange(null);
    } else {
      const firstPlan = sellingPlanGroups[0]?.sellingPlans.nodes[0];
      if (firstPlan) {
        setSelectedPlanId(firstPlan.id);
        onSellingPlanChange(firstPlan.id);
      }
    }
  };

  const handlePlanChange = (planId: string) => {
    setSelectedPlanId(planId);
    onSellingPlanChange(planId);
  };

  return (
    <div className="subscription-options space-y-4">
      {/* Purchase Type Toggle */}
      <div className="flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="purchaseType"
            checked={purchaseType === 'one-time'}
            onChange={() => handlePurchaseTypeChange('one-time')}
          />
          <span>{widgetSettings.texts.oneTimePurchaseLabel}</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="purchaseType"
            checked={purchaseType === 'subscription'}
            onChange={() => handlePurchaseTypeChange('subscription')}
          />
          <span>{widgetSettings.texts.subscriptionLabel}</span>
          {widgetSettings.features.showSavingsPercentage && (
            <SavingsBadge sellingPlanGroups={sellingPlanGroups} />
          )}
        </label>
      </div>

      {/* Plan Selection */}
      {purchaseType === 'subscription' && (
        <div className="plan-selector">
          <label className="block text-sm font-medium mb-2">
            {widgetSettings.texts.frequencyLabel}
          </label>
          <select
            value={selectedPlanId || ''}
            onChange={(e) => handlePlanChange(e.target.value)}
            className="w-full p-2 border rounded"
          >
            {sellingPlanGroups.flatMap((group) =>
              group.sellingPlans.nodes.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))
            )}
          </select>
        </div>
      )}
    </div>
  );
}

function SavingsBadge({ sellingPlanGroups }: { sellingPlanGroups: SellingPlanGroup[] }) {
  const firstPlan = sellingPlanGroups[0]?.sellingPlans.nodes[0];
  const adjustment = firstPlan?.priceAdjustments[0]?.adjustmentValue;

  if (adjustment?.__typename === 'SellingPlanPercentagePriceAdjustment') {
    return (
      <span className="text-green-600 text-sm font-medium">
        Save {adjustment.adjustmentPercentage}%
      </span>
    );
  }

  return null;
}
```

## Add to Cart with Selling Plan

```tsx
// app/components/AddToCartButton.tsx
import { useFetcher } from '@remix-run/react';

export function AddToCartButton({
  variantId,
  sellingPlanId,
  quantity = 1,
}: {
  variantId: string;
  sellingPlanId?: string | null;
  quantity?: number;
}) {
  const fetcher = useFetcher();
  const isAdding = fetcher.state !== 'idle';

  return (
    <fetcher.Form method="post" action="/cart">
      <input type="hidden" name="merchandiseId" value={variantId} />
      <input type="hidden" name="quantity" value={quantity} />
      {sellingPlanId && (
        <input type="hidden" name="sellingPlanId" value={sellingPlanId} />
      )}
      <button
        type="submit"
        disabled={isAdding}
        className="w-full bg-black text-white py-3 rounded hover:bg-gray-800 disabled:opacity-50"
      >
        {isAdding ? 'Adding...' : sellingPlanId ? 'Subscribe' : 'Add to Cart'}
      </button>
    </fetcher.Form>
  );
}
```

```tsx
// app/routes/cart.tsx
import { type ActionFunctionArgs, json } from '@shopify/remix-oxygen';

const ADD_TO_CART = `#graphql
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        totalQuantity
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export async function action({ request, context }: ActionFunctionArgs) {
  const { cart, storefront } = context;
  const formData = await request.formData();

  const merchandiseId = formData.get('merchandiseId') as string;
  const quantity = parseInt(formData.get('quantity') as string) || 1;
  const sellingPlanId = formData.get('sellingPlanId') as string | null;

  const result = await storefront.mutate(ADD_TO_CART, {
    variables: {
      cartId: await cart.getCartId(),
      lines: [
        {
          merchandiseId,
          quantity,
          ...(sellingPlanId && { sellingPlanId }),
        },
      ],
    },
  });

  return json({ cart: result.cartLinesAdd.cart });
}
```

## Customer Portal

### Subscriptions Route

```tsx
// app/routes/account.subscriptions.tsx
import { json, type LoaderFunctionArgs } from '@shopify/remix-oxygen';
import { useLoaderData } from '@remix-run/react';
import { getSubscriptionSDK } from '~/lib/subscription-sdk.server';

export async function loader({ context }: LoaderFunctionArgs) {
  const { customerAccount } = context;

  // Ensure customer is logged in
  await customerAccount.handleAuthStatus();

  const { accessToken } = await customerAccount.getAccessToken();

  // Fetch subscriptions from Custom API
  const sdk = getSubscriptionSDK(context);
  const subscriptions = await sdk.customer.getSubscriptions(accessToken);

  return json({ subscriptions });
}

export default function SubscriptionsPage() {
  const { subscriptions } = useLoaderData<typeof loader>();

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
          <SubscriptionCard key={subscription.id} subscription={subscription} />
        ))}
      </div>
    </div>
  );
}
```

### Subscription Actions

```tsx
// app/routes/account.subscriptions.$id.tsx
import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from '@shopify/remix-oxygen';
import { useFetcher, useLoaderData } from '@remix-run/react';
import { getSubscriptionSDK } from '~/lib/subscription-sdk.server';

export async function loader({ params, context }: LoaderFunctionArgs) {
  const { customerAccount } = context;
  await customerAccount.handleAuthStatus();
  const { accessToken } = await customerAccount.getAccessToken();

  const sdk = getSubscriptionSDK(context);
  const subscription = await sdk.customer.getSubscription(accessToken, params.id!);

  return json({ subscription });
}

export async function action({ request, params, context }: ActionFunctionArgs) {
  const { customerAccount } = context;
  await customerAccount.handleAuthStatus();
  const { accessToken } = await customerAccount.getAccessToken();

  const formData = await request.formData();
  const action = formData.get('action') as string;

  const sdk = getSubscriptionSDK(context);
  const subscriptionId = params.id!;

  switch (action) {
    case 'pause':
      await sdk.customer.pauseSubscription(accessToken, subscriptionId);
      break;
    case 'resume':
      await sdk.customer.resumeSubscription(accessToken, subscriptionId);
      break;
    case 'cancel':
      const reason = formData.get('reason') as string;
      await sdk.customer.cancelSubscription(accessToken, subscriptionId, { reason });
      break;
    case 'skip':
      await sdk.customer.skipNextOrder(accessToken, subscriptionId);
      break;
  }

  return json({ success: true });
}

export default function SubscriptionDetailPage() {
  const { subscription } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  return (
    <div className="subscription-detail">
      <h1>{subscription.lineItems[0]?.title}</h1>
      <p>Status: {subscription.status}</p>
      <p>Next billing: {new Date(subscription.nextBillingDate).toLocaleDateString()}</p>

      <div className="actions mt-6 flex gap-2">
        {subscription.status === 'active' && (
          <>
            <fetcher.Form method="post">
              <input type="hidden" name="action" value="pause" />
              <button type="submit" className="btn-secondary">
                Pause
              </button>
            </fetcher.Form>

            <fetcher.Form method="post">
              <input type="hidden" name="action" value="skip" />
              <button type="submit" className="btn-secondary">
                Skip Next Order
              </button>
            </fetcher.Form>

            <fetcher.Form method="post">
              <input type="hidden" name="action" value="cancel" />
              <input type="hidden" name="reason" value="Customer requested" />
              <button type="submit" className="btn-danger">
                Cancel
              </button>
            </fetcher.Form>
          </>
        )}

        {subscription.status === 'paused' && (
          <fetcher.Form method="post">
            <input type="hidden" name="action" value="resume" />
            <button type="submit" className="btn-primary">
              Resume
            </button>
          </fetcher.Form>
        )}
      </div>
    </div>
  );
}
```

## File Structure

```
app/
├── root.tsx
├── lib/
│   └── subscription-sdk.server.ts
├── routes/
│   ├── products.$handle.tsx
│   ├── cart.tsx
│   └── account.subscriptions.tsx
│   └── account.subscriptions.$id.tsx
├── components/
│   ├── SubscriptionOptions.tsx
│   ├── AddToCartButton.tsx
│   └── SubscriptionCard.tsx
```

## Key Differences from Next.js

| Feature | Hydrogen | Next.js |
|---------|----------|---------|
| Selling plans | Built-in via Storefront API | Need SDK |
| Data fetching | Loader functions | getServerSideProps / Server Components |
| Mutations | Action functions | API routes / Server Actions |
| Cart | Built-in cart context | Custom implementation |
| Auth | Built-in customer account | Custom implementation |
