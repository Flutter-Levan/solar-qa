# BigQuery Optimization

## 1. Duplicate Table Inserts

### Locations
- `packages/functions/src/handlers/trigger/subscriber.js:23-38`
- `packages/functions/src/handlers/trigger/order.js:74-93`

### Current Pattern

**subscriber.js:**
```javascript
await Promise.all([
  insertBigQueryTable(row, `subscribers_changelog_partitioned`),      // Raw data
  insertBigQueryTable({...row, extra}, `subscribers_changelog_partitioned_clean`)  // Clean data
]);
```

**order.js:**
```javascript
await Promise.all([
  insertBigQueryTable(row, `orders_changelog_partitioned`),           // Raw
  insertBigQueryTable({...fullData}, `orders_changelog_partitioned_clean`),  // Clean
  insertBigQueryTable({...fullData}, `${tableMonthlyName}`, ORDERS_DATASET)  // Monthly
]);
```

### Analysis

| Collection | Tables Created | Per Write |
|------------|---------------|-----------|
| subscribers | 2 tables | 2 inserts |
| orders | 3 tables | 3 inserts |
| subscriptionContracts | 2 tables | 2 inserts |
| plans | 2 tables | 2 inserts |

### Issues

1. **Duplicate data** - `_changelog` và `_clean` chứa gần như cùng data
2. **Streaming insert cost** - $0.01 per 200MB, charged per insert
3. **Storage duplication** - Paying for same data twice

### Proposed Solution

**Keep only `_clean` tables**, remove raw `_changelog`:

```javascript
// BEFORE
await Promise.all([
  insertBigQueryTable(row, `subscribers_changelog_partitioned`),
  insertBigQueryTable({...row, extra}, `subscribers_changelog_partitioned_clean`)
]);

// AFTER
await insertBigQueryTable({...row, extra}, `subscribers_changelog_partitioned_clean`);
```

### Risk Assessment - MEDIUM

**Before removing, verify:**
1. No queries depend on raw `_changelog` tables
2. No dashboards/reports use raw tables
3. Clean tables có đủ data cần thiết

**How to verify:**
```sql
-- Check recent queries on raw tables
SELECT
  query,
  user_email,
  creation_time
FROM `region-us`.INFORMATION_SCHEMA.JOBS_BY_PROJECT
WHERE query LIKE '%_changelog_partitioned%'
  AND query NOT LIKE '%_clean%'
ORDER BY creation_time DESC
LIMIT 100;
```

### Estimated Savings
- **50% reduction** in streaming insert costs
- **50% reduction** in storage costs
- **$15-18/month**

---

## 2. Streaming vs Batch Inserts

### Current State

All BigQuery inserts use **streaming inserts** (real-time):

```javascript
// insertTable.js
export async function insertBigQueryTable(row, tableName, datasetName = DATASET_NAME) {
  const table = bigquery.dataset(datasetName).table(tableName);
  await table.insert(row);  // Streaming insert
}
```

### Cost Comparison

| Method | Cost | Latency | Use Case |
|--------|------|---------|----------|
| Streaming | $0.01/200MB | Real-time | Critical data |
| Batch Load | Free | Minutes-hours | Analytics, logs |

### Proposed Options

**Option 1: Keep streaming for critical, batch for analytics**

```javascript
// Critical data (orders, subscriptions) - keep streaming
await insertBigQueryTable(orderData, 'orders_changelog_partitioned_clean');

// Analytics data - batch daily
await queueForBatchInsert(analyticsData, 'analytics_daily');
```

**Option 2: Buffer and batch insert**

```javascript
// Buffer inserts in Firestore/Redis
const buffer = [];
buffer.push(row);

// When buffer reaches threshold or time interval
if (buffer.length >= 100 || isTimeToFlush()) {
  await batchInsertToBigQuery(buffer);
  buffer.length = 0;
}
```

### Risk Assessment - MEDIUM

**Trade-offs:**
- Batch: Cheaper but data không real-time
- Streaming: Real-time but expensive

**Recommendation:**
- Keep streaming for `orders`, `subscriptions` (business critical)
- Batch for `changelog`, `analytics` (acceptable delay)

### Estimated Savings
- **30-40% reduction** if batch non-critical data
- **$5-10/month**

---

## 3. Query Optimization

### Current Pattern

```javascript
// subscribersBQService.js:17-99
const [[rows], [countRows]] = await Promise.all([
  bigQueryClient.query({query: sql, params}),
  bigQueryClient.query({query: countSql, params: countParams})  // Separate count query
]);
```

### Issue
- 2 separate queries for pagination (data + count)
- Each query scans entire table

### Proposed Solution

Use window function for count:
```sql
-- BEFORE: 2 queries
SELECT * FROM table WHERE ... LIMIT 10;
SELECT COUNT(*) FROM table WHERE ...;

-- AFTER: 1 query
SELECT *, COUNT(*) OVER() as total_count
FROM table
WHERE ...
LIMIT 10;
```

### Risk Assessment - LOW

### Estimated Savings
- **50% reduction** in pagination query costs
- **$2-5/month**

---

## Summary

| Optimization | Est. Savings | Risk | Priority |
|--------------|--------------|------|----------|
| Remove duplicate tables | $15-18/mo | Medium | P1 |
| Batch non-critical inserts | $5-10/mo | Medium | P2 |
| Query optimization | $2-5/mo | Low | P2 |
| **Total** | **$22-33/mo** | | |

---

## Implementation Checklist

### Phase 1: Verify Dependencies
- [ ] Query BigQuery audit logs for raw table usage
- [ ] Check all dashboards/reports
- [ ] Identify queries that need raw data

### Phase 2: Remove Duplicate Tables
- [ ] Update trigger handlers to remove raw inserts
- [ ] Monitor for 1 week
- [ ] Archive and delete raw tables after verification

### Phase 3: Batch Inserts (Optional)
- [ ] Identify non-critical data streams
- [ ] Implement buffering mechanism
- [ ] Set up batch load job (Cloud Scheduler + Cloud Functions)
