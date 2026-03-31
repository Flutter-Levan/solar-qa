# Country Availability

Country Availability

Product Requirements Document

# HISTORY

| **Ngày hiệu lực** | **Nội dung thay đổi** | **A/M/D** | **Mô tả thay đổi** | **Phiên bản** |
| --- | --- | --- | --- | --- |
| DD/MM/2025 | N/A | A | Thêm mới | 1.0 |

# A. Context

Là merchant, tôi muốn giới hạn widget subscription chỉ hiển thị ở một số quốc gia nhất định, để kiểm soát việc bán subscription theo khu vực địa lý phù hợp với chiến lược kinh doanh và khả năng fulfillment của store.

# B. Business Solutions

Cung cấp tính năng Country Availability cho phép merchant chọn các quốc gia mà widget subscription sẽ hiển thị. Hệ thống sử dụng IP address của customer để xác định quốc gia và ẩn/hiện widget tương ứng. Tính năng này chỉ khả dụng cho plan Advanced trở lên.

# C. Product Solutions

- Cho phép merchant chọn countries/regions để hiển thị widget
- Sử dụng IP address để detect country của customer
- Ẩn hoàn toàn widget khi customer ở country không được chọn
- Lock tính năng cho Free/Starter plan

# D. Actor

**Merchant** - Người quản lý store, cần control widget hiển thị theo khu vực.

**Customer** - Người mua hàng, sẽ thấy hoặc không thấy widget tùy thuộc vào quốc gia của họ.

# E. Workflow

### Merchant Flow:

Merchant truy cập Widget tab → Scroll đến section "Country availability" → Click "Select" → Chọn countries/regions trong modal → Click "Select" để save → Setting được apply cho tất cả subscription products

### Customer Flow:

Customer truy cập product page → Hệ thống detect IP → Nếu country nằm trong danh sách được chọn: Hiển thị widget → Nếu không: Ẩn widget hoàn toàn

# F. Plan Availability

| **Plan** | **Access** | **Behavior** |
| --- | --- | --- |
| **Free** | Locked | • Button "Select" disabled
• Hiển thị badge "Advanced plan"
• Widget hiển thị ở tất cả countries |
| **Starter** | Locked | • Button "Select" disabled
• Hiển thị badge "Advanced plan"
• Widget hiển thị ở tất cả countries |
| **Advanced** | Unlocked | • Full access to feature
• Có thể chọn countries/regions |

# G. Description

## 1. Section Country Availability

**Location:** Joy Subscriptions → Widget → Section "Country availability"

| **Item** | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả** |
| --- | --- | --- | --- | --- |
| **Section Title** | Text | - | - | "Country availability" |
| **Section Subtitle** | Text | - | - | "Select countries where you want to offer Subscription" |
| **Globe Icon** | Icon | - | - | Icon globe bên trái của selection box |
| **Selection Box** | Container | - | - | Hiển thị trạng thái selection hiện tại:
• Chưa chọn: "Widget will be available to all countries if there are no countries selected"
• Đã chọn: "X countries selected" + list preview (vd: "Australia, Austria, Belgiu, 233 more") |
| **Select/Edit Button** | Button | - | - | • Chưa chọn countries: "Select"
• Đã chọn countries: "Edit"
• Click → Mở modal "Select countries"
• Disabled nếu plan < Advanced |
| **Plan Badge** | Badge | - | - | "This feature is available with our Advanced plan."
**Chỉ hiển thị khi plan < Advanced** |
| **Info Banner** | Banner | - | - | "The IP address of your customers will be used to determine their country."
• Icon (i) info bên trái
• Icon X bên phải để dismiss
**• Sau khi dismiss không hiển thị lại** |

## 2. Modal Select Countries

| **Item** | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả** |
| --- | --- | --- | --- | --- |
| **Modal Title** | Text | - | - | "Select countries" |
| **Close Icon** | Icon Button | - | - | Icon X góc phải → Click đóng modal (không save) |
| **Section Label** | Text | - | - | "Countries/regions" |
| **Selection Counter** | Text | - | - | "X of Y selected"
X = số countries đã chọn
Y = tổng số countries (237) |
| **Search Bar** | Input | - | - | Placeholder: "Search countries and regions"
**Tìm kiếm theo cả country name và region name** |
| **Region List** | List | - | All selected | Danh sách regions:
• Africa (62 countries)
• Asia (48 countries)
• Europe (52 countries)
• North America (38 countries)
• Oceania (22 countries)
• South America (15 countries) |
| **Region Item** | Row | - | - | • Checkbox
• Region name
• Counter: X/Y (selected/total)
• Expand/Collapse icon (arrow) |
| **Country Item** | Row | - | - | • Checkbox
• Country name
Hiển thị khi expand region |
| **Cancel Button** | Button | - | - | Click → Đóng modal, không lưu thay đổi |
| **Select Button** | Button | - | - | Click → Lưu selection, đóng modal
**Apply cho tất cả subscription products** |

## 3. Checkbox Logic

| **Action** | **Behavior** |
| --- | --- |
| **Check region** | Tất cả countries trong region đó được check |
| **Uncheck region** | Tất cả countries trong region đó được uncheck |
| **Check một số countries** | Region checkbox hiển thị indeterminate state (partially checked) |
| **Check tất cả countries trong region** | Region checkbox tự động checked |
| **Uncheck tất cả countries trong region** | Region checkbox tự động unchecked |

## 4. Widget Display Logic

| **Condition** | **Widget Behavior** |
| --- | --- |
| **All countries selected (default)** | Widget hiển thị cho tất cả customers |
| **Customer IP ở country được chọn** | Widget hiển thị bình thường |
| **Customer IP ở country KHÔNG được chọn** | Widget ẩn hoàn toàn (không hiển thị gì) |
| **Không detect được IP/country** | Widget hiển thị (fallback to show) |

# H. Validation Rules

| **Rule** | **Mô tả** |
| --- | --- |
| **Plan requirement** | Tính năng chỉ khả dụng cho Advanced plan trở lên |
| **Default selection** | Mặc định chọn tất cả countries  |
| **Minimum selection** | Phải chọn ít nhất 1 country để save |
| **Apply scope** | Setting apply cho tất cả subscription products trong store |

# I. Edge Cases

| **Case** | **Handling** |
| --- | --- |
| **Merchant downgrade từ Advanced → Starter** | Setting được giữ nguyên nhưng không thể edit. Widget vẫn hoạt động theo setting cũ. |
| **VPN/Proxy** | Hệ thống detect theo IP hiện tại của customer (có thể bị ảnh hưởng bởi VPN) |
| **IP detection fail** | Fallback: Hiển thị widget (không block customer) |
| **Search no results** | Hiển thị empty state "No countries found" |
| **Uncheck all countries** | Button Select disabled hoặc hiển thị warning "Select at least 1 country" |

# J. UI States

| **State** | **Mô tả** |
| --- | --- |
|  |  |
|  |  |
|  |  |
|  |  |
|  |  |
|  |  |
|  |  |