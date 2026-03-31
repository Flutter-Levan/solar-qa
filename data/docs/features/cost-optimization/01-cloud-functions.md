# Cloud Functions Optimization

## 1. Cron Jobs Frequency

### Current State

| Function | Schedule | Daily Runs | Monthly | File Location |
|----------|----------|------------|---------|---------------|
| automaticBillingAttemptSchedule | `* * * * *` | 1,440 | 43,200 | index.js:135-138 |
| subscriptionIncreaseIdSchedule | `* * * * *` | 1,440 | 43,200 | index.js:140-143 |
| scheduleStatusPlan | `* * * * *` | 1,440 | 43,200 | index.js:165-168 |
| subscriptionPlanSchedule | `* * * * *` | 1,440 | 43,200 | index.js:170-173 |
| processBulkOrdersChunksSchedule | `*/2 * * * *` | 720 | 21,600 | index.js:175-178 |
| addCustomerTagAtEndCycleSchedule | `*/5 * * * *` | 288 | 8,640 | index.js:145-148 |
| **Total** | | **6,768** | **203,040** | |

### Proposed Changes

| Function | Current | Proposed | Reduction | Risk |
|----------|---------|----------|-----------|------|
| automaticBillingAttemptSchedule | `* * * * *` | `*/5 * * * *` | 80% | MEDIUM |
| subscriptionIncreaseIdSchedule | `* * * * *` | `*/15 * * * *` | 93% | LOW |
| scheduleStatusPlan | `* * * * *` | `0 */1 * * *` | 98% | LOW |
| subscriptionPlanSchedule | `* * * * *` | `*/5 * * * *` | 80% | LOW |
| processBulkOrdersChunksSchedule | `*/2 * * * *` | `*/5 * * * *` | 60% | LOW |

### Benchmark

```
Current:  203,040 invocations/month
After:    ~35,000 invocations/month
Reduction: 83%
Savings:   $50-60/month (CPU + Invocations)
```

### Risk Assessment

#### 1. automaticBillingAttemptSchedule - MEDIUM Risk

**File:** `packages/functions/src/services/cron/automaticBillingAttemptService.js`

**Analysis:**
- Has early exit when no orders to process
- Orders have `billingAttemptExpectedDate` - không cần xử lý ngay lập tức
- Max delay: 5 minutes vs 1 minute hiện tại

**Mitigation:** Monitor failed billing attempts sau khi thay đổi

#### 2. subscriptionIncreaseIdSchedule - LOW Risk

**File:** `packages/functions/src/services/cron/subscriptionIncreaseId.js`

**Analysis:**
- Internal ID assignment, không ảnh hưởng UX
- 15 phút delay hoàn toàn acceptable

#### 3. scheduleStatusPlan - LOW Risk (VERIFIED)

**File:** `packages/functions/src/services/cron/resetFeatureMonthly.js`

**Analysis:**
- Query filter: `renewSubscriptionDate <= 30 ngày trước`
- Sau reset, shop không xuất hiện trong query 30 ngày tiếp
- **Safe:** Có thể giảm xuống mỗi giờ

#### 4. subscriptionPlanSchedule - LOW Risk

**Analysis:** Queue-based với retry mechanism, background task

#### 5. processBulkOrdersChunksSchedule - LOW Risk

**Analysis:** Bulk operations, không cần real-time

---

## 2. Memory Over-allocation

### Current State

| Function | Memory | Timeout | Est. Actual Need |
|----------|--------|---------|------------------|
| translationSubscriber | 8GB | 540s | 2-4GB |
| bulkOperationsSubscriber | 2GB | 540s | 1GB |
| apiHookV1 | 2GB | 540s | 1GB |
| clientApi | 2GB | 90s | 512MB-1GB |
| processBulkOrdersChunksSchedule | 2GB | 540s | 1GB |

### Proposed Changes

| Function | Current | Proposed | Savings |
|----------|---------|----------|---------|
| translationSubscriber | 8GB | 4GB | 50% |
| bulkOperationsSubscriber | 2GB | 1GB | 50% |
| apiHookV1 | 2GB | 1GB | 50% |
| clientApi | 2GB | 1GB | 50% |

### Risk Assessment - LOW

**Mitigation:**
1. Monitor memory utilization 1 tuần trước khi giảm
2. Check OOM errors trong logs
3. Giảm gradually (8GB → 4GB → 2GB)

---

## Summary

| Optimization | Est. Savings | Risk | Priority |
|--------------|--------------|------|----------|
| Reduce cron frequencies | $50-60/mo | Low-Medium | P0 |
| Right-size memory | $5-10/mo | Low | P1 |
| **Total** | **$55-70/mo** | | |
