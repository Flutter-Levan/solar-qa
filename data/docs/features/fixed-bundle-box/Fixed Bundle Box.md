# Fixed Bundle Box

Product Requirements Document

# HISTORY

| **Ngày hiệu lực** | **Nội dung thay đổi** | **A/M/D** | **Mô tả thay đổi** | **Phiên bản** |
| --- | --- | --- | --- | --- |
| 14/01/2025 | N/A | A | Thêm mới | 1.0 |

# A. Context

Là merchant, tôi muốn tạo một loại subscription box đặc biệt (Fixed Bundle Box) cho phép khách hàng subscribe một product bundle cố định, đồng thời có thể thêm các sản phẩm bổ sung và one-time products vào contract.

# B. Business Solutions

Cung cấp tính năng Fixed Bundle Box cho phép merchant:
- Chọn một fixed bundle product làm sản phẩm chính
- Thiết lập frequency cho subscription
- Thêm các subscription products bổ sung (recurring)
- Thêm one-time products (recurring = 1)
- Quản lý subscription box với summary tổng quan

# C. Product Solutions

- **Step 1**: Chọn fixed bundle product và thiết lập frequency
- **Step 2**: Thêm subscription products bổ sung vào contract
- **Step 3**: Thêm one-time products vào contract
- **Summary Box**: Tổng hợp các sản phẩm đã chọn và cấu hình redirect

# D. Actor

**Merchant** - Người quản lý store, tạo và cấu hình Fixed Bundle Box để bán subscription cho khách hàng.

# E. Workflow

Merchant truy cập Subscription Box page → Create new box → Chọn loại "Fixed Bundle Box" →
**Step 1**: Chọn fixed bundle product và frequency →
**Step 2**: Thêm subscription products (optional) →
**Step 3**: Thêm one-time products (optional) →
Review Summary Box → Lưu và publish

# F. Description

## Step 1: Fixed Bundle Product Selection

### 1.1. Product Selection

| **Item** | **Mô tả** |
| --- | --- |
| **Product Type** | Fixed Bundle Product (parent product có selling plan) |
| **Default State** | Null (chưa chọn product nào) |
| **Filter Logic** | Chỉ hiển thị các fixed bundle products cha đã có selling plan |
| **Frequency Required** | Không bắt buộc cùng frequency với selling plan hiện có |

### 1.2. Frequency Setting

| **Item** | **Mô tả** |
| --- | --- |
| **Display** | Cho phép chọn frequency ngay tại Step 1 khi chọn product |
| **Reference UI** | https://capture.avada.io/i/fhCnP8t82SOH |
| **Options** | Các frequency options theo cấu hình hệ thống |

### 1.3. Layout & Settings

| **Item** | **Mô tả** |
| --- | --- |
| **Text & Alignment** | Giữ nguyên như subscription box cũ |
| **Step Settings** | Không thay đổi so với box cũ |
| **Design Reference** | Chi tiết xem trong design folder |

## Step 2: Additional Subscription Products

### 2.1. Product Selection

| **Item** | **Mô tả** |
| --- | --- |
| **Purpose** | Thêm products vào subscription (tương tự add product vào contract) |
| **Validation** | Không có validation - cho phép add product thoải mái |
| **Product Grouping** | Có thể chia theo categories |

### 2.2. Product Configuration

| **Item** | **Mô tả** |
| --- | --- |
| **Min/Max Setup** | Hỗ trợ thiết lập min/max quantity giống box cũ |
| **Add Product Flow** | Hoạt động tương tự như subscription box cũ |
| **Step Settings** | Giữ nguyên hoạt động như box cũ |

### 2.3. Recurring Type

| **Item** | **Mô tả** |
| --- | --- |
| **Recurring Behavior** | Products ở Step 2 là recurring (không phải one-time) |
| **Frequency** | Follow frequency đã chọn ở Step 1 |

## Step 3: One-Time Products

### 3.1. Product Selection

| **Item** | **Mô tả** |
| --- | --- |
| **Purpose** | Thêm one-time products vào contract (recurring = 1) |
| **Recurring Value** | 1 (chỉ charge một lần) |
| **Validation** | Không có validation - cho phép add product thoải mái |

### 3.2. Product Configuration

| **Item** | **Mô tả** |
| --- | --- |
| **Min/Max Setup** | Hỗ trợ thiết lập min/max quantity giống box cũ |
| **Category Grouping** | Có thể chia theo categories |
| **Add Product Flow** | Hoạt động tương tự như subscription box cũ |
| **Step Settings** | Giữ nguyên hoạt động như box cũ |

### 3.3. One-Time Behavior

| **Item** | **Mô tả** |
| --- | --- |
| **Charge** | Chỉ charge một lần duy nhất |
| **Renewal** | Không tự động renew ở các billing cycles tiếp theo |
| **Use Case** | Welcome gift, trial products, promotional items |

## Summary Box

### 4.1. Overview

| **Item** | **Mô tả** |
| --- | --- |
| **Purpose** | Tổng hợp lại các sản phẩm đã chọn từ Step 1, 2, 3 |
| **Display** | Hiển thị danh sách products với thông tin chi tiết |
| **Functionality** | Hoạt động giống với subscription box cũ |

### 4.2. Key Differences

| **Item** | **Mô tả** |
| --- | --- |
| **Discount Tier** | **Loại bỏ** - Fixed Bundle Box không sử dụng discount tier |
| **Reason** | Loại box này không áp dụng discount dựa trên tier |

### 4.3. Button Redirects To

| **Item** | **Mô tả** |
| --- | --- |
| **Consideration** | Cần xem xét lại vì có stamped products ở Step 2 |
| **Cart Page Option** | Kiểm tra nếu ATC (Add to Cart) work với flow này |
| **Action** | Nếu ATC không work với stamped products → **Bỏ option Cart page** |
| **Alternative Options** | Chỉ giữ lại các redirect options khả thi |

### 4.4. Product Summary Display

| **Item** | **Mô tả** |
| --- | --- |
| **Fixed Bundle** | Hiển thị product chính với frequency |
| **Subscription Products** | List các products từ Step 2 |
| **One-Time Products** | List các products từ Step 3 với label "(One-time)" |
| **Total Price** | Tính tổng giá trị subscription (không bao gồm discount tier) |

# G. Validation Rules

| **Rule** | **Mô tả** |
| --- | --- |
| **Step 1 Required** | Phải chọn fixed bundle product và frequency |
| **Fixed Bundle Filter** | Chỉ cho phép chọn products cha có selling plan |
| **Step 2 Optional** | Không bắt buộc phải thêm subscription products |
| **Step 3 Optional** | Không bắt buộc phải thêm one-time products |
| **No Product Validation** | Step 2 và 3 không có validation về số lượng hay loại product |

# H. Edge Cases

| **Case** | **Handling** |
| --- | --- |
| **Không chọn product Step 1** | Hiển thị error, không cho phép continue |
| **Không chọn frequency** | Hiển thị error, không cho phép continue |
| **Step 2 empty** | OK - Cho phép skip |
| **Step 3 empty** | OK - Cho phép skip |
| **All steps 2,3 empty** | OK - Chỉ có fixed bundle product |
| **Fixed bundle không có selling plan** | Không hiển thị trong product picker |
| **ATC không work với stamped products** | Ẩn option "Cart page" trong Button Redirects To |

# I. UI States

| **State** | **Mô tả** |
| --- | --- |
| **Loading** | Skeleton/spinner khi đang load products |
| **Empty State Step 1** | Placeholder để chọn fixed bundle product |
| **Empty State Step 2** | Empty state với CTA "Add products" |
| **Empty State Step 3** | Empty state với CTA "Add one-time products" |
| **Product Selected** | Hiển thị product card với image, name, price |
| **Summary Collapsed** | Summary box minimized ở sidebar |
| **Summary Expanded** | Summary box hiển thị full details |

# J. Dependencies

- **Shopify Selling Plans API** - Để lấy danh sách fixed bundle products có selling plan
- **Product API** - Để load và filter products
- **Contract API** - Để add products vào subscription contract
- **Subscription Box Module** - Reuse logic từ subscription box cũ
- **Add to Cart Flow** - Để xác định redirect options có khả thi

# K. Acceptance Criteria

1. Step 1 chỉ hiển thị fixed bundle products cha có selling plan
2. Step 1 cho phép chọn frequency ngay khi chọn product
3. Step 1 text, căn lề, settings giữ nguyên như box cũ
4. Step 2 cho phép add products không có validation
5. Step 2 hỗ trợ category grouping và min/max setup
6. Step 3 cho phép add one-time products (recurring = 1)
7. Step 3 hỗ trợ category grouping và min/max setup
8. Summary Box hiển thị tất cả products từ Step 1, 2, 3
9. Summary Box không có discount tier section
10. Button Redirects To bỏ option "Cart page" nếu ATC không work với stamped products
11. Có thể save và publish Fixed Bundle Box thành công
12. One-time products chỉ charge một lần duy nhất

# L. Open Questions

1. Có cần validation về số lượng tối thiểu products ở Step 2, 3 không?
2. Nếu merchant không add products ở Step 2, 3 - có hiển thị warning không?
3. Có giới hạn số lượng products có thể add ở mỗi step không?
4. Logic stamped products ở Step 2 ảnh hưởng như thế nào đến ATC flow?
5. Có cần test ATC với từng redirect option hay chỉ disable Cart page?
6. One-time products có tự động remove khỏi contract sau lần charge đầu tiên không?
7. Nếu customer pause/skip subscription, one-time products có bị ảnh hưởng không?
