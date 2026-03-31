# Migrate Subscription Product (V1) to Subscription Plan (V2)

## HISTORY

| **Ngày hiệu lực** | **Nội dung thay đổi** | **A/M/D** | **Mô tả thay đổi** | **Phiên bản** |
| --- | --- | --- | --- | --- |
| 25/12/2025 | N/A | A | Thêm mới | 1.0 |
| 26/12/2025 | Group Migration Key | M | Thay đổi từ per-plan migration sang group-based migration để fix issue preview/storefront hiển thị sai | 1.1 |

---

## A. Context

Trong giai đoạn đầu triển khai Shopify Subscription, do tìm hiểu cơ chế Selling Plan chưa đủ kỹ, hệ thống hiện tại đang áp dụng mô hình:

> **1 SellingPlanGroup ⇄ 1 Product (hoặc Variant) ⇄ 1 SellingPlan**

Mô hình này hoạt động được về mặt kỹ thuật, tuy nhiên **không phản ánh đúng cơ chế chuẩn mà Shopify thiết kế**, đồng thời gây hạn chế khi mở rộng business logic (nhiều chu kỳ, prepaid, trial, pricing khác nhau…).

---

## B. Business Solutions

Migrate toàn bộ Subscription Product (V1) sang Subscription Plan (V2) để:
- Tuân thủ chuẩn Shopify Selling Plan API
- Gom nhóm các selling plans có cùng logic vào chung một SellingPlanGroup
- Giảm số lượng SellingPlanGroup cần quản lý
- Dễ dàng mở rộng tính năng trong tương lai

---

## C. Product Solutions

- Cung cấp migration function để tự động migrate data
- Sử dụng `migrationKey` để xác định và gom nhóm các plans có cùng cấu hình
- Background processing qua Pub/Sub để xử lý khối lượng lớn
- Tracking quá trình migrate thông qua background activity
- Trigger từ Devzone với UI button
- **Không xóa data V1**: Subscription product và metafield V1 được giữ nguyên trong DB để fallback
- **Flag `isMigrated`**: Đánh dấu subscription product đã migrate để ẩn khỏi list view trong admin
- **Fallback mechanism**: Button trong Devzone cho phép sử dụng legacy subscription product nếu cần

---

## D. Actor

| **Actor** | **Mô tả** |
| --- | --- |
| **Developer/Admin** | Người trigger quá trình migration từ Devzone |
| **System (Background)** | Xử lý migration tự động qua Pub/Sub |

---

## E. Workflow

### Migration Flow (Updated - Group-based approach):

1. Developer truy cập Devzone → Click button "Migrate Subscription Products"
2. System gọi API endpoint trigger migration
3. Pub/Sub nhận message và bắt đầu xử lý
4. Lấy tất cả subscription products chưa migrate
5. Với mỗi subscription product:
   - Lấy TẤT CẢ plans của subscription product
   - Generate **Group Migration Key** từ tập hợp plans
   - Tìm subscription plan V2 có cùng **Group Migration Key**
   - Nếu tìm thấy: Add product vào existing subscription plan
   - Nếu không: Tạo mới subscription plan V2 với TẤT CẢ plans
6. Update metafield V2 cho product (giữ nguyên metafield V1)
7. Đánh dấu subscription product với flag `isMigrated: true`
8. Tracking progress qua background activity

> **Important**: Subscription product và metafield V1 **KHÔNG bị xóa** sau khi migrate. Chúng được giữ nguyên trong DB để hỗ trợ fallback mechanism.

### So sánh Legacy Approach vs Group-based Approach:

| **Aspect** | **Legacy (Per-plan)** | **New (Group-based)** |
| --- | --- | --- |
| **Migration unit** | Từng plan riêng lẻ | Tất cả plans của subscription product |
| **Matching logic** | Match từng plan migration key | Match group migration key (tập hợp plans) |
| **Kết quả** | 3 plans → 3 subscription plans | 3 plans → 1 subscription plan với 3 plans |
| **Preview/Storefront** | Sai (chỉ 1 delivery frequency) | Đúng (đủ delivery frequencies) |
| **Product add nhầm** | Có thể xảy ra | Không xảy ra |

### Minh họa vấn đề và giải pháp:

```
╔═══════════════════════════════════════════════════════════════════════════════╗
║                    LEGACY APPROACH (Per-plan) - SAI                           ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║                                                                               ║
║  Subscription Product V1                    Subscription Plans V2             ║
║  ┌─────────────────────────┐                                                  ║
║  │ Product: Snowboard      │               ┌───────────────────────────┐      ║
║  │ Plans:                  │     ───►      │ "Migrated Plan - Every 1  │      ║
║  │   • Every 1 month       │               │  month"                   │      ║
║  │   • Every 2 months      │               │  Plans: [Every 1 month]   │      ║
║  │   • Every 3 months      │               │  Products: [Snowboard]    │      ║
║  └─────────────────────────┘               └───────────────────────────┘      ║
║                                            ┌───────────────────────────┐      ║
║                                   ───►     │ "Migrated Plan - Every 2  │      ║
║                                            │  months"                  │      ║
║                                            │  Plans: [Every 2 months]  │      ║
║                                            │  Products: [Snowboard]    │      ║
║                                            └───────────────────────────┘      ║
║                                            ┌───────────────────────────┐      ║
║                                   ───►     │ "Migrated Plan - Every 3  │      ║
║                                            │  months"                  │      ║
║                                            │  Plans: [Every 3 months]  │      ║
║                                            │  Products: [Snowboard]    │      ║
║                                            └───────────────────────────┘      ║
║                                                                               ║
║  ❌ Preview chỉ hiện 1 delivery frequency thay vì 3                           ║
║  ❌ Storefront hiển thị sai                                                   ║
║  ❌ Product có thể bị add vào subscription plan có plans không liên quan       ║
╚═══════════════════════════════════════════════════════════════════════════════╝

╔═══════════════════════════════════════════════════════════════════════════════╗
║                    NEW APPROACH (Group-based) - ĐÚNG                          ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║                                                                               ║
║  Subscription Product V1                    Subscription Plan V2              ║
║  ┌─────────────────────────┐               ┌───────────────────────────────┐  ║
║  │ Product: Snowboard      │               │ "Migrated Plan - Every 1, 2,  │  ║
║  │ Plans:                  │     ───►      │  3 months"                    │  ║
║  │   • Every 1 month       │               │ Plans:                        │  ║
║  │   • Every 2 months      │               │   • Every 1 month             │  ║
║  │   • Every 3 months      │               │   • Every 2 months            │  ║
║  └─────────────────────────┘               │   • Every 3 months            │  ║
║                                            │ Products: [Snowboard]         │  ║
║                                            │ groupMigrationKey: "3|..."    │  ║
║                                            └───────────────────────────────┘  ║
║                                                                               ║
║  ✅ Preview hiện đủ 3 delivery frequencies                                    ║
║  ✅ Storefront hiển thị đúng như V1                                           ║
║  ✅ Matching chính xác - product chỉ add vào subscription plan có cùng plans  ║
╚═══════════════════════════════════════════════════════════════════════════════╝
```

### Fallback Flow (Use Legacy):

1. Developer truy cập Devzone → Click button "Use Legacy Subscription Product"
2. System cập nhật shop settings với flag `useLegacySubscriptionProduct: true`
3. Storefront sẽ ưu tiên hiển thị subscription product V1 thay vì subscription plan V2
4. Widget hiển thị data từ metafield V1 (`avada_subscription_plan.data`)

---

## F. So sánh Cấu trúc V1 vs V2

### F.1. Subscription Product (V1) - Cấu trúc sai chuẩn Shopify

#### Mô hình quan hệ:
```
Product / Variant
│
│ appliesTo
▼
SellingPlanGroup (1–1)
│
│ contains
▼
SellingPlan (1)
```

#### Cấu trúc lưu trong Firestore - Collection `subscriptionProducts`:

| **Field** | **Type** | **Mô tả** |
| --- | --- | --- |
| `id` | string | Document ID |
| `shopId` | string | Shop identifier |
| `productId` | string | Shopify Product ID |
| `product` | object | Product info (title, image, status, handle, categoryId) |
| `plans` | array | Mảng các plan data (legacy - không còn dùng) |
| `defaultPlan` | string | ID của plan mặc định (identify) |
| `defaultPrepaidPlan` | string | ID của prepaid plan mặc định |
| `defaultOption` | string | "subscribe-and-save" hoặc "one-time" |
| `layout` | string | Layout type ("0", "1", etc.) |
| `enabledReverseOption` | boolean | Đảo ngược thứ tự options |
| `planTypes` | string | Loại plans đã apply |
| `searchKeyList` | object | Map searchKey -> boolean |
| `shopifyVariants` | array | Danh sách variants của product |
| `collections` | array | Collections chứa product |
| `createdAt` | timestamp | Thời gian tạo |
| `updatedAt` | timestamp | Thời gian cập nhật |
| `isMigrated` | boolean | Flag đánh dấu đã migrate sang V2 |
| `migratedAt` | timestamp | Thời gian migrate |
| `migratedToSubscriptionPlanIds` | array | Danh sách subscription plan V2 IDs đã migrate |

#### Cấu trúc lưu trong Firestore - Collection `plans` (liên kết với V1):

| **Field** | **Type** | **Mô tả** |
| --- | --- | --- |
| `id` | string | Document ID |
| `shopId` | string | Shop identifier |
| `subscriptionProductId` | string | ID của subscription product (V1) |
| `subscriptionPlanId` | string | ID của subscription plan (V2) - nếu đã migrate |
| `sellingPlanGroup` | string | Shopify SellingPlanGroup GID |
| `sellingPlanId` | string | Shopify SellingPlan GID |
| `title` | string | Tên plan hiển thị |
| `description` | string | Mô tả plan |
| `paymentType` | string | "pay-as-you-go" hoặc "prepaid" |
| `frequency` | string | "day", "week", "month", "year" |
| `frequencyValue` | number | Giá trị frequency (1, 2, 3...) |
| `renewalDayMonth` | string | "same-day" hoặc ngày cụ thể |
| `renewalDayWeek` | string | "same-day" hoặc ngày trong tuần |
| `enabledDiscount` | boolean | Bật/tắt discount |
| `discountType` | string | "percentage" hoặc "fixed" |
| `discountValue` | number | Giá trị discount |
| `discountConfig` | object | Cấu hình discount theo tiers |
| `enabledFreeShipping` | boolean | Bật/tắt free shipping |
| `enabledMinimumOrder` | boolean | Bật/tắt minimum order |
| `minimumOrderCancel` | number | Số order tối thiểu trước khi cancel |
| `enabledMaximumOrder` | boolean | Bật/tắt maximum order |
| `maximumOrderExpire` | number | Số order tối đa trước khi expire |
| `numberBeforeChange` | number | Số order trước khi thay đổi discount |
| `appliedTo` | string | "all" hoặc "specific" |
| `specificVariants` | array | Danh sách variant IDs nếu specific |
| `position` | number | Thứ tự hiển thị |
| `isNewVersion` | boolean | Flag version mới |
| `translations` | object | Các bản dịch theo locale |
| `createdAt` | timestamp | Thời gian tạo |
| `updatedAt` | timestamp | Thời gian cập nhật |

#### Cấu trúc Metafield - V1:

**Namespace:** `avada_subscription_plan`
**Key:** `data`

```json
{
  "subscriptionProduct": {
    "layout": "0",
    "plans": [...],
    "defaultOption": "subscribe-and-save",
    "defaultPlan": "plan_identify",
    "defaultPrepaidPlan": "prepaid_plan_identify",
    "enabledReverseOption": false,
    "updatedAt": "2025-01-15T00:00:00.000Z"
  }
}
```

### F.2. Subscription Plan (V2) - Cấu trúc chuẩn Shopify

#### Mô hình quan hệ:
```
           ┌─────────────┐
           │  Product A  │
           └──────┬──────┘
                  │
           ┌──────▼──────┐
           │  Product B  │
           └──────┬──────┘
                  │ appliesTo
                  ▼
        ┌────────────────────┐
        │  SellingPlanGroup  │
        │  (Business Concept)│
        └─────────┬──────────┘
                  │ contains
      ┌───────────┼────────────────┐
      │           │                │
      ▼           ▼                ▼
  [Plan 1]    [Plan 2]        [Plan 3]
(30 days)   (60 days)       (90 days)
```

#### Cấu trúc lưu trong Firestore - Collection `subscriptionPlans`:

| **Field** | **Type** | **Mô tả** |
| --- | --- | --- |
| `id` | string | Document ID |
| `shopId` | string | Shop identifier |
| `ruleName` | string | Tên của subscription plan |
| `ruleType` | string | "subscription" hoặc "pre-order" |
| `isActive` | boolean | Trạng thái active/inactive |
| `selectedItems` | array | Danh sách products được chọn |
| `selectedProducts` | array | Mảng product IDs (integer) |
| `categoryIds` | array | Danh sách category IDs |
| `plansCount` | number | Số lượng plans |
| `defaultPlan` | string | ID plan mặc định |
| `defaultPrepaidPlan` | string | ID prepaid plan mặc định |
| `defaultOption` | string | Option mặc định |
| `enabledReverseOption` | boolean | Đảo ngược thứ tự |
| `searchKeys` | array | Danh sách search keys |
| `groupMigrationKey` | string | **(New)** Group migration key - unique key đại diện cho tập hợp plans của subscription plan, dùng để tìm matching subscription plan khi migrate |
| `isMigrated` | boolean | **(New)** Flag đánh dấu subscription plan được tạo từ migration |
| `migratedFromSubscriptionProductId` | string | **(New)** ID của subscription product V1 gốc (nếu được tạo từ migration) |
| `createdAt` | timestamp | Thời gian tạo |
| `updatedAt` | timestamp | Thời gian cập nhật |

#### Cấu trúc selectedItems:

```javascript
{
  selectedProductId: "123456789",      // Shopify Product ID
  selectedVariantIds: "all" | [...],   // "all" hoặc mảng variant IDs
  title: "Product Title",
  categoryId: "category_id"
}
```

#### Cấu trúc lưu trong Collection `plans` (liên kết với V2):

Tương tự V1, nhưng có thêm:
- `subscriptionPlanId`: ID của subscription plan V2 thay vì `subscriptionProductId`

#### Cấu trúc Metafield - V2:

**Namespace:** `avada_subscription_plan_v2`
**Key:** `data`

```json
{
  "subscription_plan_id_1": {
    "plans": [
      {
        "sellingPlanId": "gid://shopify/SellingPlan/123",
        "title": "Every 1 month",
        "position": 0,
        ...
      }
    ],
    "defaultOption": "subscribe-and-save",
    "defaultPlan": "plan_id",
    "enabledReverseOption": false,
    "appliedTo": "all" | [variant_ids],
    "updatedAt": "2025-01-15T00:00:00.000Z"
  }
}
```

**Namespace:** `avada_subscription_plan_v2`
**Key:** `statuses`

```json
{
  "subscription_plan_id_1": true,
  "subscription_plan_id_2": false
}
```

---

## G. Migration Key Mechanism

### G.1. Vấn đề với Migration Key đơn lẻ (Legacy approach)

**Vấn đề**: Logic cũ sử dụng migration key cho TỪNG PLAN riêng lẻ:
- Subscription product có 3 plans → tạo ra 3 subscription plans riêng biệt
- Mỗi subscription plan chỉ chứa 1 plan
- Preview và storefront hiển thị sai (chỉ 1 delivery frequency thay vì 3)
- Khi add product vào existing subscription plan → product bị áp dụng tất cả plans khác trong đó

**Giải pháp**: Sử dụng **Group Migration Key** để đại diện cho TẬP HỢP tất cả plans của subscription product.

### G.2. Định nghĩa Migration Key

#### G.2.1. Plan Migration Key (Per-plan key)
Migration Key cho từng plan riêng lẻ - dùng để xác định cấu hình của một plan cụ thể.

#### G.2.2. Group Migration Key (New - Per subscription product)
Group Migration Key là một chuỗi unique được tạo từ TẬP HỢP tất cả plan migration keys của subscription product, dùng để:
- Xác định subscription plan V2 có ĐÚNG tập hợp plans giống subscription product V1
- Đảm bảo product được add vào subscription plan có cùng số lượng và cấu hình plans

### G.3. Field Map

```javascript
export const FIELD_MAP = {
  enabledFreeShipping: 'efs',
  enabledMaximumOrder: 'emo',
  enabledMinimumOrder: 'emi',
  frequency: 'f',
  frequencyValue: 'fv',
  maximumOrderExpire: 'moe',
  minimumOrderCancel: 'moc',
  numberBeforeChange: 'nbc',
  paymentType: 'pt',
  renewalDayMonth: 'rdm',
  renewalDayWeek: 'rdw'
};
```

### G.4. Generate Plan Migration Key

```javascript
export function getMigrationKey(plan) {
  return Object.entries(FIELD_MAP)
    .map(([field, short]) => {
      const value = plan[field];
      return `${short}:${value}`;
    })
    .join('_');
}

// Example output:
// "efs:false_emo:false_emi:false_f:month_fv:1_moe:150_moc:1_nbc:1_pt:pay-as-you-go_rdm:same-day_rdw:same-day"
```

### G.5. Generate Group Migration Key (New)

```javascript
/**
 * Generate a unique group migration key from ALL plans of a subscription product
 * This key represents the COMPLETE set of plans configuration
 *
 * @param {Array} plans - Array of plan objects
 * @returns {string} Group migration key
 *
 * @example
 * const plans = [
 *   { frequency: 'month', frequencyValue: 1, ... },
 *   { frequency: 'month', frequencyValue: 2, ... },
 *   { frequency: 'month', frequencyValue: 3, ... }
 * ];
 * const groupKey = getGroupMigrationKey(plans);
 * // Returns: "3|<sorted_hash_of_all_plan_keys>"
 */
export function getGroupMigrationKey(plans) {
  if (!plans || plans.length === 0) return null;

  // Generate migration key for each plan
  const planKeys = plans.map(plan => getMigrationKey(plan));

  // Sort keys to ensure consistent ordering regardless of plan order
  const sortedKeys = planKeys.sort();

  // Create hash/joined string with count prefix
  // Format: "count|key1||key2||key3"
  return `${plans.length}|${sortedKeys.join('||')}`;
}

// Example output for 3 plans:
// "3|efs:false_..._fv:1_..._pt:pay-as-you-go...||efs:false_..._fv:2_..._pt:pay-as-you-go...||efs:false_..._fv:3_..._pt:pay-as-you-go..."
```

### G.6. Extract Data From Migration Key

```javascript
export function extractDataFromMigrationKey(key) {
  const REVERSE_FIELD_MAP = Object.fromEntries(
    Object.entries(FIELD_MAP).map(([k, v]) => [v, k])
  );

  const parts = key.split('_');
  const result = {};

  parts.forEach(pair => {
    const [short, value] = pair.split(':');
    const fullField = REVERSE_FIELD_MAP[short];
    if (!fullField) return;

    // Auto convert types
    let parsed = value;
    if (value === 'true') parsed = true;
    else if (value === 'false') parsed = false;
    else if (!isNaN(Number(value)) && value.trim() !== '') parsed = Number(value);

    result[fullField] = parsed;
  });

  return result;
}
```

### G.7. Validate Group Migration Key

```javascript
/**
 * Validate group migration key format and content
 *
 * @param {string} groupKey - Group migration key to validate
 * @returns {boolean} True if valid
 */
export function isValidGroupMigrationKey(groupKey) {
  if (!groupKey || typeof groupKey !== 'string') return false;

  const [countStr, keysStr] = groupKey.split('|');
  const count = parseInt(countStr);

  if (isNaN(count) || count <= 0) return false;
  if (!keysStr) return false;

  const keys = keysStr.split('||');
  if (keys.length !== count) return false;

  // Validate each individual key
  return keys.every(key => isValidMigrationKey(key));
}
```

---

## H. Migration Process

### H.1. Trigger Migration

**Location:** Devzone → Button "Migrate Subscription Products"

**API Endpoint:** `POST /api/devzone/migrate-subscription-products`

**Request Body:**
```json
{
  "shopId": "shop_id",
  "batchSize": 50
}
```

### H.2. Migration Steps (Updated - Group-based approach)

> **IMPORTANT**: Logic mới migrate theo NHÓM PLANS thay vì từng plan riêng lẻ để đảm bảo:
> - Subscription plan V2 có ĐÚNG số lượng plans như subscription product V1
> - Preview và storefront hiển thị đúng tất cả delivery frequencies
> - Product không bị add nhầm vào subscription plan có plans không liên quan

#### Step 0: Get All Subscription Products

```javascript
// Lấy tất cả subscription products chưa migrate
const subscriptionProducts = await getAllSubscriptionProducts(shop);
const notMigratedProducts = subscriptionProducts.filter(
  product => !product.isMigrated
);
```

#### Step 1: Generate Group Migration Key

```javascript
// Với mỗi subscription product, lấy TẤT CẢ plans và generate GROUP migration key
for (const subscriptionProduct of notMigratedProducts) {
  const plans = await getPlansBySubscriptionProductId({
    subscriptionProductId: subscriptionProduct.id
  });

  if (!plans || plans.length === 0) {
    console.warn(`Subscription product ${subscriptionProduct.id} has no plans, skipping`);
    continue;
  }

  // Generate individual migration keys for each plan
  const plansWithKeys = plans.map(plan => ({
    ...plan,
    migrationKey: getMigrationKey(plan)
  }));

  // Generate GROUP migration key representing ALL plans
  const groupMigrationKey = getGroupMigrationKey(plans);
}
```

#### Step 2: Find Matching Subscription Plan V2

```javascript
/**
 * Tìm subscription plan V2 có ĐÚNG tập hợp plans khớp với subscription product V1
 *
 * Điều kiện match:
 * 1. Subscription plan phải có cùng số lượng plans
 * 2. Tất cả plan migration keys phải match
 */
async function findMatchingSubscriptionPlanByGroupKey(shopId, groupMigrationKey) {
  if (!groupMigrationKey) return null;

  // Query subscription plans có cùng groupMigrationKey
  const subscriptionPlan = await subscriptionPlanRepository.findByField(
    shopId,
    'groupMigrationKey',
    groupMigrationKey
  );

  return subscriptionPlan || null;
}

// Usage trong migration:
const matchingSubscriptionPlan = await findMatchingSubscriptionPlanByGroupKey(
  shop.id,
  groupMigrationKey
);
```

#### Step 3: Add Product or Create New Subscription Plan V2

```javascript
if (matchingSubscriptionPlan) {
  // ============================================================
  // Case 1: Tìm thấy subscription plan V2 có ĐÚNG tập hợp plans
  // => Add product vào existing subscription plan
  // ============================================================

  await addProductToExistingSubscriptionPlan({
    shop,
    subscriptionPlanId: matchingSubscriptionPlan.id,
    productId: subscriptionProduct.productId,
    variantIds: getAppliedVariantIds(plansWithKeys), // Lấy từ plans
    product: subscriptionProduct.product
  });

  // Update plans V1 với reference đến subscription plan V2
  for (const plan of plansWithKeys) {
    await updatePlanById(plan.id, {
      subscriptionPlanId: matchingSubscriptionPlan.id,
      migrationKey: plan.migrationKey
    });
  }

  migratedToSubscriptionPlanIds.push(matchingSubscriptionPlan.id);

} else {
  // ============================================================
  // Case 2: Không tìm thấy subscription plan V2 phù hợp
  // => Tạo mới subscription plan V2 với TẤT CẢ plans
  // ============================================================

  const newSubscriptionPlan = await createSubscriptionPlanFromLegacyWithAllPlans({
    shop,
    subscriptionProduct,
    plans: plansWithKeys,
    groupMigrationKey
  });

  migratedToSubscriptionPlanIds.push(newSubscriptionPlan.id);
}
```

#### Step 3.1: Create Subscription Plan with ALL Plans (New function)

```javascript
/**
 * Tạo subscription plan V2 mới với TẤT CẢ plans từ subscription product V1
 *
 * @param {Object} params - Parameters
 * @param {Object} params.shop - Shop object
 * @param {Object} params.subscriptionProduct - Subscription product V1
 * @param {Array} params.plans - Array of all plans with migrationKey
 * @param {string} params.groupMigrationKey - Group migration key
 * @returns {Promise<Object>} - Created subscription plan with all plans
 */
export async function createSubscriptionPlanFromLegacyWithAllPlans({
  shop,
  subscriptionProduct,
  plans,
  groupMigrationKey
}) {
  const {
    productId,
    product,
    defaultOption,
    defaultPlan,
    defaultPrepaidPlan,
    enabledReverseOption
  } = subscriptionProduct;

  const selectedItems = [
    {
      selectedProductId: productId,
      selectedVariantIds: getAppliedVariantIds(plans),
      title: product?.product?.title || '',
      categoryId: product?.product?.categoryId || ''
    }
  ];

  // Generate rule name from plans (e.g., "Migrated Plan - Every 1, 2, 3 months")
  const planTitles = plans.map(p => p.title || `${p.frequencyValue} ${p.frequency}`);
  const ruleName = `Migrated Plan - ${planTitles.join(', ')}`;

  const subscriptionPlanData = {
    ruleName,
    ruleType: 'subscription',
    isActive: true,
    selectedItems,
    selectedProducts: [parseInt(productId)],
    categoryIds: product?.categoryId ? [product.categoryId] : [],
    plansCount: plans.length,  // Số lượng plans đúng với V1
    defaultPlan: defaultPlan || plans[0]?.identify || plans[0]?.id,
    defaultPrepaidPlan: defaultPrepaidPlan || '',
    defaultOption: defaultOption || 'subscribe-and-save',
    enabledReverseOption: enabledReverseOption || false,
    searchKeys: plans.map(plan => generateSearchKey(plan)),
    groupMigrationKey,  // Store group key for future matching
    isMigrated: true,
    migratedFromSubscriptionProductId: subscriptionProduct.id
  };

  const subscriptionPlan = await subscriptionPlanRepository.create(shop.id, subscriptionPlanData);

  // Create ALL selling plans on Shopify in ONE selling plan group
  const plansWithShopifyId = plans.map((plan, index) => ({
    ...pick(plan, PLAN_V2_FIELDS),
    shopifyId: generateShopifyId(index)
  }));

  const shopifyPlanProps = {
    productIds: [getGraphqlId(productId, 'Product')],
    productVariantIds: []
  };

  const plansResult = await createMultipleShopifyPlans({
    shop,
    plans: plansWithShopifyId,
    planName: ruleName,
    subscriptionPlanId: subscriptionPlan.id,
    ...shopifyPlanProps
  });

  // Update each plan with migrationKey
  for (let i = 0; i < plansResult.length; i++) {
    await updatePlanById(plansResult[i].id, {
      migrationKey: plans[i].migrationKey
    });
  }

  // Update subscription plan with default plan info
  await subscriptionPlanRepository.updateOne(shop.id, subscriptionPlan.id, {
    defaultPlan: plansResult.find(p => p.identify === defaultPlan)?.id || plansResult[0].id
  });

  // Publish background tasks...
  // (same as before)

  return { ...subscriptionPlan, plans: plansResult };
}
```

#### Step 3.2: Helper Function - Get Applied Variant IDs

```javascript
/**
 * Lấy variant IDs được apply từ tất cả plans
 * Nếu bất kỳ plan nào có appliedTo = 'all' → return 'all'
 * Ngược lại → merge tất cả specificVariants
 */
function getAppliedVariantIds(plans) {
  const hasAllVariants = plans.some(plan => plan.appliedTo === 'all');
  if (hasAllVariants) return 'all';

  const allVariants = new Set();
  plans.forEach(plan => {
    if (plan.specificVariants && Array.isArray(plan.specificVariants)) {
      plan.specificVariants.forEach(v => allVariants.add(v));
    }
  });

  return allVariants.size > 0 ? Array.from(allVariants) : 'all';
}
```

#### Step 3: Update Metafields

```javascript
// Update metafield V2 cho product
await updateSubscriptionPlanV2Metafield({
  shop,
  productId: subscriptionProduct.productId,
  subscriptionPlanData
});

// ============================================================
// IMPORTANT: KHÔNG XÓA METAFIELD V1 VÀ SUBSCRIPTION PRODUCT
// Giữ nguyên để hỗ trợ fallback mechanism
// ============================================================

// [COMMENTED - KHÔNG SỬ DỤNG] Remove metafield V1
// await removeSubscriptionPlanV1Metafield({
//   shop,
//   productId: subscriptionProduct.productId
// });

// [COMMENTED - KHÔNG SỬ DỤNG] Delete subscription product từ DB
// await deleteSubscriptionProduct(shop.id, subscriptionProduct.id);

// [COMMENTED - KHÔNG SỬ DỤNG] Delete plans liên kết với subscription product
// const plans = await getPlansBySubscriptionProductId({
//   subscriptionProductId: subscriptionProduct.id
// });
// await Promise.all(plans.map(plan => removePlan(plan.id)));

// [COMMENTED - KHÔNG SỬ DỤNG] Delete selling plan group trên Shopify
// await deleteSellingPlanGroup({
//   shop,
//   groupId: plan.sellingPlanGroup
// });
```

#### Step 4: Mark as Migrated

```javascript
// Đánh dấu subscription product đã migrate (KHÔNG XÓA)
// Flag này dùng để:
// 1. Ẩn subscription product khỏi list view trong admin
// 2. Cho phép fallback về V1 nếu cần
await updateSubscriptionProduct(subscriptionProduct.id, {
  isMigrated: true,
  migratedAt: new Date(),
  migratedToSubscriptionPlanIds: [...subscriptionPlanIds]
});
```

### H.3. Background Activity Tracking

```javascript
// Tạo background activity để tracking
await createBackgroundActivity({
  shopId: shop.id,
  type: 'MIGRATE_SUBSCRIPTION_PRODUCTS',
  total: notMigratedProducts.length,
  executed: 0,
  status: 'PENDING'
});

// Update progress sau mỗi batch
await updateBackgroundActivity({
  shopId: shop.id,
  type: 'MIGRATE_SUBSCRIPTION_PRODUCTS',
  data: {
    executed: FieldValue.increment(batchSize)
  }
});
```

---

## I. Storefront Display Logic

### I.1. Xử lý trên Storefront (app-embed.liquid)

```javascript
// Kiểm tra newPlanVersion flag và useLegacySubscriptionProduct flag từ settings
const { newPlanVersion, useLegacySubscriptionProduct } = settings;

// Logic hiển thị:
// 1. Nếu useLegacySubscriptionProduct = true → Luôn dùng V1 (fallback mode)
// 2. Nếu newPlanVersion = true → Dùng V2
// 3. Mặc định → Dùng V1

const shouldUseV2 = newPlanVersion && !useLegacySubscriptionProduct;

const subscriptionProduct = shouldUseV2
  ? prepareSubscriptionProductV2(statusesMetafield, subscriptionPlanV2Metafield, widgetSettings)
  : prepareLegacySubscriptionProduct(legacySubscriptionProduct, widgetSettings);
```

### I.2. Prepare Subscription Product V2

```javascript
const prepareSubscriptionProductV2 = (statusesMetafield, subscriptionPlans, widgetSettings = {}) => {
  const { layout = "0" } = widgetSettings;

  // Sort by updatedAt (newest first)
  const sortedSubscriptionPlans = Object.entries(subscriptionPlans)
    .filter(([subscriptionPlanId, val]) => statusesMetafield[subscriptionPlanId])
    .sort(([, a], [, b]) => {
      const dateA = a.updatedAt ? new Date(a.updatedAt) : new Date(0);
      const dateB = b.updatedAt ? new Date(b.updatedAt) : new Date(0);
      return dateB - dateA;
    });

  return sortedSubscriptionPlans.reduce(
    (prev, [subscriptionPlanId, val], index) => {
      const { plans, defaultOption, defaultPlan, enabledReverseOption, appliedTo } = val;

      if (index === 0) {
        prev.defaultOption = defaultOption;
        prev.defaultPlan = defaultPlan;
        prev.enabledReverseOption = enabledReverseOption;
      }

      const isAllApplied = appliedTo === 'all';
      prev.plans = [
        ...prev.plans,
        ...plans.sort((a, b) => parseInt(a.position) - parseInt(b.position))
          .map(x => ({
            ...x,
            appliedTo: isAllApplied ? appliedTo : 'specific',
            specificVariants: isAllApplied ? [] : appliedTo
          }))
      ];

      return prev;
    },
    {
      layout,
      plans: [],
      defaultOption: null,
      defaultPlan: null,
      enabledReverseOption: null,
      updatedAt: null
    }
  );
};
```

### I.3. Prepare Legacy Subscription Product (V1)

```javascript
const prepareLegacySubscriptionProduct = (subscriptionProduct, widgetSettings = {}) => {
  if (!subscriptionProduct) return false;
  const { enabledCommonLayout, layout } = widgetSettings;

  return {
    ...subscriptionProduct,
    layout: enabledCommonLayout ? layout : subscriptionProduct.layout
  };
};
```

---

## J. Fallback & Rollback Strategy

### J.1. Fallback Mechanism (Recommended)

Do subscription product và metafield V1 **KHÔNG bị xóa** sau khi migrate, cơ chế fallback rất đơn giản:

#### Devzone Button: "Use Legacy Subscription Product"

```javascript
// Toggle fallback mode cho toàn bộ shop
async function toggleLegacySubscriptionProduct({ shop, enabled }) {
  await updateShopSettings(shop.id, {
    useLegacySubscriptionProduct: enabled,
    useLegacySubscriptionProductAt: enabled ? new Date() : null
  });

  // Update metafield settings để storefront biết
  await updateShopSettingsMetafield({
    shop,
    data: {
      ...currentSettings,
      useLegacySubscriptionProduct: enabled
    }
  });

  return { success: true, enabled };
}
```

#### API Endpoint

**Location:** Devzone → Button "Use Legacy Subscription Product"

**API Endpoint:** `POST /api/devzone/toggle-legacy-subscription-product`

**Request Body:**
```json
{
  "shopId": "shop_id",
  "enabled": true  // true = use V1, false = use V2
}
```

**Response:**
```json
{
  "success": true,
  "enabled": true,
  "message": "Legacy subscription product mode enabled"
}
```

### J.2. Admin List View Logic

Subscription products đã migrate sẽ bị ẩn khỏi list view trong admin:

```javascript
// Khi query subscription products cho list view
export async function getSubscriptionProducts(shop, query) {
  let queriedRef = collection.where('shopId', '==', shop.id);

  // Ẩn các subscription products đã migrate
  // Chỉ hiển thị nếu chưa migrate HOẶC đang ở fallback mode
  if (!shop.useLegacySubscriptionProduct) {
    queriedRef = queriedRef.where('isMigrated', '!=', true);
  }

  // ... rest of query logic
}
```

### J.3. Full Rollback (Optional - Nếu cần undo hoàn toàn)

Trong trường hợp cần undo migration hoàn toàn (không chỉ fallback):

```javascript
// Full rollback một subscription product
async function fullRollbackSubscriptionProduct({ shop, subscriptionProductId }) {
  const subscriptionProduct = await getSubscriptionProductById(subscriptionProductId);

  if (!subscriptionProduct.isMigrated) return;

  // Remove product khỏi subscription plan V2
  for (const subscriptionPlanId of subscriptionProduct.migratedToSubscriptionPlanIds) {
    await removeProductFromSubscriptionPlan({
      shop,
      subscriptionPlanId,
      productId: subscriptionProduct.productId
    });
  }

  // Reset migration flag
  await updateSubscriptionProduct(subscriptionProductId, {
    isMigrated: false,
    migratedAt: null,
    migratedToSubscriptionPlanIds: []
  });

  // ============================================================
  // OPTIONAL: Cleanup V2 data nếu muốn
  // ============================================================

  // [COMMENTED - CHỈ DÙNG KHI CẦN CLEANUP HOÀN TOÀN]
  // Remove metafield V2 nếu không còn subscription plan nào apply cho product
  // const remainingPlans = await getSubscriptionPlansByProductId(shop.id, subscriptionProduct.productId);
  // if (remainingPlans.length === 0) {
  //   await removeSubscriptionPlanV2Metafield({
  //     shop,
  //     productId: subscriptionProduct.productId
  //   });
  // }
}
```

### J.4. So sánh Fallback vs Full Rollback

| **Aspect** | **Fallback (Toggle)** | **Full Rollback** |
| --- | --- | --- |
| **Tốc độ** | Instant (chỉ toggle flag) | Chậm (cần xử lý từng product) |
| **Data V2** | Giữ nguyên | Xóa/cleanup |
| **Reversible** | Có (toggle lại) | Cần migrate lại |
| **Use case** | Hotfix khi V2 có bug | Permanent undo migration |
| **Recommended** | Có | Chỉ khi thật sự cần |

---

## K. Validation Rules

| **Rule** | **Mô tả** |
| --- | --- |
| **Plan data integrity** | Tất cả plan fields phải được preserve sau migration |
| **Selling plan association** | Product phải được link đúng với SellingPlanGroup |
| **Metafield format** | Metafield V2 phải đúng format expected bởi storefront |
| **Widget display** | Widget phải hiển thị đúng số lượng plans và options |
| **Discount preservation** | Discount config phải được giữ nguyên |

---

## L. Edge Cases

| **Case** | **Handling** |
| --- | --- |
| **Subscription product không có plans** | Skip migration, log warning |
| **Plan có invalid data** | Skip entire subscription product (vì cần TẤT CẢ plans để tạo group key) |
| **Duplicate group migration key** | Add product vào existing subscription plan (đây là expected behavior) |
| **Product đã bị xóa trên Shopify** | Skip migration, mark as skipped |
| **SellingPlanGroup limit reached** | Queue for later processing |
| **Migration bị interrupt giữa chừng** | Resume từ checkpoint, skip đã migrate |
| **Subscription products có plans khác nhau về appliedTo** | Merge variant IDs từ tất cả plans, nếu có any `all` thì dùng `all` |
| **Plans có position khác nhau** | Giữ nguyên position khi tạo subscription plan V2 |

---

## M. Implementation Checklist

### M.1. Backend Tasks

- [ ] Tạo migration utility functions (`getMigrationKey`, `getGroupMigrationKey`, `extractDataFromMigrationKey`)
- [ ] Tạo function `isValidGroupMigrationKey` để validate group key
- [ ] Tạo function `findMatchingSubscriptionPlanByGroupKey` để tìm subscription plan match
- [ ] Tạo function `createSubscriptionPlanFromLegacyWithAllPlans` để tạo subscription plan với tất cả plans
- [ ] Tạo function `getAppliedVariantIds` helper
- [ ] Cập nhật `migrateSubscriptionProduct` để sử dụng group-based approach
- [ ] Tạo API endpoint trigger migration
- [ ] Implement Pub/Sub handler cho background processing
- [ ] Tạo background activity tracking
- [ ] Implement batch processing logic
- [ ] Add fallback toggle mechanism (`useLegacySubscriptionProduct`)
- [ ] Add logging và error handling
- [ ] Update `getSubscriptionProducts` để filter theo `isMigrated` flag

### M.2. Database Tasks

- [ ] Add `isMigrated` field vào subscriptionProducts collection
- [ ] Add `migratedAt` timestamp
- [ ] Add `migratedToSubscriptionPlanIds` array
- [ ] Add `migrationKey` vào plans collection (per-plan key)
- [ ] Add `groupMigrationKey` vào subscriptionPlans collection **(New - critical for matching)**
- [ ] Add `isMigrated` flag vào subscriptionPlans collection
- [ ] Add `migratedFromSubscriptionProductId` vào subscriptionPlans collection
- [ ] Add `useLegacySubscriptionProduct` field vào shops/settings collection
- [ ] Create index cho `groupMigrationKey` trong subscriptionPlans collection (cho query performance)

### M.3. Devzone Tasks

- [ ] Tạo button "Migrate Subscription Products"
- [ ] Tạo button "Use Legacy Subscription Product" (toggle fallback)
- [ ] Hiển thị progress tracking
- [ ] Hiển thị migration status per product
- [ ] Hiển thị current mode (V1/V2)

### M.4. Storefront Tasks

- [ ] Update app-embed.liquid để check `useLegacySubscriptionProduct` flag
- [ ] Update metafield settings để include `useLegacySubscriptionProduct`

### M.5. Testing Tasks

- [ ] Unit tests cho migration key functions (`getMigrationKey`, `getGroupMigrationKey`)
- [ ] Unit tests cho `isValidGroupMigrationKey`
- [ ] Unit tests cho `getAppliedVariantIds`
- [ ] Integration tests cho group-based migration flow
- [ ] Test với subscription product có 1 plan
- [ ] Test với subscription product có multiple plans (2, 3, 5 plans)
- [ ] Test với multiple subscription products có cùng plans configuration (should merge vào 1 subscription plan V2)
- [ ] Test với subscription products có plans khác nhau về appliedTo (all vs specific variants)
- [ ] Test fallback toggle mechanism
- [ ] Test storefront display sau migration
- [ ] Test preview trong admin sau migration
- [ ] Test storefront display sau migration
- [ ] Test storefront display khi fallback mode enabled

---

## N. Notes

### N.1. General Notes
- Các cơ chế của subscription product và subscription plan V2 đã có sẵn nên cần đọc kỹ cả 2 cơ chế trước khi implement migration
- Mục đích migrate là các tính năng của subscription product phải work tốt với subscription plan V2
- Migration nên được chạy trong off-peak hours để tránh ảnh hưởng performance
- Luôn backup data trước khi chạy migration production
- **QUAN TRỌNG**: Subscription product và metafield V1 KHÔNG được xóa để đảm bảo có thể fallback bất cứ lúc nào
- Flag `isMigrated` chỉ dùng để ẩn khỏi UI, không phải để xóa data
- Sử dụng fallback toggle (`useLegacySubscriptionProduct`) thay vì full rollback trong hầu hết các trường hợp

### N.2. Group-based Migration Notes (Updated 2025-12-26)

> **CRITICAL**: Sử dụng **Group Migration Key** thay vì per-plan migration key

- **Vấn đề cũ**: Migration per-plan tạo ra nhiều subscription plans riêng biệt cho mỗi plan → Preview/Storefront hiển thị sai
- **Giải pháp mới**: Group Migration Key đại diện cho TẬP HỢP tất cả plans của subscription product
- **Lợi ích**:
  1. Subscription plan V2 có ĐÚNG số lượng plans như subscription product V1
  2. Preview và storefront hiển thị đúng (đủ delivery frequencies)
  3. Product không bị add nhầm vào subscription plan có plans không liên quan
  4. Matching chính xác - chỉ add product vào subscription plan khi tất cả plans đều match

### N.3. Group Migration Key Format

```
Format: "{plansCount}|{sortedPlanKey1}||{sortedPlanKey2}||...||{sortedPlanKeyN}"

Example với 3 plans (Every 1, 2, 3 months):
"3|efs:false_emo:false_..._fv:1_..._pt:pay-as-you-go||efs:false_emo:false_..._fv:2_..._pt:pay-as-you-go||efs:false_emo:false_..._fv:3_..._pt:pay-as-you-go"
```

- Plans được sort theo migration key để đảm bảo consistent ordering
- Count prefix giúp quick reject khi số lượng plans khác nhau
- Dùng `||` làm separator giữa các plan keys (vì `_` đã dùng trong plan key)

---

## O. Appendix: Cleanup Code (Không sử dụng - Chỉ để tham khảo)

Các đoạn code dưới đây là cơ chế xóa subscription product và metafield V1. **KHÔNG SỬ DỤNG** trong quá trình migration thông thường. Chỉ giữ lại để tham khảo nếu cần cleanup hoàn toàn trong tương lai.

### O.1. Delete Subscription Product từ Firestore

```javascript
// [KHÔNG SỬ DỤNG] Delete subscription product và các plans liên kết
async function deleteSubscriptionProductComplete({ shop, subscriptionProductId }) {
  const subscriptionProduct = await getSubscriptionProductById(subscriptionProductId, shop.id);
  if (!subscriptionProduct) return { success: false, message: 'Not found' };

  // Delete các plans trong collection `plans`
  const plans = await getPlansBySubscriptionProductId({
    subscriptionProductId: subscriptionProduct.id
  });

  await Promise.all(plans.map(plan => removePlan(plan.id)));

  // Delete subscription product document
  await deleteSubscriptionProduct(shop.id, subscriptionProductId);

  return { success: true };
}
```

### O.2. Delete Metafield V1 từ Shopify

```javascript
// [KHÔNG SỬ DỤNG] Delete metafield V1 từ product
async function removeSubscriptionPlanV1Metafield({ shop, productId }) {
  const metafieldId = await getMetafieldIdByKey({
    shop,
    ownerId: productId,
    ownerType: 'PRODUCT',
    namespace: 'avada_subscription_plan',
    key: 'data'
  });

  if (!metafieldId) return { success: true };

  await deleteMetafield({
    shop,
    metafieldId
  });

  return { success: true };
}
```

### O.3. Delete SellingPlanGroup từ Shopify

```javascript
// [KHÔNG SỬ DỤNG] Delete selling plan group
async function deleteSellingPlanGroupComplete({ shop, sellingPlanGroupId }) {
  const mutation = `
    mutation sellingPlanGroupDelete($id: ID!) {
      sellingPlanGroupDelete(id: $id) {
        deletedSellingPlanGroupId
        userErrors {
          field
          message
        }
      }
    }
  `;

  const result = await shopifyGraphQL(shop, mutation, {
    id: sellingPlanGroupId
  });

  return result;
}
```

### O.4. Bulk Cleanup (Cho nhiều products)

```javascript
// [KHÔNG SỬ DỤNG] Bulk cleanup sau khi chắc chắn V2 hoạt động ổn định
async function bulkCleanupV1Data({ shop, subscriptionProductIds }) {
  const results = [];

  for (const id of subscriptionProductIds) {
    try {
      // 1. Get subscription product
      const subscriptionProduct = await getSubscriptionProductById(id, shop.id);
      if (!subscriptionProduct || !subscriptionProduct.isMigrated) continue;

      // 2. Delete plans
      const plans = await getPlansBySubscriptionProductId({
        subscriptionProductId: id
      });
      await Promise.all(plans.map(plan => removePlan(plan.id)));

      // 3. Delete metafield V1
      await removeSubscriptionPlanV1Metafield({
        shop,
        productId: subscriptionProduct.productId
      });

      // 4. Delete selling plan groups (nếu không còn được dùng)
      for (const plan of plans) {
        if (plan.sellingPlanGroup) {
          await deleteSellingPlanGroupComplete({
            shop,
            sellingPlanGroupId: plan.sellingPlanGroup
          });
        }
      }

      // 5. Delete subscription product
      await deleteSubscriptionProduct(shop.id, id);

      results.push({ id, success: true });
    } catch (error) {
      results.push({ id, success: false, error: error.message });
    }
  }

  return results;
}
```

> **WARNING**: Các functions trong Appendix này chỉ nên được sử dụng sau khi đã xác nhận V2 hoạt động ổn định trong thời gian dài (ví dụ: 3-6 tháng) và không cần fallback nữa.

---

*Document created: 2025-12-25*
*Last updated: 2025-12-26*
