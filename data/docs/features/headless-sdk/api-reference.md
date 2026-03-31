# API Reference

Custom API endpoints cho data không có trong Shopify Storefront API.

**Base URL:** `https://app.joysubscription.com/storefrontApi/v1`

## Ưu tiên dùng Shopify Storefront API

Nhiều data có thể fetch trực tiếp từ Shopify Storefront API (không limit):

```graphql
# Shop subscription settings
query ShopSubscriptionData {
  shop {
    # Main settings (shopId, customCSS, customerPortal, etc.)
    subscriptionSettings: metafield(namespace: "avada_subscription_settings", key: "data") {
      value
    }
    # Widget settings (layout, colors)
    widgetSettings: metafield(namespace: "avada_widget_settings", key: "data") {
      value
    }
    # Plan statuses (enabled/disabled)
    planStatuses: metafield(namespace: "avada_subscription_plan_v2", key: "statuses") {
      value
    }
    # Translations
    translation: metafield(namespace: "avada_translation", key: "data") {
      value
    }
    # Bundle settings
    bundleSettings: metafield(namespace: "avada_product_bundle_settings", key: "data") {
      value
    }
  }
}

# Product subscription plans
query ProductSubscription($handle: String!) {
  product(handle: $handle) {
    # V2 subscription plans (current)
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

**Lưu ý:** Metafields phải được expose trong Shopify Admin > Settings > Custom data > Storefront access.

Chỉ dùng Custom API khi:
- Metafields chưa được expose
- Cần customer subscription management (không có trong Storefront API)

---

## Authentication

### Public Endpoints

Không cần authentication:
- `GET /widget/settings`
- `GET /bundle/:bundleId`
- `GET /bundle/by-product/:productHandle`

**Required Header:**
```
X-Shop-Domain: store.myshopify.com
```

### Customer Endpoints

Cần Shopify Customer Access Token:

**Required Headers:**
```
Authorization: Bearer {customer_access_token}
X-Shop-Domain: store.myshopify.com
```

---

## Endpoints

### Widget Settings

#### GET /widget/settings

Lấy cấu hình UI cho subscription widget.

**Request:**
```bash
curl -X GET https://app.joysubscription.com/storefrontApi/v1/widget/settings \
  -H "X-Shop-Domain: store.myshopify.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "colors": {
      "primary": "#000000",
      "secondary": "#666666",
      "accent": "#0066cc"
    },
    "texts": {
      "subscriptionLabel": "Subscribe & Save",
      "oneTimePurchaseLabel": "One-time purchase",
      "frequencyLabel": "Delivery every"
    },
    "styles": {
      "borderRadius": "8px",
      "fontFamily": "inherit"
    },
    "features": {
      "showSavingsPercentage": true,
      "showCompareAtPrice": true,
      "defaultToSubscription": false
    }
  }
}
```

---

### Bundles

#### GET /bundle/:bundleId

Lấy thông tin bundle theo ID.

**Request:**
```bash
curl -X GET https://app.joysubscription.com/storefrontApi/v1/bundle/abc123 \
  -H "X-Shop-Domain: store.myshopify.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "abc123",
    "title": "Monthly Essentials Box",
    "description": "Get your monthly essentials delivered",
    "products": [
      {
        "productId": "gid://shopify/Product/123",
        "productHandle": "product-1",
        "title": "Product 1",
        "quantity": 1,
        "required": true
      }
    ],
    "discount": {
      "type": "percentage",
      "value": 10
    },
    "sellingPlanGroupId": "gid://shopify/SellingPlanGroup/456"
  }
}
```

#### GET /bundle/by-product/:productHandle

Lấy các bundles chứa product.

**Request:**
```bash
curl -X GET https://app.joysubscription.com/storefrontApi/v1/bundle/by-product/my-product \
  -H "X-Shop-Domain: store.myshopify.com"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc123",
      "title": "Monthly Essentials Box",
      "productCount": 5
    },
    {
      "id": "def456",
      "title": "Weekly Delivery",
      "productCount": 3
    }
  ]
}
```

---

### Customer Subscriptions

#### GET /customer/subscriptions

Lấy danh sách subscriptions của customer.

**Request:**
```bash
curl -X GET https://app.joysubscription.com/storefrontApi/v1/customer/subscriptions \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "sub_123",
      "contractId": "gid://shopify/SubscriptionContract/123",
      "status": "active",
      "nextBillingDate": "2024-02-15T00:00:00Z",
      "billingPolicy": {
        "interval": "MONTH",
        "intervalCount": 1
      },
      "lineItems": [
        {
          "productId": "gid://shopify/Product/456",
          "variantId": "gid://shopify/ProductVariant/789",
          "title": "Monthly Coffee Subscription",
          "quantity": 1,
          "price": "29.99",
          "currencyCode": "USD"
        }
      ],
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### GET /customer/subscription/:id

Lấy chi tiết một subscription.

**Request:**
```bash
curl -X GET https://app.joysubscription.com/storefrontApi/v1/customer/subscription/sub_123 \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123",
    "contractId": "gid://shopify/SubscriptionContract/123",
    "status": "active",
    "nextBillingDate": "2024-02-15T00:00:00Z",
    "billingPolicy": {
      "interval": "MONTH",
      "intervalCount": 1
    },
    "deliveryPolicy": {
      "interval": "MONTH",
      "intervalCount": 1
    },
    "lineItems": [...],
    "orders": [
      {
        "id": "gid://shopify/Order/111",
        "orderNumber": "#1001",
        "createdAt": "2024-01-01T00:00:00Z",
        "totalPrice": "29.99",
        "fulfillmentStatus": "FULFILLED"
      }
    ],
    "paymentMethod": {
      "brand": "VISA",
      "lastDigits": "4242"
    },
    "shippingAddress": {
      "address1": "123 Main St",
      "city": "New York",
      "province": "NY",
      "zip": "10001",
      "country": "US"
    }
  }
}
```

---

### Subscription Actions

#### POST /customer/subscription/:id/pause

Tạm dừng subscription.

**Request:**
```bash
curl -X POST https://app.joysubscription.com/storefrontApi/v1/customer/subscription/sub_123/pause \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Going on vacation"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123",
    "status": "paused",
    "pausedAt": "2024-02-01T00:00:00Z"
  }
}
```

#### POST /customer/subscription/:id/resume

Resume subscription đã pause.

**Request:**
```bash
curl -X POST https://app.joysubscription.com/storefrontApi/v1/customer/subscription/sub_123/resume \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123",
    "status": "active",
    "nextBillingDate": "2024-02-15T00:00:00Z"
  }
}
```

#### POST /customer/subscription/:id/cancel

Hủy subscription.

**Request:**
```bash
curl -X POST https://app.joysubscription.com/storefrontApi/v1/customer/subscription/sub_123/cancel \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Too expensive",
    "feedback": "Great product but I need to cut costs"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123",
    "status": "cancelled",
    "cancelledAt": "2024-02-01T00:00:00Z"
  }
}
```

#### PUT /customer/subscription/:id

Cập nhật subscription (quantity, frequency, address, etc.).

**Request:**
```bash
curl -X PUT https://app.joysubscription.com/storefrontApi/v1/customer/subscription/sub_123 \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com" \
  -H "Content-Type: application/json" \
  -d '{
    "lineItems": [
      {
        "variantId": "gid://shopify/ProductVariant/789",
        "quantity": 2
      }
    ],
    "billingPolicy": {
      "interval": "WEEK",
      "intervalCount": 2
    }
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123",
    "status": "active",
    "lineItems": [...],
    "billingPolicy": {
      "interval": "WEEK",
      "intervalCount": 2
    }
  }
}
```

#### POST /customer/subscription/:id/skip

Bỏ qua lần billing tiếp theo.

**Request:**
```bash
curl -X POST https://app.joysubscription.com/storefrontApi/v1/customer/subscription/sub_123/skip \
  -H "Authorization: Bearer {customer_access_token}" \
  -H "X-Shop-Domain: store.myshopify.com"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123",
    "previousBillingDate": "2024-02-15T00:00:00Z",
    "nextBillingDate": "2024-03-15T00:00:00Z",
    "skippedDates": ["2024-02-15T00:00:00Z"]
  }
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Invalid request body",
    "details": {
      "field": "quantity",
      "issue": "must be greater than 0"
    }
  }
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired customer access token"
  }
}
```

### 403 Forbidden

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to access this subscription"
  }
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Subscription not found"
  }
}
```

### 429 Too Many Requests

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests, please try again later",
    "retryAfter": 60
  }
}
```

---

## Rate Limiting

| Endpoint Type | Limit |
|---------------|-------|
| Public endpoints | 100 requests/minute/IP |
| Customer endpoints | 60 requests/minute/customer |

Response headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1706817600
```
