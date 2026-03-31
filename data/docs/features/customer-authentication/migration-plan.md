# Kế hoạch Migrate sang Customer Account API

## Tổng quan

**Mục tiêu:** Thay thế hoàn toàn hệ thống Email + OTP bằng Shopify Customer Account API (OAuth 2.0 + PKCE).

**Scope:** Chỉ scripttag customer portal (không bao gồm new customer account UI extension)

**Token Storage:** httpOnly cookie (secure)

**Đặc biệt:** Giữ logic để merchant có thể view customer portal từ admin

---

## Luồng mới sau khi migrate

```
┌─────────────────────────────────────────────────────────────────┐
│                    CUSTOMER PORTAL (Scripttag)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐                    │
│  │ Customer Access │    │ Merchant View   │                    │
│  │ (Storefront)    │    │ (Admin Preview) │                    │
│  └────────┬────────┘    └────────┬────────┘                    │
│           │                      │                              │
│           ▼                      ▼                              │
│  ┌─────────────────┐    ┌─────────────────┐                    │
│  │ Customer Account│    │ Admin Token +   │                    │
│  │ API OAuth 2.0   │    │ Customer ID     │                    │
│  │ + PKCE          │    │ (impersonation) │                    │
│  └────────┬────────┘    └────────┬────────┘                    │
│           │                      │                              │
│           ▼                      ▼                              │
│  ┌─────────────────────────────────────────┐                   │
│  │     Authenticated Customer Portal       │                   │
│  └─────────────────────────────────────────┘                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Backend - Customer Account API Routes

### 1.1 Thêm Database Collections

**Collection: codeVerifiers** (cho PKCE flow)
```javascript
{
  id: string,
  state: string,        // unique key
  verifier: string,     // code_verifier
  shopId: string,
  createdAt: timestamp,
  expiresAt: timestamp  // 15 phút
}
```

**Collection: customerAccountSessions** (thay thế customerAccessToken cũ)
```javascript
{
  id: string,
  shopId: string,
  customerId: string,
  accessToken: string,  // Customer Account API token
  refreshToken: string,
  expiresAt: timestamp,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**Files cần tạo:**
- `packages/functions/src/repositories/codeVerifiersRepository.js` - **Tạo mới**
- `packages/functions/src/repositories/customerAccountSessionsRepository.js` - **Tạo mới**

### 1.2 Tạo Controller mới

**File:** `packages/functions/src/controllers/clientApi/customerAccountAuthController.js` - **Tạo mới**

```javascript
// GET /customer-account-api/auth
// - Fetch OpenID configuration từ shop
// - Generate PKCE params (code_verifier, code_challenge, state)
// - Lưu code_verifier vào DB
// - Redirect đến Shopify authorization_endpoint

// GET /customer-account-api/callback
// - Validate state parameter
// - Lấy code_verifier từ DB
// - Exchange authorization code + code_verifier → access_token
// - Lưu access_token vào DB
// - Set httpOnly cookie với session ID
// - Redirect về customer portal

// POST /customer-account-api/verify
// - Verify session từ cookie
// - Trả về customer data

// POST /customer-account-api/logout
// - Clear session từ DB
// - Clear cookie
```

### 1.3 Update Routes

**File:** `packages/functions/src/routes/clientApi.js`

```javascript
// Thêm routes mới
router.get('/customer-account-api/auth', customerAccountAuthController.initiateAuth);
router.get('/customer-account-api/callback', customerAccountAuthController.handleCallback);
router.post('/customer-account-api/verify', customerAccountAuthController.verifySession);
router.post('/customer-account-api/logout', customerAccountAuthController.logout);

// Giữ routes cũ cho backward compatibility trong thời gian chuyển đổi
// (có thể remove sau khi migrate xong)
```

### 1.4 Update Middleware

**File:** `packages/functions/src/middleware/clientApiMiddleware.js`

```javascript
// Thêm logic để detect Customer Account session từ cookie
// Priority:
// 1. Customer Account session (cookie)
// 2. Merchant impersonation (admin token + customerId)
// 3. Legacy JWT (backward compatibility - sẽ remove sau)
```

### 1.5 Merchant View Logic

Giữ nguyên logic cho merchant view customer portal:

**File:** `packages/functions/src/controllers/clientApi/authController.js`

```javascript
// Giữ endpoint: GET /get-auth-data (App Proxy)
// - Verify admin session
// - Cho phép merchant view customer portal với customerId được chỉ định
```

---

## Phase 2: Frontend - Scripttag Updates

### 2.1 Update Login Flow

**File:** `packages/scripttag/src/customerPortal/managers/CustomerPortalManager.js`

Thay đổi logic:
```javascript
// Cũ:
// 1. Check isLoginShopify() → HMAC auth
// 2. Check isLoginCustomer() → JWT auth
// 3. Hiện form Email + OTP

// Mới:
// 1. Check session cookie → Customer Account API auth
// 2. Check merchant view mode → Admin impersonation
// 3. Redirect đến /customer-account-api/auth (Shopify login)
```

### 2.2 Remove OTP Flow

**Files cần xóa/đơn giản hóa:**
- `packages/scripttag/src/customerPortal/pages/Login/Step1.js` - Đơn giản hóa, chỉ hiện loading + redirect
- `packages/scripttag/src/customerPortal/pages/Login/Step2.js` - **Có thể xóa**
- `packages/scripttag/src/customerPortal/pages/Login/Step3.js` - **Có thể xóa**

### 2.3 Update Auth Helpers

**File:** `packages/scripttag/src/customerPortal/helper/checkLogin.js`

```javascript
// Cũ:
export const isLoginShopify = () => window.AVADA_SUBSCRIPTION.customer.id;
export const isLoginCustomer = () => getLocalStorage(KEY_ACCESS_TOKEN);

// Mới:
export const isAuthenticated = async () => {
  // Call API verify session từ cookie
  const resp = await fetchPublicApi('/customer-account-api/verify', 'POST');
  return resp.success;
};

export const isMerchantView = () => {
  // Check nếu đang ở merchant preview mode
  return window.AVADA_SUBSCRIPTION.merchantView === true;
};
```

### 2.4 Update Request Helper

**File:** `packages/scripttag/src/subscription/helper/makeRequest.js`

```javascript
// Không cần gửi Authorization header nữa
// Cookie sẽ tự động được gửi với mỗi request
// Chỉ cần đảm bảo credentials: 'include' trong fetch options
```

### 2.5 Handle OAuth Callback

**File:** `packages/scripttag/src/customerPortal/pages/Login/Login.js`

```javascript
// Check URL params cho OAuth callback
// Nếu có ?success=true → Hiện thông báo thành công
// Nếu có ?error=... → Hiện thông báo lỗi
```

---

## Phase 3: Configuration

### 3.1 Update shopify.app.toml

**File:** `shopify.app.toml`

```toml
[access_scopes]
scopes = "...,customer_read_orders,customer_read_customers"

[customer_authentication]
redirect_uris = ["https://subscription.joy.so/clientApi/customer-account-api/callback"]
```

### 3.2 Environment Variables

```env
# Customer Account API
SESSION_SECRET=your-secure-session-secret-for-cookies
CUSTOMER_ACCOUNT_COOKIE_NAME=__joy_subscription_session
```

---

## Phase 4: Cleanup Legacy Code

### 4.1 Code có thể xóa sau khi migrate xong

| File | Phần xóa |
|------|----------|
| `authController.js` | `login()`, `verifyOtp()`, `refreshToken()` functions |
| `authService.js` | `sendMailOtp()`, `generateAccessToken()`, `generateRefreshToken()` |
| `verificationsRepository.js` | OTP verification functions |
| `Login/Step2.js` | Toàn bộ file |
| `Login/Step3.js` | Toàn bộ file |

### 4.2 Giữ lại

| File | Lý do |
|------|-------|
| `getAuthData()` trong authController | Cho merchant view |
| `loginShopify()` trong authController | Backward compatibility với Shopify HMAC flow |

---

## Files cần thay đổi (theo thứ tự)

### Priority 1 - Backend Core (Tạo mới)
| File | Thay đổi |
|------|----------|
| `packages/functions/src/repositories/codeVerifiersRepository.js` | **Tạo mới** - CRUD cho code verifiers |
| `packages/functions/src/repositories/customerAccountSessionsRepository.js` | **Tạo mới** - CRUD cho sessions |
| `packages/functions/src/controllers/clientApi/customerAccountAuthController.js` | **Tạo mới** - OAuth flow handlers |

### Priority 2 - Backend Integration
| File | Thay đổi |
|------|----------|
| `packages/functions/src/routes/clientApi.js` | Thêm routes mới |
| `packages/functions/src/middleware/clientApiMiddleware.js` | Update để support cookie-based auth |

### Priority 3 - Frontend Core
| File | Thay đổi |
|------|----------|
| `packages/scripttag/src/customerPortal/managers/CustomerPortalManager.js` | Update login flow |
| `packages/scripttag/src/customerPortal/helper/checkLogin.js` | Update auth check functions |
| `packages/scripttag/src/subscription/helper/makeRequest.js` | Update để dùng credentials: 'include' |

### Priority 4 - Frontend Cleanup
| File | Thay đổi |
|------|----------|
| `packages/scripttag/src/customerPortal/pages/Login/Login.js` | Đơn giản hóa, chỉ hiện loading/redirect |
| `packages/scripttag/src/customerPortal/pages/Login/Step1.js` | Có thể xóa hoặc đơn giản hóa |

### Priority 5 - Configuration
| File | Thay đổi |
|------|----------|
| `shopify.app.toml` | Thêm `[customer_authentication]` |

---

## Verification & Testing

### Test Cases

1. **Customer Login Flow:**
   - Truy cập customer portal → Redirect đến Shopify login → Callback → Authenticated → Hiện subscriptions

2. **Merchant View:**
   - Merchant từ admin click "View as customer" → Portal hiển thị đúng data của customer đó

3. **Session Expiration:**
   - Token hết hạn → Redirect về Shopify login

4. **Logout:**
   - Click logout → Clear session → Redirect về home

### Manual Testing Steps

1. Setup ngrok tunnel cho local development
2. Update `shopify.app.toml` với ngrok URL
3. Deploy functions lên staging
4. Test login flow end-to-end
5. Verify merchant view vẫn hoạt động
6. Test token expiration và re-login

---

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Cookie không được set đúng | Đảm bảo SameSite=Lax, Secure=true, domain đúng |
| CORS issues với cookie | Cấu hình CORS allow credentials |
| Merchant view bị break | Test kỹ merchant impersonation flow |
| Token expiration không handle đúng | Implement refresh token logic hoặc redirect về login |

---

## Tóm tắt thay đổi chính

1. **Thay thế Email + OTP** bằng Customer Account API OAuth 2.0 + PKCE
2. **Dùng httpOnly cookie** thay vì localStorage cho session
3. **Giữ merchant view** logic để admin có thể preview customer portal
4. **Xóa code legacy** sau khi migrate xong (OTP sending, JWT generation)
