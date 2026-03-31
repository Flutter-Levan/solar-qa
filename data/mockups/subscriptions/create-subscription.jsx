import {useState, useCallback} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  TextField,
  Select,
  Button,
  Badge,
  Box,
  Divider,
  Icon,
  Thumbnail,
  Checkbox,
  Modal,
  RadioButton,
  DatePicker,
  Popover,
  ActionList,
  Banner,
  Tag,
} from '@shopify/polaris';
import {
  DeleteIcon,
  EditIcon,
  SearchIcon,
  PlusIcon,
  ChevronLeftIcon,
  XIcon,
  NoteIcon,
  CalendarIcon,
  ClockIcon,
} from '@shopify/polaris-icons';

// ── Sample Data ──
const sampleCustomers = [
  {id: '1', name: 'Philip Le', email: 'philip@example.com', hasPayment: true, address: '123 Main St, Ho Chi Minh City, Vietnam', storeCredit: 15.00,
    cards: [
      {id: 'c1', brand: 'Visa', last4: '4242', expiry: '12/27', revoked: false},
      {id: 'c2', brand: 'Visa', last4: '1111', expiry: '02/33', revoked: true},
    ]},
  {id: '2', name: 'John Smith', email: 'john@example.com', hasPayment: true, address: '456 Oak Ave, New York, NY 10001', storeCredit: 0,
    cards: [
      {id: 'c3', brand: 'Mastercard', last4: '8888', expiry: '06/28', revoked: false},
    ]},
  {id: '3', name: 'Sarah Connor', email: 'sarah@example.com', hasPayment: false, address: '789 Pine Rd, London, UK', storeCredit: 0, cards: []},
  {id: '4', name: 'Mike Johnson', email: 'mike@example.com', hasPayment: true, address: '321 Elm St, Sydney, Australia', storeCredit: 25.50,
    cards: [
      {id: 'c4', brand: 'Visa', last4: '1234', expiry: '03/26', revoked: false},
      {id: 'c5', brand: 'Mastercard', last4: '5678', expiry: '09/27', revoked: false},
    ]},
];

const sampleProducts = [
  {
    id: '1', title: 'The Multi-managed Snowboard', image: 'https://placehold.co/40x40/7c3aed/fff?text=MS',
    hasOnlyDefaultVariant: true,
    variants: [{id: 'v1', title: 'Default', price: 49.99, inventoryQuantity: 120}],
  },
  {
    id: '2', title: 'Premium Coffee Beans', image: 'https://placehold.co/40x40/06b6d4/fff?text=CB',
    hasOnlyDefaultVariant: false,
    variants: [
      {id: 'v2a', title: '250g - Dark Roast', price: 14.99, inventoryQuantity: 85},
      {id: 'v2b', title: '500g - Dark Roast', price: 24.99, inventoryQuantity: 62},
      {id: 'v2c', title: '1kg - Dark Roast', price: 44.99, inventoryQuantity: 30},
    ],
  },
  {
    id: '3', title: 'Organic Protein Powder', image: 'https://placehold.co/40x40/ec4899/fff?text=PP',
    hasOnlyDefaultVariant: false,
    variants: [
      {id: 'v3a', title: 'Chocolate - 500g', price: 24.99, inventoryQuantity: 45},
      {id: 'v3b', title: 'Chocolate - 1kg', price: 39.99, inventoryQuantity: 28},
      {id: 'v3c', title: 'Vanilla - 1kg', price: 39.99, inventoryQuantity: 15},
    ],
  },
  {
    id: '4', title: 'Daily Vitamin Pack', image: 'https://placehold.co/40x40/f59e0b/fff?text=VP',
    hasOnlyDefaultVariant: true,
    variants: [{id: 'v4', title: 'Default', price: 19.99, inventoryQuantity: 200}],
  },
];

const shippingRates = [
  {label: 'Standard Shipping - $5.99', value: 'standard', price: 5.99},
  {label: 'Express Shipping - $12.99', value: 'express', price: 12.99},
  {label: 'Free Shipping - $0.00', value: 'free', price: 0},
];

// ── Payment Method Display ──
function PaymentMethodDisplay({customer, selectedPaymentId, onEdit}) {
  const activeCard = selectedPaymentId
    ? customer.cards.find(c => c.id === selectedPaymentId)
    : customer.cards.find(c => !c.revoked);
  if (!activeCard) return null;
  return (
    <BlockStack gap="200">
      <InlineStack align="space-between" blockAlign="center">
        <BlockStack gap="050">
          <InlineStack gap="200" blockAlign="center">
            <div style={{
              width: '28px', height: '20px', borderRadius: '4px', border: '1px solid #ebebeb',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backgroundColor: activeCard.brand === 'Visa' ? '#1a1f71' : '#eb001b',
              color: '#fff', fontSize: '8px', fontWeight: 700,
            }}>{activeCard.brand === 'Visa' ? 'V' : 'MC'}</div>
            <Text as="span" variant="bodySm" fontWeight="semibold">{activeCard.brand} •••• •••• •••• {activeCard.last4}</Text>
          </InlineStack>
          <Text as="span" variant="bodySm" tone="subdued">Expires {activeCard.expiry}</Text>
        </BlockStack>
        <Button variant="monochromePlain" icon={EditIcon} onClick={() => onEdit(activeCard.id)} accessibilityLabel="Edit payment method" />
      </InlineStack>
    </BlockStack>
  );
}

// ── Main Component ──
export default function CreateSubscription() {
  // Customer state
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerPopoverActive, setCustomerPopoverActive] = useState(false);

  // Plan state
  const [subscriptionType, setSubscriptionType] = useState('pay_as_you_go');
  const [deliveryFrequencyInterval, setDeliveryFrequencyInterval] = useState('1');
  const [deliveryFrequencyUnit, setDeliveryFrequencyUnit] = useState('month');
  const [prepaidFrequency, setPrepaidFrequency] = useState('2');
  const [renewalDay, setRenewalDay] = useState('same_day');
  const [renewalMonth, setRenewalMonth] = useState('1');
  const [firstChargeDate, setFirstChargeDate] = useState(new Date(2026, 3, 19));
  const [chargeDateMonth, setChargeDateMonth] = useState({month: 3, year: 2026});
  const [chargeDatePopoverOpen, setChargeDatePopoverOpen] = useState(false);
  const [billingHour, setBillingHour] = useState('08:00');
  const [enabledMinOrder, setEnabledMinOrder] = useState(false);
  const [minOrderValue, setMinOrderValue] = useState('');
  const [enabledMaxOrder, setEnabledMaxOrder] = useState(false);
  const [maxOrderValue, setMaxOrderValue] = useState('');

  // Products state
  const [addedLineItems, setAddedLineItems] = useState([]); // final list in form
  const [productSearchValue, setProductSearchValue] = useState('');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productModalStep, setProductModalStep] = useState('select'); // 'select' | 'review'
  const [checkedProducts, setCheckedProducts] = useState({}); // {productId: product}
  const [checkedVariants, setCheckedVariants] = useState({}); // {variantId: {variant, productId}}
  const [variantQuantities, setVariantQuantities] = useState({}); // {variantId: qty}
  const [editProductModalOpen, setEditProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQuantity, setEditQuantity] = useState('1');

  // Delivery state
  const [deliveryType, setDeliveryType] = useState('shipping');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [customShippingName, setCustomShippingName] = useState('');
  const [customShippingPrice, setCustomShippingPrice] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');

  // Delivery modals
  const [deliveryMethodModalOpen, setDeliveryMethodModalOpen] = useState(false);
  const [tempDeliveryType, setTempDeliveryType] = useState('shipping');
  const [tempPickupLocation, setTempPickupLocation] = useState('');
  const [shippingOptionModalOpen, setShippingOptionModalOpen] = useState(false);
  const [tempShippingMethod, setTempShippingMethod] = useState('standard');
  const [tempCustomShippingName, setTempCustomShippingName] = useState('');
  const [tempCustomShippingPrice, setTempCustomShippingPrice] = useState('');
  const [customDeliveryPriceEnabled, setCustomDeliveryPriceEnabled] = useState(false);

  // Address modal
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressForm, setAddressForm] = useState({
    firstName: '', lastName: '', address1: '', address2: '',
    city: '', company: '', phone: '', zip: '',
    countryCode: 'US', provinceCode: '',
  });

  const countries = [
    {label: 'United States', value: 'US'},
    {label: 'Vietnam', value: 'VN'},
    {label: 'United Kingdom', value: 'GB'},
    {label: 'Australia', value: 'AU'},
    {label: 'Canada', value: 'CA'},
  ];

  const provincesByCountry = {
    US: [{label: 'California', value: 'CA'}, {label: 'New York', value: 'NY'}, {label: 'Texas', value: 'TX'}],
    VN: [{label: 'Ho Chi Minh', value: 'HCM'}, {label: 'Ha Noi', value: 'HN'}, {label: 'Da Nang', value: 'DN'}],
    CA: [{label: 'Ontario', value: 'ON'}, {label: 'British Columbia', value: 'BC'}, {label: 'Quebec', value: 'QC'}],
    GB: [], AU: [],
  };

  const handleOpenAddressModal = () => {
    if (selectedCustomer) {
      const nameParts = selectedCustomer.name.split(' ');
      setAddressForm({
        firstName: nameParts[0] || '', lastName: nameParts.slice(1).join(' ') || '',
        address1: selectedCustomer.address || '', address2: '',
        city: '', company: '', phone: '', zip: '',
        countryCode: 'US', provinceCode: '',
      });
    }
    setAddressModalOpen(true);
  };

  // Order note
  const [orderNote, setOrderNote] = useState('');

  // Custom attributes
  const [attributes, setAttributes] = useState([]);

  // Payment modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);

  // Store credit
  const [useStoreCredit, setUseStoreCredit] = useState(false);

  // Validation
  const [errors, setErrors] = useState({});
  const [showErrorBanner, setShowErrorBanner] = useState(false);

  // Confirmation
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [emailConfirmation, setEmailConfirmation] = useState(false);

  // ── Handlers ──
  const handleSelectCustomer = useCallback((customer) => {
    setSelectedCustomer(customer);
    setCustomerPopoverActive(false);
    setCustomerSearch('');
  }, []);

  const handleRemoveCustomer = useCallback(() => {
    setSelectedCustomer(null);
  }, []);

  // ── Product modal handlers (2-step like codebase) ──
  const toggleProductCheck = useCallback((product) => {
    setCheckedProducts(prev => {
      const next = {...prev};
      if (next[product.id]) {
        delete next[product.id];
        const updatedVariants = {...checkedVariants};
        product.variants.forEach(v => delete updatedVariants[v.id]);
        setCheckedVariants(updatedVariants);
        return next;
      } else {
        next[product.id] = product;
        const updatedVariants = {...checkedVariants};
        product.variants.forEach(v => {
          updatedVariants[v.id] = {...v, productId: product.id};
          if (!variantQuantities[v.id]) setVariantQuantities(q => ({...q, [v.id]: 1}));
        });
        setCheckedVariants(updatedVariants);
        return next;
      }
    });
  }, [checkedVariants, variantQuantities]);

  const toggleVariantCheck = useCallback((variant, product) => {
    setCheckedVariants(prev => {
      const next = {...prev};
      if (next[variant.id]) {
        delete next[variant.id];
        const hasOther = product.variants.some(v => v.id !== variant.id && next[v.id]);
        if (!hasOther) setCheckedProducts(p => { const n = {...p}; delete n[product.id]; return n; });
        return next;
      } else {
        next[variant.id] = {...variant, productId: product.id};
        setCheckedProducts(p => ({...p, [product.id]: product}));
        if (!variantQuantities[variant.id]) setVariantQuantities(q => ({...q, [variant.id]: 1}));
        return next;
      }
    });
  }, [variantQuantities]);

  const handleOpenProductModal = useCallback(() => {
    setProductModalStep('select');
    setCheckedProducts({});
    setCheckedVariants({});
    setVariantQuantities({});
    setProductSearchValue('');
    setProductModalOpen(true);
  }, []);

  const handleProductModalNext = useCallback(() => {
    setProductModalStep('review');
  }, []);

  const handleProductModalBack = useCallback(() => {
    setProductModalStep('select');
  }, []);

  const handleProductModalConfirm = useCallback(() => {
    const newItems = Object.values(checkedVariants).map(v => {
      const product = checkedProducts[v.productId];
      return {
        variantId: v.id,
        productId: v.productId,
        title: product?.title || '',
        variant: product?.hasOnlyDefaultVariant ? 'Default' : v.title,
        price: v.price,
        image: product?.image || '',
        quantity: variantQuantities[v.id] || 1,
        oneTime: false,
        customPrice: null,
      };
    });
    setAddedLineItems(prev => {
      const existing = prev.map(i => i.variantId);
      return [...prev, ...newItems.filter(i => !existing.includes(i.variantId))];
    });
    setProductModalOpen(false);
  }, [checkedVariants, checkedProducts, variantQuantities]);

  const handleRemoveLineItem = useCallback((variantId) => {
    setAddedLineItems(prev => prev.filter(p => p.variantId !== variantId));
  }, []);

  const handleLineItemQuantityChange = useCallback((variantId, qty) => {
    const val = parseInt(qty) || 1;
    setAddedLineItems(prev => prev.map(p => p.variantId === variantId ? {...p, quantity: Math.max(1, val)} : p));
  }, []);

  const handleToggleOneTime = useCallback((variantId) => {
    setAddedLineItems(prev => prev.map(p => p.variantId === variantId ? {...p, oneTime: !p.oneTime} : p));
  }, []);

  const handleSaveEditProduct = useCallback(() => {
    if (editingProduct) {
      const newPrice = parseFloat(editPrice);
      const newQty = Math.max(1, parseInt(editQuantity) || 1);
      setAddedLineItems(prev => prev.map(p => p.variantId === editingProduct.variantId
        ? {...p, customPrice: newPrice !== p.price ? newPrice : p.customPrice, quantity: newQty}
        : p
      ));
      setEditProductModalOpen(false);
      setEditingProduct(null);
    }
  }, [editingProduct, editPrice, editQuantity]);

  const handleAddAttribute = useCallback(() => {
    setAttributes(prev => [...prev, {key: '', value: '', id: Date.now()}]);
  }, []);

  const handleRemoveAttribute = useCallback((id) => {
    setAttributes(prev => prev.filter(a => a.id !== id));
  }, []);

  const handleAttributeChange = useCallback((id, field, value) => {
    setAttributes(prev => prev.map(a => a.id === id ? {...a, [field]: value} : a));
  }, []);

  // ── Validation ──
  const handleValidate = useCallback(() => {
    const newErrors = {};
    if (!selectedCustomer) newErrors.customer = 'Customer is required';
    if (!deliveryFrequencyInterval || deliveryFrequencyInterval === '0') newErrors.deliveryFrequency = 'Delivery frequency is required';
    if (subscriptionType === 'prepaid' && (!prepaidFrequency || prepaidFrequency === '0')) newErrors.billingFrequency = 'Billing frequency is required';
    if (addedLineItems.length === 0) newErrors.products = 'At least one product is required';
    if (deliveryType === 'shipping' && shippingMethod === 'custom' && !customShippingName) newErrors.shippingName = 'Shipping name is required';
    if (deliveryType === 'pickup' && !pickupLocation) newErrors.pickupLocation = 'Pickup location is required';
    setErrors(newErrors);
    setShowErrorBanner(Object.keys(newErrors).length > 0);
    return Object.keys(newErrors).length === 0;
  }, [selectedCustomer, deliveryFrequencyInterval, subscriptionType, prepaidFrequency, addedLineItems, deliveryType, shippingMethod, customShippingName, pickupLocation]);

  // ── Computed ──
  const filteredCustomers = sampleCustomers.filter(c =>
    c.hasPayment && (
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(customerSearch.toLowerCase())
    )
  );

  const subtotal = addedLineItems.reduce((sum, p) => {
    const price = p.customPrice ?? p.price;
    return sum + price * p.quantity;
  }, 0);

  const baseShippingCost = deliveryType === 'shipping'
    ? (shippingMethod === 'custom' ? parseFloat(customShippingPrice) || 0 : shippingRates.find(r => r.value === shippingMethod)?.price || 0)
    : 0;
  const shippingCost = customDeliveryPriceEnabled ? (parseFloat(customShippingPrice) || 0) : baseShippingCost;

  const storeCreditAmount = useStoreCredit && selectedCustomer ? Math.min(selectedCustomer.storeCredit || 0, subtotal + shippingCost) : 0;
  const total = subtotal + shippingCost - storeCreditAmount;
  const hasChanges = selectedCustomer || addedLineItems.length > 0 || deliveryFrequencyInterval !== '1' || orderNote;
  const canSave = selectedCustomer && addedLineItems.length > 0;
  const checkedVariantCount = Object.keys(checkedVariants).length;

  // ── Render ──
  return (
    <Page
      backAction={{content: 'Subscriptions', url: '/subscriptions'}}
      title="Create subscription"
      subtitle="Create a subscription on behalf of a customer who requests it via email, phone, or in person."
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      {showErrorBanner && (
        <div style={{marginBottom: '16px'}}>
          <Banner tone="critical" title="Unable to create subscription" onDismiss={() => setShowErrorBanner(false)}>
            <ul style={{margin: 0, paddingLeft: '16px'}}>
              {Object.values(errors).map((err, i) => <li key={i}>{err}</li>)}
            </ul>
          </Banner>
        </div>
      )}
      <Layout>
        {/* ── MAIN COLUMN ── */}
        <Layout.Section>
          <BlockStack gap="400">

            {/* #2 Subscription Plan */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Subscription plan</Text>

                {/* Payment Type */}
                <BlockStack gap="200">
                  <Text as="span" variant="bodySm" fontWeight="semibold">Payment type</Text>
                  <RadioButton
                    label="Pay as you go"
                    helpText="Subscribers receive shipments every time they pay"
                    checked={subscriptionType === 'pay_as_you_go'}
                    onChange={() => setSubscriptionType('pay_as_you_go')}
                  />
                  <RadioButton
                    label="Auto-renew prepaid"
                    helpText="Subscribers pay in advance for multiple shipments"
                    checked={subscriptionType === 'prepaid'}
                    onChange={() => setSubscriptionType('prepaid')}
                  />
                </BlockStack>

                <Divider />

                {/* Delivery Frequency + Billing/Renewal */}
                {subscriptionType === 'pay_as_you_go' ? (
                  /* Pay as you go: Delivery frequency + Renewal day on same row */
                  <InlineStack gap="200">
                    <div style={{flex: 1}}>
                      <TextField
                        label="Delivery frequency"
                        autoComplete="off"
                        value={deliveryFrequencyInterval}
                        type="number"
                        min={1}
                        prefix="Every"
                        error={errors.deliveryFrequency}
                        onChange={(v) => { setDeliveryFrequencyInterval(v ? String(Math.max(1, parseInt(v))) : ''); setErrors(e => ({...e, deliveryFrequency: undefined})); }}
                        connectedRight={
                          <Select label="" labelHidden
                            options={[{label: 'Day(s)', value: 'day'}, {label: 'Week(s)', value: 'week'}, {label: 'Month(s)', value: 'month'}, {label: 'Year(s)', value: 'year'}]}
                            value={deliveryFrequencyUnit} onChange={setDeliveryFrequencyUnit}
                          />
                        }
                      />
                    </div>
                    {deliveryFrequencyUnit !== 'day' && (
                      <div style={{flex: 1}}>
                        <Select label="Renewal day"
                          options={deliveryFrequencyUnit === 'week'
                            ? [{label: 'Same day of the week', value: 'same_day'}, {label: 'Monday', value: '1'}, {label: 'Tuesday', value: '2'}, {label: 'Wednesday', value: '3'}, {label: 'Thursday', value: '4'}, {label: 'Friday', value: '5'}, {label: 'Saturday', value: '6'}, {label: 'Sunday', value: '7'}]
                            : [{label: deliveryFrequencyUnit === 'year' ? 'Same day of the year' : 'Same day of the month', value: 'same_day'}, {label: '1st', value: '1'}, {label: '2nd', value: '2'}, {label: '3rd', value: '3'}, ...Array.from({length: 28}, (_, i) => ({label: `${i + 4}th`, value: `${i + 4}`}))]}
                          value={renewalDay} onChange={setRenewalDay}
                        />
                      </div>
                    )}
                    {deliveryFrequencyUnit === 'year' && renewalDay !== 'same_day' && (
                      <div style={{flex: 1}}>
                        <Select label="Renewal month"
                          options={[{label: 'January', value: '1'}, {label: 'February', value: '2'}, {label: 'March', value: '3'}, {label: 'April', value: '4'}, {label: 'May', value: '5'}, {label: 'June', value: '6'}, {label: 'July', value: '7'}, {label: 'August', value: '8'}, {label: 'September', value: '9'}, {label: 'October', value: '10'}, {label: 'November', value: '11'}, {label: 'December', value: '12'}]}
                          value={renewalMonth} onChange={setRenewalMonth}
                        />
                      </div>
                    )}
                  </InlineStack>
                ) : (
                  /* Prepaid: Delivery frequency, then Billing frequency below, then Renewal day */
                  <>
                    <TextField
                      label="Delivery frequency"
                      autoComplete="off"
                      value={deliveryFrequencyInterval}
                      type="number"
                      min={1}
                      prefix="Every"
                      onChange={(v) => setDeliveryFrequencyInterval(v ? String(Math.max(1, parseInt(v))) : '')}
                      connectedRight={
                        <Select label="" labelHidden
                          options={[{label: 'Day(s)', value: 'day'}, {label: 'Week(s)', value: 'week'}, {label: 'Month(s)', value: 'month'}, {label: 'Year(s)', value: 'year'}]}
                          value={deliveryFrequencyUnit} onChange={setDeliveryFrequencyUnit}
                        />
                      }
                    />
                    <TextField
                      label="Billing frequency"
                      autoComplete="off"
                      value={prepaidFrequency}
                      type="number"
                      min={2}
                      prefix="Every"
                      suffix={deliveryFrequencyUnit.toLowerCase()}
                      error={errors.billingFrequency}
                      onChange={(v) => { setPrepaidFrequency(v); setErrors(e => ({...e, billingFrequency: undefined})); }}
                      helpText={!errors.billingFrequency ? `Pay every ${prepaidFrequency} ${deliveryFrequencyUnit.toLowerCase()}, ${deliveryFrequencyInterval} delivery each` : undefined}
                    />
                    {deliveryFrequencyUnit !== 'day' && (
                      <InlineStack gap="200">
                        <div style={{flex: 1}}>
                          <Select label="Renewal day"
                            options={deliveryFrequencyUnit === 'week'
                              ? [{label: 'Same day of the week', value: 'same_day'}, {label: 'Monday', value: '1'}, {label: 'Tuesday', value: '2'}, {label: 'Wednesday', value: '3'}, {label: 'Thursday', value: '4'}, {label: 'Friday', value: '5'}, {label: 'Saturday', value: '6'}, {label: 'Sunday', value: '7'}]
                              : [{label: deliveryFrequencyUnit === 'year' ? 'Same day of the year' : 'Same day of the month', value: 'same_day'}, {label: '1st', value: '1'}, {label: '2nd', value: '2'}, {label: '3rd', value: '3'}, ...Array.from({length: 28}, (_, i) => ({label: `${i + 4}th`, value: `${i + 4}`}))]}
                            value={renewalDay} onChange={setRenewalDay}
                          />
                        </div>
                        {deliveryFrequencyUnit === 'year' && renewalDay !== 'same_day' && (
                          <div style={{flex: 1}}>
                            <Select label="Renewal month"
                              options={[{label: 'January', value: '1'}, {label: 'February', value: '2'}, {label: 'March', value: '3'}, {label: 'April', value: '4'}, {label: 'May', value: '5'}, {label: 'June', value: '6'}, {label: 'July', value: '7'}, {label: 'August', value: '8'}, {label: 'September', value: '9'}, {label: 'October', value: '10'}, {label: 'November', value: '11'}, {label: 'December', value: '12'}]}
                              value={renewalMonth} onChange={setRenewalMonth}
                            />
                          </div>
                        )}
                      </InlineStack>
                    )}
                  </>
                )}

              </BlockStack>
            </Card>

            {/* #3 Products */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Products</Text>
                <InlineStack gap="200">
                  <div style={{flex: 1}}>
                    <TextField
                      placeholder="Search products..."
                      autoComplete="off"
                      prefix={<Icon source={SearchIcon} />}
                      onFocus={handleOpenProductModal}
                      error={errors.products}
                    />
                  </div>
                  <Button onClick={handleOpenProductModal}>Browse</Button>
                </InlineStack>

                {addedLineItems.length > 0 && (
                  <BlockStack gap="0">
                    {addedLineItems.map((item, idx) => {
                      const displayPrice = item.customPrice ?? item.price;
                      const lineTotal = displayPrice * item.quantity;
                      const hasDiscount = item.customPrice !== null && item.customPrice < item.price;
                      return (
                        <div key={item.variantId} style={{
                          padding: '12px 0',
                          borderBottom: idx < addedLineItems.length - 1 ? '1px solid #e3e3e3' : 'none',
                          display: 'flex', alignItems: 'center', gap: '12px',
                        }}>
                          <Thumbnail source={item.image} alt={item.title} size="small" />
                          <div style={{flex: 1, minWidth: 0}}>
                            <Text as="span" variant="bodyMd" fontWeight="semibold" truncate>{item.title}</Text>
                            {item.variant !== 'Default' && <Text as="span" variant="bodySm" tone="subdued">{item.variant}</Text>}
                            {item.oneTime
                              ? <Badge tone="info" size="small">One-time purchase</Badge>
                              : <Badge tone="info" size="small">Subscription</Badge>
                            }
                          </div>
                          <div style={{display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap'}}>
                            {hasDiscount && (
                              <Text as="span" variant="bodySm" textDecorationLine="line-through" tone="subdued">${item.price.toFixed(2)}</Text>
                            )}
                            <Text as="span" variant="bodySm">${displayPrice.toFixed(2)}</Text>
                            <Text as="span" variant="bodySm" tone="subdued">×</Text>
                            <Text as="span" variant="bodySm">{item.quantity}</Text>
                          </div>
                          <div style={{width: '70px', textAlign: 'right'}}>
                            <Text as="span" variant="bodyMd" fontWeight="semibold">${lineTotal.toFixed(2)}</Text>
                          </div>
                          <Popover
                            active={item._menuOpen}
                            activator={
                              <Button variant="monochromePlain" onClick={() => {
                                setAddedLineItems(prev => prev.map(p => p.variantId === item.variantId ? {...p, _menuOpen: !p._menuOpen} : {...p, _menuOpen: false}));
                              }}>•••</Button>
                            }
                            onClose={() => setAddedLineItems(prev => prev.map(p => ({...p, _menuOpen: false})))}
                          >
                            <ActionList items={[
                              {content: 'Edit product', onAction: () => {
                                setEditingProduct(item);
                                setEditQuantity(String(item.quantity));
                                setEditPrice(String(item.customPrice ?? item.price));
                                setEditProductModalOpen(true);
                                setAddedLineItems(prev => prev.map(p => ({...p, _menuOpen: false})));
                              }},
                              {
                                content: item.oneTime ? 'Set as subscription' : 'Set as one-time',
                                disabled: !item.oneTime && addedLineItems.filter(p => !p.oneTime).length <= 1,
                                onAction: () => {
                                  handleToggleOneTime(item.variantId);
                                  setAddedLineItems(prev => prev.map(p => ({...p, _menuOpen: false})));
                                },
                              },
                              {content: 'Remove', destructive: true, onAction: () => handleRemoveLineItem(item.variantId)},
                            ]} />
                          </Popover>
                        </div>
                      );
                    })}
                  </BlockStack>
                )}
              </BlockStack>
            </Card>


            {/* Scheduling & Requirements */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Scheduling & requirements</Text>

                <InlineStack gap="200">
                  <div style={{flex: 1}}>
                    <Popover
                      active={chargeDatePopoverOpen}
                      autofocusTarget="none"
                      preferredAlignment="left"
                      preferInputActivator={false}
                      preferredPosition="below"
                      activator={
                        <TextField
                          role="combobox"
                          label="Order date"
                          placeholder="MM/DD/YYYY"
                          prefix={<Icon source={CalendarIcon} />}
                          value={firstChargeDate.toLocaleDateString('en-US', {month: '2-digit', day: '2-digit', year: 'numeric'})}
                          onFocus={() => setChargeDatePopoverOpen(true)}
                          autoComplete="off"
                        />
                      }
                      onClose={() => setChargeDatePopoverOpen(false)}
                    >
                      <Box maxWidth="288px">
                        <Card>
                          <DatePicker
                            month={chargeDateMonth.month}
                            year={chargeDateMonth.year}
                            onChange={(range) => { setFirstChargeDate(range.start); setChargeDatePopoverOpen(false); }}
                            onMonthChange={(month, year) => setChargeDateMonth({month, year})}
                            selected={firstChargeDate}
                            disableDatesBefore={new Date()}
                          />
                        </Card>
                      </Box>
                    </Popover>
                  </div>
                  <div style={{flex: 1}}>
                    <TextField
                      label="Order time"
                      type="time"
                      prefix={<Icon source={ClockIcon} />}
                      value={billingHour}
                      onChange={setBillingHour}
                      autoComplete="off"
                      helpText="(GMT-05:00) Eastern Time (US & Canada)"
                    />
                  </div>
                </InlineStack>

                <Divider />

                <BlockStack gap="300">
                  <Checkbox
                    label="Set minimum number of orders"
                    checked={enabledMinOrder}
                    onChange={setEnabledMinOrder}
                  />
                  <Checkbox
                    label="Set maximum number of orders"
                    checked={enabledMaxOrder}
                    onChange={setEnabledMaxOrder}
                  />
                </BlockStack>
                {enabledMinOrder && (
                  <TextField
                    label="Minimum orders"
                    autoComplete="off"
                    type="number"
                    prefix="After"
                    suffix="Orders"
                    value={minOrderValue}
                    onChange={(v) => setMinOrderValue(v ? String(parseInt(v)) : '')}
                    min={1}
                  />
                )}
                {enabledMaxOrder && (
                  <TextField
                    label="Maximum orders"
                    autoComplete="off"
                    type="number"
                    prefix="After"
                    suffix="Orders"
                    value={maxOrderValue}
                    onChange={(v) => setMaxOrderValue(v ? String(parseInt(v)) : '')}
                    min={1}
                    error={enabledMinOrder && minOrderValue && maxOrderValue && parseInt(maxOrderValue) <= parseInt(minOrderValue) ? 'Must be greater than minimum' : undefined}
                  />
                )}
              </BlockStack>
            </Card>

          </BlockStack>
        </Layout.Section>

        {/* ── SIDEBAR ── */}
        <Layout.Section variant="oneThird">
          <BlockStack gap="400">

            {/* Order Summary — always visible */}
              <Card>
                <BlockStack gap="200">
                  <Text as="h2" variant="headingMd">Order summary</Text>
                  <Divider />
                  <InlineStack align="space-between">
                    <Text as="span" variant="bodySm">Subtotal ({addedLineItems.reduce((s, p) => s + p.quantity, 0)} items)</Text>
                    <Text as="span" variant="bodySm">${subtotal.toFixed(2)}</Text>
                  </InlineStack>
                  <InlineStack align="space-between">
                    <Text as="span" variant="bodySm">Shipping</Text>
                    <Text as="span" variant="bodySm">{addedLineItems.length > 0 ? `$${shippingCost.toFixed(2)}` : '$0.00'}</Text>
                  </InlineStack>
                  <InlineStack align="space-between">
                    <Text as="span" variant="bodySm" tone="subdued">Estimated tax (Not calculated)</Text>
                    <Text as="span" variant="bodySm" tone="subdued">$0.00</Text>
                  </InlineStack>
                  {selectedCustomer && (selectedCustomer.storeCredit || 0) > 0 && (
                    <InlineStack align="space-between" blockAlign="center">
                      <Checkbox
                        label={<BlockStack gap="0"><Text as="span" variant="bodySm">Use store credit</Text><Text as="span" variant="bodySm" tone="subdued">Balance: ${(selectedCustomer.storeCredit || 0).toFixed(2)}</Text></BlockStack>}
                        checked={useStoreCredit}
                        onChange={setUseStoreCredit}
                      />
                      {useStoreCredit && <Text as="span" variant="bodySm">-${storeCreditAmount.toFixed(2)}</Text>}
                    </InlineStack>
                  )}
                  <Divider />
                  <InlineStack align="space-between">
                    <Text as="span" variant="headingSm">Total</Text>
                    <Text as="span" variant="headingSm">${total.toFixed(2)}</Text>
                  </InlineStack>
                </BlockStack>
              </Card>

            {/* #1 Customer */}
            <Card>
              <BlockStack gap="300">
                <Text as="h2" variant="headingMd">Customer</Text>
                {!selectedCustomer ? (
                  <Popover
                    active={customerPopoverActive}
                    activator={
                      <TextField
                        placeholder="Search or create a customer"
                        value={customerSearch}
                        onChange={(v) => { setCustomerSearch(v); setCustomerPopoverActive(true); setErrors(e => ({...e, customer: undefined})); }}
                        onFocus={() => setCustomerPopoverActive(true)}
                        prefix={<Icon source={SearchIcon} />}
                        error={errors.customer}
                        autoComplete="off"
                      />
                    }
                    onClose={() => setCustomerPopoverActive(false)}
                    fullWidth
                  >
                    <Box paddingBlock="100">
                      <BlockStack gap="0">
                        <div style={{maxHeight: '280px', overflowY: 'auto'}}>
                          {filteredCustomers.map(c => (
                            <div
                              key={c.id}
                              onClick={() => handleSelectCustomer(c)}
                              style={{
                                padding: '8px 12px',
                                cursor: 'pointer',
                                borderBottom: '1px solid #f1f1f1',
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f7f7f7'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <BlockStack gap="0">
                                <Text as="span" variant="bodySm" fontWeight="semibold">{c.name}</Text>
                                <Text as="span" variant="bodySm" tone="subdued">{c.email}</Text>
                              </BlockStack>
                            </div>
                          ))}
                        </div>
                      </BlockStack>
                    </Box>
                  </Popover>
                ) : (
                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="start">
                      <Text as="h2" variant="headingMd">Customer information</Text>
                      <Button variant="monochromePlain" icon={XIcon} onClick={handleRemoveCustomer} accessibilityLabel="Remove customer" />
                    </InlineStack>
                    <BlockStack gap="050">
                      <Button variant="plain" url="https://admin.shopify.com/customers" external textAlign="start">
                        {selectedCustomer.name}
                      </Button>
                      <Text as="span" variant="bodySm" tone="subdued">{selectedCustomer.email}</Text>
                    </BlockStack>
                    <BlockStack gap="050">
                      <Text as="span" variant="bodySm" fontWeight="semibold">Store credit</Text>
                      <Text as="span" variant="bodySm">${(selectedCustomer.storeCredit || 0).toFixed(2)}</Text>
                    </BlockStack>
                    <Button size="slim" url="https://admin.shopify.com/customers" external>View in Shopify admin</Button>
                  </BlockStack>
                )}
              </BlockStack>
            </Card>

            {/* #5 Payment Method */}
            <Card>
              <BlockStack gap="300">
                <Text as="h2" variant="headingMd">Payment method</Text>
                {!selectedCustomer ? (
                  <Text as="p" variant="bodySm" tone="subdued">Select a customer first</Text>
                ) : (
                  <PaymentMethodDisplay
                    customer={selectedCustomer}
                    selectedPaymentId={selectedPaymentId}
                    onEdit={(cardId) => { setSelectedPaymentId(cardId); setPaymentModalOpen(true); }}
                  />
                )}
              </BlockStack>
            </Card>

            {/* #9 Customer Email Confirmation */}
            <Card>
              <BlockStack gap="300">
                <InlineStack align="space-between" blockAlign="center">
                  <BlockStack gap="100">
                    <Text as="h2" variant="headingMd">Email confirmation</Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      Ask customer to confirm before activating.
                    </Text>
                  </BlockStack>
                  <button
                    onClick={() => setEmailConfirmation(!emailConfirmation)}
                    style={{
                      width: '32px', height: '20px', borderRadius: '6px', border: 'none',
                      backgroundColor: emailConfirmation ? '#303030' : '#e3e3e3',
                      cursor: 'pointer', position: 'relative', transition: 'background-color 0.2s', flexShrink: 0,
                    }}
                  >
                    <div style={{
                      width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#fff',
                      position: 'absolute', top: '4px', left: emailConfirmation ? '16px' : '4px', transition: 'left 0.2s',
                    }} />
                  </button>
                </InlineStack>
                {emailConfirmation && (
                  <Banner tone="info">
                    Subscription will be created as <strong>Pending</strong>. Customer receives an email to confirm before activating.
                  </Banner>
                )}
              </BlockStack>
            </Card>

            {/* #4 Delivery Information */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Delivery information</Text>

                <BlockStack gap="200">
                  <InlineStack align="space-between">
                    <Text as="h3" variant="headingSm">Delivery method</Text>
                    <Button variant="monochromePlain" icon={EditIcon} onClick={() => { setTempDeliveryType(deliveryType); setTempPickupLocation(pickupLocation); setDeliveryMethodModalOpen(true); }} accessibilityLabel="Edit delivery method" />
                  </InlineStack>
                  <Text as="span" variant="bodySm">{deliveryType === 'shipping' ? 'Shipping' : deliveryType === 'pickup' ? 'Local pickup' : 'Local delivery'}</Text>
                </BlockStack>

                {deliveryType !== 'pickup' && selectedCustomer && (
                  <BlockStack gap="200">
                    <InlineStack align="space-between">
                      <Text as="h3" variant="headingSm">Shipping address</Text>
                      <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit address" />
                    </InlineStack>
                    <BlockStack gap="050">
                      <Text as="span" variant="bodySm">{selectedCustomer?.name}</Text>
                      <Text as="span" variant="bodySm">{selectedCustomer?.address}</Text>
                    </BlockStack>
                  </BlockStack>
                )}

                {deliveryType === 'pickup' && (
                  <BlockStack gap="200">
                    <Text as="h3" variant="headingSm">Pickup location</Text>
                    <Text as="span" variant="bodySm">{pickupLocation ? (pickupLocation === 'main' ? 'Main Store - 123 Main St' : 'Warehouse - 456 Industrial Ave') : 'Not selected'}</Text>
                  </BlockStack>
                )}

                {deliveryType === 'shipping' && (
                  <BlockStack gap="200">
                    <InlineStack align="space-between">
                      <Text as="h3" variant="headingSm">Shipping option</Text>
                      <Button variant="monochromePlain" icon={EditIcon} onClick={() => { setTempShippingMethod(shippingMethod); setTempCustomShippingName(customShippingName); setTempCustomShippingPrice(customShippingPrice); setShippingOptionModalOpen(true); }} accessibilityLabel="Edit shipping option" />
                    </InlineStack>
                    <Text as="span" variant="bodySm">
                      {shippingMethod === 'custom' ? customShippingName || 'Custom shipping' : shippingRates.find(r => r.value === shippingMethod)?.label || 'Standard Shipping'}
                    </Text>
                  </BlockStack>
                )}

                {deliveryType !== 'pickup' && (
                  <BlockStack gap="200">
                    <Text as="h3" variant="headingSm">Delivery price</Text>
                    <Checkbox
                      checked={customDeliveryPriceEnabled}
                      onChange={setCustomDeliveryPriceEnabled}
                      label="Use custom shipping price"
                    />
                    <TextField
                      disabled={!customDeliveryPriceEnabled}
                      label=""
                      labelHidden
                      autoComplete="off"
                      type="number"
                      value={customDeliveryPriceEnabled ? customShippingPrice : String(shippingCost)}
                      onChange={setCustomShippingPrice}
                      prefix="$"
                    />
                  </BlockStack>
                )}
              </BlockStack>
            </Card>

          </BlockStack>
        </Layout.Section>
      </Layout>

      {/* ── Shopify Save Bar ── */}
      {hasChanges && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 999,
          background: '#1a1a1a',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}>
          <span style={{color: '#fff', fontSize: '14px', marginRight: 'auto'}}>Unsaved changes</span>
          <Button>Discard</Button>
          <Button variant="primary" onClick={() => { if (handleValidate()) setConfirmModalOpen(true); }}>Save</Button>
        </div>
      )}

      {/* ── Modal: Select Products (2-step like codebase) ── */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={productModalStep === 'select' ? 'Select products' : (
          <InlineStack gap="300" blockAlign="center">
            <Button icon={ChevronLeftIcon} variant="plain" onClick={handleProductModalBack} />
            <Text as="span">Add products</Text>
          </InlineStack>
        )}
        primaryAction={productModalStep === 'select'
          ? {content: `Select${checkedVariantCount > 0 ? ` (${checkedVariantCount})` : ''}`, onAction: handleProductModalNext, disabled: checkedVariantCount === 0}
          : {content: 'Add', onAction: handleProductModalConfirm}
        }
        secondaryActions={productModalStep === 'select'
          ? [{content: 'Cancel', onAction: () => setProductModalOpen(false)}]
          : [{content: 'Back', onAction: handleProductModalBack}]
        }
      >
        {productModalStep === 'select' && (
          <>
            <Modal.Section>
              <TextField
                placeholder="Search products..."
                value={productSearchValue}
                onChange={setProductSearchValue}
                prefix={<Icon source={SearchIcon} />}
                clearButton
                onClearButtonClick={() => setProductSearchValue('')}
                autoComplete="off"
              />
            </Modal.Section>
            <div style={{height: '30rem', overflowY: 'auto'}}>
              {sampleProducts
                .filter(p => !productSearchValue || p.title.toLowerCase().includes(productSearchValue.toLowerCase()))
                .map((product, idx) => {
                  const isProductChecked = !!checkedProducts[product.id];
                  const indeterminate = !product.hasOnlyDefaultVariant &&
                    product.variants.some(v => checkedVariants[v.id]) &&
                    product.variants.some(v => !checkedVariants[v.id]);

                  return (
                    <div key={product.id}>
                      <Box paddingBlock="200" paddingInline="400">
                        <InlineStack align="space-between" blockAlign="center">
                          <Checkbox
                            label={
                              <InlineStack blockAlign="center" gap="300">
                                <Thumbnail size="small" source={product.image} alt={product.title} />
                                <Text as="span" fontWeight="medium">{product.title}</Text>
                              </InlineStack>
                            }
                            checked={indeterminate ? 'indeterminate' : isProductChecked}
                            onChange={() => toggleProductCheck(product)}
                          />
                          {product.hasOnlyDefaultVariant && (
                            <InlineStack gap="200">
                              <Text as="span" tone="subdued">{product.variants[0].inventoryQuantity} available</Text>
                              <Text as="span" variant="headingSm">${product.variants[0].price.toFixed(2)}</Text>
                            </InlineStack>
                          )}
                        </InlineStack>
                      </Box>
                      {!product.hasOnlyDefaultVariant && product.variants.map(variant => (
                        <Box key={variant.id} padding="200" paddingInlineStart="1000">
                          <InlineStack align="space-between" blockAlign="center">
                            <Checkbox
                              label={<Text as="span" fontWeight="medium">{variant.title}</Text>}
                              checked={!!checkedVariants[variant.id]}
                              onChange={() => toggleVariantCheck(variant, product)}
                            />
                            <InlineStack gap="200">
                              <Text as="span" tone="subdued">{variant.inventoryQuantity} available</Text>
                              <Text as="span" variant="headingSm">${variant.price.toFixed(2)}</Text>
                            </InlineStack>
                          </InlineStack>
                        </Box>
                      ))}
                      {idx < sampleProducts.length - 1 && <Divider />}
                    </div>
                  );
                })}
            </div>
          </>
        )}
        {productModalStep === 'review' && (
          <div style={{maxHeight: '30rem', overflowY: 'auto', padding: '16px'}}>
            <BlockStack gap="400">
              {Object.values(checkedVariants).map(variant => {
                const product = checkedProducts[variant.productId];
                return (
                  <InlineStack key={variant.id} blockAlign="center" align="space-between">
                    <InlineStack gap="300" blockAlign="center">
                      <Thumbnail size="small" source={product?.image || ''} alt={product?.title || ''} />
                      <BlockStack>
                        <Text as="span" fontWeight="bold">{product?.title}</Text>
                        {!product?.hasOnlyDefaultVariant && <Text as="span" tone="subdued">{variant.title}</Text>}
                      </BlockStack>
                    </InlineStack>
                    <div style={{width: '20%'}}>
                      <TextField
                        autoComplete="off"
                        type="number"
                        value={String(variantQuantities[variant.id] || 1)}
                        onChange={(v) => setVariantQuantities(q => ({...q, [variant.id]: parseInt(v) || 1}))}
                        min={1}
                        label="Qty"
                        labelHidden
                        connectedRight={
                          <Button icon={DeleteIcon} variant="plain" onClick={() => toggleVariantCheck(variant, product)} />
                        }
                      />
                    </div>
                  </InlineStack>
                );
              })}
            </BlockStack>
          </div>
        )}
      </Modal>

      {/* ── Modal: Edit Product ── */}
      <Modal
        open={editProductModalOpen}
        onClose={() => setEditProductModalOpen(false)}
        title="Edit product"
        primaryAction={{content: 'Save', onAction: handleSaveEditProduct}}
        secondaryActions={[{content: 'Cancel', onAction: () => setEditProductModalOpen(false)}]}
      >
        <Modal.Section>
          <BlockStack gap="400">
            {editingProduct && (
              <InlineStack gap="300" blockAlign="center">
                <Thumbnail source={editingProduct.image} alt={editingProduct.title} size="small" />
                <Text as="span" variant="bodyMd" fontWeight="semibold">{editingProduct.title}</Text>
              </InlineStack>
            )}
            <TextField
              label="Quantity"
              type="number"
              value={editQuantity}
              onChange={setEditQuantity}
              min={1}
              autoComplete="off"
            />
            <TextField
              label="Price"
              type="number"
              value={editPrice}
              onChange={setEditPrice}
              prefix="$"
              autoComplete="off"
            />
          </BlockStack>
        </Modal.Section>
      </Modal>

      {/* ── Modal: Update Address ── */}
      <Modal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Update address"
        primaryAction={{content: 'Save', onAction: () => {
          const fullAddress = [addressForm.address1, addressForm.address2, addressForm.city, addressForm.provinceCode, addressForm.zip, addressForm.countryCode].filter(Boolean).join(', ');
          if (selectedCustomer) {
            setSelectedCustomer({...selectedCustomer, name: `${addressForm.firstName} ${addressForm.lastName}`.trim(), address: fullAddress});
          }
          setAddressModalOpen(false);
        }}}
        secondaryActions={[{content: 'Cancel', onAction: () => setAddressModalOpen(false)}]}
        size="small"
      >
        <Modal.Section>
          <BlockStack gap="300">
            <InlineStack gap="300" wrap={false}>
              <div style={{flex: 1}}>
                <Select
                  label="Country"
                  options={countries}
                  value={addressForm.countryCode}
                  onChange={(val) => setAddressForm({...addressForm, countryCode: val, provinceCode: ''})}
                />
              </div>
              <div style={{flex: 1}}>
                {(provincesByCountry[addressForm.countryCode] || []).length > 0 ? (
                  <Select
                    label="Province"
                    options={[{label: 'Select province', value: ''}, ...(provincesByCountry[addressForm.countryCode] || [])]}
                    value={addressForm.provinceCode}
                    onChange={(val) => setAddressForm({...addressForm, provinceCode: val})}
                  />
                ) : (
                  <TextField label="Province" value={addressForm.provinceCode} onChange={(val) => setAddressForm({...addressForm, provinceCode: val})} autoComplete="off" />
                )}
              </div>
            </InlineStack>
            <InlineStack gap="300" wrap={false}>
              <div style={{flex: 1}}>
                <TextField label="First name" value={addressForm.firstName} onChange={(val) => setAddressForm({...addressForm, firstName: val})} autoComplete="off" />
              </div>
              <div style={{flex: 1}}>
                <TextField label="Last name" value={addressForm.lastName} onChange={(val) => setAddressForm({...addressForm, lastName: val})} autoComplete="off" />
              </div>
            </InlineStack>
            <InlineStack gap="300" wrap={false}>
              <div style={{flex: 1}}>
                <TextField label="Address 1" value={addressForm.address1} onChange={(val) => setAddressForm({...addressForm, address1: val})} autoComplete="off" />
              </div>
              <div style={{flex: 1}}>
                <TextField label="Address 2" value={addressForm.address2} onChange={(val) => setAddressForm({...addressForm, address2: val})} autoComplete="off" />
              </div>
            </InlineStack>
            <InlineStack gap="300" wrap={false}>
              <div style={{flex: 1}}>
                <TextField label="Company" value={addressForm.company} onChange={(val) => setAddressForm({...addressForm, company: val})} autoComplete="off" />
              </div>
              <div style={{flex: 1}}>
                <TextField label="Zip" value={addressForm.zip} onChange={(val) => setAddressForm({...addressForm, zip: val})} autoComplete="off" />
              </div>
            </InlineStack>
            <InlineStack gap="300" wrap={false}>
              <div style={{flex: 1}}>
                <TextField label="Phone" value={addressForm.phone} onChange={(val) => setAddressForm({...addressForm, phone: val})} autoComplete="off" />
              </div>
              <div style={{flex: 1}}>
                <TextField label="City" value={addressForm.city} onChange={(val) => setAddressForm({...addressForm, city: val})} autoComplete="off" />
              </div>
            </InlineStack>
          </BlockStack>
        </Modal.Section>
      </Modal>

      {/* ── Modal: Delivery Method ── */}
      <Modal
        open={deliveryMethodModalOpen}
        onClose={() => setDeliveryMethodModalOpen(false)}
        title="Delivery method"
        primaryAction={{content: 'Save', onAction: () => {
          setDeliveryType(tempDeliveryType);
          setPickupLocation(tempPickupLocation);
          setDeliveryMethodModalOpen(false);
        }}}
        secondaryActions={[{content: 'Cancel', onAction: () => setDeliveryMethodModalOpen(false)}]}
      >
        <Modal.Section>
          <BlockStack gap="400">
            <Select
              label="Delivery method"
              options={[
                {label: 'Shipping', value: 'shipping'},
                {label: 'Local pickup', value: 'pickup'},
                {label: 'Local delivery', value: 'local'},
              ]}
              value={tempDeliveryType}
              onChange={setTempDeliveryType}
            />
            {tempDeliveryType === 'pickup' && (
              <Select
                label="Pickup location"
                options={[
                  {label: 'Select a location', value: ''},
                  {label: 'Main Store - 123 Main St', value: 'main'},
                  {label: 'Warehouse - 456 Industrial Ave', value: 'warehouse'},
                ]}
                value={tempPickupLocation}
                onChange={setTempPickupLocation}
              />
            )}
          </BlockStack>
        </Modal.Section>
      </Modal>

      {/* ── Modal: Shipping Option ── */}
      <Modal
        open={shippingOptionModalOpen}
        onClose={() => setShippingOptionModalOpen(false)}
        title="Shipping option"
        primaryAction={{content: 'Save', onAction: () => {
          setShippingMethod(tempShippingMethod);
          setCustomShippingName(tempCustomShippingName);
          setCustomShippingPrice(tempCustomShippingPrice);
          setShippingOptionModalOpen(false);
        }}}
        secondaryActions={[{content: 'Cancel', onAction: () => setShippingOptionModalOpen(false)}]}
      >
        <Modal.Section>
          <BlockStack gap="300">
            {shippingRates.map(rate => (
              <RadioButton
                key={rate.value}
                label={rate.label}
                checked={tempShippingMethod === rate.value}
                onChange={() => setTempShippingMethod(rate.value)}
              />
            ))}
            <RadioButton
              label="Custom shipping"
              checked={tempShippingMethod === 'custom'}
              onChange={() => setTempShippingMethod('custom')}
            />
            {tempShippingMethod === 'custom' && (
              <InlineStack gap="200">
                <div style={{flex: 1}}>
                  <TextField label="Name" value={tempCustomShippingName} onChange={setTempCustomShippingName} autoComplete="off" />
                </div>
                <div style={{flex: 1}}>
                  <TextField label="Price" type="number" value={tempCustomShippingPrice} onChange={setTempCustomShippingPrice} prefix="$" autoComplete="off" />
                </div>
              </InlineStack>
            )}
          </BlockStack>
        </Modal.Section>
      </Modal>

      {/* ── Modal: Payment Method ── */}
      <Modal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Payment method"
        primaryAction={{content: 'Save', onAction: () => setPaymentModalOpen(false)}}
        secondaryActions={[{content: 'Cancel', onAction: () => setPaymentModalOpen(false)}]}
      >
        <Modal.Section>
          <BlockStack gap="300">
            <Banner tone="info" onDismiss={() => {}}>
              Select card that will be used for this subscription and able to update via a link sent to your customer
            </Banner>
            <Card padding="0">
              {selectedCustomer?.cards?.map((card, idx) => (
                <div key={card.id}>
                  <Box padding="400">
                    <RadioButton
                      label={
                        <BlockStack gap="200">
                          <InlineStack gap="200" blockAlign="center">
                            <div style={{
                              width: '28px', height: '20px', borderRadius: '4px', border: '1px solid #ebebeb',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              backgroundColor: card.brand === 'Visa' ? '#1a1f71' : '#eb001b',
                              color: '#fff', fontSize: '8px', fontWeight: 700,
                            }}>{card.brand === 'Visa' ? 'V' : 'MC'}</div>
                            <Text as="span" variant="bodyMd">{card.brand} •••• •••• •••• {card.last4}</Text>
                            {card.revoked && <Badge tone="critical">Revoked</Badge>}
                          </InlineStack>
                          <Text as="span" variant="bodySm" tone="subdued">Expires {card.expiry}</Text>
                        </BlockStack>
                      }
                      id={card.id}
                      checked={selectedPaymentId === card.id}
                      onChange={() => setSelectedPaymentId(card.id)}
                      disabled={card.revoked}
                    />
                  </Box>
                  {idx < selectedCustomer.cards.length - 1 && <Divider />}
                </div>
              ))}
            </Card>
          </BlockStack>
        </Modal.Section>
      </Modal>

      {/* ── Modal: Confirm Create Subscription ── */}
      <Modal
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title="Confirm subscription"
        primaryAction={{content: 'Confirm', onAction: () => setConfirmModalOpen(false)}}
        secondaryActions={[{content: 'Cancel', onAction: () => setConfirmModalOpen(false)}]}
      >
        <Modal.Section>
          <Text as="p" variant="bodyMd">
            The customer agrees with this subscription and allows us to automatically charge their credit card on the selected billing date and according to the subscription schedule.
          </Text>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
