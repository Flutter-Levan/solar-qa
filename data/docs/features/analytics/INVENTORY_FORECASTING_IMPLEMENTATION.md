# Inventory Forecasting - Implementation Complete

## Overview

The Inventory Forecasting feature allows merchants to forecast inventory needs for subscription products over different timeframes (7 days, 1 month, 3 months, 6 months). The feature displays variants from **upcoming orders only**, showing which products need to be restocked to fulfill future subscription orders.

## Architecture (Updated December 2025)

### Data Flow (Simplified)

```
┌─────────────────────────────────────────────────────────────────┐
│                     BigQuery (orders table)                      │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  forecast_by_variant stored procedure                    │    │
│  │  - Extracts variants from orders.lines (upcoming only)   │    │
│  │  - Aggregates forecast quantity by variant               │    │
│  │  - Returns paginated results with product/variant info   │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   forecastingService.js                          │
│  1. Call getForecastByVariant() - get variants + forecast        │
│  2. Call Shopify API - get current inventory for variants        │
│  3. Calculate warnings (inventory < forecast)                    │
│  4. Return combined data with pagination                         │
└─────────────────────────────────────────────────────────────────┘
```

### Key Design Decisions

1. **Single Data Source:** Only uses `orders` table in BigQuery
   - No dependency on `subscriptionProducts` table
   - Variants are extracted directly from `orders.lines` JSON column
   - Only shows variants that have upcoming orders (actual demand)

2. **Server-Side Pagination:**
   - Pagination happens in BigQuery stored procedure
   - Reduces data transfer and improves performance
   - Supports `limitPerPage` and `page` parameters

3. **Real-Time Inventory:**
   - Current inventory fetched from Shopify for each page of results
   - Ensures accurate warning calculations

4. **Search Support:**
   - Search by product title, variant title, or SKU
   - Filter applied in BigQuery for efficiency

## Implementation Details

### Phase 1: Backend

#### 1. BigQuery Stored Procedure
**File:** `docs/bigquery/forecast_by_variant.sql`

**Parameters:** (3 basic params like other procedures)
```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.orders.forecast_by_variant`(
  table_name STRING,        -- e.g., "orders_changelog_DEC_25"
  selected_fields STRING,   -- e.g., "*" or "COUNT(*) as total"
  where_clauses STRING      -- e.g., "WHERE shop_id = '123' ORDER BY ... LIMIT ... OFFSET ..."
)
```

**Logic:**
1. Get latest version of each order (changelog deduplication)
2. Filter to UNBILLED orders within next 180 days (not skipped)
3. UNNEST `lines` JSON array to extract variants
4. Aggregate quantity by variant for each timeframe (7d, 30d, 90d, 180d)
5. Apply WHERE/ORDER BY/LIMIT from `where_clauses` parameter

**Returns:** (camelCase field names)
- `variantId`, `productId`, `rawProductId`, `productTitle`, `variantTitle`, `sku`, `productImage`
- `forecast7days`, `forecast1month`, `forecast3months`, `forecast6months`

**To Deploy:**
1. Go to BigQuery Console
2. Select dataset: `orders`
3. Create/Replace Stored Procedure
4. Copy and execute the SQL from `docs/bigquery/forecast_by_variant.sql`

#### 2. BigQuery Service Layer
**File:** `packages/functions/src/services/bigQuery/orderBQService.js`

```javascript
export async function getForecastByVariant({shop, query})
// query: {page, limitPerPage, searchText, productIds}
```

**Logic:**
1. Build WHERE clauses array (shopId, productIds filter, searchText filter)
2. Call procedure twice in parallel: one for data (with pagination), one for count
3. Return combined result (BigQuery returns camelCase field names directly)

**Returns:**
```javascript
{
  data: [{
    variantId, productId, productTitle, variantTitle,
    sku, productImage, forecast7days, forecast1month,
    forecast3months, forecast6months
  }],
  total: number,
  hasPre: boolean,
  hasNext: boolean
}
```

#### 3. Forecasting Service
**File:** `packages/functions/src/services/analytics/forecastingService.js`

```javascript
export async function getForecastingAnalytics({shop, query})
// query: {page, limitPerPage, searchText, productIds, tabFilter}
```

**Data Flow:**
1. Call `getForecastByVariant()` - get variants with forecast from BigQuery
2. Call `getVariantInventoryByIds()` - fetch current inventory from Shopify
3. Combine data and calculate warnings
4. Apply tab filter if needed (restock alerts)
5. Return with pagination info

#### 4. Analytics Controller
**File:** `packages/functions/src/controllers/analyticsController.js`

```javascript
case 'forecasting':
  const forecastResult = await getForecastingAnalytics({
    shop,
    query: {limitPerPage, page, searchText, productIds, tabFilter}
  });
```

### Phase 2: Frontend (Completed)

#### Components Created:
- `ForecastingAnalytics` - Main table component
- `ForecastRangeFilter` - Timeframe filter dropdown

#### Features:
- Table with product info, SKU, current inventory, forecast columns
- Two tabs: "All" and "Restock alert"
- Dynamic columns based on selected timeframes
- Warning icons when inventory < forecast
- "Not tracked" badge for non-tracked inventory
- Pagination support
- Search functionality
- **Export to CSV** - Download forecast data as CSV file

## API Endpoint

### Request
```
GET /analytics/forecasting
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limitPerPage` | number | 10 | Items per page |
| `page` | number | 1 | Page number |
| `searchText` | string | '' | Search by product/variant/SKU |
| `productIds` | string | '' | Comma-separated product IDs to filter |
| `tabFilter` | string | null | 'restock' for warnings only |
| `sort` | string | 'forecast6months desc' | Sort field and direction |

**Sort Options:**
| Sort Value | Description |
|------------|-------------|
| `productTitle asc` | Product title A-Z |
| `productTitle desc` | Product title Z-A |
| `forecast6months asc` | Inventory (Lowest first) |
| `forecast6months desc` | Inventory (Highest first) |

### Response
```json
{
  "success": true,
  "data": [
    {
      "variantId": 123,
      "productId": 456,
      "productTitle": "Product Name",
      "variantTitle": "Size: Large",
      "sku": "SKU-123",
      "image": "https://...",
      "currentInventory": 50,
      "inventoryTracked": true,
      "forecast": {
        "7days": 10,
        "1month": 35,
        "3months": 100,
        "6months": 180
      },
      "warnings": {
        "7days": false,
        "1month": false,
        "3months": true,
        "6months": true
      }
    }
  ],
  "metadata": {
    "totalProducts": 50,
    "productsWithWarnings": 12,
    "calculatedAt": "2025-01-15T10:30:00Z"
  },
  "pagination": {
    "total": 50,
    "hasPre": false,
    "hasNext": true,
    "page": 1,
    "limitPerPage": 10
  }
}
```

## Export API Endpoint

### Request
```
GET /analytics/forecasting-export
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `searchText` | string | '' | Search by product/variant/SKU |
| `productIds` | string | '' | Comma-separated product IDs to filter |

### Response
```json
{
  "success": true,
  "data": {
    "downloadUrl": "https://storage.googleapis.com/bucket-name/exportsFromBigQuery/forecast_shopId_2025-12-22 10:30:00-000000000000.csv"
  }
}
```

### CSV Output Columns
| Column | Description |
|--------|-------------|
| Product Title | Product name |
| Variant Title | Variant name |
| SKU | Stock Keeping Unit |
| Forecast 7 Days | Units needed for next 7 days |
| Forecast 1 Month | Units needed for next 30 days |
| Forecast 3 Months | Units needed for next 90 days |
| Forecast 6 Months | Units needed for next 180 days |

### Export Logic
1. Uses BigQuery `EXPORT DATA` to export directly to Google Cloud Storage
2. Same query logic as `forecast_by_variant` stored procedure
3. Applies search/product filters if provided
4. Returns public URL for immediate download

## Files Modified

### Backend:
| File | Change |
|------|--------|
| `docs/bigquery/forecast_by_variant.sql` | Rewritten with pagination, search, camelCase field names, variant extraction from orders.lines |
| `packages/functions/src/services/bigQuery/orderBQService.js` | `getForecastByVariant({shop, query})` - supports dynamic sorting; `exportForecastToCsv({shop, query})` - exports to CSV via BigQuery |
| `packages/functions/src/services/analytics/forecastingService.js` | Merged into single `getForecastingAnalytics({shop, query})` function |
| `packages/functions/src/controllers/analyticsController.js` | Uses `{shop, query}` pattern with sort support; added `forecasting-export` endpoint |
| `packages/functions/src/const/grid/sorts.js` | Added `forecastingSorts` (Product title, Inventory) |

### Frontend:
| File | Change |
|------|--------|
| `packages/assets/src/pages/Analytics/Forecasting/Forecasting.js` | Uses `forecastingSorts`, CSS classes for styles, Export button with API integration |
| `packages/assets/src/pages/Analytics/Forecasting/Forecasting.scss` | Moved inline styles to CSS classes |
| `packages/assets/src/pages/Analytics/Analytics.json` | Added forecasting translations including sorts |

### Removed/Merged:
- `getSubscriptionProductVariants` from `subscriptionProdBQService.js` (no longer used)
- `fetchMissingShopifyVariants` function (no longer needed)
- `calculateForecast` merged into `getForecastingAnalytics`

## Testing Checklist

### Backend
- [ ] Deploy updated stored procedure to BigQuery
- [ ] Verify procedure returns variants from orders.lines
- [ ] Test pagination (page 1, 2, etc.)
- [ ] Test search filter
- [ ] Verify Shopify inventory fetch works
- [ ] Test sorting by Product title (A-Z, Z-A)
- [ ] Test sorting by Inventory (Lowest/Highest first)
- [ ] Test export endpoint returns CSV download URL
- [ ] Verify exported CSV contains correct columns and data

### Frontend
- [ ] Table loads with paginated data
- [ ] Pagination controls work
- [ ] Search filters results
- [ ] "Restock alert" tab filters correctly
- [ ] Warning icons display properly
- [ ] Sort dropdown shows correct options (Product title, Inventory)
- [ ] Sorting updates table data correctly
- [ ] Export button shows loading state during export
- [ ] Export downloads CSV file in new tab

## Known Limitations

1. **Only Shows Variants with Upcoming Orders:** Products without upcoming subscription orders won't appear (by design)
2. **180-Day Maximum Forecast:** BigQuery only looks at orders within next 180 days
3. **Shopify API Rate Limits:** For pages with many variants, consider batching

## Troubleshooting

### No data showing?
1. Check if there are UNBILLED orders in BigQuery
2. Verify `billing_attempt_expected_date` is in the future
3. Ensure orders have valid `lines` JSON with variant IDs

### Wrong forecast numbers?
1. Check stored procedure is using correct table name
2. Verify UNNEST is extracting lines correctly
3. Check quantity field path: `$.product.quantity`

---

**Last Updated:** December 22, 2025
**Status:** Updated - Orders-only architecture with pagination, sorting, and CSV export
