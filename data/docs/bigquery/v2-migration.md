# BigQuery V2 Stored Procedures Migration

## Overview

V2 replaces raw SQL string concatenation (V1) with parameterized queries using `EXECUTE IMMEDIATE ... USING` to prevent SQL injection.

### V1 vs V2

| | V1 | V2 |
|---|---|---|
| WHERE clause | Raw string from caller | Built inside procedure from typed params |
| SELECT columns | Raw string from caller | Hardcoded inside procedure |
| Sort validation | None | UDF allowlist |
| SQL injection | Vulnerable | Protected (3 layers) |
| Procedure naming | `processed_orders` | `get_processed_orders` |

### SQL Injection Prevention (3 layers)

1. **Typed parameters + USING binding**: `p_shop_id STRING`, `p_product_ids ARRAY<STRING>` bound via `EXECUTE IMMEDIATE ... USING`
2. **Sort field allowlist via UDFs**: Invalid sort fields fallback to defaults
3. **Server-generated table names**: `FORMAT('... %s', table_name)` where `table_name` comes from `determineTableByMonth()` (server-side only)

---

## UDFs (User-Defined Functions)

### orders.validate_order_sort_field
Allowlist: `billing_attempt_expected_date`, `created_at`, `customer_name`, `order_no`, `subscription_contract_id`, `charge_id`, `status`
Default: `billing_attempt_expected_date`

### orders.validate_sort_direction
Allows: `ASC` or `DESC`. Default: `DESC`

### subscription_contracts.validate_sc_sort_field
Allowlist: `created_at`, `updated_at`, `status`, `customer_name`, `email`, `product_title`, `subscription_contract_id`
Default: `created_at`

### subscription_contracts.validate_sort_direction
Allows: `ASC` or `DESC`. Default: `DESC`

### shopifyProducts.validate_product_sort_field
Allowlist: `title`, `shopify_product_id`, `document_id`, `shop_id`
Default: `title`

---

## Procedures

### 1. orders.get_processed_orders
**Replaces**: `orders.processed_orders`

**Params**:
| Param | Type | Description |
|---|---|---|
| table_name | STRING | Monthly table name (e.g. `orders_changelog_JAN_26`) |
| p_shop_id | STRING | Shop ID filter |
| p_is_count | BOOL | `true` = return COUNT, `false` = return rows |
| p_search_text | STRING | Search in customer_name, order_no, subscription_contract_id, charge_id |
| p_sort_field | STRING | Validated by UDF |
| p_sort_direction | STRING | Validated by UDF |
| p_limit | INT64 | Pagination limit (NULL = no limit) |
| p_offset | INT64 | Pagination offset |

**Called by**: `orderBQService.js` → `getProcessedOrders()`

---

### 2. orders.get_failure_orders
**Replaces**: `orders.failure_orders`

**Params**: Same as `get_processed_orders` + `p_error_types ARRAY<STRING>` for error code filtering.

**Called by**: `orderBQService.js` → `getFailureOrders()`

---

### 3. orders.get_skipped_orders
**Replaces**: `orders.skipped_orders`

**Params**: Same as `get_processed_orders`.

**Called by**: `orderBQService.js` → `getSkippedOrders()`

---

### 4. orders.get_upcoming_orders
**Replaces**: `orders.upcoming_orders`

**Params**: Same as `get_processed_orders`.

**Called by**: `orderBQService.js` → `getUpcomingOrders()`

---

### 5. subscription_contracts.get_subscription_contracts
**Replaces**: `subscription_contracts.subscription_contracts_latest`

**Params**:
| Param | Type | Description |
|---|---|---|
| table_name | STRING | Monthly table name |
| p_shop_id | STRING | Shop ID filter |
| p_is_count | BOOL | Count mode |
| p_search_text | STRING | Search in product_title, customer_name, email, subscription_contract_id, product_id |
| p_purchase_type | STRING | Filter by plan payment type |
| p_status_filter | STRING | Filter by status |
| p_customer_id | STRING | Filter by customer ID |
| p_sort_field | STRING | Validated by UDF |
| p_sort_direction | STRING | Validated by UDF |
| p_limit | INT64 | Pagination limit (NULL = no limit) |
| p_offset | INT64 | Pagination offset |

**Called by**: `subscriptionBQService.js` → `getSubscriptionContracts()`

---

### 6. shopifyProducts.get_shopify_products_latest
**New V2 procedure** (V1 `shopify_products_latest` still exists, not overwritten)

**Params**:
| Param | Type | Description |
|---|---|---|
| table_name | STRING | Monthly table name |
| p_shop_id | STRING | Shop ID filter |
| p_is_count | BOOL | Count mode |
| p_collection_ids | ARRAY\<STRING\> | Filter by collection IDs (NULL = skip) |
| p_product_ids | ARRAY\<STRING\> | Filter by product IDs (NULL = skip) |
| p_search_text | STRING | Search in title, shopify_product_id |
| p_sort_field | STRING | Validated by UDF |
| p_sort_direction | STRING | Validated by UDF |
| p_limit | INT64 | Pagination limit (NULL = no limit) |
| p_offset | INT64 | Pagination offset |

**Called by**:
- `productBQService.js` → `getAllShopProducts()`, `getCollectionsProducts()`, `getAdditionalDataOfProducts()`
- `shopifyProductBQService.js` → `getSearchShopifyProducts()`

---

## Files Changed

### SQL
- `commands/createProceduresV2.sql` — All V2 UDFs + procedures

### Service files (caller side)
- `services/bigQuery/orderBQService.js` — Uses `callProcedure()` for 4 order procedures
- `services/bigQuery/subscriptionBQService.js` — Uses `callProcedure()` for subscription procedure
- `services/bigQuery/productBQService.js` — Uses `callProcedure()` for `get_shopify_products_latest`
- `services/bigQuery/shopifyProductBQService.js` — Uses `callProcedure()` for `get_shopify_products_latest`

### Helpers
- `helpers/bigquery/procedureCaller.js` — `callProcedure()` helper: auto DECLARE/SET, type inference, null handling

### Deploy scripts
- `commands/deployProcedures.js` — Deploy V2 (datasets + tables + UDFs + procedures)

---

## Deploy

```bash
cd packages/functions/src/commands

# Deploy V2 (UDFs + procedures + create missing tables)
node deployProcedures.js
```

## Datasets & Tables

`deployProcedures.js` auto-creates:
- **4 datasets**: `firestore_sync`, `orders`, `subscription_contracts`, `shopifyProducts`
- **8 static tables** in `firestore_sync` (orders, subscriptionContracts, subscriptionProducts, shopifyProducts — basic + clean)
- **72 monthly tables** (24 months x 3 collections: orders, subscription_contracts, shopifyProducts)
