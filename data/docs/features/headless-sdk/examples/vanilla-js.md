# Vanilla JavaScript Integration

Hướng dẫn integrate Subscription SDK với vanilla JavaScript hoặc các framework khác (Vue, Svelte, etc.).

## Setup

### Via NPM

```bash
npm install @avada/subscription-sdk
```

```javascript
import { SubscriptionSDK, SubscriptionWidget } from '@avada/subscription-sdk';
```

### Via CDN

```html
<script src="https://cdn.joysubscription.com/sdk/v1/subscription-sdk.min.js"></script>
<script>
  const { SubscriptionSDK, SubscriptionWidget } = window.AvadaSubscriptionSDK;
</script>
```

## Basic Usage

### Initialize SDK

```javascript
const sdk = new SubscriptionSDK({
  shopDomain: 'store.myshopify.com',
  storefrontToken: 'your-storefront-access-token',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
});
```

### Fetch Selling Plans

```javascript
// Fetch selling plans for a product (via Shopify Storefront API - no rate limit)
async function loadSellingPlans(productId) {
  const { sellingPlanGroups } = await sdk.getSellingPlans(productId);

  sellingPlanGroups.forEach(group => {
    console.log('Group:', group.name);
    group.sellingPlans.nodes.forEach(plan => {
      console.log('  Plan:', plan.name, plan.id);
    });
  });

  return sellingPlanGroups;
}
```

### Fetch Widget Settings

```javascript
// Fetch widget settings (via Custom API)
async function loadWidgetSettings() {
  const settings = await sdk.getWidgetSettings();

  // Apply settings
  document.documentElement.style.setProperty('--subscription-primary-color', settings.colors.primary);

  return settings;
}
```

## Product Page Integration

### HTML Structure

```html
<!DOCTYPE html>
<html>
<head>
  <title>Product Page</title>
  <script src="https://cdn.joysubscription.com/sdk/v1/subscription-sdk.min.js"></script>
</head>
<body>
  <div class="product-page">
    <h1 id="product-title">Product Name</h1>

    <!-- Subscription Widget Container -->
    <div id="subscription-widget"></div>

    <button id="add-to-cart-btn">Add to Cart</button>
  </div>

  <script src="product-page.js"></script>
</body>
</html>
```

### JavaScript Implementation

```javascript
// product-page.js
const { SubscriptionSDK } = window.AvadaSubscriptionSDK;

// Initialize
const sdk = new SubscriptionSDK({
  shopDomain: 'store.myshopify.com',
  storefrontToken: 'your-token',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
});

// Product data (from your backend or Storefront API)
const product = {
  id: 'gid://shopify/Product/123',
  title: 'Monthly Coffee Subscription',
  variants: [
    { id: 'gid://shopify/ProductVariant/456', title: 'Default', price: '29.99' }
  ]
};

let selectedVariantId = product.variants[0].id;
let selectedSellingPlanId = null;

// Initialize subscription widget
async function initSubscriptionWidget() {
  // Fetch selling plans
  const { sellingPlanGroups } = await sdk.getSellingPlans(product.id);

  // Fetch widget settings
  const settings = await sdk.getWidgetSettings();

  // Build UI
  renderSubscriptionOptions(sellingPlanGroups, settings);
}

function renderSubscriptionOptions(sellingPlanGroups, settings) {
  const container = document.getElementById('subscription-widget');

  if (!sellingPlanGroups.length) {
    container.style.display = 'none';
    return;
  }

  const plans = sellingPlanGroups.flatMap(g => g.sellingPlans.nodes);

  container.innerHTML = `
    <div class="subscription-options">
      <div class="purchase-type">
        <label>
          <input type="radio" name="purchaseType" value="one-time" checked>
          ${settings.texts.oneTimePurchaseLabel || 'One-time purchase'}
        </label>
        <label>
          <input type="radio" name="purchaseType" value="subscription">
          ${settings.texts.subscriptionLabel || 'Subscribe & Save'}
          ${settings.features.showSavingsPercentage ? '<span class="savings">Save 10%</span>' : ''}
        </label>
      </div>

      <div class="plan-selector" style="display: none;">
        <label>${settings.texts.frequencyLabel || 'Delivery every'}</label>
        <select id="selling-plan-select">
          ${plans.map(plan => `<option value="${plan.id}">${plan.name}</option>`).join('')}
        </select>
      </div>
    </div>
  `;

  // Event listeners
  container.querySelectorAll('input[name="purchaseType"]').forEach(input => {
    input.addEventListener('change', (e) => {
      const isSubscription = e.target.value === 'subscription';
      container.querySelector('.plan-selector').style.display = isSubscription ? 'block' : 'none';

      if (isSubscription) {
        selectedSellingPlanId = plans[0]?.id || null;
      } else {
        selectedSellingPlanId = null;
      }

      updateAddToCartButton();
    });
  });

  container.querySelector('#selling-plan-select').addEventListener('change', (e) => {
    selectedSellingPlanId = e.target.value;
  });
}

function updateAddToCartButton() {
  const btn = document.getElementById('add-to-cart-btn');
  btn.textContent = selectedSellingPlanId ? 'Subscribe' : 'Add to Cart';
}

// Add to cart
document.getElementById('add-to-cart-btn').addEventListener('click', async () => {
  const cartData = {
    merchandiseId: selectedVariantId,
    quantity: 1,
  };

  if (selectedSellingPlanId) {
    cartData.sellingPlanId = selectedSellingPlanId;
  }

  // Add to Shopify cart via Storefront API
  await addToCart(cartData);
});

async function addToCart(lineItem) {
  const ADD_TO_CART = `
    mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { id totalQuantity }
        userErrors { field message }
      }
    }
  `;

  // You'll need to manage cart ID in your app
  const cartId = getOrCreateCartId();

  const response = await fetch(`https://store.myshopify.com/api/2024-01/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': 'your-token',
    },
    body: JSON.stringify({
      query: ADD_TO_CART,
      variables: {
        cartId,
        lines: [lineItem],
      },
    }),
  });

  const result = await response.json();
  console.log('Added to cart:', result);
}

// Initialize
initSubscriptionWidget();
```

## Using Pre-built Widget

For simpler integration, use the pre-built widget:

```javascript
import { SubscriptionWidget } from '@avada/subscription-sdk';

const widget = new SubscriptionWidget({
  shopDomain: 'store.myshopify.com',
  storefrontToken: 'your-token',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
  productId: 'gid://shopify/Product/123',
  variantId: 'gid://shopify/ProductVariant/456',
  onPlanSelect: (plan) => {
    console.log('Selected plan:', plan);
  },
  onAddToCart: (data) => {
    // { variantId, quantity, sellingPlanId }
    addToCart(data);
  },
});

widget.mount('#subscription-widget');
```

## Customer Portal

### HTML

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Subscriptions</title>
  <script src="https://cdn.joysubscription.com/sdk/v1/subscription-sdk.min.js"></script>
</head>
<body>
  <div id="customer-portal"></div>
  <script src="subscriptions.js"></script>
</body>
</html>
```

### JavaScript

```javascript
// subscriptions.js
const { SubscriptionSDK, CustomerPortal } = window.AvadaSubscriptionSDK;

const sdk = new SubscriptionSDK({
  shopDomain: 'store.myshopify.com',
  storefrontToken: 'your-token',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
});

// Get customer token from your auth system
const customerToken = getCustomerAccessToken();

// Option 1: Use pre-built portal
const portal = new CustomerPortal({
  shopDomain: 'store.myshopify.com',
  appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
  customerToken: customerToken,
  onSubscriptionUpdate: (sub) => {
    console.log('Subscription updated:', sub);
  },
});

portal.mount('#customer-portal');

// Option 2: Build custom UI
async function loadSubscriptions() {
  const subscriptions = await sdk.customer.getSubscriptions(customerToken);

  const container = document.getElementById('customer-portal');
  container.innerHTML = subscriptions.map(sub => `
    <div class="subscription-card" data-id="${sub.id}">
      <h3>${sub.lineItems[0]?.title}</h3>
      <p>Status: ${sub.status}</p>
      <p>Next billing: ${new Date(sub.nextBillingDate).toLocaleDateString()}</p>

      <div class="actions">
        ${sub.status === 'active' ? `
          <button onclick="pauseSubscription('${sub.id}')">Pause</button>
          <button onclick="skipNextOrder('${sub.id}')">Skip Next</button>
          <button onclick="cancelSubscription('${sub.id}')">Cancel</button>
        ` : ''}
        ${sub.status === 'paused' ? `
          <button onclick="resumeSubscription('${sub.id}')">Resume</button>
        ` : ''}
      </div>
    </div>
  `).join('');
}

async function pauseSubscription(id) {
  await sdk.customer.pauseSubscription(customerToken, id, 'Pausing temporarily');
  loadSubscriptions();
}

async function resumeSubscription(id) {
  await sdk.customer.resumeSubscription(customerToken, id);
  loadSubscriptions();
}

async function skipNextOrder(id) {
  await sdk.customer.skipNextOrder(customerToken, id);
  loadSubscriptions();
}

async function cancelSubscription(id) {
  if (confirm('Are you sure you want to cancel?')) {
    await sdk.customer.cancelSubscription(customerToken, id, {
      reason: 'Customer requested',
    });
    loadSubscriptions();
  }
}

// Initialize
loadSubscriptions();
```

## Vue.js Example

```vue
<template>
  <div class="subscription-options" v-if="plans.length">
    <div class="purchase-type">
      <label>
        <input type="radio" v-model="purchaseType" value="one-time">
        One-time purchase
      </label>
      <label>
        <input type="radio" v-model="purchaseType" value="subscription">
        Subscribe & Save
      </label>
    </div>

    <div v-if="purchaseType === 'subscription'" class="plan-selector">
      <select v-model="selectedPlanId">
        <option v-for="plan in plans" :key="plan.id" :value="plan.id">
          {{ plan.name }}
        </option>
      </select>
    </div>
  </div>
</template>

<script>
import { SubscriptionSDK } from '@avada/subscription-sdk';

export default {
  props: ['productId'],
  data() {
    return {
      plans: [],
      purchaseType: 'one-time',
      selectedPlanId: null,
    };
  },
  async created() {
    const sdk = new SubscriptionSDK({
      shopDomain: 'store.myshopify.com',
      storefrontToken: 'your-token',
      appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
    });

    const { sellingPlanGroups } = await sdk.getSellingPlans(this.productId);
    this.plans = sellingPlanGroups.flatMap(g => g.sellingPlans.nodes);

    if (this.plans.length) {
      this.selectedPlanId = this.plans[0].id;
    }
  },
  watch: {
    purchaseType(newVal) {
      this.$emit('plan-change', newVal === 'subscription' ? this.selectedPlanId : null);
    },
    selectedPlanId(newVal) {
      if (this.purchaseType === 'subscription') {
        this.$emit('plan-change', newVal);
      }
    },
  },
};
</script>
```

## Svelte Example

```svelte
<script>
  import { onMount } from 'svelte';
  import { SubscriptionSDK } from '@avada/subscription-sdk';

  export let productId;

  let plans = [];
  let purchaseType = 'one-time';
  let selectedPlanId = null;

  const sdk = new SubscriptionSDK({
    shopDomain: 'store.myshopify.com',
    storefrontToken: 'your-token',
    appApiUrl: 'https://app.joysubscription.com/storefrontApi/v1',
  });

  onMount(async () => {
    const { sellingPlanGroups } = await sdk.getSellingPlans(productId);
    plans = sellingPlanGroups.flatMap(g => g.sellingPlans.nodes);

    if (plans.length) {
      selectedPlanId = plans[0].id;
    }
  });

  $: effectivePlanId = purchaseType === 'subscription' ? selectedPlanId : null;
</script>

{#if plans.length}
  <div class="subscription-options">
    <div class="purchase-type">
      <label>
        <input type="radio" bind:group={purchaseType} value="one-time">
        One-time purchase
      </label>
      <label>
        <input type="radio" bind:group={purchaseType} value="subscription">
        Subscribe & Save
      </label>
    </div>

    {#if purchaseType === 'subscription'}
      <div class="plan-selector">
        <select bind:value={selectedPlanId}>
          {#each plans as plan}
            <option value={plan.id}>{plan.name}</option>
          {/each}
        </select>
      </div>
    {/if}
  </div>
{/if}
```

## Error Handling

```javascript
try {
  const plans = await sdk.getSellingPlans(productId);
} catch (error) {
  if (error.code === 'RATE_LIMITED') {
    // Wait and retry
    await sleep(error.retryAfter * 1000);
    return sdk.getSellingPlans(productId);
  }

  if (error.code === 'UNAUTHORIZED') {
    // Refresh customer token
    const newToken = await refreshCustomerToken();
    sdk.setCustomerToken(newToken);
    return sdk.getSellingPlans(productId);
  }

  console.error('SDK Error:', error);
}
```
