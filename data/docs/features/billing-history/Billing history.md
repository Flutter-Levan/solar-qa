# Billing history

Billing History

Product Requirements Document

# HISTORY

| **Ngày hiệu lực** | **Nội dung thay đổi** | **A/M/D** | **Mô tả thay đổi** | **Phiên bản** |
| --- | --- | --- | --- | --- |
| DD/MM/2025 | N/A | A | Thêm mới | 1.0 |

# A. Context

Là merchant, tôi muốn xem lịch sử thanh toán của app để theo dõi các khoản phí subscription fee và transaction fee đã được charge, đang chờ xử lý, hoặc thất bại.

# B. Business Solutions

Cung cấp trang Billing History cho phép merchant xem toàn bộ lịch sử thanh toán, bao gồm chi tiết từng loại phí, trạng thái, chu kỳ billing, và số tiền. Hỗ trợ search, filter, sort để dễ dàng tra cứu.

# C. Product Solutions

- Modal hiển thị lịch sử billing dạng table
- Search, filter, sort để tra cứu
- Hiển thị chi tiết từng loại phí với badge màu
- Expand multiple cycles để xem breakdown
- Tooltip giải thích các trạng thái đặc biệt

# D. Actor

**Merchant** - Người quản lý store, cần theo dõi lịch sử thanh toán và các khoản phí của app.

# E. Workflow

Merchant truy cập Pricing page → Click button "Billing history" → Modal mở ra → Xem danh sách billing records → Search/Filter/Sort nếu cần → Click expand để xem chi tiết multiple cycles → Hover icon (i) để xem tooltip giải thích

# F. Pricing & Fee Structure

## 1. Plan & Fee Overview

| **Plan** | **Subscription Fee** | **Transaction Fee** | **Free Trial** |
| --- | --- | --- | --- |
| **Starter** | $29/tháng | 1.5% MRR | 14 ngày |
| **Advanced** | $99/tháng | 1% MRR | 14 ngày |
| **Custome** | Sale  | Sale  | 14 ngày  |

## 2. Fee Charging Rules

| **Fee Type** | **Charging Rule** |
| --- | --- |
| **Subscription Fee** | • Chu kỳ: Mỗi 30 ngày kể từ kỳ trước
• Kỳ đầu tiên: Ngay sau khi hết free trial (14 ngày)
• Charge bởi: Shopify |
| **Transaction Fee** | • Chu kỳ: Mùng 1 hàng tháng
• Tính theo: % của subscription revenue (MRR) trong tháng trước
• Minimum charge: $10
• Nếu < $10: Chuyển sang kỳ tiếp theo (cộng dồn)
• Charge bởi: Shopify |

## 3. Special Cases Logic

| **Case** | **Logic** |
| --- | --- |
| **During Free Trial** | • Transaction fee vẫn được TÍNH (không charge)
• Nếu đến mùng 1 mà chưa hết trial:
  → Ghi nợ, Status: "Add to next cycle"
  → Tooltip: "Your transaction fee during trial aren't charged yet and will be automatically transferred to next cycle" |
| **Transaction Fee < $10** | • Không charge, chuyển sang kỳ tiếp theo
• Status: "Add to next cycle"
• Tooltip: "Your transaction fee for this period aren't charged yet as the amount is below $10 and will be automatically transferred to next cycle"
• Cộng dồn cho đến khi ≥ $10 mới charge |
| **Uninstall App (Paid Plan)** | • Ghi khoản nợ transaction fee tại ngày cuối cùng dùng app
• Type: "Transaction fee", Status: "Failed"
• Tooltip: "Unpaid transaction fee due to app uninstalled" |
| **Reinstall App** | • Ghi record Type: "Reinstalled app" - Free plan
• Khi merchant lên paid plan ($29 hoặc $99):
  → Kỳ transaction fee đầu tiên = Nợ cũ + Phí mới |

# G. Description

## 1. Entry Point

| **Item** | **Mô tả** |  |
| --- | --- | --- |
| **Location** | Pricing page → Header góc phải |  |
| **Button** | "Billing history" với icon receipt |  |
| **Action** | Click → Mở modal Billing History |  |

## 2. Modal Billing History

| **Item** | **Mô tả** |
| --- | --- |
| **Modal Title** | "Billing history" |
| **Close Button** | Icon X góc phải → Click đóng modal |
| **Footer Button** | "Close" → Click đóng modal |

## 3. Search & Filter

| **Item** | **Mô tả** |
| --- | --- |
| **Search Bar** | • Placeholder: "Search"
• Search theo: Billing number, Placeholder (nếu có) |
| **Filter: Date** | • Dropdown với date picker
• Filter theo ngày billing |
| **Filter: Type** | • Options: Transaction fee, Subscription fee |
| **Filter: Status** | • Options: Paid, Failed, Add to next cycle |
| **Add Filter +** | Click → Hiển thị thêm filter options |
| **Clear All** | Click → Reset tất cả filters về default |

## 4. Sort

| **Item** | **Mô tả** |
| --- | --- |
| **Sort Icon** | Icon ↑↓ góc phải của search bar |
| **Sort by Date** | • Oldest to newest
• Newest to oldest (default) |
| **Sort by Amount** | • Lowest to highest
• Highest to lowest |

## 5. Billing Table

### 5.1. Table Columns

| **Column** | **Mô tả** |
| --- | --- |
| **Date** | Ngày billing (format: MMM DD, YYYY. VD: Jun 1, 2025) |
| **Billing number** | • Mã billing do hệ thống generate
• VD: TF-0801-01
• Hiển thị "--" nếu không có (VD: Reinstalled app) |
| **Type** | Loại fee với badge màu (chi tiết ở section 5.2) |
| **Status** | Trạng thái với badge màu (chi tiết ở section 5.3) |
| **Cycle** | • Single cycle: "Apr 15 - May 14"
• Multiple cycles: "Multiple cycles" với icon expand (↑↓)
• Click expand → Hiển thị breakdown từng cycle |
| **Amount** | • Số tiền (format: $XX.XX)
• Hiển thị "--" nếu không có amount (VD: Reinstalled app) |

### 5.2. Type Badges

| **Type** | **Badge Color** | **Additional Info** |
| --- | --- | --- |
| **Transaction fee** | Vàng (Yellow) | Icon: 💰 (tiền) |
| **Subscription fee** | Xanh lá (Green) | Kèm plan name: "- Starter plan" hoặc "- Advanced plan" |
| **Free trial** | Tím (Purple) | Kèm text: "- 14-day free trial" |
| **Reinstalled app** | Xanh dương (Blue) | Kèm text: "- Free plan" |
|  |  |  |

### 5.3. Status Badges

| **Status** | **Badge Color** | **Description** |
| --- | --- | --- |
| **Paid** | Xanh lá (Green) | Charge thành công |
| **Add to next cycle** | Vàng (Yellow) | < $10 hoặc đang trial → chuyển kỳ sau
Có icon (i) với tooltip |
| **Failed** | Đỏ (Red) | Uninstall app → chưa trả được
Có icon (i) với tooltip |

### 5.4. Tooltips

| **Condition** | **Tooltip Content** |
| --- | --- |
| **Add to next cycle (< $10)** | "Your transaction fee for this period aren't charged yet as the amount is below $10 and will be automatically transferred to next cycle" |
| **Add to next cycle (Trial)** | "Your transaction fee during trial aren't charged yet and will be automatically transferred to next cycle" |
| **Failed (Uninstalled)** | "Unpaid transaction fee due to app uninstalled" |

### 5.5. Multiple Cycles Expand

| **Item** | **Mô tả** |
| --- | --- |
| **Trigger** | Khi transaction fee gộp nhiều cycles (do < $10 hoặc trial) |
| **Display** | Cycle column hiển thị "Multiple cycles" với icon expand (↑↓) |
| **Expand Action** | Click icon → Expand hiển thị sub-rows bên dưới |
| **Sub-row Content** | • Cycle: "May 1 - May 31" hoặc "Apr 25 - Apr 30 (Trial)"
• Amount: Số tiền của cycle đó |
| **Trial Cycle** | Hiển thị "(Trial)" sau date range. VD: "Apr 25 - Apr 30 (Trial)" |
| **Collapse Action** | Click icon lần nữa → Collapse ẩn sub-rows |

# H. Validation Rules

| **Rule** | **Mô tả** |
| --- | --- |
| **Minimum charge** | Transaction fee phải ≥ $10 mới charge, nếu không thì chuyển kỳ sau |
| **Subscription fee cycle** | Mỗi 30 ngày kể từ kỳ trước, kỳ đầu tiên sau 14-day trial |
| **Transaction fee cycle** | Mùng 1 hàng tháng |
| **Debt carryover** | Khoản nợ từ uninstall phải được cộng vào kỳ đầu tiên sau reinstall + lên paid plan |

# I. Edge Cases

| **Case** | **Handling** |
| --- | --- |
| **No billing history** | Hiển thị empty state "No billing records found" |
| **Search no results** | Hiển thị "No results found for your search" |
| **Multiple uninstall/reinstall** | Mỗi lần tạo record riêng, nợ cũ cộng dồn vào kỳ đầu tiên sau lên paid plan |
| **Transaction fee = $0** | Vẫn tạo record với amount $0.00, Status: "Add to next cycle" |
| **Upgrade plan mid-cycle** | Transaction fee rate thay đổi theo plan mới từ ngày upgrade |

# J. UI States

| **State** | **Mô tả** |
| --- | --- |
| **Loading** | Skeleton/spinner khi đang load billing data |
| **Empty state** | Khi không có billing records |
| **Row hover** | Highlight row khi hover |
| **Expanded row** | Background màu nhạt cho sub-rows khi expand multiple cycles |
| **Failed row** | Background màu đỏ nhạt cho row có Status: Failed |
| **Tooltip hover** | Hover icon (i) → Hiển thị tooltip |

# K. Dependencies

- Shopify Billing API - để charge subscription fee và transaction fee
- Pricing module - để lấy thông tin plan hiện tại
- MRR calculation - để tính transaction fee
- App install/uninstall tracking - để track reinstall và tính nợ

# L. Acceptance Criteria

1. Button "Billing history" hiển thị đúng vị trí trên Pricing page
2. Modal mở ra với đầy đủ search, filter, sort
3. Table hiển thị đúng 6 columns với data chính xác
4. Type badges hiển thị đúng màu và additional info
5. Status badges hiển thị đúng màu và có tooltip cho Add to next cycle / Failed
6. Multiple cycles có thể expand/collapse để xem breakdown
7. Search hoạt động đúng theo billing number
8. Filter hoạt động đúng theo Date, Type, Status
9. Sort hoạt động đúng theo Date và Amount
10. Transaction fee < $10 tự động chuyển kỳ sau với đúng tooltip
11. Uninstall app ghi đúng khoản nợ với Status: Failed
12. Reinstall + lên paid plan cộng đúng nợ cũ vào kỳ đầu tiên

# M. Open Questions

1. Có cần pagination cho billing history table không?
2. Có cần export billing history không? (CSV, PDF)
3. Billing number format cụ thể như thế nào?
4. Có giới hạn thời gian lưu trữ billing history không?