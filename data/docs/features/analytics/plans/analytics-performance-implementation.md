# Plan: Analytics Performance Implementation

## Overview
Implement comprehensive analytics metrics for the Subscription app's Performance tab, including Total Revenue, Total Orders, AOV, Subscription Revenue breakdown, Order metrics, and Subscription lifecycle analytics based on the Analytics Metrics Glossary.

## Complexity: L (Large)
- 15-20 tasks across backend, BigQuery, and frontend
- Multiple BigQuery stored procedures required
- Complex data aggregation and time-series calculations
- Multiple chart types and visualization components

## Core Logic (Priority 1)
BigQuery stored procedures and backend services must work first to aggregate and serve metrics data.

## Minimal UI (Priority 2)
Basic charts and metric cards displaying data from backend.

## Polish Later (Priority 3)
Advanced filtering, export features, real-time sync indicators, edge case handling.

---

## Research Findings

### Existing Patterns Found

**Backend Patterns:**
- Controller pattern: `analyticsController.js` - Single route handler with `type` parameter switching
- Service layer: `analyticsService.js` - Orchestrates BigQuery calls, handles date ranges, parallel execution with `Promise.all`
- BigQuery service: `analyticsBQService.js` - Calls stored procedures via `CALL` statements
- Response format: `{success: true, data: {...}, currentRange, previousRange, current, previous}`
- Date handling: `normalizeDateInput()`, `getPreviousRange()` for period comparisons

**BigQuery Patterns:**
- Stored procedures located in: `packages/functions/api_doc/analytics_procedures.sql`
- Dataset: `ag-subscriptions-staging-3.firestore_sync` (referenced as `MAIN_DATASET`)
- Procedure naming: `get_*`, `subscription_*`, pattern
- Parameters: `p_shop_id STRING`, `p_start_date TIMESTAMP`, `p_end_date TIMESTAMP`, `p_variant_ids ARRAY<STRING>`
- Existing procedures:
  - `get_order_metrics` - Returns basic order/revenue metrics
  - `subscription_metrics_by_variant` - Subscription-specific metrics
  - `get_active_subscriptions_growth` - Time-series active subscription count
  - `get_net_subscription_change` - New/cancelled/reactivated over time
  - `subscription_cycle_distribution` - Order cycle analysis

**Frontend Patterns:**
- Page component: `pages/Analytics/Analytics.js` - Uses `AnalyticsContext` for state sharing
- Hook: `useTanstackQuery` - Replaces older `useFetchApi`, supports query caching
- Charts: `@shopify/polaris-viz` - `BarChart`, `LineChart`, `DonutChart`, `SimpleNormalizedChart`, `TrendIndicator`
- Analytic containers: `CommonAnalytics.js`, `SubscriptionAnalytics.js` - Separate organism components
- Layout: `Layout.Section variant="oneThird"` for 3-column grid, `variant="fullWidth"` for charts
- Translation keys: Lowercase nested keys (e.g., `Analytics.forecasting.pageTitle`)

**Files to Extend:**
- `packages/functions/src/controllers/analyticsController.js` - Already has switch/case for analytics types
- `packages/functions/src/services/analytics/analyticsService.js` - Add new service functions
- `packages/functions/src/services/bigQuery/analyticsBQService.js` - Add new BQ procedure calls
- `packages/assets/src/pages/Analytics/Analytics.js` - Main analytics page (already has tabs)
- `packages/assets/src/components/organisms/*Analytics/*` - Add new chart components

### Shopify API Strategy
Not applicable - This feature uses BigQuery data warehouse, not Shopify Admin API.

### Volume Analysis
| Data Source | Volume | Strategy | Rationale |
|-------------|--------|----------|-----------|
| Orders table | 100k-1M+ rows | BigQuery stored procedures with partitioning | Too large for Firestore queries |
| Subscriptions table | 10k-100k+ rows | BigQuery aggregation | Historical data, needs time-series analysis |
| Time-series data | Daily/hourly aggregates | Pre-computed in stored procedures | Avoid runtime aggregation overhead |

**BigQuery Table Structure (from existing code):**
- Orders: `orders_klaviyo`, `orders_export` (contains order revenue, status, dates)
- Subscriptions: `subscriptionContracts_klaviyo`, `subscription_status_events` (lifecycle events)
- Partitioning: By `created_at` or `event_time` (already implemented)
- Clustering: By `shop_id`, `status` (already implemented)

---

## Implementation Steps

### Phase 1: Backend (Core Logic)

#### 1.1 BigQuery Stored Procedures

**NOTE:** All stored procedures should be created in BigQuery first, then referenced from Node.js code.

| Action | File/Location | Description |
|--------|---------------|-------------|
| Create | BigQuery: `firestore_sync.get_performance_revenue_metrics` | Total Revenue, Subscription Revenue, Non-Subscription Revenue breakdown |
| Create | BigQuery: `firestore_sync.get_performance_order_metrics` | Total Orders, Subscription Orders, Non-Subscription Orders counts |
| Create | BigQuery: `firestore_sync.get_performance_aov_metrics` | AOV calculations for all order types |
| Create | BigQuery: `firestore_sync.get_subscription_revenue_breakdown` | Recurring, First-time, Add-on revenue split |
| Create | BigQuery: `firestore_sync.get_order_comparison_metrics` | Revenue, Orders, AOV for comparison section |
| Create | BigQuery: `firestore_sync.get_total_subscription_orders` | Recurring vs First-time order counts |
| Create | BigQuery: `firestore_sync.get_subscription_orders_over_time` | Time-series subscription order counts |
| Create | BigQuery: `firestore_sync.get_first_time_orders_by_customer_type` | New/Returning/Active/Churned customer breakdown |
| Create | BigQuery: `firestore_sync.get_recurring_order_rate` | Scheduled/Attempted/Processed counts |
| Create | BigQuery: `firestore_sync.get_recurring_order_breakdown` | Detailed status breakdown (failed, retried, rescheduled, etc.) |
| Extend | BigQuery: `firestore_sync.get_active_subscriptions_metrics` | Total Active Subscriptions with ongoing/newly started/reactivated |
| Extend | BigQuery: `firestore_sync.get_new_subscriptions_status` | New subscriptions still active/paused/cancelled |
| Extend | BigQuery: `firestore_sync.get_inactive_subscriptions_metrics` | Paused/Cancelled/Expired breakdown |

**Stored Procedure Pattern:**
```sql
CREATE OR REPLACE PROCEDURE `ag-subscriptions-staging-3.firestore_sync.get_performance_revenue_metrics`(
  IN p_shop_id STRING,
  IN p_start_date TIMESTAMP,
  IN p_end_date TIMESTAMP,
  IN p_variant_ids ARRAY<STRING>
)
BEGIN
  -- Revenue calculations excluding shipping and tax
  -- Formula: (total_price - discount - shipping - tax)
  IF ARRAY_LENGTH(p_variant_ids) = 0 THEN
    SELECT
      SUM(revenue) AS total_revenue,
      SUM(CASE WHEN is_subscription = TRUE THEN revenue ELSE 0 END) AS subscription_revenue,
      SUM(CASE WHEN is_subscription = FALSE THEN revenue ELSE 0 END) AS non_subscription_revenue
    FROM `firestore_sync.orders_klaviyo`
    WHERE shop_id = p_shop_id
      AND created_at BETWEEN p_start_date AND p_end_date
      AND status = 'BILLED';
  ELSE
    -- With variant filtering via JOIN or UNNEST(JSON_EXTRACT_ARRAY(lines))
    ...
  END IF;
END;
```

**Revenue Calculation Rules (from glossary):**
- Revenue = Total product price - Discounts (excluding shipping and tax)
- Example: Product $120, Discount $20, Shipping $10, Tax $5 → Revenue = $100

**Subscription Revenue Breakdown:**
- Recurring order revenue: Revenue from recurring billing cycles
- First-time order revenue: Revenue from initial subscription orders
- Add-on revenue: One-time products added to subscriptions

#### 1.2 BigQuery Service Layer

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/functions/src/services/bigQuery/performanceBQService.js` | New service for Performance analytics queries |

**Functions to Create:**
```javascript
// Performance Tab - Revenue Section
export async function getPerformanceRevenueMetrics({shopId, startDate, endDate, variantIds = []})
export async function getSubscriptionRevenueBreakdown({shopId, startDate, endDate, variantIds = []})
export async function getRevenueComparisonMetrics({shopId, startDate, endDate, variantIds = []})

// Performance Tab - Orders Section
export async function getPerformanceOrderMetrics({shopId, startDate, endDate, variantIds = []})
export async function getOrderComparisonMetrics({shopId, startDate, endDate, variantIds = []})

// Performance Tab - AOV Section
export async function getPerformanceAOVMetrics({shopId, startDate, endDate, variantIds = []})

// Order Tab
export async function getTotalSubscriptionOrders({shopId, startDate, endDate, variantIds = []})
export async function getSubscriptionOrdersOverTime({shopId, startDate, endDate, variantIds = []})
export async function getFirstTimeOrdersByCustomerType({shopId, startDate, endDate, variantIds = []})
export async function getRecurringOrderRate({shopId, startDate, endDate, variantIds = []})
export async function getRecurringOrderBreakdown({shopId, startDate, endDate, variantIds = []})

// Subscription Tab
export async function getActiveSubscriptionsMetrics({shopId, startDate, endDate, variantIds = []})
export async function getNewSubscriptionsStatus({shopId, startDate, endDate, variantIds = []})
export async function getInactiveSubscriptionsMetrics({shopId, startDate, endDate, variantIds = []})
```

**Pattern Example:**
```javascript
import {BigQuery} from '@google-cloud/bigquery';
import {MAIN_DATASET} from './insertTable';

const bigQueryClient = new BigQuery();

const prepareStringVariantIds = variantIds => variantIds.map(id => `'${id}'`).join(',');

export async function getPerformanceRevenueMetrics({shopId, startDate, endDate, variantIds = []}) {
  const query = `
    CALL \`${MAIN_DATASET}.get_performance_revenue_metrics\`(
      '${shopId}',
      [${prepareStringVariantIds(variantIds)}],
      '${startDate}',
      '${endDate}'
    );
  `;

  const [data] = await bigQueryClient.query({query});
  return data?.[0] || {
    totalRevenue: 0,
    subscriptionRevenue: 0,
    nonSubscriptionRevenue: 0
  };
}
```

#### 1.3 Analytics Service Layer

| Action | File | Description |
|--------|------|-------------|
| Extend | `packages/functions/src/services/analytics/analyticsService.js` | Add orchestration functions |

**Functions to Add:**
```javascript
// Performance analytics orchestrator
export const getPerformanceAnalytics = async ({shopId, startDate, endDate, variantIds = []})

// Order analytics orchestrator
export const getOrderAnalytics = async ({shopId, startDate, endDate, variantIds = []})

// Subscription analytics orchestrator (enhance existing)
// Already exists: getSubscriptionAnalytics - extend with new metrics
```

**Pattern (using parallel execution):**
```javascript
import {
  getPerformanceRevenueMetrics,
  getPerformanceOrderMetrics,
  getPerformanceAOVMetrics,
  getSubscriptionRevenueBreakdown
} from '@functions/services/bigQuery/performanceBQService';
import {resolveAll} from '@functions/helpers/utils/resolveAll';
import {getPreviousRange, normalizeDateInput} from '@functions/helpers/utils/rangeHelper';

export const getPerformanceAnalytics = async ({shopId, startDate, endDate, variantIds = []}) => {
  if (!shopId) {
    throw new Error('shopId is required to get analytics data');
  }

  const currentRange = {
    startDate: normalizeDateInput(startDate),
    endDate: normalizeDateInput(endDate)
  };
  const previousRange = getPreviousRange(startDate, endDate);

  const currentProps = {shopId, variantIds, ...currentRange};
  const previousProps = {shopId, variantIds, ...previousRange};

  // Parallel execution for performance
  const [
    currentRevenue,
    previousRevenue,
    currentOrders,
    previousOrders,
    currentAOV,
    previousAOV,
    currentSubRevenue,
    previousSubRevenue
  ] = await resolveAll([
    getPerformanceRevenueMetrics(currentProps),
    getPerformanceRevenueMetrics(previousProps),
    getPerformanceOrderMetrics(currentProps),
    getPerformanceOrderMetrics(previousProps),
    getPerformanceAOVMetrics(currentProps),
    getPerformanceAOVMetrics(previousProps),
    getSubscriptionRevenueBreakdown(currentProps),
    getSubscriptionRevenueBreakdown(previousProps)
  ]);

  return {
    currentRange,
    previousRange,
    current: {
      ...currentRevenue,
      ...currentOrders,
      ...currentAOV,
      subscriptionRevenueBreakdown: currentSubRevenue
    },
    previous: {
      ...previousRevenue,
      ...previousOrders,
      ...previousAOV,
      subscriptionRevenueBreakdown: previousSubRevenue
    }
  };
};
```

#### 1.4 Controller Layer

| Action | File | Description |
|--------|------|-------------|
| Extend | `packages/functions/src/controllers/analyticsController.js` | Add new case statements to existing `getSubscriptionMetrics` handler |

**Changes:**
```javascript
// In analyticsController.js - Add to existing switch statement
export const getSubscriptionMetrics = async ctx => {
  try {
    const shopId = getCurrentShop(ctx);
    const {startDate, endDate} = ctx.query;
    const {variantIds} = ctx.req.body;
    const {type} = ctx.params;

    const analyticsProps = {
      shopId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      variantIds
    };

    let resultData = {};
    switch (type) {
      // Existing cases
      case 'common':
        resultData = await getCommonAnalytics(analyticsProps);
        break;
      case 'subscriptions':
        resultData = await getSubscriptionAnalytics(analyticsProps);
        break;

      // NEW CASES
      case 'performance':
        resultData = await getPerformanceAnalytics(analyticsProps);
        break;
      case 'orders':
        resultData = await getOrderAnalytics(analyticsProps);
        break;
      case 'subscription-revenue':
        resultData = await getSubscriptionRevenueAnalytics(analyticsProps);
        break;
      // ... more cases as needed
    }

    return (ctx.body = {
      success: true,
      data: resultData
    });
  } catch (error) {
    console.error(error);
    return (ctx.body = {success: false, error: error.message});
  }
};
```

#### 1.5 Routes

| Action | File | Description |
|--------|------|-------------|
| No change needed | `packages/functions/src/routes/api.js` | Route already exists: `router.post('/analytics/:type', analyticsController.getSubscriptionMetrics);` |

---

### Phase 2: Minimal UI

#### 2.1 Performance Tab Components

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/assets/src/components/organisms/PerformanceAnalytics/PerformanceAnalytics.js` | Performance tab main component |
| Create | `packages/assets/src/components/organisms/PerformanceAnalytics/PerformanceAnalytics.scss` | Styles for performance tab |

**Component Structure:**
```javascript
import React, {useContext} from 'react';
import {Layout, InlineStack, Text, Box} from '@shopify/polaris';
import {BarChart, SimpleNormalizedChart, TrendIndicator} from '@shopify/polaris-viz';
import {AnalyticsContext} from '@assets/contexts/AnalyticsContext';
import AnalyticBox from '@assets/components/molecules/AnalyticBox';
import {useI18n} from '@shopify/react-i18n';
import {formatCurrency} from '@functions/helpers/utils/getPrice';
import {getTrendIndicatorProps, getPercentageProportion} from '@functions/helpers/utils/analyticsHelper';
import {useStore} from '@assets/reducers/storeReducer';

const PerformanceAnalytics = () => {
  const {performanceData, isSynced} = useContext(AnalyticsContext);
  const {data, loading, fetched} = performanceData;
  const [i18n] = useI18n();
  const {state: {shop}} = useStore();

  if (loading || !fetched || !isSynced) return <SkeletonAnalytics />;

  const {current, previous} = data;

  return (
    <Layout.Section variant="fullWidth">
      {/* Total Revenue */}
      <Layout.Section variant="oneThird">
        <AnalyticBox title={i18n.translate('Analytics.performance.totalRevenue')}>
          <InlineStack gap="200" blockAlign="center">
            <Text variant="headingLg" fontWeight="semibold">
              {formatCurrency({value: current.totalRevenue, currency: shop.currency})}
            </Text>
            <TrendIndicator {...getTrendIndicatorProps(current.totalRevenue, previous.totalRevenue)} />
          </InlineStack>
          <SimpleNormalizedChart
            data={[
              {
                name: i18n.translate('Analytics.performance.subscriptionRevenue'),
                data: [{key: 'subscription', value: current.subscriptionRevenue}]
              },
              {
                name: i18n.translate('Analytics.performance.nonSubscriptionRevenue'),
                data: [{key: 'non-subscription', value: current.nonSubscriptionRevenue}]
              }
            ]}
            direction="horizontal"
            labelFormatter={x => `${formatCurrency({value: x, currency: shop.currency})} (${getPercentageProportion(x, current.totalRevenue)}%)`}
          />
        </AnalyticBox>
      </Layout.Section>

      {/* Total Orders - similar pattern */}
      {/* AOV - similar pattern */}

      {/* Total Subscription Revenue Breakdown */}
      <Layout.Section variant="oneThird">
        <AnalyticBox title={i18n.translate('Analytics.performance.totalSubscriptionRevenue')}>
          <BarChart
            data={[
              {
                name: i18n.translate('Analytics.performance.recurringOrderRevenue'),
                data: [{key: 'recurring', value: current.subscriptionRevenueBreakdown.recurringRevenue}]
              },
              {
                name: i18n.translate('Analytics.performance.firstTimeOrderRevenue'),
                data: [{key: 'first-time', value: current.subscriptionRevenueBreakdown.firstTimeRevenue}]
              },
              {
                name: i18n.translate('Analytics.performance.addOnRevenue'),
                data: [{key: 'add-on', value: current.subscriptionRevenueBreakdown.addOnRevenue}]
              }
            ]}
            direction="horizontal"
          />
        </AnalyticBox>
      </Layout.Section>
    </Layout.Section>
  );
};

export default PerformanceAnalytics;
```

#### 2.2 Order Tab Components

| Action | File | Description |
|--------|------|-------------|
| Create | `packages/assets/src/components/organisms/OrderAnalytics/OrderAnalytics.js` | Order tab main component |
| Create | `packages/assets/src/components/organisms/OrderAnalytics/OrderAnalytics.scss` | Styles for order tab |

**Key Visualizations:**
- Total Subscription Orders: Donut chart (Recurring vs First-time)
- Subscription Orders Over Time: Line chart
- First Time Orders by Customer Type: Donut chart (New/Returning/Active/Churned)
- Recurring Order Rate: Horizontal bar chart (Scheduled/Attempted/Processed)
- Recurring Order Breakdown: Table or stacked bar chart

#### 2.3 Extend Analytics Page

| Action | File | Description |
|--------|------|-------------|
| Modify | `packages/assets/src/pages/Analytics/Analytics.js` | Add Performance and Order tabs, fetch performance/order data |

**Changes:**
```javascript
// Add new tab constants (if not already in analyticTabs)
import {
  ANALYTIC_TAB_PERFORMANCE,
  ANALYTIC_TAB_ORDERS,
  ANALYTIC_TAB_REVENUE, // Existing
  ANALYTIC_TAB_SUBSCRIPTIONS // Existing
} from '@functions/const/options/analyticTabs';

// Add new useTanstackQuery calls
const {
  data: performanceData,
  reFetch: reFetchPerformance,
  refetchIgnoreCache: refetchPerformanceIgnoreCache,
  loading: loadingPerformance,
  fetched: fetchedPerformance
} = useTanstackQuery({
  url: '/analytics/performance',
  initQueries: filter,
  initLoad: isSynced,
  initBody: {variantIds},
  initMethod: 'POST'
});

const {
  data: orderData,
  reFetch: reFetchOrder,
  refetchIgnoreCache: refetchOrderIgnoreCache,
  loading: loadingOrder,
  fetched: fetchedOrder
} = useTanstackQuery({
  url: '/analytics/orders',
  initQueries: filter,
  initLoad: isSynced,
  initBody: {variantIds},
  initMethod: 'POST'
});

// Update AnalyticsContext.Provider value
<AnalyticsContext.Provider
  value={{
    isSynced,
    range,
    commonWrapperData: {...},
    performanceData: {data: performanceData, reFetch: reFetchPerformance, loading: loadingPerformance, fetched: fetchedPerformance},
    orderData: {data: orderData, reFetch: reFetchOrder, loading: loadingOrder, fetched: fetchedOrder},
    tabData: {...},
    // ... existing values
  }}
>

// Update tab rendering
const tabMarkup = useMemo(() => {
  const currentTab = analyticTabs[tab];
  switch (currentTab.id) {
    case ANALYTIC_TAB_PERFORMANCE:
      return <PerformanceAnalytics />;
    case ANALYTIC_TAB_ORDERS:
      return <OrderAnalytics />;
    case ANALYTIC_TAB_REVENUE:
      return <SkeletonAnalytics lines={17} />; // TODO: Implement
    case ANALYTIC_TAB_SUBSCRIPTIONS:
      return <SubscriptionAnalytics />;
    default:
      return null;
  }
}, [tab]);
```

#### 2.4 Update Tab Configuration

| Action | File | Description |
|--------|------|-------------|
| Modify | `packages/functions/src/const/options/analyticTabs.js` | Add ANALYTIC_TAB_PERFORMANCE and ANALYTIC_TAB_ORDERS if not exist |

**Expected Structure:**
```javascript
export const ANALYTIC_TAB_PERFORMANCE = 'performance';
export const ANALYTIC_TAB_REVENUE = 'revenue';
export const ANALYTIC_TAB_ORDERS = 'orders';
export const ANALYTIC_TAB_SUBSCRIPTIONS = 'subscriptions';

export const analyticTabs = [
  {id: ANALYTIC_TAB_PERFORMANCE, content: 'Performance'}, // New
  {id: ANALYTIC_TAB_REVENUE, content: 'Revenue'},
  {id: ANALYTIC_TAB_ORDERS, content: 'Orders'},
  {id: ANALYTIC_TAB_SUBSCRIPTIONS, content: 'Subscriptions'}
];
```

#### 2.5 Translations

| Action | File | Description |
|--------|------|-------------|
| Extend | `packages/assets/src/pages/Analytics/Analytics.json` | Add translation keys for new metrics |

**Keys to Add:**
```json
{
  "performance": {
    "totalRevenue": "Total Revenue",
    "subscriptionRevenue": "Subscription Revenue",
    "nonSubscriptionRevenue": "Non-Subscription Revenue",
    "totalOrders": "Total Orders",
    "subscriptionOrders": "Subscription Orders",
    "nonSubscriptionOrders": "Non-Subscription Orders",
    "aov": "Average Order Value",
    "totalSubscriptionRevenue": "Total Subscription Revenue",
    "recurringOrderRevenue": "Recurring Order Revenue",
    "firstTimeOrderRevenue": "First-Time Order Revenue",
    "addOnRevenue": "Add-On Revenue",
    "otherComparisons": "Other Comparisons"
  },
  "orders": {
    "totalSubscriptionOrders": "Total Subscription Orders",
    "recurringOrders": "Recurring Orders",
    "firstTimeOrders": "First-Time Orders",
    "subscriptionOrdersOverTime": "Subscription Orders Over Time",
    "firstTimeOrdersByCustomerType": "First-Time Orders by Customer Type",
    "newCustomers": "New Customers",
    "returningCustomers": "Returning Customers",
    "activeSubscribers": "Active Subscribers",
    "churnedSubscribers": "Churned Subscribers",
    "recurringOrderRate": "Recurring Order Rate",
    "scheduled": "Scheduled",
    "attempted": "Attempted",
    "processed": "Processed",
    "recurringOrderBreakdown": "Recurring Order Breakdown",
    "failedToBeRetried": "Failed - To Be Retried",
    "failedNoRetryLeft": "Failed - No Retry Left",
    "rescheduled": "Rescheduled",
    "skipped": "Skipped",
    "paused": "Paused",
    "cancelled": "Cancelled"
  },
  "tabs": {
    "performance": {
      "content": "Performance"
    },
    "revenue": {
      "content": "Revenue"
    },
    "orders": {
      "content": "Orders"
    },
    "subscriptions": {
      "content": "Subscriptions"
    }
  }
}
```

---

### Phase 3: Polish (Later)

- [ ] Advanced filtering: Filter by specific products, customer segments, date granularity
- [ ] Export functionality: CSV/Excel export for each analytics tab
- [ ] Comparison views: Compare multiple time periods side-by-side
- [ ] Custom date ranges: Beyond preset options
- [ ] Real-time sync indicators: Show when data is being refreshed
- [ ] Tooltip improvements: More detailed explanations in tooltips
- [ ] Performance optimizations: Cache frequently accessed queries
- [ ] Edge case handling: Empty states, zero data, error states
- [ ] Accessibility improvements: ARIA labels, keyboard navigation
- [ ] Mobile responsiveness: Optimize charts for smaller screens
- [ ] Data drill-down: Click chart segments to view details
- [ ] Annotations: Mark important events on time-series charts

---

## BigQuery Schema

### Tables (Already Exist)
```sql
-- orders_klaviyo: Main orders table
{
  shop_id: STRING,
  order_id: INT64,
  customer_id: STRING,
  subscription_contract_id: STRING,
  revenue: FLOAT64,        -- (total_price - discount - shipping - tax)
  is_subscription: BOOL,
  status: STRING,          -- 'BILLED', 'FAILED', etc.
  created_at: TIMESTAMP,
  cycle_index: INT64,      -- 0 = first-time, 1+ = recurring
  lines: JSON              -- Product line items
}

-- subscriptionContracts_klaviyo: Subscription contracts
{
  shop_id: STRING,
  subscription_contract_id: STRING,
  customer_id: STRING,
  status: STRING,          -- 'ACTIVE', 'PAUSED', 'CANCELLED', 'EXPIRED'
  created_at: TIMESTAMP,
  cancelled_at: TIMESTAMP,
  data: JSON               -- Full contract data
}

-- subscription_status_events: Lifecycle events
{
  subscription_contract_id: INT64,
  shop_id: STRING,
  event_time: TIMESTAMP,
  old_status: STRING,
  new_status: STRING,
  created_at: TIMESTAMP
}
```

### Indexes (Already Exist)
- Partitioning: By `created_at` or `event_time`
- Clustering: By `shop_id`, `status`

---

## Stored Procedure Signatures

### Performance Metrics
```sql
-- 1. Revenue Metrics
CREATE OR REPLACE PROCEDURE `firestore_sync.get_performance_revenue_metrics`(
  IN p_shop_id STRING,
  IN p_start_date TIMESTAMP,
  IN p_end_date TIMESTAMP,
  IN p_variant_ids ARRAY<STRING>
)
-- Returns: {totalRevenue, subscriptionRevenue, nonSubscriptionRevenue}

-- 2. Order Metrics
CREATE OR REPLACE PROCEDURE `firestore_sync.get_performance_order_metrics`(...)
-- Returns: {totalOrders, subscriptionOrders, nonSubscriptionOrders}

-- 3. AOV Metrics
CREATE OR REPLACE PROCEDURE `firestore_sync.get_performance_aov_metrics`(...)
-- Returns: {aovTotal, aovSubscription, aovNonSubscription}

-- 4. Subscription Revenue Breakdown
CREATE OR REPLACE PROCEDURE `firestore_sync.get_subscription_revenue_breakdown`(...)
-- Returns: {recurringRevenue, firstTimeRevenue, addOnRevenue}
```

### Order Metrics
```sql
-- 5. Total Subscription Orders
CREATE OR REPLACE PROCEDURE `firestore_sync.get_total_subscription_orders`(...)
-- Returns: {recurringOrders, firstTimeOrders}

-- 6. Subscription Orders Over Time
CREATE OR REPLACE PROCEDURE `firestore_sync.get_subscription_orders_over_time`(...)
-- Returns: [{day, orderCount}]

-- 7. First-Time Orders by Customer Type
CREATE OR REPLACE PROCEDURE `firestore_sync.get_first_time_orders_by_customer_type`(...)
-- Returns: {newCustomers, returningCustomers, activeSubscribers, churnedSubscribers}

-- 8. Recurring Order Rate
CREATE OR REPLACE PROCEDURE `firestore_sync.get_recurring_order_rate`(...)
-- Returns: {scheduled, attempted, processed}

-- 9. Recurring Order Breakdown
CREATE OR REPLACE PROCEDURE `firestore_sync.get_recurring_order_breakdown`(...)
-- Returns: {scheduled, processed, failedToBeRetried, failedNoRetryLeft, rescheduled, skipped, paused, cancelled}
```

### Subscription Metrics (Extensions)
```sql
-- 10. Active Subscriptions (extend existing)
-- Already exists: get_active_subscriptions_growth
-- Extend to return: {ongoingFromBefore, newlyStarted, reactivated}

-- 11. New Subscriptions Status
CREATE OR REPLACE PROCEDURE `firestore_sync.get_new_subscriptions_status`(...)
-- Returns: {stillActive, paused, cancelled}

-- 12. Inactive Subscriptions
CREATE OR REPLACE PROCEDURE `firestore_sync.get_inactive_subscriptions_metrics`(...)
-- Returns: {pausedCount, pausedThisPeriod, pausedBefore, cancelledCount, cancelledThisPeriod, cancelledBefore, expired}
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Complex BigQuery queries slow | High | Use partitioning/clustering, optimize WHERE clauses, test with production-like data |
| Large datasets exceed query limits | High | Implement proper date range filtering, add LIMIT to test queries first |
| Revenue calculations incorrect | Critical | Add unit tests, validate against Shopify's AOV formula, document formula clearly |
| Missing data for old shops | Medium | Handle NULL/missing data gracefully, show "No data" states |
| Concurrent tab switching causes race conditions | Medium | Use React Query caching, debounce rapid tab changes |
| Translation keys missing | Low | Add all keys upfront, use fallback values |
| Chart rendering performance | Medium | Use Polaris Viz lazy loading, virtualize large datasets |

## Multi-tenant Considerations
- [x] All queries scoped by shopId (already implemented in existing patterns)
- [x] No cross-shop data leakage (BigQuery procedures require p_shop_id parameter)
- [x] Shop-specific configuration supported (variantIds filtering per shop)

---

## Cost Analysis

### BigQuery Query Cost Estimation

| Query Type | Frequency | Data Scanned | Estimated Cost |
|------------|-----------|--------------|----------------|
| Performance metrics | On page load + refresh | ~1-10 MB (with partition filter) | $0.00005 per query |
| Order metrics | On tab switch | ~1-10 MB | $0.00005 per query |
| Subscription metrics | On tab switch | ~1-10 MB | $0.00005 per query |
| Time-series queries | Per chart | ~5-20 MB | $0.0001 per query |

**Daily cost per shop (100 shops, 10 queries/day/shop):** ~$0.05/day = $1.50/month

**Mitigation:**
- Use partition filters (always include date range in WHERE clause)
- Cache results in frontend (React Query TTL: 5 minutes)
- Avoid SELECT * - only select needed columns
- Batch multiple metrics into single stored procedure where possible

---

## Testing Strategy

### Unit Tests
- [ ] BigQuery service functions with mocked BigQuery client
- [ ] Analytics service orchestration with mocked BQ service
- [ ] Edge cases: empty data, NULL values, zero revenue

### Integration Tests
- [ ] Controller endpoints with test shopId
- [ ] BigQuery stored procedures with sample data
- [ ] Date range calculations (current vs previous period)

### Manual QA
- [ ] Test with small dataset (< 100 orders)
- [ ] Test with production-like volume (10k+ orders)
- [ ] Verify revenue calculations match Shopify's formula
- [ ] Test variant filtering
- [ ] Test date range picker edge cases (today, last 7 days, custom range)
- [ ] Verify all charts render correctly
- [ ] Test tab switching performance
- [ ] Verify translations for all languages
- [ ] Test empty states (new shop, no data)

---

## Dependencies & Prerequisites

**Required:**
- BigQuery dataset `ag-subscriptions-staging-3.firestore_sync` with tables:
  - `orders_klaviyo`
  - `subscriptionContracts_klaviyo`
  - `subscription_status_events`
  - `subscription_active_intervals_latest`
  - `subscription_status_events_expanded`
- Existing analytics infrastructure (synced via background activities)
- Date range picker component (already exists)
- Product variant picker component (already exists)
- Polaris Viz charts library (already installed)

**Optional:**
- Export to CSV functionality (can reuse existing pattern from forecasting)

---

## Rollout Plan

### Step 1: Backend Foundation (Week 1-2)
1. Create all BigQuery stored procedures
2. Test procedures with sample data in BigQuery console
3. Implement BigQuery service layer functions
4. Implement analytics service orchestrators
5. Add controller cases
6. Test API endpoints with Postman/curl

### Step 2: Minimal UI (Week 2-3)
1. Create PerformanceAnalytics component (basic cards + charts)
2. Create OrderAnalytics component (basic charts)
3. Extend Analytics page with new tabs
4. Add translations
5. Test UI with mock data
6. Connect to real API

### Step 3: Polish & QA (Week 3-4)
1. Refine chart styling
2. Add tooltips and help text
3. Handle edge cases and error states
4. Performance testing
5. Cross-browser testing
6. User acceptance testing

### Step 4: Production Deployment
1. Deploy BigQuery stored procedures to production dataset
2. Deploy backend functions
3. Deploy frontend
4. Monitor query performance
5. Monitor error rates
6. Gather user feedback

---

## Key Design Decisions

### 1. Use Existing `/analytics/:type` Route
- Reuse existing controller pattern with switch/case
- Avoids creating multiple endpoints
- Consistent with current architecture

### 2. Parallel Query Execution
- Use `Promise.all` for independent BigQuery calls
- Reduces total response time (4 sequential queries → 1 parallel batch)
- Already proven pattern in existing analytics code

### 3. Current vs Previous Period Comparison
- Follow existing pattern: `getPreviousRange()` helper
- Show trend indicators on all metrics
- Helps merchants understand growth/decline

### 4. BigQuery Over Firestore
- Historical data volume too large for Firestore
- Time-series aggregations need SQL
- Already established pattern for analytics

### 5. Stored Procedures Over Raw SQL
- Centralized logic in BigQuery
- Easier to optimize and debug
- Version control via SQL files

### 6. Revenue Formula Alignment with Shopify
- Exclude shipping and tax from revenue
- Match Shopify's AOV calculation exactly
- Document formula clearly for future reference

---

## Open Questions (To Clarify Before Implementation)

1. **Customer Type Classification:** How to determine "Returning Customers" vs "Active Subscribers"?
   - Need logic to classify: Has previous one-time orders? Has active subscription?
   - Suggest: Query subscription_status_events to check customer history

2. **Add-On Revenue Definition:** How to identify add-on products in order lines?
   - Are they marked with a flag in order data?
   - Suggest: Check if `cycle_index > 0` AND line item has `is_one_time = true`

3. **Recurring Order Status Mapping:** How are "Rescheduled", "Skipped", "Paused" tracked in orders table?
   - Need to understand status lifecycle
   - Suggest: Review existing order status constants

4. **Date Range for "This Period":** Should it use order creation date or billing date?
   - Suggest: Use `created_at` for consistency with existing analytics

5. **Variant Filtering Scope:** Should variant filtering apply to all metrics or only specific ones?
   - Current pattern: Applied globally
   - Confirm if this is desired behavior

---

## Success Criteria

- [ ] All metrics from glossary are implemented and accurate
- [ ] Revenue calculations match Shopify's formula (validated with test cases)
- [ ] Charts render correctly for all data ranges
- [ ] Performance: Page load < 3 seconds with cached data
- [ ] Performance: Query execution < 5 seconds for 100k orders
- [ ] Zero errors in production for 7 days post-launch
- [ ] BigQuery cost stays under $5/month for 100 active shops
- [ ] User can filter by date range and products
- [ ] Trend indicators show correct direction (up/down)
- [ ] Empty states handled gracefully
- [ ] All translations complete (EN required, others optional)

---

## Notes

- **Complexity justification:** Large scope (15+ backend functions, 10+ stored procedures, 2+ new UI components), complex calculations (revenue formulas, customer classification), multiple data sources (orders + subscriptions + events)
- **Parallel execution is critical:** Performance tab loads 8+ metrics simultaneously
- **Reuse existing patterns:** Follow `SubscriptionAnalytics.js` structure, use same chart types, consistent styling
- **BigQuery stored procedures first:** Create and test all SQL before writing Node.js code
- **Translation keys lowercase:** Follow convention: `Analytics.performance.totalRevenue` not `Analytics.Performance.TotalRevenue`
