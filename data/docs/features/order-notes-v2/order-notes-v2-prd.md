# Order Notes

Order Notes for Upcoming Order

Product Requirements Document

# HISTORY

| **Ngày hiệu lực** | **Nội dung thay đổi**                     | **A/M/D** | **Mô tả thay đổi**                                                                                                               | **Phiên bản** |
| ----------------- | ----------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| DD/MM/2025        | N/A                                       | A         | Thêm mới                                                                                                                         | 1.0           |
| 16/03/2026        | Signup note, Apply to all upcoming orders | M         | Cập nhật logic note cho subscription: signup note default cho all recurring, thêm option "Apply to all upcoming orders" khi edit | 2.0           |

# A. Context

Là customer, tôi muốn thêm ghi chú vào upcoming order để thông báo cho merchant các yêu cầu đặc biệt về giao hàng hoặc sản phẩm. Là merchant, tôi muốn xem và quản lý các ghi chú từ customer để đảm bảo fulfill order đúng theo yêu cầu.

# B. Business Solutions

Cung cấp tính năng Order Notes cho phép customer và merchant thêm/chỉnh sửa ghi chú cho upcoming orders. Notes được đồng bộ giữa Customer Portal và Admin, và tự động thêm vào Shopify Order khi order được charge.

# C. Product Solutions

- Customer thêm/edit note tại Customer Portal
- Merchant xem/edit note tại Admin (Subscription Detail & Upcoming Order Detail)
- Sync note giữa Customer Portal và Admin
- Tự động thêm note vào Shopify Order khi charge

# D. Actor

**Customer** - Người mua hàng, có thể thêm/edit note cho upcoming order của mình tại Customer Portal.

**Merchant** - Người quản lý store, có thể xem/edit note tại Admin app.

# E. Workflow

### Customer Flow:

Customer truy cập Customer Portal → Vào Upcoming Order Detail → Click "+" để thêm note → Nhập note → Save → Note được sync về Admin

### Merchant Flow:

Merchant truy cập Admin → Subscriptions → Subscription Detail (xem note của upcoming order gần nhất) → Click "View order" → Upcoming Order Detail → Edit note nếu cần

### Charge Flow:

Upcoming order đến thời điểm charge → App tạo Shopify Order → Note được thêm vào Order note của Shopify Order → Merchant export order có thông tin note

# F. Description

## 1. Admin - Subscription Detail

**Location:** Joy Subscriptions → Subscriptions → Subscription Detail → Section "Notes" (sidebar phải)

| **Item**          | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả**                               |
| ----------------- | ------------- | ------------ | ------------ | --------------------------------------- |
| **Section Title** | Text          | -            | -            | "Notes"                                 |
| **Order ID**      | Text + Badge  | -            | -            | Hiển thị ID của upcoming order gần nhất |

Format: #JOY1000-1
Badge bên cạnh hiển thị status: Queued |
| **Icon** | Icon Button | - | - | Icon bên cạnh Order ID |
| **Note Content** | Text | - | - | Hiển thị nội dung note của upcoming order gần nhất
Nếu chưa có note:placeholder No notes from customer” |
| **View order** | Button | - | - | Click → Redirect đến Upcoming Order Detail page |

## 2. Admin - Upcoming Order Detail

**Location:** Joy Subscriptions → Orders → Order Detail (Joy charge ID: #JOY1000-1)

| **Item**                                   | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả**                                          |
| ------------------------------------------ | ------------- | ------------ | ------------ | -------------------------------------------------- |
| **Section Title**                          | Text          | -            | -            | "Notes"                                            |
| **Edit Icon**                              | Icon Button   | -            | -            | Icon bút chì (pencil) → Click mở modal "Add notes" |
| **Note Content**                           | Text          | -            | -            | Hiển thị nội dung note                             |
| Nếu chưa có note: "No notes from customer" |

### 2.1. Modal Add Notes (Admin)

| **Item**                         | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả**                                                                                |
| -------------------------------- | ------------- | ------------ | ------------ | ---------------------------------------------------------------------------------------- |
| **Modal Title**                  | Text          | -            | -            | "Add notes"                                                                              |
| **Close Icon**                   | Icon Button   | -            | -            | Icon X góc phải → Click đóng modal (không save)                                          |
| **Textarea**                     | Textarea      | Không        | Empty        | Cho phép nhập note. Character limit: 5000. Hiển thị counter: 0/5000                      |
| **Apply to all upcoming orders** | Checkbox      | Không        | Unchecked    | Check → note áp dụng cho tất cả upcoming orders. Uncheck → chỉ order này                 |
| **Helper Text**                  | Text          | -            | -            | "This note is visible to customer on order details page in customer portal"              |
| **Cancel Button**                | Button        | -            | -            | Click → Đóng modal, không lưu thay đổi                                                   |
| **Save Button**                  | Button        | -            | -            | Click → Lưu note, đóng modal. Note được sync sang Customer Portal → Hiển thị Toast alert |

## 3. Customer Portal - Upcoming Order Detail

![image.png](Order%20Notes/image.png)

**Location:** Customer Portal → Orders → Charge ID: 1001-1

| **Item**                                      | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả**                                             |
| --------------------------------------------- | ------------- | ------------ | ------------ | ----------------------------------------------------- |
| **Section Title**                             | Text          | -            | -            | "Notes"                                               |
| **Add Button**                                | Icon Button   | -            | -            | Icon "+" → Click mở modal "Notes"                     |
| Hiển thị khi chưa có note                     |
| **Placeholder**                               | Text          | -            | -            | "Add notes to your order" (hiển thị khi chưa có note) |
| **Note Content**                              | Text          | -            | -            | Hiển thị nội dung note sau khi đã thêm                |
| **Edit Icon**                                 | Icon Button   | -            | -            | Icon bút chì (pencil)                                 |
| Hiển thị khi đã có note → Click mở modal edit |

### 3.1. Modal Notes (Customer Portal)

| **Item**                         | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả**                                                                |
| -------------------------------- | ------------- | ------------ | ------------ | ------------------------------------------------------------------------ |
| **Modal Title**                  | Text          | -            | -            | "Notes"                                                                  |
| **Close Icon**                   | Icon Button   | -            | -            | Icon X góc phải → Click đóng modal (không save)                          |
| **Textarea**                     | Textarea      | Không        | Empty        | Placeholder: "Add notes to your order". Character limit: 5000            |
| **Apply to all upcoming orders** | Checkbox      | Không        | Unchecked    | Check → note áp dụng cho tất cả upcoming orders. Uncheck → chỉ order này |
| **Close Button**                 | Button        | -            | -            | Click → Đóng modal, không lưu thay đổi                                   |
| **Save Button**                  | Button        | -            | -            | Click → Lưu note, đóng modal. Note được sync về Admin app                |

## 4. Order Note cho Subscription (v2.0)

### 4.1. Signup Note — Default cho tất cả recurring orders

| **Scenario**                            | **Behavior**                                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Subscriber để order note lúc signup** | Note apply cho **tất cả recurring orders** — trở thành default note cho toàn bộ upcoming orders của subscription đó |

### 4.2. Edit Note — Option "Apply to all upcoming orders"

Khi subscriber edit note trong Customer Portal (hoặc merchant edit trong Admin), hiển thị thêm option:

| **Item**                         | **Data Type** | **Bắt buộc** | **Mặc định** | **Mô tả**                                                                                                                                              |
| -------------------------------- | ------------- | ------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Apply to all upcoming orders** | Checkbox      | Không        | Unchecked    | Khi **check**: Note mới áp dụng cho tất cả upcoming orders sau này. Khi **không check**: Chỉ order đang edit được thay đổi, các order khác giữ note cũ |

**Logic chi tiết:**

| **Khi edit note**                        | **Behavior**                                                                  |
| ---------------------------------------- | ----------------------------------------------------------------------------- |
| **Check** "Apply to all upcoming orders" | Note mới áp dụng cho tất cả recurring orders sau (trở thành default note mới) |
| **Không check**                          | Chỉ order đang edit thay đổi, các order khác giữ note cũ                      |

**Flow:**

```
Signup note → Default cho all recurring
 │
 └── Edit note
     ├── ☑ Apply to all upcoming orders → Check: all future orders dùng note mới
     │                                  → Uncheck: chỉ order này
```

### 4.3. Sync Logic

| **Scenario**                | **Behavior**                                                           |
| --------------------------- | ---------------------------------------------------------------------- |
| **Customer add/edit note**  | Note được lưu và sync về Admin app ngay lập tức                        |
| **Merchant add/edit note**  | Note được lưu và hiển thị ở Customer Portal (visible cho customer)     |
| **Signup note (cart page)** | Note từ lúc checkout được capture và apply cho tất cả recurring orders |
| **Upcoming order charge**   | Khi đến thời điểm charge:                                              |

1. App tạo Shopify Order
2. Note được thêm vào Order note của Shopify Order
3. Merchant export order từ Shopify sẽ có thông tin note |

# G. Validation Rules

| **Rule**            | **Mô tả**                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Character limit** | Tối đa 5000 ký tự cho cả Admin và Customer Portal                                                                                                |
| **Note field**      | Chỉ có 1 note field duy nhất cho mỗi upcoming order                                                                                              |
| **Empty note**      | Cho phép save note trống (xóa note)                                                                                                              |
| **Signup note**     | Note từ lúc checkout (cart note) được capture và set làm default note cho tất cả recurring orders của subscription                               |
| **Apply to all**    | Khi check "Apply to all upcoming orders", note mới trở thành default note cho tất cả future orders. Khi không check, chỉ thay đổi order hiện tại |

# H. Edge Cases

| **Case**                                     | **Handling**                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------ |
| **No upcoming orders**                       | Section Notes không hiển thị ở Subscription Detail                                   |
| **Order đã charge**                          | Note không thể edit nữa, chỉ view-only                                               |
| **Note quá dài**                             | Không cho phép nhập quá 5000 ký tự, hiển thị character counter                       |
| **Special characters**                       | Cho phép nhập special characters, emoji                                              |
| **Signup note + edit 1 order**               | Signup note vẫn là default cho các order khác, chỉ order được edit mới có note riêng |
| **Edit note + Apply all → Edit lại 1 order** | Order được edit lại sẽ có note riêng, các order khác giữ note từ lần Apply all trước |
| **Xóa note 1 order (save trống)**            | Order đó không có note, các order khác không bị ảnh hưởng                            |
| **Xóa note + Apply all (save trống)**        | Tất cả upcoming orders sẽ không có note                                              |

# I. UI States

| **State**               | **Mô tả**                                   |
| ----------------------- | ------------------------------------------- |
| **Empty state (Admin)** | "No notes from customer"                    |
| **Empty state (CP)**    | "Add notes to your order" + icon "+"        |
| **Has note**            | Hiển thị note content + icon edit (bút chì) |
| **Saving**              | Button Save disabled + loading indicator    |
| **Save success**        | Modal đóng, note content cập nhật           |
| **Save error**          | Hiển thị error message, giữ modal mở        |

# J. Dependencies

- Subscription module - để lấy thông tin subscription và upcoming orders
- Customer Portal - để hiển thị và cho phép customer thêm note
- Shopify Order API - để thêm note vào order khi charge

# K. Acceptance Criteria

1. Customer có thể thêm note cho upcoming order từ Customer Portal
2. Customer có thể edit note đã tạo
3. Merchant có thể xem note từ customer tại Admin
4. Merchant có thể thêm/edit note từ Admin
5. Note được sync real-time giữa Customer Portal và Admin
6. Character limit 5000 hoạt động đúng ở cả 2 phía
7. Subscription Detail hiển thị note của upcoming order gần nhất
8. Khi upcoming order được charge, note được thêm vào Shopify Order
9. Export order từ Shopify có thông tin note
10. Note từ lúc signup (cart note) được capture và apply cho tất cả recurring orders của subscription
11. Khi edit note, hiển thị checkbox "Apply to all upcoming orders"
12. Check "Apply to all" → note mới áp dụng cho tất cả upcoming orders sau
13. Không check → chỉ order đang edit thay đổi, các order khác giữ note cũ

# L. Open Questions

1. Có cần hiển thị toast/notification sau khi save note thành công?
2. Settings icon ở Subscription Detail dùng để làm gì?
3. Có cần truncate note content khi hiển thị ở Subscription Detail không? (nếu note quá dài)
