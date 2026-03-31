# Plan: Order Notes v2

## Overview

Nâng cấp tính năng Order Notes từ v1 lên v2 với 3 thay đổi chính:

1. **Signup Note Capture** — Khi customer tạo subscription có cart note, lưu note đó làm `defaultNote` cho tất cả recurring orders của subscription.
2. **"Apply to all upcoming orders" checkbox** — Khi edit note (Admin hoặc Customer Portal), nếu chọn checkbox thì note mới áp dụng cho tất cả upcoming orders từ order hiện tại trở đi VÀ set làm `defaultNote` trên subscription document.
3. **Backend logic cho "Apply all"** — Batch update note cho tất cả upcoming unbilled orders từ cycleIndex hiện tại trở đi; khi sync upcoming orders mới thì dùng `defaultNote`.

## Complexity: M

7–10 tasks, thay đổi backend + 2 frontend layers (Admin + Customer Portal).

## Core Logic (Priority 1)

Backend: lưu `defaultNote` trên subscriptionContract document và batch update note trên orders.

## Minimal UI (Priority 2)

Thêm checkbox "Apply to all upcoming orders" vào modal note hiện có ở cả Admin và Customer Portal. Không cần tạo component mới.

## Polish Later (Priority 3)

- i18n cho các ngôn ngữ ngoài en/origin
- Truncate note dài trong Subscription Detail
- Animation loading state riêng cho "apply all"

---

## Research Findings

### Existing Patterns Found

| File | Vai trò |
|------|---------|
| `packages/functions/src/const/subscription/billingCycle/billingCycleAction.js` | Chứa `ADD_NOTE_TO_ORDER_ACTION` |
| `packages/functions/src/services/subscription/subscriptionService.js` hàm `handleCycleAction` (dòng 381) | Switch-case xử lý ADD_NOTE, cần mở rộng thêm `appliedToAll` logic |
| `packages/functions/src/repositories/subscriptionContractRepository.js` | `updateSubscriptionByContractId` — dùng để lưu `defaultNote` |
| `packages/functions/src/repositories/orderRepository.js` hàm `getUpcomingOrdersByContractId` (dòng 1266) | Lấy danh sách upcoming orders, dùng để batch update |
| `packages/functions/src/controllers/apiHookV1/subscriptionController.js` hàm `handleSubscriptionContractCreate` (dòng 200) | Webhook CREATE — nơi thêm logic capture signup note |
| `packages/functions/src/services/shopify/graphqlService.js` hàm `getSubscriptionContractById` (dòng 1179) | GraphQL query `originOrder` — cần thêm field `note` |
| `packages/assets/src/hooks/modal/useAddNoteModal.js` | Admin modal — cần thêm checkbox |
| `packages/assets/src/components/molecules/NoteCard/NoteCard.js` | Admin NoteCard component |
| `packages/scripttag/src/customerPortal/hooks/useAddNoteModal.js` | Customer Portal modal — cần thêm checkbox |
| `packages/scripttag/src/customerPortal/components/NoteCard/NoteCard.js` | Customer Portal NoteCard component |
| `packages/functions/src/services/subscription/subscriptionService.js` hàm `syncUpcomingOrders` / `syncManualUpcomingOrders` | Khi tạo upcoming orders mới, cần apply `defaultNote` |
| `packages/functions/src/const/defaultTranslations.js` (dòng 519, 566, 993, 1094) | i18n keys cho noteCard |
| `packages/assets/src/locale/translations/origin.json` (dòng 226) | Admin i18n NoteCard keys |

### Shopify API Strategy

Không cần Shopify API mới cho các thay đổi này. Signup note lấy từ `originOrder.note` trong Admin GraphQL API (đã có GraphQL query `subscriptionContractById`, chỉ cần thêm field `note` vào `originOrder` query).

```graphql
originOrder {
  id
  note        # <-- thêm field này
  createdAt
  name
  customAttributes { key value }
  ...
}
```

### Volume Analysis

- Batch update upcoming orders: mỗi subscription có ~10 upcoming orders (cycleToSync = 10).
- Firestore batch write dưới 500 documents — dùng `Promise.all` trực tiếp, không cần bulk operations.

---

## Implementation Steps

### Phase 1: Backend (Core Logic)

#### 1.1 GraphQL Query — Thêm `note` vào `originOrder`

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/functions/src/services/shopify/graphqlService.js` | Thêm field `note` vào object `originOrder { }` trong query `subscriptionContractById` (khoảng dòng 1208–1220) |

**Chi tiết:** Tìm block:
```
originOrder {
  id
  createdAt
  name
  customAttributes {
```
Thêm `note` vào sau `id`:
```
originOrder {
  id
  note
  createdAt
  ...
```

#### 1.2 Repository — Thêm hàm batch update notes

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/functions/src/repositories/orderRepository.js` | Thêm function `updateUpcomingOrdersNoteFromIndex` |

**Thêm hàm mới vào cuối file:**
```javascript
/**
 * Batch update note for all upcoming (unbilled) orders from cycleIndex onwards
 * @param {string} shopId
 * @param {number} subscriptionContractId
 * @param {number} fromCycleIndex
 * @param {string} note
 * @returns {Promise<void>}
 */
export async function updateUpcomingOrdersNoteFromIndex({
  shopId,
  subscriptionContractId,
  fromCycleIndex,
  note
}) {
  const docs = await getCommonQuery({shopId, subscriptionContractId})
    .where('billingAttemptExpectedDate', '>', new Date())
    .where('cycleIndex', '>=', fromCycleIndex)
    .get();
  if (docs.empty) return;
  await Promise.all(
    docs.docs.map(doc => doc.ref.update({note, updatedAt: new Date()}))
  );
}
```

**Lưu ý:** Cần composite Firestore index cho query `billingAttemptExpectedDate > now AND cycleIndex >= X`. Xem phần Firestore Indexes bên dưới.

#### 1.3 Service — Mở rộng `handleCycleAction` cho `ADD_NOTE_TO_ORDER_ACTION`

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/functions/src/services/subscription/subscriptionService.js` | Cập nhật case `ADD_NOTE_TO_ORDER_ACTION` trong `handleCycleAction` (dòng 394–401) |

**Import thêm:**
```javascript
import {updateUpcomingOrdersNoteFromIndex} from '../repositories/orderRepository';
import {updateSubscriptionByContractId} from '../repositories/subscriptionContractRepository';
```
(Kiểm tra xem `updateSubscriptionByContractId` đã được import chưa — nếu rồi thì bỏ qua)

**Cập nhật case (dòng 394–401):**
```javascript
case ADD_NOTE_TO_ORDER_ACTION: {
  const {note, appliedToAll} = restData;
  const jobs = [
    updateSubscriptionOrderByCycleIndex({
      cycleIndex,
      shopId: shop.id,
      subscriptionContractId: contractId,
      updatedData: {note}
    })
  ];
  if (appliedToAll) {
    jobs.push(
      updateUpcomingOrdersNoteFromIndex({
        shopId: shop.id,
        subscriptionContractId: parseInt(contractId),
        fromCycleIndex: cycleIndex,
        note
      }),
      updateSubscriptionByContractId(contractId, {defaultNote: note})
    );
  }
  await Promise.all(jobs);
  break;
}
```

**Giải thích logic:**
- `updateSubscriptionOrderByCycleIndex` cập nhật đúng order hiện tại (luôn chạy).
- Nếu `appliedToAll = true`: batch update tất cả upcoming orders từ `cycleIndex` trở đi VÀ lưu `defaultNote` lên subscription document.
- Dùng `Promise.all` để chạy song song.

#### 1.4 Service — Apply `defaultNote` khi sync upcoming orders

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/functions/src/services/subscription/subscriptionService.js` | Cập nhật `syncUpcomingOrders` (dòng 1149) và `syncManualUpcomingOrders` (dòng 1201) |

**Trong `syncUpcomingOrders`:**

Thêm `defaultNote` vào `contractData` destructuring (dòng 1157 hiện tại):
```javascript
const {status, defaultNote} = contractData;
```

Khi map orders (dòng 1183–1189), thêm `note: defaultNote || ''`:
```javascript
orders: orders.map((x, index) => ({
  ...x,
  cycleIndex: lastHistoryOrderCycleIndex + index + 1,
  status: ORDER_STATUS_BILLING_UNBILLED,
  billingAttempts: [],
  errorCode: '',
  note: defaultNote || ''   // <-- thêm dòng này
}))
```

**Trong `syncManualUpcomingOrders`:**

Thêm `defaultNote` vào destructuring `contractData` (dòng 1229–1236):
```javascript
const {
  plan,
  originStartCycleIndex,
  originStartDate,
  status,
  zapietIntegrated,
  shipandcoIntegrated,
  defaultNote        // <-- thêm
} = contractData;
```

Khi map `manualOrders` (dòng 1298–1314), thêm `note` vào object:
```javascript
return {
  ...orderItem,
  cycleIndex: lastHistoryCycleIndex + index + 1,
  originAttemptDate: ...,
  billingAttemptExpectedDate: ...,
  customSubscriptionAttribute,
  status: ORDER_STATUS_BILLING_UNBILLED,
  billingAttempts: [],
  errorCode: '',
  note: defaultNote || ''   // <-- thêm dòng này
};
```

**Lưu ý quan trọng:** Chỉ áp dụng `defaultNote` cho orders MỚI được tạo (khi sync). Nếu order đã có `note` khác (được edit riêng), không override — nhưng vì `createOrUpdateOrder` trong `syncSubscriptionContractOrders` đang update toàn bộ fields, cần cẩn thận. Xem phần Risk bên dưới.

**Giải pháp an toàn cho `syncSubscriptionContractOrders`:** Chỉ set `note: defaultNote` khi tạo order MỚI (document không tồn tại). Sửa trong `orderRepository.js` hàm `createOrUpdateOrder` (dòng 100–146):

Trong nhánh `if (document)` (khi order đã tồn tại), KHÔNG update `note` (giữ nguyên note đã edit riêng):
```javascript
if (document) {
  const {billingAttemptExpectedDate, note: incomingNote, ...rest} = orderData;  // tách note ra
  const updatedData = {
    ...rest,
    // Không ghi đè note nếu order đã tồn tại
    originAttemptDate: new Date(...)
  };
  if (changeDate) updatedData['billingAttemptExpectedDate'] = ...;
  await document.ref.update({...updatedData, updatedAt: new Date()});
  ...
}
```

Trong nhánh `else` (tạo mới), giữ nguyên — `note` từ `orderData` sẽ được set bình thường (bao gồm `defaultNote`).

#### 1.5 Webhook `handleSubscriptionContractCreate` — Capture signup note

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/functions/src/controllers/apiHookV1/subscriptionController.js` | Capture `originOrder.note` và lưu vào subscription document + apply cho tất cả orders khi tạo |

**Vị trí:** Trong hàm `handleSubscriptionContractCreate`, sau khi đã có `subscriptionContract` (dòng ~234).

**Lấy note từ originOrder:**
```javascript
// Signup note: lấy từ originOrder.note nếu có
const signupNote = subscriptionContract.originOrder?.note || '';
```

**Thêm `defaultNote` khi gọi `addSubscription`** (dòng ~426–457):
```javascript
addSubscription(
  shopId,
  cleanEmptyField(
    {
      ...subscriptionData,
      isManual,
      email: customer.email,
      customerName: customer.displayName,
      originStartDate,
      originStartCycleIndex: 1,
      isNewVersion,
      isImported,
      initialDiscountIds,
      paymentMethodId: ...,
      defaultNote: signupNote || undefined,  // <-- thêm dòng này
      ...
    },
    [undefined]
  )
),
```

**Thêm `note: signupNote` vào preparedOrders khi sync:**

Khi gọi `syncSubscriptionContractOrders` (dòng ~469–486), map orders để thêm note:
```javascript
syncSubscriptionContractOrders({
  shop,
  subscriptionContractId: id,
  orders: [
    ...preparedOrders.map(o => ({...o, note: signupNote || ''})),  // <-- thêm note
    !isImported && prepareOriginOrder({...})
  ].filter(Boolean)
}),
```

**Lưu ý:** `originOrder.note` là Shopify Order note (note của order gốc). GraphQL field này cần được thêm vào query (xem bước 1.1).

---

### Phase 2: Frontend — Admin

#### 2.1 Hook — `useAddNoteModal.js` (Admin)

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/assets/src/hooks/modal/useAddNoteModal.js` | Thêm state `appliedToAll` + checkbox vào content + truyền `appliedToAll` lên `onConfirm` |

**Logic mới:**
```javascript
import {Checkbox, Text, TextField} from '@shopify/polaris';
import {useState} from 'react';

export default function useAddNoteModal({onConfirm, loading}) {
  const [i18n] = useI18n();
  const [note, setNote] = useState('');
  const [appliedToAll, setAppliedToAll] = useState(false);

  const addNoteContent = (
    <div className="Avada-NoteModal__Content">
      <TextField
        multiline={6}
        value={note}
        onChange={value => {
          if (value.length > 5000) return;
          setNote(value);
        }}
      />
      <Text variant="bodyMd" tone="subdued">
        {i18n.translate('NoteCard.notePlaceholder')}
      </Text>
      <div className="Avada-NoteModal__Suffix">
        <Text tone="subdued">{note.length}/5000</Text>
      </div>
      <Checkbox
        label={i18n.translate('NoteCard.applyToAllUpcoming')}
        checked={appliedToAll}
        onChange={setAppliedToAll}
      />
    </div>
  );

  const {modal, openModal} = useConfirmModal({
    title: i18n.translate('NoteCard.addNotes'),
    content: addNoteContent,
    buttonTitle: i18n.translate('Common.save'),
    loading,
    confirmAction: async () => {
      const success = await onConfirm(note || '', appliedToAll);
      if (!success) return;
      setAppliedToAll(false); // reset sau khi save
      return true;
    }
  });

  return {
    modal,
    openModal: initNote => {
      setNote(initNote);
      setAppliedToAll(false); // reset khi mở modal
      openModal();
    }
  };
}
```

**Signature của `onConfirm` thay đổi:** từ `(note) => {}` thành `(note, appliedToAll) => {}`.

#### 2.2 Admin — `OrderDetail.js` handleAddNote

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/assets/src/pages/Orders/OrderDetail.js` | Cập nhật `handleAddNote` để nhận `appliedToAll` và truyền vào API call |

**Hiện tại (dòng 393–401):**
```javascript
const handleAddNote = async note => {
  await handleEdit({
    note,
    type: ADD_NOTE_TO_ORDER_ACTION,
    cycleIndex: order.cycleIndex
  });
  updateDataHandler('note', note);
  return true;
};
```

**Cập nhật thành:**
```javascript
const handleAddNote = async (note, appliedToAll = false) => {
  await handleEdit({
    note,
    appliedToAll,
    type: ADD_NOTE_TO_ORDER_ACTION,
    cycleIndex: order.cycleIndex
  });
  updateDataHandler('note', note);
  return true;
};
```

#### 2.3 Admin — `PlanDetails.js` setData note

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/assets/src/pages/Subscriptions/Tabs/PlanDetails/PlanDetails.js` | Cập nhật `onAddNote` callback để nhận `appliedToAll` |

**Tìm (dòng 431–434):**
```javascript
<NoteCard
  note={upcomingOrder?.note || ''}
  upcomingOrderData={upcomingOrder}
  onAddNote={x => setData('note', x)}
  loading={loadingUpcomingOrder}
/>
```

**Cập nhật thành:**

NoteCard trong PlanDetails sử dụng `setData('note', x)` — không gọi API trực tiếp, mà dùng context để set dữ liệu. Cần tìm hiểu thêm nơi NoteCard trong PlanDetails thực sự gọi API save note. Nếu PlanDetails không có submit handler riêng cho note, cần tạo thêm handler.

**Kiểm tra thêm context SubscriptionContext:**
Tìm xem `setData('note', x)` trong PlanDetails có trigger API call không. Nếu không (chỉ set local state), cần tạo `handleAddNote` riêng trong PlanDetails tương tự OrderDetail.

**Cách tiếp cận an toàn:** Tạo handler riêng trong PlanDetails:
```javascript
// Cần import thêm useEditApi và contractId
const handleAddNote = async (note, appliedToAll = false) => {
  const success = await handleEdit({
    note,
    appliedToAll,
    type: ADD_NOTE_TO_ORDER_ACTION,
    cycleIndex: upcomingOrder.cycleIndex  // lấy từ context
  });
  if (success) setData('note', note);
  return success;
};
```

**Cần đọc kỹ PlanDetails.js toàn bộ để xác nhận luồng này trước khi implement.**

#### 2.4 Admin i18n — Thêm translation key

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/assets/src/locale/translations/origin.json` | Thêm key `applyToAllUpcoming` vào section `NoteCard` |
| Modify | `packages/assets/src/locale/translations/en.json` | Tương tự |

**Thêm vào section `NoteCard` (sau dòng 231):**
```json
"NoteCard": {
  "title": "Notes",
  "queued": "Queued",
  "noNotes": "No notes from customer",
  "addNotes": "Add notes",
  "viewOrder": "View order",
  "notePlaceholder": "This note is visible to customer on order details page in customer portal",
  "applyToAllUpcoming": "Apply to all upcoming orders"
}
```

---

### Phase 3: Frontend — Customer Portal (scripttag)

#### 3.1 Hook — `useAddNoteModal.js` (Customer Portal)

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/scripttag/src/customerPortal/hooks/useAddNoteModal.js` | Thêm state `appliedToAll` + checkbox vào content + truyền `appliedToAll` lên `onConfirm` |

**Logic mới:**
```javascript
export default function useAddNoteModal({onConfirm, saving}) {
  const [note, setNote] = useState('');
  const [appliedToAll, setAppliedToAll] = useState(false);
  const t = useStorefrontI18n('classicCustomerPortal.noteCard');

  const content = (
    <div className="Avada-NoteModal__Content">
      <textarea
        className="Avada-NoteModal__Textarea"
        placeholder={t('addNotePlaceholder')}
        rows={6}
        maxLength={5000}
        value={note}
        onChange={e => {
          if (e.target.value.length > 5000) return;
          setNote(e.target.value);
        }}
      />
      <div className="Avada-NoteModal__ApplyAll">
        <input
          type="checkbox"
          id="apply-all-note"
          checked={appliedToAll}
          onChange={e => setAppliedToAll(e.target.checked)}
        />
        <label htmlFor="apply-all-note">{t('applyToAllUpcoming')}</label>
      </div>
    </div>
  );

  const {modal, openModal: openConfirmModal, closeModal} = useConfirmModal({
    title: t('title'),
    content,
    usePropsContent: true,
    primaryAction: {
      label: t('apply'),
      isClose: false,
      loading: saving,
      onAction: async () => {
        const success = await onConfirm(note || '', appliedToAll);
        if (success) {
          setNote('');
          setAppliedToAll(false);
          closeModal();
        }
      }
    },
    secondaryAction: [
      {
        label: t('cancel'),
        isClose: true,
        onAction: () => { closeModal(); }
      }
    ]
  });

  const openModal = initNote => {
    setNote(initNote || '');
    setAppliedToAll(false);
    openConfirmModal();
  };

  return {modal, openModal, closeModal};
}
```

#### 3.2 Customer Portal — `OrderDetails.js` handleAddNote

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/scripttag/src/customerPortal/pages/OrderDetails/OrderDetails.js` | Cập nhật `handleAddNote` (dòng 545–552) |

**Cập nhật:**
```javascript
const handleAddNote = async (note, appliedToAll = false) => {
  const success = await handleEdit({
    note,
    appliedToAll,
    type: ADD_NOTE_TO_ORDER_ACTION,
    cycleIndex: orderDetailData.cycleIndex
  });
  if (success) setOrderDetailData(prev => ({...prev, note}));
  return success;
};
```

#### 3.3 Customer Portal i18n — Thêm translation key

| Action | File | Thay đổi |
|--------|------|---------|
| Modify | `packages/functions/src/const/defaultTranslations.js` | Thêm key `applyToAllUpcoming` vào 4 locations noteCard (dòng 519–524, 566–571, 993–998, 1094–1099) |

**Thêm vào mỗi `noteCard` object:**
```javascript
noteCard: {
  title: 'Notes',
  addNotePlaceholder: 'Add notes to your order',
  apply: 'Apply',
  cancel: 'Cancel',
  applyToAllUpcoming: 'Apply to all upcoming orders'  // <-- thêm
}
```

---

## Firestore Schema Changes

### `subscriptionContracts` collection — Thêm field mới

```javascript
{
  // ...fields hiện có...
  defaultNote: string,  // Note mặc định cho tất cả recurring orders
                        // Được set khi: signup có cart note, hoặc edit note + appliedToAll=true
                        // Undefined nếu chưa có
}
```

### `orders` collection — Field `note` đã có

Field `note` đã tồn tại từ v1. Không cần thêm field mới. Logic thay đổi:
- `note` trên order document = note cụ thể của order đó (có thể khác `defaultNote`)
- Khi tạo order mới (sync upcoming), dùng `defaultNote` từ subscription làm giá trị ban đầu

---

## Firestore Indexes

Query mới trong `updateUpcomingOrdersNoteFromIndex`:
```
collection: orders
where: shopId == X
where: subscriptionContractId == Y  (đã có index với shopId)
where: billingAttemptExpectedDate > now
where: cycleIndex >= fromCycleIndex
```

**Index cần tạo:**

```json
{
  "collectionGroup": "orders",
  "queryScope": "COLLECTION",
  "fields": [
    {"fieldPath": "shopId", "order": "ASCENDING"},
    {"fieldPath": "subscriptionContractId", "order": "ASCENDING"},
    {"fieldPath": "billingAttemptExpectedDate", "order": "ASCENDING"},
    {"fieldPath": "cycleIndex", "order": "ASCENDING"}
  ]
}
```

Thêm vào `firestore.indexes.json` và deploy: `firebase deploy --only firestore:indexes`

**Kiểm tra lại:** Query dùng `getCommonQuery` (đã filter shopId + subscriptionContractId) + thêm 2 where clauses. Có thể Firestore tự tạo index khi chạy lần đầu (error log sẽ cung cấp link tạo index).

---

## Backend API — Không cần thêm route mới

Route hiện tại đã handle đủ:
- Admin: `PUT /api/shopify/billingCycle/:contractId` → `shopifyController.handleBillingCycleAction` → `handleCycleAction`
- Customer Portal: `PUT /clientApi/shopify/billingCycle/:contractId` → `clientApi/orderController.handleBillingCycleAction` → `handleCycleAction`

Chỉ cần `handleCycleAction` nhận thêm `appliedToAll` từ `restData` (đã có sẵn trong destructuring ở dòng 383).

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| `syncSubscriptionContractOrders` ghi đè note đã edit riêng khi sync | High | Sửa `createOrUpdateOrder`: khi update order đã tồn tại, KHÔNG ghi đè `note` |
| `defaultNote` không được apply cho orders tạo trước khi set `defaultNote` | Medium | Expected — chỉ áp dụng cho orders tạo từ sau. Batch update qua `appliedToAll` cho orders hiện tại |
| Signup note chỉ có khi originOrder có note | Low | Chỉ set `defaultNote` nếu `signupNote` không rỗng — dùng `defaultNote: signupNote || undefined` |
| Checkbox state không reset khi đóng modal | Low | Reset `appliedToAll = false` trong `openModal` và sau khi save thành công |
| Firestore index chưa tạo cho query mới | Medium | Tạo index trước khi deploy; nếu thiếu Firestore sẽ throw error với link tạo tự động |
| PlanDetails.js dùng `setData('note', x)` có thể không gọi API | Medium | Cần đọc thêm PlanDetails.js context flow trước khi implement step 2.3 |

## Multi-tenant Considerations

- Tất cả queries đã scope theo `shopId` trong `getCommonQuery`.
- `updateSubscriptionByContractId` tìm doc theo `subscriptionContractId` — đã validate shop trong controller trước khi gọi service.
- `updateUpcomingOrdersNoteFromIndex` dùng `getCommonQuery({shopId, subscriptionContractId})` — đã scope đúng.

---

## Testing Strategy

### Unit Tests

- `handleCycleAction` với `type=ADD_NOTE_TO_ORDER_ACTION`:
  - `appliedToAll=false`: chỉ update 1 order
  - `appliedToAll=true`: update nhiều orders + update subscription `defaultNote`
- `updateUpcomingOrdersNoteFromIndex`: mock Firestore, verify chỉ update orders có `cycleIndex >= fromCycleIndex`
- `syncUpcomingOrders` / `syncManualUpcomingOrders`: verify orders mới có `note = defaultNote`

### Integration Tests

- Gọi `PUT /api/shopify/billingCycle/:contractId` với `appliedToAll=true` → verify tất cả upcoming orders được update
- Simulate webhook `SUBSCRIPTION_CONTRACT_CREATE` với order có note → verify `defaultNote` được lưu

### Manual QA

1. Tạo subscription với cart note → verify tất cả upcoming orders có note đó
2. Edit note 1 order, không check "Apply all" → verify chỉ 1 order đổi
3. Edit note 1 order, check "Apply all" → verify tất cả upcoming orders đổi, `defaultNote` mới trên subscription
4. Sync thêm orders mới sau khi có `defaultNote` → verify orders mới có `defaultNote`
5. Edit note riêng 1 order sau khi apply all → verify chỉ order đó thay đổi, orders khác giữ note từ apply all

---

## Order of Implementation (Recommended)

1. **Bước 1.1** — Thêm `note` vào `originOrder` GraphQL query
2. **Bước 1.2** — Thêm hàm `updateUpcomingOrdersNoteFromIndex` vào `orderRepository.js`
3. **Bước 1.4** (partial) — Sửa `createOrUpdateOrder` để không ghi đè note khi update
4. **Bước 1.5** — Capture signup note trong `handleSubscriptionContractCreate`
5. **Bước 1.3** — Mở rộng `handleCycleAction` cho `appliedToAll`
6. **Bước 1.4** (full) — Apply `defaultNote` trong `syncUpcomingOrders` + `syncManualUpcomingOrders`
7. **Bước 2.4 + 3.3** — Thêm i18n keys
8. **Bước 2.1** — Cập nhật `useAddNoteModal.js` Admin
9. **Bước 2.2** — Cập nhật `handleAddNote` trong `OrderDetail.js`
10. **Bước 2.3** — Cập nhật `PlanDetails.js` (sau khi đọc kỹ context flow)
11. **Bước 3.1** — Cập nhật `useAddNoteModal.js` Customer Portal
12. **Bước 3.2** — Cập nhật `handleAddNote` trong `OrderDetails.js` Customer Portal
