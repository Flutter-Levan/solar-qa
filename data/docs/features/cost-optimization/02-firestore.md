# Firestore Optimization

## 1. N+1 Query Problem

### Location
`packages/functions/src/repositories/subscriptionContractRepository.js:40-108`

### Current Pattern

```javascript
const preparedData = await Promise.all(
  data.map(async item => {
    // 4 queries PER subscription
    const [subscriptionContract, [, currentOrder], [, nextOrder], activities] = await Promise.all([
      getSubscriptionContractById({...}),        // 1 GraphQL call
      getSubscriptionOrderByCycleIndex({...}),   // 1 Firestore query
      getNextOrder({...}),                       // 1 Firestore query
      getListStatusActivitiesByContractId({...}) // 1 Firestore query
    ]);
  })
);
```

### Impact

| Subscriptions | Queries | Cost Impact |
|---------------|---------|-------------|
| 10 | 40 | Low |
| 100 | 400 | Medium |
| 1,000 | 4,000 | High |

### Proposed Solution

**Option 1: Batch queries với `in` operator**
```javascript
// Batch load orders for all subscriptions at once
const subscriptionIds = data.map(item => item.subscriptionContractId);
const batchSize = 30; // Firestore 'in' limit

// Batch query orders
const allOrders = [];
for (let i = 0; i < subscriptionIds.length; i += batchSize) {
  const batch = subscriptionIds.slice(i, i + batchSize);
  const orders = await ordersCollection
    .where('subscriptionContractId', 'in', batch)
    .get();
  allOrders.push(...orders.docs);
}

// Map orders to subscriptions
const ordersBySubscription = groupBy(allOrders, 'subscriptionContractId');
```

**Option 2: Denormalize data**
- Store `currentOrder` và `nextOrder` trong subscription document
- Update khi order status changes

### Risk Assessment - LOW

- Không thay đổi business logic
- Chỉ optimize query pattern
- Cần test với large datasets

### Estimated Savings
- **30-40% reduction** trong Firestore reads
- **$10-15/month**

---

## 2. Pagination Extra Queries

### Location
`packages/functions/src/repositories/subscribersRepository.js:149-171`

### Current Pattern

```javascript
export async function getSubscriberPagination({doc, shopId}) {
  // 2 EXTRA queries just for pagination cursors
  const [nextCursor, previousCursor] = await Promise.all([
    collection
      .where('shopId', '==', shopId)
      .orderBy('createdAt', 'desc')
      .startAfter(doc)
      .limit(1)
      .get(),
    collection
      .where('shopId', '==', shopId)
      .orderBy('createdAt', 'desc')
      .endBefore(doc)
      .limitToLast(1)
      .get()
  ]);
  // ...
}
```

### Impact
- 2 extra reads per page navigation
- Với 1,000 page views/day = 2,000 extra reads/day = 60,000/month

### Proposed Solution

Include pagination metadata trong initial response:
```javascript
// Fetch limit + 1 to check if there's a next page
const docs = await collection
  .where('shopId', '==', shopId)
  .orderBy('createdAt', 'desc')
  .limit(limit + 1)
  .get();

const hasNextPage = docs.size > limit;
const items = docs.docs.slice(0, limit);
```

### Risk Assessment - LOW

### Estimated Savings
- 60,000 reads/month saved
- **~$2-3/month**

---

## 3. Firestore as Cache

### Location
`packages/functions/src/repositories/cacheRepository.js`

### Current Pattern

```javascript
export async function getCacheByType(shopId, type, search = '', categoryId = '') {
  const cacheDocs = await collection
    .where('shopId', '==', shopId)
    .where('type', '==', type)
    .limit(1)
    .get();  // Firestore READ for every cache access

  if (cacheDocs.size > 0) {
    const {dataJson} = doc.data();
    const cacheData = JSON.parse(dataJson).filter(...); // Client-side filtering
  }
}
```

### Issues

1. **Firestore read cho mỗi cache access** - expensive
2. **Client-side filtering** - inefficient
3. **No TTL** - stale data risk

### Proposed Solution - Migrate to Redis

```javascript
// New approach with Redis
import {redisClient} from './redisClient';

export async function getCacheByType(shopId, type) {
  const cacheKey = `cache:${shopId}:${type}`;

  // Try Redis first
  const cached = await redisClient.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Fallback to Firestore (for initial load)
  const data = await loadFromFirestore(shopId, type);

  // Cache in Redis with TTL
  await redisClient.setex(cacheKey, 3600, JSON.stringify(data)); // 1 hour TTL

  return data;
}
```

### Risk Assessment - MEDIUM

- Requires Redis infrastructure setup
- Need to handle cache invalidation
- Fallback strategy needed

### Estimated Savings
- **50-60% reduction** in cache-related reads
- **$20-30/month**

---

## 4. Firestore Indexes

### Current State
- `firestore.indexes.json`: 9,467 lines
- Estimated 200+ composite indexes

### Impact
- Mỗi index tăng write costs
- Many indexes có thể redundant/unused

### Proposed Action

1. **Audit indexes** - Identify unused indexes
2. **Consolidate** - Merge similar indexes
3. **Remove** - Delete unused indexes

### How to Audit

```bash
# Check index usage in Firebase Console
# Navigation: Firestore > Indexes > Usage

# Or export and analyze
firebase firestore:indexes > current-indexes.json
```

### Risk Assessment - HIGH

- Removing wrong index can break queries
- Need comprehensive testing
- Should be done incrementally

### Estimated Savings
- **20-30% reduction** in index write costs
- **$10-20/month**

---

## Summary

| Optimization | Est. Savings | Risk | Priority |
|--------------|--------------|------|----------|
| Fix N+1 queries | $10-15/mo | Low | P1 |
| Optimize pagination | $2-3/mo | Low | P1 |
| Redis cache migration | $20-30/mo | Medium | P2 |
| Audit indexes | $10-20/mo | High | P3 |
| **Total** | **$42-68/mo** | | |
