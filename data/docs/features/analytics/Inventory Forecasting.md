# Inventory Forecasting

Analytics: Forecasting

Product Requirements Document

# HISTORY

| **Ngày hiệu lực** | **Nội dung thay đổi** | **A/M/D** | **Mô tả thay đổi** | **Phiên bản** |
| --- | --- | --- | --- | --- |
| DD/MM/2025 | N/A | A | Thêm mới | 1.0 |

# A. Context

Là merchant tôi muốn dự đoán được số lượng sản phẩm cần thiết trong tương lai để fulfill các subscription orders, giúp chủ động quản lý inventory và tránh tình trạng hết hàng gây ảnh hưởng đến trải nghiệm khách hàng.

# B. Business Solutions

Cung cấp công cụ Forecasting cho phép merchant xem dự báo số lượng sản phẩm cần thiết theo các mốc thời gian (7 ngày, 1 tháng, 3 tháng, 6 tháng), kèm theo cảnh báo khi inventory hiện tại không đủ để đáp ứng nhu cầu dự báo.

# C. Product Solutions

- Hiển thị bảng dự báo số lượng sản phẩm theo các mốc thời gian
- Filter theo forecast range và products/variants
- Cảnh báo restock khi current inventory < forecasted quantity
- Export data ra file
- Sort và pagination

# D. Actor

**Merchant** - Người quản lý store và cần theo dõi inventory để fulfill subscription orders.

# E. Workflow

Merchant truy cập Analytics > Forecasting → Xem bảng dự báo → Filter theo timeframe/products → Xác định products cần restock → Export data (nếu cần)

# F. Description

## 1. Page Header

| **Item** | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả** |  |
| --- | --- | --- | --- | --- | --- |
| **Back button** | Button | y | - | Click → Quay về trang Analytics |  |
| **Title** | Text | y | - | "Analytics: Forecasting" |  |
| **Subtitle** | Text |  | - | "Estimated quantity needed to fulfill upcoming subscription orders" |  |
| **Export data** | Button | y | - | Click → Export dữ liệu forecasting ra file ([format](https://docs.google.com/spreadsheets/d/1PMZUVv6iRI9vaLrzjX5y1Et7112dUWDA1sYRNh6grug/edit?pli=1&gid=512591122#gid=512591122))
Dữ liệu giống với dữ liệu gồm các cột trong table đang hiển thị |  |
| **Reload data** | Button | y | - | Click → Reload lại dữ liệu forecasting mới nhất. trung lúc reload có loading state (request designer) |  |

## 2. Filters

| **Item** | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả** |
| --- | --- | --- | --- | --- |
| **Forecast range** | Dropdown multi-select | - | All selected | Cho phép chọn nhiều mốc thời gian:
• Next 7 days
• Next 1 month
• Next 3 months
• Next 6 months
• Clear: Bỏ chọn tất cả → chọn lại
**Chọn range nào → Table chỉ hiển thị cột tương ứng** |
| **All products** | Dropdown multi-select | - | All products | Cho phép filter theo products/variants:
• Multi-select ở cấp độ variant
• Hiển thị product có subscription |

## 3. Tabs

| **Item** | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả** |
| --- | --- | --- | --- | --- |
| **All** | Tab | - | Selected | Hiển thị tất cả subscription products |
| **Restock alert (n)** | Tab | - | - | Hiển thị products có warning trong timeframe đang chọn

**Chỉ filter theo timeframe đã chọn ở Forecast range** |

## 4. Data Table

### 4.1. Forecast Logic

| **Item** | **Mô tả** |
| --- | --- |
| **Cách tính forecast** | Dựa trên tất cả upcoming orders từ active subscriptions + quantity của từng order trong timeframe tương ứng |
| **Data source** | Current inventory lấy từ Shopify inventory |

### 4.2. Table Columns

| **Column** | **Data Type** | **Sortable** | **Mặc định** | **Mô tả** |  |
| --- | --- | --- | --- | --- | --- |
| **Product** | Text + Image | Yes | - | Hiển thị:
• Product image (thumbnail)
• Product name
• Variant name (nếu có) |  |
| **SKU** | Text | No | - | Mã SKU của product/variant |  |
| **Current inventory** | Text | No | - | Số lượng inventory hiện tại (từ Shopify)
Format: "X in stock"
**Nếu = 0: Hiển thị "0 in stock" màu đỏ** |  |
| **Next 7 days** | Number | No | - | Số lượng dự báo cần trong 7 ngày tới |  |
| **Next 1 month** | Number | No | - | Số lượng dự báo cần trong 1 tháng tới |  |
| **Next 3 months** | Number | No | - | Số lượng dự báo cần trong 3 tháng tới |  |
| **Next 6 months** | Number | No | - | Số lượng dự báo cần trong 6 tháng tới |  |

### 4.3. Warning Display

| **Item** | **Mô tả** | Note |
| --- | --- | --- |
| **Điều kiện hiển thị** | Khi current inventory < forecasted quantity |  |
| **Icon** | Warning icon  warnning (⚠️) hiển thị bên cạnh số forecast |  |
| **Tooltip Type 1** | "You'll need {X} units to fulfill subscription orders in the {timeframe}." | Chỉ show khi hover với stock không bị cảnh báo |
| **Tooltip Type 2** | "You'll need {X} units to fulfill subscription orders in the {timeframe}.
Current stock may not be enough to meet this forecasted demand. Consider restocking soon." | Chỉ show khi hover với stock  bị cảnh báo |

## 5. Sort Options

| **Sort by** | **Mô tả** | Note |
| --- | --- | --- |
| **Date created** | Sắp xếp theo ngày tạo product |  |
| **Date updated** | Sắp xếp theo ngày cập nhật product |  |
| **Product title** | Sắp xếp theo tên product (A-Z hoặc Z-A) |  |

## 6. Pagination

| **Item** | **Mô tả** | Note |
| --- | --- | --- |
| **Page indicator** | "Page X/Y" - X là page hiện tại, Y là tổng số page |  |
| **Previous/Next** | Buttons điều hướng giữa các page |  |
| **Items per page** | Dropdown chọn số items/page: 10 (mặc định), 20, 50, 100 |  |

## 7. Search

| **Item** | **Mô tả** |
| --- | --- |
| **Search field** | Cho phép search theo product name và SKU |
| **Placeholder** | "Search by product name or SKU" |

# G. Validation Rules

| **Rule** | **Mô tả** |
| --- | --- |
| **Forecast range required** | Phải chọn ít nhất 1 timeframe để hiển thị data |
| **Products filter** | Chỉ hiển thị subscription products (products có gắn plan) |
| **Warning threshold** | Warning icon chỉ hiển thị khi current inventory < forecasted quantity |

# H. Edge Cases

| **Case** | **Handling** |
| --- | --- |
| **No subscription products** | Hiển thị empty state (design TBD) |
| **No upcoming orders** | Forecast = 0 cho tất cả timeframes |
| **Product không có inventory tracking** | Hiển thị "Not tracked" ở cột Current inventory |
| **Variant bị delete** | Không hiển thị trong table (chỉ show active variants) |

# I. UI States

| **State** | **Mô tả** |
| --- | --- |
| **Loading** | Hiển thị skeleton/spinner khi đang load data |
| **Empty state** | Khi không có subscription products (design TBD) |
| **Error state** | Khi không load được data, hiển thị error message + Reload button |
| **No results** | Khi search/filter không có kết quả |

# J. Dependencies

- Shopify Inventory API - để lấy current inventory
- Subscription Orders data - để tính forecast
- Products/Variants data - để hiển thị product info

# K. Acceptance Criteria

1. Merchant có thể xem được forecast cho tất cả subscription products
2. Forecast range filter hoạt động đúng - chọn range nào thì chỉ hiển thị cột đó
3. Products filter cho phép multi-select ở cấp độ variant
4. Warning icon hiển thị khi current inventory < forecasted quantity
5. Tooltip hiển thị đúng 2 loại message theo mockup
6. Tab Restock alert chỉ filter products có warning trong timeframe đang chọn
7. Sort và pagination hoạt động đúng
8. Export data xuất file thành công
9. Reload data cập nhật lại dữ liệu mới nhất

# L. Open Questions

1. Export data format? (CSV, Excel, ...)
2. Empty state design?
3. Mặc định forecast range chọn sẵn những options nào?
4. Items per page options: 10, 20, 50, 100 có đúng không?