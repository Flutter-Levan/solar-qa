# BigQuery Production Setup — Step by Step

> Project: `avada-subscription-app`
> Date: 2026-03-25

Chạy từng step trên [BigQuery Console](https://console.cloud.google.com/bigquery?project=avada-subscription-app).

---

## Step 1: Tạo dataset `shopifyOrders`

```sql
CREATE SCHEMA IF NOT EXISTS `avada-subscription-app.shopifyOrders`
OPTIONS (
  location = 'US'
);
```

---

## Step 2: Tạo chuỗi views `analytic_orders` (dataset: `firestore_sync`)

`analytic_orders` là **VIEW** (không phải TABLE), được build từ chuỗi dependencies:

```
analytic_orders (VIEW)                         ← Step 2d
  ├→ shopify_orders_latest (VIEW)              ← Step 2c
  │     └→ shopifyOrders_changelog_partitioned_clean (TABLE)  ← Step 2b
  │           └→ shopifyOrders_changelog_partitioned (TABLE)  ← Step 2a (sync từ Firestore)
  └→ processed_orders_view (VIEW)              ✅ Đã có trên production
        └→ orders_latest (VIEW)                ✅ Đã có trên production
```

> **Production status:** `orders_latest` và `processed_orders_view` đã có. Chỉ cần tạo 2 tables + 2 views bên nhánh shopifyOrders.

### 2a. Tạo table `shopifyOrders_changelog_partitioned`

Table gốc chứa raw changelog data sync từ Firestore collection `shopifyOrders`.

```sql
CREATE TABLE IF NOT EXISTS `avada-subscription-app.firestore_sync.shopifyOrders_changelog_partitioned` (
  timestamp TIMESTAMP NOT NULL,
  event_id STRING NOT NULL,
  document_name STRING NOT NULL,
  operation STRING NOT NULL,
  data STRING,
  old_data STRING,
  document_id STRING,
  shop_id STRING NOT NULL,
  shopify_order_id STRING NOT NULL,
  name STRING
)
PARTITION BY DATE(timestamp)
CLUSTER BY shop_id, document_id;
```

> **Note:** Table này được populate bởi Firestore sync process. Sau khi tạo, cần chạy sync để đẩy data vào.

### 2b. Tạo table `shopifyOrders_changelog_partitioned_clean`

Table clean với thêm các parsed fields.

```sql
CREATE TABLE IF NOT EXISTS `avada-subscription-app.firestore_sync.shopifyOrders_changelog_partitioned_clean` (
  timestamp TIMESTAMP NOT NULL,
  event_id STRING NOT NULL,
  document_name STRING NOT NULL,
  operation STRING NOT NULL,
  data STRING,
  old_data STRING,
  document_id STRING,
  shop_id STRING NOT NULL,
  shopify_order_id STRING NOT NULL,
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL,
  name STRING
)
PARTITION BY DATE(timestamp)
CLUSTER BY shop_id, document_id;
```

> **Note:** Table này cũng được populate bởi sync process, chứa dữ liệu đã parsed timestamps.

### 2c. Tạo view `shopify_orders_latest`

```sql
CREATE OR REPLACE VIEW `avada-subscription-app.firestore_sync.shopify_orders_latest` AS
WITH latest_change AS (
  SELECT
    *,
    ROW_NUMBER() OVER (
      PARTITION BY document_id
      ORDER BY timestamp DESC
    ) AS rn
  FROM `avada-subscription-app.firestore_sync.shopifyOrders_changelog_partitioned_clean`
),

parsed AS (
  SELECT
    document_id,
    shop_id,
    shopify_order_id,
    name,
    created_at,
    updated_at,
    COALESCE(
      JSON_VALUE(data, '$.currencyCode'),
      JSON_VALUE(data, '$.currency')
    ) AS currency_code,
    JSON_VALUE(data, '$.displayFinancialStatus') AS display_financial_status,
    JSON_VALUE(data, '$.displayFulfillmentStatus') AS display_fulfillment_status,
    CAST(JSON_VALUE(data, '$.currentSubtotalPriceSet.shopMoney.amount') AS NUMERIC) AS subtotal_price,
    CAST(JSON_VALUE(data, '$.currentTotalPriceSet.shopMoney.amount') AS NUMERIC) AS total_price,
    CAST(JSON_VALUE(data, '$.currentShippingPriceSet.shopMoney.amount') AS NUMERIC) AS shipping_price,
    CAST(JSON_VALUE(data, '$.currentTotalTaxSet.shopMoney.amount') AS NUMERIC) AS total_tax,
    JSON_QUERY(data, '$.billingAddress') AS billing_address,
    JSON_QUERY(data, '$.customer') AS customer,
    JSON_QUERY(data, '$.lineItems') AS line_items,
    operation,
    operation = "DELETE" AS is_deleted,
    timestamp
  FROM latest_change
  WHERE rn = 1
)

SELECT *
FROM parsed
WHERE NOT is_deleted;
```

### 2d. Tạo view `analytic_orders`

```sql
CREATE OR REPLACE VIEW `avada-subscription-app.firestore_sync.analytic_orders` AS
WITH joined AS (
  SELECT
    o.document_id,
    o.shop_id,
    o.name AS order_no,
    o.created_at,
    o.subtotal_price AS total_price,
    o.currency_code,
    o.line_items,
    CAST(p.cycle_index AS INT64) AS cycle_index,
    CASE
      WHEN p.order_no IS NOT NULL THEN TRUE
      ELSE FALSE
    END AS is_subscription
  FROM
    `avada-subscription-app.firestore_sync.shopify_orders_latest` o
  LEFT JOIN
    `avada-subscription-app.firestore_sync.processed_orders_view` p
  ON
    o.shop_id = p.shop_id
    AND o.name = p.order_no
)

SELECT
  *,
  CASE
    WHEN is_subscription = FALSE THEN NULL
    WHEN cycle_index = 0 THEN 'origin'
    ELSE 'recurring'
  END AS order_type
FROM joined;
```

> **Verified:** Tất cả views đã copy chính xác từ staging-3 (`ag-subscriptions-staging-3`), chỉ đổi project ID sang `avada-subscription-app`.

---

## Step 3: Tạo Pipeline Tables (dataset: `firestore_sync`)

### 3a. `subscription_status_events`

```sql
CREATE TABLE IF NOT EXISTS `avada-subscription-app.firestore_sync.subscription_status_events` (
  subscription_contract_id INT64,
  shop_id STRING,
  event_time TIMESTAMP,
  old_status STRING,
  new_status STRING,
  created_at TIMESTAMP,
  raw_data STRING,
  raw_old_data STRING,
  document_id STRING
)
PARTITION BY DATE(event_time)
CLUSTER BY shop_id, subscription_contract_id;
```

### 3b. `subscription_status_events_expanded`

```sql
CREATE TABLE IF NOT EXISTS `avada-subscription-app.firestore_sync.subscription_status_events_expanded` (
  subscription_contract_id INT64,
  shop_id STRING,
  event_time TIMESTAMP,
  old_status STRING,
  new_status STRING,
  product_id STRING,
  variant_id STRING,
  variant_title STRING,
  created_at TIMESTAMP,
  document_id STRING
)
PARTITION BY DATE(event_time)
CLUSTER BY shop_id, subscription_contract_id, variant_id, product_id;
```

### 3c. `subscription_active_intervals`

```sql
CREATE TABLE IF NOT EXISTS `avada-subscription-app.firestore_sync.subscription_active_intervals` (
  subscription_contract_id INT64,
  shop_id STRING,
  active_start TIMESTAMP,
  active_end TIMESTAMP,
  computed_at TIMESTAMP
)
PARTITION BY DATE(active_start)
CLUSTER BY shop_id, subscription_contract_id;
```

### 3d. `subscription_active_intervals_latest` (view)

```sql
CREATE OR REPLACE VIEW `avada-subscription-app.firestore_sync.subscription_active_intervals_latest`
AS
SELECT
  subscription_contract_id,
  shop_id,
  active_start,
  active_end
FROM (
  SELECT
    *,
    ROW_NUMBER() OVER (
      PARTITION BY subscription_contract_id, active_start
      ORDER BY computed_at DESC
    ) AS rn
  FROM `avada-subscription-app.firestore_sync.subscription_active_intervals`
)
WHERE rn = 1;
```

---

## Step 4: Deploy Procedures — dataset `firestore_sync`

### 4a. `get_order_metrics`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.firestore_sync.get_order_metrics`(
  orders_table_name STRING,
  shop_id_param     STRING,
  variant_ids       ARRAY<STRING>,
  start_date        TIMESTAMP,
  end_date          TIMESTAMP
)
BEGIN
  DECLARE sql STRING;

  SET sql = FORMAT("""
  WITH order_latest AS (
    SELECT *
    FROM (
      SELECT
        *,
        ROW_NUMBER() OVER (PARTITION BY document_id ORDER BY timestamp DESC) AS rn,
        operation = "DELETE" AS is_deleted
      FROM `avada-subscription-app.orders.%s`
    )
    WHERE rn = 1 AND NOT is_deleted
  ),

  subscription_revenue_by_shop AS (
    SELECT
      o.shop_id,
      SUM(
        CASE
          WHEN JSON_VALUE(line, '$.product.lineDiscountedPrice') IS NOT NULL
            THEN CAST(JSON_VALUE(line, '$.product.lineDiscountedPrice') AS NUMERIC)
          ELSE
            COALESCE(CAST(JSON_VALUE(line, '$.product.currentPrice') AS NUMERIC), 0)
            * COALESCE(CAST(JSON_VALUE(line, '$.product.quantity') AS INT64), 1)
        END
      ) AS subscriptionRevenue
    FROM order_latest o
    CROSS JOIN UNNEST(JSON_EXTRACT_ARRAY(o.lines)) AS line
    WHERE o.status = 'BILLED'
      AND o.created_at BETWEEN @start_date AND @end_date
      AND (@shop_id_param IS NULL OR o.shop_id = @shop_id_param)
      AND (
        ARRAY_LENGTH(@variant_ids) = 0
        OR EXISTS (
          SELECT 1
          FROM UNNEST(JSON_EXTRACT_ARRAY(o.lines)) AS l
          WHERE JSON_VALUE(l, '$.product.variant.id') IN UNNEST(@variant_ids)
        )
      )
    GROUP BY o.shop_id
  ),

  base_metrics AS (
    SELECT
      o.shop_id AS shopId,

      SUM(CAST(o.total_price AS NUMERIC)) AS totalRevenue,
      COUNT(DISTINCT o.order_no) AS totalOrders,
      COUNT(DISTINCT CASE WHEN o.is_subscription THEN o.order_no END)
        AS totalSubscriptionOrders,
      COUNT(DISTINCT o.order_no)
        - COUNT(DISTINCT CASE WHEN o.is_subscription THEN o.order_no END)
        AS totalNonSubscriptionOrders,

      IFNULL(sr.subscriptionRevenue, 0) AS subscriptionRevenue

    FROM `avada-subscription-app.firestore_sync.analytic_orders` o
    LEFT JOIN subscription_revenue_by_shop sr
      ON sr.shop_id = o.shop_id

    WHERE o.created_at BETWEEN @start_date AND @end_date
      AND (@shop_id_param IS NULL OR o.shop_id = @shop_id_param)
      AND (
        ARRAY_LENGTH(@variant_ids) = 0
        OR EXISTS (
          SELECT 1
          FROM UNNEST(JSON_EXTRACT_ARRAY(o.line_items)) AS l
          WHERE COALESCE(
            ARRAY_REVERSE(SPLIT(JSON_VALUE(l, '$.variant.id'), '/'))[SAFE_OFFSET(0)],
            JSON_VALUE(l, '$.variant.id')
          ) IN UNNEST(@variant_ids)
        )
      )

    GROUP BY o.shop_id, sr.subscriptionRevenue
  )

  SELECT
    *,
    totalRevenue - subscriptionRevenue AS nonSubscriptionRevenue,

    IFNULL(SAFE_DIVIDE(totalRevenue, totalOrders), 0)
      AS aovTotalOrders,

    IFNULL(SAFE_DIVIDE(subscriptionRevenue, totalSubscriptionOrders), 0)
      AS aovSubscriptionOrders,

    IFNULL(
      SAFE_DIVIDE(
        totalRevenue - subscriptionRevenue,
        totalNonSubscriptionOrders
      ),
      0
    ) AS aovNonSubscriptionOrders

  FROM base_metrics
  """, orders_table_name);

  EXECUTE IMMEDIATE sql
  USING
    start_date AS start_date,
    end_date AS end_date,
    shop_id_param AS shop_id_param,
    variant_ids AS variant_ids;

END;
```

### 4b. `subscription_metrics_by_variant`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.firestore_sync.subscription_metrics_by_variant`(
  p_shop_id     STRING,
  p_start_date  TIMESTAMP,
  p_end_date    TIMESTAMP,
  p_variant_ids ARRAY<STRING>
)
BEGIN
  DECLARE period_length INT64 DEFAULT TIMESTAMP_DIFF(p_end_date, p_start_date, DAY);
  DECLARE prev_start TIMESTAMP DEFAULT TIMESTAMP_SUB(p_start_date, INTERVAL period_length DAY);
  DECLARE prev_end   TIMESTAMP DEFAULT p_start_date;

  WITH base AS (
    SELECT DISTINCT sc.*
    FROM `avada-subscription-app.firestore_sync.subscriptionContracts_latest` sc
    LEFT JOIN UNNEST(JSON_EXTRACT_ARRAY(sc.products)) AS prod_json
    WHERE sc.shop_id = p_shop_id
      AND (
        ARRAY_LENGTH(p_variant_ids) = 0
        OR JSON_VALUE(prod_json, "$.variant.id") IN UNNEST(p_variant_ids)
      )
  ),

  paused AS (
    SELECT COUNT(*) AS pausedCount
    FROM base
    WHERE status = 'PAUSED'
      AND paused_at BETWEEN p_start_date AND p_end_date
  ),

  cancelled AS (
    SELECT COUNT(*) AS cancelledCount
    FROM base
    WHERE status = 'CANCELLED'
      AND cancelled_at BETWEEN p_start_date AND p_end_date
  ),

  expired AS (
    SELECT COUNT(*) AS expiredCount
    FROM base
    WHERE status = 'EXPIRED'
      AND updated_at BETWEEN p_start_date AND p_end_date
  ),

  new_active AS (
    SELECT COUNT(*) AS newSubscriptionsActive
    FROM base
    WHERE status = 'ACTIVE'
      AND created_at BETWEEN p_start_date AND p_end_date
  ),

  new_paused AS (
    SELECT COUNT(*) AS newSubscriptionsPaused
    FROM base
    WHERE status = 'PAUSED'
      AND created_at BETWEEN p_start_date AND p_end_date
  ),

  new_cancelled AS (
    SELECT COUNT(*) AS newSubscriptionsCancelled
    FROM base
    WHERE status = 'CANCELLED'
      AND created_at BETWEEN p_start_date AND p_end_date
  ),

  ongoing AS (
    SELECT COUNT(*) AS ongoingFromBeforePeriod
    FROM base
    WHERE status = 'ACTIVE'
      AND created_at < p_start_date
  ),

  newly_started AS (
    SELECT COUNT(*) AS newlyStartedThisPeriod
    FROM base
    WHERE status = 'ACTIVE'
      AND created_at BETWEEN p_start_date AND p_end_date
  ),

  reactivated AS (
    SELECT COUNT(*) AS reactivatedThisPeriod
    FROM base
    WHERE status = 'ACTIVE'
      AND created_at < p_start_date
      AND (
        (paused_at IS NOT NULL AND paused_at < p_start_date) OR
        (cancelled_at IS NOT NULL AND cancelled_at < p_start_date)
      )
  )

  SELECT
    paused.pausedCount,
    cancelled.cancelledCount,
    expired.expiredCount,
    (paused.pausedCount + cancelled.cancelledCount + expired.expiredCount) AS inactiveCount,

    new_active.newSubscriptionsActive,
    new_paused.newSubscriptionsPaused,
    new_cancelled.newSubscriptionsCancelled,
    (new_active.newSubscriptionsActive + new_paused.newSubscriptionsPaused + new_cancelled.newSubscriptionsCancelled)
      AS newSubscriptionsTotal,

    ongoing.ongoingFromBeforePeriod,
    newly_started.newlyStartedThisPeriod,
    reactivated.reactivatedThisPeriod,
    (
      ongoing.ongoingFromBeforePeriod +
      newly_started.newlyStartedThisPeriod +
      reactivated.reactivatedThisPeriod
    ) AS totalNewSubscription

  FROM paused, cancelled, expired, new_active, new_paused, new_cancelled, ongoing, newly_started, reactivated;

END;
```

### 4c. `subscription_cycle_distribution`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.firestore_sync.subscription_cycle_distribution`(
  p_shop_id     STRING,
  p_start_date  TIMESTAMP,
  p_end_date    TIMESTAMP,
  p_variant_ids ARRAY<STRING>,
  p_status      STRING
)
BEGIN

  WITH latest_contract AS (
    SELECT *
    FROM (
      SELECT
        *,
        ROW_NUMBER() OVER (
          PARTITION BY document_id
          ORDER BY timestamp DESC
        ) AS rn
      FROM `avada-subscription-app.firestore_sync.subscriptionContracts_changelog_partitioned_clean`
      WHERE shop_id = p_shop_id
        AND timestamp <= p_end_date
    )
    WHERE rn = 1
  ),

  order_cycles AS (
    SELECT
      subscription_contract_id,
      SAFE_CAST(cycle_index AS INT64) AS cycle_index_int
    FROM `avada-subscription-app.firestore_sync.orders_changelog_partitioned`
    WHERE shop_id = p_shop_id
      AND status = "BILLED"
      AND timestamp <= p_end_date
  ),

  latest_cycle AS (
    SELECT
      subscription_contract_id,
      MAX(cycle_index_int) AS last_cycle_index
    FROM order_cycles
    WHERE cycle_index_int IS NOT NULL
    GROUP BY subscription_contract_id
  ),

  contract_with_cycle AS (
    SELECT
      c.document_id,
      c.subscription_contract_id,
      c.status,
      c.cancelled_at,
      c.paused_at,
      c.updated_at,
      c.created_at,
      c.product_id,
      c.product_title,
      c.email,

      COALESCE(l.last_cycle_index, -1) AS cycle_index
    FROM latest_contract c
    LEFT JOIN latest_cycle l
      ON c.subscription_contract_id = l.subscription_contract_id
    WHERE (ARRAY_LENGTH(p_variant_ids) = 0 OR
      EXISTS (
        SELECT 1 FROM UNNEST(JSON_EXTRACT_ARRAY(c.data, '$.products')) AS prod_json
        WHERE JSON_VALUE(prod_json, '$.variant.id') IN UNNEST(p_variant_ids)
      )
    )
  ),

  final_filtered AS (
    SELECT *,
      CASE
        WHEN cycle_index < 0 THEN 0
        WHEN cycle_index BETWEEN 0 AND 8 THEN cycle_index
        ELSE 9
      END AS final_cycle
    FROM contract_with_cycle
    WHERE
      (
        p_status = 'ACTIVE'
        AND status = 'ACTIVE'
      )
      OR
      (
        p_status = 'PAUSED'
        AND status = 'PAUSED'
        AND paused_at BETWEEN p_start_date AND p_end_date
      )
      OR
      (
        p_status = 'CANCELLED'
        AND status = 'CANCELLED'
        AND cancelled_at BETWEEN p_start_date AND p_end_date
      )
      OR
      (
        p_status = 'ALL'
        AND (
              status = 'ACTIVE'
           OR (status = 'PAUSED' AND paused_at BETWEEN p_start_date AND p_end_date)
           OR (status = 'CANCELLED' AND cancelled_at BETWEEN p_start_date AND p_end_date)
        )
      )
  ),

  distribution AS (
    SELECT
      final_cycle,
      COUNT(*) AS contract_count
    FROM final_filtered
    GROUP BY final_cycle
  )

  SELECT * FROM distribution ORDER BY final_cycle;

END;
```

### 4d. `get_active_subscriptions_growth`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.firestore_sync.get_active_subscriptions_growth`(
  IN p_shop_id STRING,
  IN p_start_date TIMESTAMP,
  IN p_end_date TIMESTAMP,
  IN p_variant_ids ARRAY<STRING>
)
BEGIN
  IF ARRAY_LENGTH(p_variant_ids) = 0 THEN
    SELECT
      day,
      COUNT(DISTINCT subscription_contract_id) AS active_subscriptions
    FROM UNNEST(GENERATE_DATE_ARRAY(DATE(p_start_date), DATE(p_end_date))) AS day
    LEFT JOIN `avada-subscription-app.firestore_sync.subscription_active_intervals_latest` i
      ON DATE(i.active_start) <= day
      AND (i.active_end IS NULL OR DATE(i.active_end) > day)
      AND i.shop_id = p_shop_id
    GROUP BY day
    ORDER BY day;

  ELSE
    WITH filtered_subscriptions AS (
      SELECT DISTINCT SAFE_CAST(sc.subscription_contract_id AS INT64) AS subscription_contract_id
      FROM `avada-subscription-app.firestore_sync.subscriptionContracts_latest` sc
      LEFT JOIN UNNEST(JSON_EXTRACT_ARRAY(sc.products)) AS prod_json
      WHERE sc.shop_id = p_shop_id
        AND JSON_VALUE(prod_json, '$.variant.id') IN UNNEST(p_variant_ids)
    )
    SELECT
      day,
      COUNT(DISTINCT i.subscription_contract_id) AS active_subscriptions
    FROM UNNEST(GENERATE_DATE_ARRAY(DATE(p_start_date), DATE(p_end_date))) AS day
    LEFT JOIN `avada-subscription-app.firestore_sync.subscription_active_intervals_latest` i
      ON DATE(i.active_start) <= day
      AND (i.active_end IS NULL OR DATE(i.active_end) > day)
      AND i.shop_id = p_shop_id
    INNER JOIN filtered_subscriptions fs
      ON fs.subscription_contract_id = i.subscription_contract_id
    GROUP BY day
    ORDER BY day;
  END IF;
END;
```

### 4e. `get_net_subscription_change`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.firestore_sync.get_net_subscription_change`(
  IN p_shop_id STRING,
  IN p_start_date TIMESTAMP,
  IN p_end_date TIMESTAMP,
  IN p_variant_ids ARRAY<STRING>
)
BEGIN
  IF ARRAY_LENGTH(p_variant_ids) = 0 THEN
    SELECT
      DATE(event_time) AS day,
      SUM(CASE WHEN old_status IS NULL AND new_status='ACTIVE' THEN 1 ELSE 0 END) AS new_subscriptions,
      SUM(CASE WHEN old_status IN ('PAUSED','CANCELLED') AND new_status='ACTIVE' THEN 1 ELSE 0 END) AS reactivated,
      SUM(CASE WHEN new_status='CANCELLED' AND old_status!='CANCELLED' THEN 1 ELSE 0 END) AS cancelled,
      SUM(
        CASE WHEN old_status IS NULL AND new_status='ACTIVE' THEN 1 ELSE 0 END +
        CASE WHEN old_status IN ('PAUSED','CANCELLED') AND new_status='ACTIVE' THEN 1 ELSE 0 END -
        CASE WHEN new_status='CANCELLED' AND old_status!='CANCELLED' THEN 1 ELSE 0 END
      ) AS net_change
    FROM `avada-subscription-app.firestore_sync.subscription_status_events`
    WHERE shop_id = p_shop_id
      AND event_time BETWEEN p_start_date AND p_end_date
    GROUP BY day
    ORDER BY day;

  ELSE
    WITH filtered_subscriptions AS (
      SELECT DISTINCT SAFE_CAST(sc.subscription_contract_id AS INT64) AS subscription_contract_id
      FROM `avada-subscription-app.firestore_sync.subscriptionContracts_latest` sc
      LEFT JOIN UNNEST(JSON_EXTRACT_ARRAY(sc.products)) AS prod_json
      WHERE sc.shop_id = p_shop_id
        AND JSON_VALUE(prod_json, '$.variant.id') IN UNNEST(p_variant_ids)
    )
    SELECT
      DATE(e.event_time) AS day,
      SUM(CASE WHEN e.old_status IS NULL AND e.new_status='ACTIVE' THEN 1 ELSE 0 END) AS new_subscriptions,
      SUM(CASE WHEN e.old_status IN ('PAUSED','CANCELLED') AND e.new_status='ACTIVE' THEN 1 ELSE 0 END) AS reactivated,
      SUM(CASE WHEN e.new_status='CANCELLED' AND e.old_status!='CANCELLED' THEN 1 ELSE 0 END) AS cancelled,
      SUM(
        CASE WHEN e.old_status IS NULL AND e.new_status='ACTIVE' THEN 1 ELSE 0 END +
        CASE WHEN e.old_status IN ('PAUSED','CANCELLED') AND e.new_status='ACTIVE' THEN 1 ELSE 0 END -
        CASE WHEN e.new_status='CANCELLED' AND e.old_status!='CANCELLED' THEN 1 ELSE 0 END
      ) AS net_change
    FROM `avada-subscription-app.firestore_sync.subscription_status_events` e
    INNER JOIN filtered_subscriptions fs
      ON fs.subscription_contract_id = e.subscription_contract_id
    WHERE e.shop_id = p_shop_id
      AND e.event_time BETWEEN p_start_date AND p_end_date
    GROUP BY day
    ORDER BY day;
  END IF;
END;
```

---

## Step 5: Deploy Procedures — dataset `orders`

### 5a. `get_subscription_orders_growth`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.orders.get_subscription_orders_growth`(
  table_name STRING,
  contracts_table_name STRING,
  selected_fields STRING,
  where_clauses STRING,
  variant_ids STRING
)
BEGIN
  DECLARE sql STRING;
  DECLARE variant_filter STRING DEFAULT '';

  IF variant_ids IS NOT NULL AND variant_ids != '' THEN
    SET variant_filter = FORMAT(
      "AND (EXISTS (SELECT 1 FROM UNNEST(JSON_EXTRACT_ARRAY(o.order_lines)) AS item WHERE ARRAY_REVERSE(SPLIT(JSON_VALUE(item, '$.variant.id'), '/'))[SAFE_OFFSET(0)] IN (%s)) OR EXISTS (SELECT 1 FROM UNNEST(JSON_EXTRACT_ARRAY(o.lines)) AS l WHERE JSON_VALUE(l, '$.product.variant.id') IN (%s)))",
      variant_ids, variant_ids
    );
  END IF;

  SET sql = FORMAT("""WITH order_latest AS (
  SELECT
    document_id,
    cycle_index,
    shop_id,
    status,
    skipped,
    billing_attempt_expected_date,
    cycle_end_at,
    subscription_contract_id,
    customer_id,
    lines,
    order_lines,
    billing_attempts
  FROM (
    WITH latest_change AS (
    SELECT
      *,
      ROW_NUMBER() OVER (PARTITION BY document_id ORDER BY timestamp DESC) AS rn
    FROM
      `avada-subscription-app.orders.%s`
    )
    SELECT
      document_id,
      cycle_index,
      shop_id,
      status,
      skipped,
      billing_attempt_expected_date,
      cycle_end_at,
      subscription_contract_id,
      customer_id,
      lines,
      order_lines,
      billing_attempts,
      operation = "DELETE" AS is_deleted
    FROM latest_change
    WHERE rn = 1
  )
  WHERE NOT is_deleted
),

contracts_latest AS (
  SELECT
    subscription_contract_id,
    customer_id,
    status,
    JSON_VALUE(data, '$.contractSubscriberType') AS contract_subscriber_type
  FROM (
    SELECT
      subscription_contract_id,
      customer_id,
      status,
      data,
      ROW_NUMBER() OVER (PARTITION BY document_id ORDER BY timestamp DESC) AS rn,
      operation = "DELETE" AS is_deleted
    FROM `avada-subscription-app.subscription_contracts.%s`
  )
  WHERE rn = 1 AND NOT is_deleted
),

scheduled_recurring_orders AS (
  SELECT
    o.*,
    DATE(o.billing_attempt_expected_date) AS day,
    ARRAY_LENGTH(JSON_EXTRACT_ARRAY(o.billing_attempts)) > 0 AS is_attempted,
    COALESCE(ARRAY_LENGTH(JSON_EXTRACT_ARRAY(o.billing_attempts)), 0) AS billing_attempts_count,
    JSON_EXTRACT_SCALAR(o.billing_attempts, '$[0].errorCode') AS error_code,
    COALESCE(o.skipped, FALSE) AS is_skipped,
    o.billing_attempt_expected_date < CURRENT_TIMESTAMP() AS is_past_due,
    o.cycle_end_at <= CURRENT_TIMESTAMP() AS is_cycle_ended
  FROM
    order_latest o
  WHERE
    o.cycle_index != '0'
    %s
),

recurring_order_rate AS (
  SELECT
    day,
    shop_id,
    COUNT(*) AS scheduled,
    SUM(CASE WHEN is_attempted AND NOT is_skipped THEN 1 ELSE 0 END) AS attempted,
    SUM(CASE WHEN status = 'BILLED' AND NOT is_skipped THEN 1 ELSE 0 END) AS processed,
    SUM(CASE
      WHEN status = 'UNBILLED'
        AND NOT is_skipped
        AND is_past_due
        AND billing_attempts_count > 0
        AND NOT is_cycle_ended
      THEN 1 ELSE 0
    END) AS failedToBeRetried,
    SUM(CASE
      WHEN status = 'UNBILLED'
        AND NOT is_skipped
        AND is_past_due
        AND billing_attempts_count > 0
        AND is_cycle_ended
      THEN 1 ELSE 0
    END) AS failedNoRetryLeft,
    SUM(CASE WHEN is_skipped THEN 1 ELSE 0 END) AS skippedOrders
  FROM scheduled_recurring_orders
  GROUP BY day, shop_id
),

processed_orders AS (
  SELECT
    o.*,
    DATE(o.billing_attempt_expected_date) AS day,
    o.cycle_index = '0' AS is_first_time,
    (SELECT COALESCE(SUM(CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)), 0)
     FROM UNNEST(JSON_EXTRACT_ARRAY(o.lines)) AS line) AS units,
    (SELECT COALESCE(SUM(CAST(JSON_VALUE(item, '$.quantity') AS INT64)), 0)
     FROM UNNEST(JSON_EXTRACT_ARRAY(o.order_lines)) AS item
     WHERE JSON_VALUE(item, '$.sellingPlan.sellingPlanId') IS NULL) AS addon_units,
    (SELECT COUNT(*) > 0
     FROM UNNEST(JSON_EXTRACT_ARRAY(o.order_lines)) AS item
     WHERE JSON_VALUE(item, '$.sellingPlan.sellingPlanId') IS NULL) AS has_addon
  FROM
    order_latest o
  WHERE
    o.status = 'BILLED'
    AND (o.skipped IS NULL OR o.skipped = FALSE)
    %s
),

orders_with_customer_type AS (
  SELECT
    po.day,
    po.shop_id,
    po.document_id,
    po.is_first_time,
    po.units,
    po.addon_units,
    po.has_addon,
    CASE c.contract_subscriber_type
      WHEN 'new' THEN 'new_customer'
      WHEN 'return' THEN 'returning_customer'
      WHEN 'active' THEN 'active_subscriber'
      WHEN 'churn' THEN 'churned_subscriber'
      ELSE 'new_customer'
    END AS customer_type
  FROM processed_orders po
  LEFT JOIN contracts_latest c ON po.subscription_contract_id = c.subscription_contract_id
),

processed_orders_agg AS (
  SELECT
    day,
    shop_id,
    COUNT(*) AS orders,
    SUM(CASE WHEN NOT is_first_time THEN 1 ELSE 0 END) AS recurringOrders,
    SUM(CASE WHEN is_first_time THEN 1 ELSE 0 END) AS firstTimeOrders,
    SUM(CASE WHEN is_first_time AND customer_type = 'new_customer' THEN 1 ELSE 0 END) AS newCustomers,
    SUM(CASE WHEN is_first_time AND customer_type = 'returning_customer' THEN 1 ELSE 0 END) AS returningCustomers,
    SUM(CASE WHEN is_first_time AND customer_type = 'active_subscriber' THEN 1 ELSE 0 END) AS activeSubscribers,
    SUM(CASE WHEN is_first_time AND customer_type = 'churned_subscriber' THEN 1 ELSE 0 END) AS churnedSubscribers,
    SUM(units) AS totalSubscriptionUnits,
    SUM(CASE WHEN NOT is_first_time THEN units ELSE 0 END) AS recurringUnits,
    SUM(CASE WHEN is_first_time THEN units ELSE 0 END) AS firstTimeUnits,
    SUM(CASE WHEN has_addon THEN 1 ELSE 0 END) AS addOnOrders,
    SUM(addon_units) AS addOnUnits
  FROM orders_with_customer_type
  GROUP BY day, shop_id
),

orders_growth AS (
  SELECT
    COALESCE(p.day, r.day) AS day,
    COALESCE(p.shop_id, r.shop_id) AS shopId,
    COALESCE(p.orders, 0) AS orders,
    COALESCE(p.recurringOrders, 0) AS recurringOrders,
    COALESCE(p.firstTimeOrders, 0) AS firstTimeOrders,
    COALESCE(p.newCustomers, 0) AS newCustomers,
    COALESCE(p.returningCustomers, 0) AS returningCustomers,
    COALESCE(p.activeSubscribers, 0) AS activeSubscribers,
    COALESCE(p.churnedSubscribers, 0) AS churnedSubscribers,
    COALESCE(p.totalSubscriptionUnits, 0) AS totalSubscriptionUnits,
    COALESCE(p.recurringUnits, 0) AS recurringUnits,
    COALESCE(p.firstTimeUnits, 0) AS firstTimeUnits,
    COALESCE(p.addOnOrders, 0) AS addOnOrders,
    COALESCE(p.addOnUnits, 0) AS addOnUnits,
    COALESCE(r.scheduled, 0) AS scheduled,
    COALESCE(r.attempted, 0) AS attempted,
    COALESCE(r.processed, 0) AS processed,
    COALESCE(r.failedToBeRetried, 0) AS failedToBeRetried,
    COALESCE(r.failedNoRetryLeft, 0) AS failedNoRetryLeft,
    COALESCE(r.skippedOrders, 0) AS skipped
  FROM processed_orders_agg p
  FULL OUTER JOIN recurring_order_rate r ON p.day = r.day AND p.shop_id = r.shop_id
  ORDER BY day
)
  """, table_name, contracts_table_name, variant_filter, variant_filter);

  IF selected_fields IS NOT NULL THEN
    SET sql = FORMAT("%s SELECT %s FROM orders_growth", sql, selected_fields);
  ELSE
    SET sql = FORMAT("%s %s", sql, "SELECT * FROM orders_growth");
  END IF;

  IF where_clauses IS NOT NULL THEN
    SET sql = FORMAT("%s %s", sql, where_clauses);
  END IF;

  EXECUTE IMMEDIATE sql;
END;
```

### 5b. `get_subscription_revenue_growth`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.orders.get_subscription_revenue_growth`(
  table_name STRING,
  selected_fields STRING,
  where_clauses STRING,
  variant_ids STRING
)
BEGIN
  DECLARE sql STRING;
  DECLARE variant_filter STRING DEFAULT '';

  IF variant_ids IS NOT NULL AND variant_ids != '' THEN
    SET variant_filter = FORMAT("AND variant_id IN (%s)", variant_ids);
  END IF;

  SET sql = FORMAT("""
  WITH order_latest AS (
    SELECT *
    FROM (
      SELECT
        *,
        ROW_NUMBER() OVER (PARTITION BY document_id ORDER BY timestamp DESC) AS rn,
        operation = "DELETE" AS is_deleted
      FROM `avada-subscription-app.orders.%s`
    )
    WHERE rn = 1 AND NOT is_deleted
  ),

  all_line_items AS (
    SELECT
      o.document_id,
      o.shop_id,
      o.cycle_index,
      DATE(o.billing_attempt_expected_date) AS day,
      JSON_VALUE(item, '$.sellingPlan.sellingPlanId') IS NOT NULL AS is_subscription_item,
      ARRAY_REVERSE(SPLIT(JSON_VALUE(item, '$.variant.id'), '/'))[OFFSET(0)] AS variant_id,
      COALESCE(
        CAST(JSON_VALUE(item, '$.originalTotalSet.shopMoney.amount') AS FLOAT64),
        0
      ) AS line_revenue
    FROM order_latest o
    CROSS JOIN UNNEST(JSON_EXTRACT_ARRAY(o.order_lines)) AS item
    WHERE o.status = 'BILLED'
  ),

  filtered_line_items AS (
    SELECT * FROM all_line_items
    WHERE 1=1 %s
  ),

  revenue_growth AS (
    SELECT
      shop_id AS shopId,
      day,
      SUM(line_revenue) AS revenue,
      SUM(CASE WHEN is_subscription_item AND SAFE_CAST(cycle_index AS INT64) > 0 THEN line_revenue ELSE 0 END) AS recurringRevenue,
      SUM(CASE WHEN is_subscription_item AND SAFE_CAST(cycle_index AS INT64) = 0 THEN line_revenue ELSE 0 END) AS firstTimeRevenue,
      SUM(CASE WHEN NOT is_subscription_item THEN line_revenue ELSE 0 END) AS addOnRevenue,
      COUNT(DISTINCT CASE WHEN is_subscription_item THEN document_id END) AS totalSubscriptionOrders,
      COUNT(DISTINCT CASE WHEN is_subscription_item AND SAFE_CAST(cycle_index AS INT64) > 0 THEN document_id END) AS recurringOrders,
      COUNT(DISTINCT CASE WHEN is_subscription_item AND SAFE_CAST(cycle_index AS INT64) = 0 THEN document_id END) AS firstTimeOrders,
      COUNT(DISTINCT CASE WHEN NOT is_subscription_item THEN document_id END) AS addOnOrders
    FROM filtered_line_items
    GROUP BY shop_id, day
  )
  """, table_name, variant_filter);

  IF selected_fields IS NOT NULL AND selected_fields != '' THEN
    SET sql = FORMAT("%s SELECT %s FROM revenue_growth", sql, selected_fields);
  ELSE
    SET sql = FORMAT("%s SELECT * FROM revenue_growth", sql);
  END IF;

  IF where_clauses IS NOT NULL AND where_clauses != '' THEN
    SET sql = FORMAT("%s %s", sql, where_clauses);
  END IF;

  EXECUTE IMMEDIATE sql;
END;
```

### 5c. `forecast_by_variant`

```sql
CREATE OR REPLACE PROCEDURE `avada-subscription-app.orders.forecast_by_variant`(
  table_name STRING,
  selected_fields STRING,
  where_clauses STRING
)
BEGIN
  DECLARE sql STRING;

  SET sql = FORMAT("""
  WITH order_latest AS (
    SELECT *
    FROM (
      SELECT
        *,
        ROW_NUMBER() OVER (PARTITION BY document_id ORDER BY timestamp DESC) AS rn,
        operation = "DELETE" AS is_deleted
      FROM `avada-subscription-app.orders.%s`
    )
    WHERE rn = 1 AND NOT is_deleted
  ),

  all_upcoming_orders AS (
    SELECT o.*
    FROM order_latest o
    WHERE o.status = "UNBILLED"
      AND (o.skipped IS NULL OR o.skipped = FALSE)
      AND o.billing_attempt_expected_date >= CURRENT_TIMESTAMP()
      AND o.billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 180 DAY)
  ),

  forecast_aggregation AS (
    SELECT
      shop_id AS shopId,
      CASE
        WHEN JSON_VALUE(line, '$.product.variant.id') LIKE 'gid://shopify/ProductVariant/%%'
        THEN REGEXP_EXTRACT(JSON_VALUE(line, '$.product.variant.id'), r'gid://shopify/ProductVariant/([0-9]+)')
        ELSE JSON_VALUE(line, '$.product.variant.id')
      END AS variantId,
      MAX(CASE
        WHEN JSON_VALUE(line, '$.product.id') LIKE 'gid://shopify/Product/%%'
        THEN REGEXP_EXTRACT(JSON_VALUE(line, '$.product.id'), r'gid://shopify/Product/([0-9]+)')
        ELSE JSON_VALUE(line, '$.product.id')
      END) AS productId,
      MAX(JSON_VALUE(line, '$.product.id')) AS rawProductId,
      MAX(COALESCE(JSON_VALUE(line, '$.product.title'), '')) AS productTitle,
      MAX(COALESCE(JSON_VALUE(line, '$.product.variant.title'), '')) AS variantTitle,
      MAX(COALESCE(JSON_VALUE(line, '$.product.variant.sku'), '')) AS sku,
      MAX(COALESCE(JSON_VALUE(line, '$.product.image'), '')) AS productImage,

      COALESCE(SUM(CASE
        WHEN billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
        THEN CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)
        ELSE 0
      END), 0) AS forecast7days,

      COALESCE(SUM(CASE
        WHEN billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)
        THEN CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)
        ELSE 0
      END), 0) AS forecast1month,

      COALESCE(SUM(CASE
        WHEN billing_attempt_expected_date <= TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 90 DAY)
        THEN CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)
        ELSE 0
      END), 0) AS forecast3months,

      COALESCE(SUM(CAST(JSON_VALUE(line, '$.product.quantity') AS INT64)), 0) AS forecast6months

    FROM all_upcoming_orders
    CROSS JOIN UNNEST(JSON_EXTRACT_ARRAY(lines)) AS line
    WHERE JSON_VALUE(line, '$.product.variant.id') IS NOT NULL
    GROUP BY shopId, variantId
  )
  """, table_name);

  IF selected_fields IS NOT NULL AND selected_fields != '' THEN
    SET sql = FORMAT("%s SELECT %s FROM forecast_aggregation", sql, selected_fields);
  ELSE
    SET sql = FORMAT("%s SELECT * FROM forecast_aggregation", sql);
  END IF;

  IF where_clauses IS NOT NULL AND where_clauses != '' THEN
    SET sql = FORMAT("%s %s", sql, where_clauses);
  END IF;

  EXECUTE IMMEDIATE sql;
END;
```

---

## Step 6: Populate Pipeline Data (Full Load)

Sau khi deploy code lên production, chạy full load pipeline từ code (`pipelineBQService.js`) để populate data vào 3 pipeline tables từ `subscriptionContracts_changelog_partitioned_clean` (đã có partition + cluster sẵn).

Pipeline sẽ tự động:

1. Scan `subscriptionContracts_changelog_partitioned_clean` → extract status changes → insert vào `subscription_status_events`
2. Expand variants → insert vào `subscription_status_events_expanded`
3. Build active intervals → insert vào `subscription_active_intervals`
4. Create/update view `subscription_active_intervals_latest`

---

## Verification Queries

Sau khi setup xong, chạy các query sau để verify:

```sql
-- Check datasets
SELECT schema_name FROM `avada-subscription-app.INFORMATION_SCHEMA.SCHEMATA` ORDER BY schema_name;

-- Check pipeline tables exist
SELECT table_name
FROM `avada-subscription-app.firestore_sync.INFORMATION_SCHEMA.TABLES`
WHERE table_name LIKE 'subscription_%';

-- Check analytic_orders
SELECT COUNT(*) as total_rows FROM `avada-subscription-app.firestore_sync.analytic_orders`;

-- Check procedures in firestore_sync
SELECT routine_name
FROM `avada-subscription-app.firestore_sync.INFORMATION_SCHEMA.ROUTINES`
ORDER BY routine_name;

-- Check procedures in orders
SELECT routine_name
FROM `avada-subscription-app.orders.INFORMATION_SCHEMA.ROUTINES`
ORDER BY routine_name;

-- Test a procedure (replace with real shop_id)
-- CALL `avada-subscription-app.firestore_sync.subscription_metrics_by_variant`(
--   'your-shop-id',
--   TIMESTAMP('2026-03-01'),
--   TIMESTAMP('2026-03-25'),
--   []
-- );
```
