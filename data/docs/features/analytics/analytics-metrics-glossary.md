# Analytics Metrics Glossary

## Performance

### Total Revenue

Là các chỉ số liên quan đến tổng doanh thu của cả store được chia thành 2 loại:
- **Revenue đến từ subscription**
- **Revenue đến từ non subscription**

> **Note:** Revenue ở đây không tính phí shipping, tax. Nếu một đơn hàng có tổng giá trị sản phẩm $120, discount $20, shipping $10, tax $5 thì revenue sẽ là **$100**

---

### Total Orders

Là các chỉ số liên quan đến tổng số lượng order của cả store được chia đến từ:
- **Subs orders**
- **Non-subscription order**

---

### AOV (Average Order Value)

Là chỉ số biểu thị hiệu quả doanh thu trung bình / mỗi đơn hàng:
- **Total orders:** AOV of all order
- **Total order subscription**
- **Total order non-subscription**

> **Note:** Nếu một đơn hàng có tổng giá trị sản phẩm $120, discount $20, shipping $10, tax $5
> - Shopify tính AOV dựa trên: ($120 – $20) / 1 = **$100**
> - Không tính shipping và tax trong AOV

---

### Total Subscription Revenue

Là chỉ số biểu thị revenue đến từ subscription:
- **Recurring order revenue**
- **First time order revenue**
- **Add-on revenue:** Là revenue từ các sản phẩm one-time được add thêm vào kể cả thêm cho tất cả recurring order

---

### Other Comparisons

Bao gồm các chỉ số:
- **Revenue**
- **Orders:** Số lượng order
- **AOV:** Công thức tính như trên

---

## Order

### Total Subscription Order

Là chỉ số biểu thị số lượng subscription order:
- **Recurring order**
- **First time order**

---

### Subscription Order Over Time

Biểu đồ thể hiện số lượng subscription order theo thời gian.

---

### Other Comparisons

Bao gồm các chỉ số:
- **Orders:** Số lượng order
- **Units:** Số lượng sản phẩm
- **AOV:** là AOV của Performance

---

### First Time Order by Customer Type

Là chỉ số cho biết số lượng sign up subscription mới đến từ loại khách hàng nào:

| Customer Type | Mô tả |
|---------------|-------|
| **New customers** | Subscription từ khách mới hoàn toàn chưa từng mua gì |
| **Returning customers** | Subscription đến từ khách đã mua one-time trước đó rồi |
| **Active subscribers** | Subscription từ khách đang tồn tại 1 active subscription |
| **Churned subscribers** | Subscription từ khách đã có subscription trước đó nhưng đã cancel hết |

---

### Recurring Order Rate

Là chỉ số thể hiện tổng số recurring order trong 1 khoảng thời gian được Schedule - Attempted - Processed:

| Status | Mô tả |
|--------|-------|
| **Scheduled** | Tổng số recurring order |
| **Attempted** | Tổng số order được billing attempt |
| **Processed** | Tổng số order được thanh toán thành công |

---

### Recurring Order Breakdown

Là bảng thể hiện chi tiết hơn về Recurring order trong một khoảng thời gian:

| Status | Mô tả |
|--------|-------|
| **Scheduled** | Tổng số recurring order |
| **Processed** | Tổng số order đã được thanh toán thành công |
| **Failed - to be retried** | Tổng số order fail đã có retry |
| **Failed - No retry left** | Tổng số order fail chưa có retry |
| **Rescheduled** | Tổng số order đã được lên lại lịch |
| **Skipped** | Tổng số order đã bị skip |
| **Paused** | Tổng số order đã bị hoãn |
| **Cancelled** | Tổng số order đã bị cancelled từ việc Cancelled order |

---

## Subscription

### Total Active Subscriptions

Là chỉ số biểu thị tổng số lượng subscription active được thống kê trong khoảng thời gian:

| Type | Mô tả |
|------|-------|
| **Ongoing from before this period** | Là các active subscription được signup khoảng thời gian trước đó |
| **Newly started this period** | Là các active subscription được signup trong khoảng thời gian này |
| **Re-activated this period** | Là các active subscription được resume/reactive trong khoảng thời gian này |

---

### New Subscriptions

Là chỉ số chỉ các subscriptions mới được signup trong một khoảng thời gian:

| Status | Mô tả |
|--------|-------|
| **Still active** | Là các subscriptions mới vẫn đang active trong khoảng thời gian này |
| **Paused** | Là các subscription mới trong thời gian này được signup và bị pause trong cùng thời gian này |
| **Cancelled** | Là các subscription mới trong thời gian này được signup và bị cancelled trong cùng thời gian này |

---

### Inactive Subscriptions

Là chỉ số cho biết tất cả các inactive subscriptions trong một khoảng thời gian:

| Status | Mô tả |
|--------|-------|
| **Paused** | Là các subscriptions đang bị paused trong khoảng thời gian này. Chia làm 2 loại: pause trong cùng thời gian / pause trước đó |
| **Cancelled** | Là các subscription đang bị cancelled trong khoảng thời gian này. Chia làm 2 loại: cancel trong cùng thời gian / cancel trước đó |
| **Expired** | Là các subscription bị expired trong khoảng thời gian này |

---

### Active Subscriptions Growth Over Time

Là chỉ số cho biết số lượng các subscription đang active theo một khoảng thời gian:
- **Trục Y:** Số lượng active subscription
- **Trục X:** Thời gian
- **Average data from:** Là đường trung bình được tính dựa trên số lượng active subscription

---

### Net Subscription Change Over Time

Là chỉ số cho biết số lượng subscriptions ròng đã tăng hoặc giảm trong một khoảng thời gian.

**Công thức tính:**
```
Net subscription change = (New subscriptions + Reactivated subscriptions) − (Cancelled subscriptions)
```

| Type | Mô tả |
|------|-------|
| **New** | Là số lượng các subscription mới trong khoảng thời gian đó |
| **Cancelled** | Là số lượng các subscriptions bị chuyển trạng thái cancelled trong khoảng thời gian đó |
| **Reactivated** | Là số lượng các subscriptions được chuyển về trạng thái reactivated trong khoảng thời gian đó |

---

### Average Order Cycles

Là chỉ số cho biết trung bình order cycle trong một khoảng thời gian.

- **Trục Y:** Là số lượng subscriber đang rơi vào cycle đó trong khoảng thời gian
- **Trục X:** Là số lượng cycle (1, 2, 3, 4, 5, 6, 7, 8, 9, 10+) tượng trưng cho cycle thứ bao nhiêu

**Ví dụ:** 7.3 - Trung bình trong khoảng thời gian đó mỗi subscriber đã thực hiện được trung bình 7.3 lần đơn hàng.

**Công thức tính:**
```
Average Cycles = Tổng số lượng chu kỳ / Tổng số subscriber
```

**Ví dụ chi tiết:**

| Cycle | Số subscriber |
|-------|---------------|
| 1 | 100 |
| 2 | 80 |
| 3 | 60 |
| 4 | 50 |
| 5 | 40 |
| 6 | 30 |
| 7 | 20 |
| 8 | 25 |
| 9 | 15 |
| 10+ | 10 |

- **Tổng số subscriber:** 100 + 80 + 60 + 50 + 40 + 30 + 20 + 25 + 15 + 10 = **430**
- **Tổng "chu kỳ" (sum of cycles):** (1×100) + (2×80) + (3×60) + (4×50) + (5×40) + (6×30) + (7×20) + (8×25) + (9×15) + (10×10) = 100 + 160 + 180 + 200 + 200 + 180 + 140 + 200 + 135 + 100 = **1,495**
- **Trung bình:** 1,495 ÷ 430 ≈ **3.48 cycles**

> **Note:**
> - Ở đây có 3 chỉ số là: active, paused, cancelled (this period)
> - Cycle của mình đang đếm từ 0, khi vào analytics thì đếm từ 1
> - Tính cả cho import order

---

*Document created: 2025-12-22*
