# Headless Dev Environment Setup

Hướng dẫn setup headless store để test SDK.

## Prerequisites

1. **Shopify Partner account**
2. **Development store** (hoặc dùng store hiện có)
3. **App đã install** trên dev store

## Lấy Storefront API Token

### Bước 1: Tạo Custom App

1. Shopify Admin → Settings → Apps and sales channels
2. Click **Develop apps** → **Create an app**
3. Đặt tên: `Headless Storefront`

### Bước 2: Configure Storefront API Access

1. Click **Configure Storefront API scopes**
2. Enable các scopes sau:

```
✅ unauthenticated_read_product_listings
✅ unauthenticated_read_product_inventory
✅ unauthenticated_read_product_tags
✅ unauthenticated_read_selling_plans        # Quan trọng cho subscriptions
✅ unauthenticated_write_checkouts
✅ unauthenticated_read_checkouts
✅ unauthenticated_read_customer_tags
✅ unauthenticated_read_content
✅ unauthenticated_read_metaobjects
```

3. **Save** → **Install app**
4. Copy **Storefront API access token**

### Bước 3: Expose Metafields cho Storefront API (QUAN TRỌNG)

App lưu subscription data trong metafields. Cần expose để headless store query được.

#### Shop Metafields cần expose:

| Namespace | Key | Nội dung |
|-----------|-----|----------|
| `avada_subscription_settings` | `data` | Settings chính (shopId, customCSS, customerPortal, accessLink, etc.) |
| `avada_subscription_settings` | `blockWidget` | Block widget flag |
| `avada_subscription_settings` | `blockBundle` | Block bundle flag |
| `avada_subscription_settings` | `blockBox` | Block box flag |
| `avada_subscription_plan_v2` | `statuses` | Plan statuses (enabled/disabled) |
| `avada_widget_settings` | `data` | Widget settings (layout, colors, styles) |
| `avada_translation` | `data` | Translations |
| `avada_product_bundle_settings` | `data` | Product bundle settings |
| `avada_fixed_bundle` | `data` | Fixed bundle data |
| `avada_subscription_box` | `data` | Subscription box settings |
| `avada_subscription_cod_settings` | `data` | COD settings |
| `avada_product_handles_bundle_settings` | `data` | Bundle product handles |

#### Product Metafields cần expose:

| Namespace | Key | Nội dung |
|-----------|-----|----------|
| `avada_subscription_plan` | `data` | Legacy subscription plan (V1) |
| `avada_subscription_plan_v2` | `data` | Subscription plans (V2) - **Quan trọng** |
| `avada_fixed_bundle` | `data` | Fixed bundle data cho product |

#### Cách expose metafields:

1. Shopify Admin → Settings → Custom data
2. Chọn **Shop** hoặc **Products**
3. Click **Add definition** (nếu chưa có) hoặc click vào definition có sẵn
4. Điền Namespace và Key đúng như bảng trên
5. Enable **Storefront access** ở phần Access options

**Lưu ý:** Metafield definitions cần được tạo trước khi có thể expose.

---

## Option 1: Shopify Hydrogen

### Tạo Project

```bash
# Với demo-store template (đầy đủ features)
npm create @shopify/hydrogen@latest -- --template demo-store headless-hydrogen

# Hoặc minimal template
npm create @shopify/hydrogen@latest -- --template hello-world headless-hydrogen

cd headless-hydrogen
```

### Configure Environment

```bash
# .env
SESSION_SECRET="foobar123"
PUBLIC_STOREFRONT_API_TOKEN="your-storefront-token-here"
PUBLIC_STORE_DOMAIN="your-store.myshopify.com"
PUBLIC_STOREFRONT_API_VERSION="2024-01"

# Cho subscription management
PUBLIC_APP_API_URL="https://your-app.com/storefrontApi/v1"
# Hoặc local dev
# PUBLIC_APP_API_URL="http://localhost:5001/avada-joy-subscriptions/us-central1/api/storefrontApi/v1"
```

### Link to Shopify Store

```bash
npx shopify hydrogen link
# Chọn store của bạn
```

### Run Development Server

```bash
npm run dev
# → http://localhost:3000
```

### Test Query Subscription Data từ Metafields

Tạo file để test query subscription data:

```tsx
// app/routes/products.$handle.tsx
import {useLoaderData} from '@remix-run/react';
import {json, type LoaderFunctionArgs} from '@shopify/remix-oxygen';

const PRODUCT_WITH_SUBSCRIPTION_QUERY = `#graphql
  query ProductWithSubscription($handle: String!) {
    # Shop settings
    shop {
      # Main subscription settings
      subscriptionSettings: metafield(namespace: "avada_subscription_settings", key: "data") {
        value
      }
      # Plan statuses (enabled/disabled)
      planStatuses: metafield(namespace: "avada_subscription_plan_v2", key: "statuses") {
        value
      }
      # Widget settings (layout, colors)
      widgetSettings: metafield(namespace: "avada_widget_settings", key: "data") {
        value
      }
      # Translations
      translation: metafield(namespace: "avada_translation", key: "data") {
        value
      }
    }

    # Product với subscription plans
    product(handle: $handle) {
      id
      title
      handle
      description
      availableForSale
      featuredImage {
        url
        altText
      }
      variants(first: 100) {
        nodes {
          id
          title
          availableForSale
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
          }
        }
      }
      # Legacy subscription plan (V1)
      subscriptionPlanV1: metafield(namespace: "avada_subscription_plan", key: "data") {
        value
      }
      # Subscription plans (V2) - Quan trọng
      subscriptionPlanV2: metafield(namespace: "avada_subscription_plan_v2", key: "data") {
        value
      }
    }
  }
`;

export async function loader({params, context}: LoaderFunctionArgs) {
  const {handle} = params;
  const {storefront} = context;

  const data = await storefront.query(PRODUCT_WITH_SUBSCRIPTION_QUERY, {
    variables: {handle},
  });

  if (!data.product) {
    throw new Response('Product not found', {status: 404});
  }

  // Parse metafield JSON values
  const subscriptionSettings = data.shop.subscriptionSettings?.value
    ? JSON.parse(data.shop.subscriptionSettings.value)
    : null;

  const planStatuses = data.shop.planStatuses?.value
    ? JSON.parse(data.shop.planStatuses.value)
    : {};

  const widgetSettings = data.shop.widgetSettings?.value
    ? JSON.parse(data.shop.widgetSettings.value)
    : {};

  const translation = data.shop.translation?.value
    ? JSON.parse(data.shop.translation.value)
    : {};

  const subscriptionPlanV2 = data.product.subscriptionPlanV2?.value
    ? JSON.parse(data.product.subscriptionPlanV2.value)
    : null;

  return json({
    product: data.product,
    subscriptionSettings,
    planStatuses,
    widgetSettings,
    translation,
    subscriptionPlanV2,
  });
}

export default function ProductPage() {
  const {
    product,
    subscriptionSettings,
    planStatuses,
    widgetSettings,
    subscriptionPlanV2,
  } = useLoaderData<typeof loader>();

  // Debug: log data to console
  console.log('Subscription Settings:', subscriptionSettings);
  console.log('Plan Statuses:', planStatuses);
  console.log('Widget Settings:', widgetSettings);
  console.log('Subscription Plans V2:', subscriptionPlanV2);

  return (
    <div style={{padding: '20px'}}>
      <h1>{product.title}</h1>

      {/* Debug: Show raw subscription data */}
      <details style={{marginTop: '20px'}}>
        <summary>Debug: Subscription Data</summary>
        <pre style={{background: '#f5f5f5', padding: '10px', overflow: 'auto'}}>
          {JSON.stringify({
            subscriptionSettings,
            planStatuses,
            widgetSettings,
            subscriptionPlanV2,
          }, null, 2)}
        </pre>
      </details>

      {/* Subscription Plans */}
      {subscriptionPlanV2 && (
        <div style={{marginTop: '20px', padding: '15px', border: '1px solid #ccc'}}>
          <h2>Subscription Options</h2>
          {/* Render plans based on your data structure */}
        </div>
      )}
    </div>
  );
}
```

---

## Option 2: Next.js + Storefront API

### Tạo Project

```bash
npx create-next-app@latest headless-nextjs --typescript --tailwind --app --src-dir

cd headless-nextjs

# Install Shopify packages
npm install @shopify/hydrogen-react graphql
```

### Configure Environment

```bash
# .env.local
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=your-storefront-token-here
NEXT_PUBLIC_APP_API_URL=https://your-app.com/storefrontApi/v1

# Server-side only
SHOPIFY_STOREFRONT_TOKEN=your-storefront-token-here
```

### Setup Shopify Client

```typescript
// src/lib/shopify.ts
import { createStorefrontClient } from '@shopify/hydrogen-react';

export const shopifyClient = createStorefrontClient({
  storeDomain: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN!,
  publicStorefrontToken: process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN!,
  storefrontApiVersion: '2024-01',
});

export async function shopifyFetch<T>({
  query,
  variables,
}: {
  query: string;
  variables?: Record<string, unknown>;
}): Promise<T> {
  const { storefront } = shopifyClient;

  const response = await fetch(storefront.getApiUrl(), {
    method: 'POST',
    headers: storefront.getPublicTokenHeaders(),
    body: JSON.stringify({ query, variables }),
  });

  const json = await response.json();

  if (json.errors) {
    throw new Error(json.errors[0].message);
  }

  return json.data;
}
```

### Setup Provider

```tsx
// src/app/providers.tsx
'use client';

import { ShopifyProvider } from '@shopify/hydrogen-react';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ShopifyProvider
      storeDomain={process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN!}
      storefrontToken={process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN!}
      storefrontApiVersion="2024-01"
      countryIsoCode="US"
      languageIsoCode="EN"
    >
      {children}
    </ShopifyProvider>
  );
}
```

```tsx
// src/app/layout.tsx
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### Create Product Page with Selling Plans

```tsx
// src/app/products/[handle]/page.tsx
import { shopifyFetch } from '@/lib/shopify';

const PRODUCT_QUERY = `
  query Product($handle: String!) {
    product(handle: $handle) {
      id
      title
      description
      featuredImage {
        url
        altText
      }
      variants(first: 100) {
        nodes {
          id
          title
          price {
            amount
            currencyCode
          }
          availableForSale
        }
      }
      sellingPlanGroups(first: 10) {
        nodes {
          name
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
                }
              }
            }
          }
        }
      }
    }
  }
`;

export default async function ProductPage({
  params,
}: {
  params: { handle: string };
}) {
  const { product } = await shopifyFetch<{ product: any }>({
    query: PRODUCT_QUERY,
    variables: { handle: params.handle },
  });

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">{product.title}</h1>

      {/* Selling Plans */}
      {product.sellingPlanGroups.nodes.length > 0 && (
        <div className="mt-4 p-4 border rounded">
          <h2 className="font-medium">Subscription Options</h2>
          {product.sellingPlanGroups.nodes.map((group: any) => (
            <div key={group.name} className="mt-2">
              <h3 className="text-sm text-gray-600">{group.name}</h3>
              <div className="space-y-2 mt-2">
                {group.sellingPlans.nodes.map((plan: any) => (
                  <label key={plan.id} className="flex items-center gap-2">
                    <input type="radio" name="sellingPlan" value={plan.id} />
                    <span>{plan.name}</span>
                    {plan.priceAdjustments[0]?.adjustmentValue?.adjustmentPercentage && (
                      <span className="text-green-600 text-sm">
                        Save {plan.priceAdjustments[0].adjustmentValue.adjustmentPercentage}%
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

### Run Development Server

```bash
npm run dev
# → http://localhost:3000
```

---

## Test Subscription Features

### 1. Test Selling Plans

1. Mở product page có subscription: `http://localhost:3000/products/{handle}`
2. Verify selling plans hiển thị đúng
3. Test add to cart với selling plan

### 2. Test Metafields

```graphql
# Test trong Shopify GraphiQL App hoặc Storefront API
query TestSubscriptionMetafields {
  shop {
    # Main settings
    subscriptionSettings: metafield(namespace: "avada_subscription_settings", key: "data") {
      value
    }
    # Widget settings
    widgetSettings: metafield(namespace: "avada_widget_settings", key: "data") {
      value
    }
    # Plan statuses
    planStatuses: metafield(namespace: "avada_subscription_plan_v2", key: "statuses") {
      value
    }
    # Translations
    translation: metafield(namespace: "avada_translation", key: "data") {
      value
    }
  }
}
```

```graphql
# Test product subscription plans
query TestProductSubscription($handle: String!) {
  product(handle: $handle) {
    id
    title
    # V2 subscription plans
    subscriptionPlanV2: metafield(namespace: "avada_subscription_plan_v2", key: "data") {
      value
    }
    # Legacy V1 plan
    subscriptionPlanV1: metafield(namespace: "avada_subscription_plan", key: "data") {
      value
    }
  }
}
```

**Lưu ý:** Nếu metafield trả về `null`, kiểm tra:
1. Metafield definition đã được tạo trong Custom data
2. Storefront access đã được enable
3. Namespace và key chính xác

### 3. Test Cart với Subscription

```graphql
mutation cartCreate($input: CartInput!) {
  cartCreate(input: $input) {
    cart {
      id
      lines(first: 10) {
        nodes {
          id
          quantity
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

# Variables
{
  "input": {
    "lines": [
      {
        "merchandiseId": "gid://shopify/ProductVariant/123",
        "quantity": 1,
        "sellingPlanId": "gid://shopify/SellingPlan/456"
      }
    ]
  }
}
```

---

## Folder Structure Đề Xuất

```
~/projects/
├── subscriptions/                    # App chính
│   ├── packages/
│   │   ├── functions/                # Backend
│   │   ├── assets/                   # Admin UI
│   │   ├── scripttag/                # Storefront scripts
│   │   └── sdk/                      # Headless SDK (mới)
│   └── docs/
│       └── features/
│           └── headless-sdk/         # Documentation
│
├── headless-hydrogen/                # Hydrogen demo store
│   ├── app/
│   ├── .env
│   └── package.json
│
└── headless-nextjs/                  # Next.js demo store
    ├── src/
    ├── .env.local
    └── package.json
```

---

## Troubleshooting

### "Storefront API token is invalid"

- Kiểm tra token đã được copy đúng
- Kiểm tra app đã được install trên store

### "Cannot query field sellingPlanGroups"

- Kiểm tra Storefront API version >= 2024-01
- Kiểm tra scope `unauthenticated_read_selling_plans` đã được enable

### "Metafield returns null"

- Kiểm tra metafield đã được expose trong Storefront access
- Kiểm tra namespace và key đúng

### CORS errors

- Development mode: Shopify Storefront API cho phép localhost
- Production: Cần configure allowed origins trong app settings

---

## Next Steps

1. ✅ Setup Hydrogen hoặc Next.js demo store
2. Verify selling plans hiển thị đúng
3. Build SDK package (`packages/sdk/`)
4. Test SDK integration với demo stores
