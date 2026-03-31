import {useState} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Badge,
  Button,
  Tabs,
  Divider,
  Box,
  Thumbnail,
  Icon,
  Tooltip,
  Banner,
  TextField,
  Checkbox,
} from '@shopify/polaris';
import {
  EditIcon,
  PackageIcon,
  BlogIcon,
  NoteIcon,
  ViewIcon,
} from '@shopify/polaris-icons';
import {useParams} from 'react-router-dom';

// ── Sample Contracts ──
const contracts = {
  // 1. Normal subscription (from storefront checkout)
  normal: {
    id: '9157709414',
    status: 'Active',
    createdAt: 'Mar 15, 2026',
    customer: {name: 'Philip Le', email: 'philip@example.com', phone: '+84 912 345 678'},
    paymentType: 'Pay as you go',
    deliveryFrequency: 'Every 1 month',
    renewalDay: 'Same day of the month',
    nextBillingDate: 'Apr 15, 2026',
    products: [
      {id: '1', title: 'Premium Coffee Beans', variant: '500g - Dark Roast', price: 24.99, quantity: 2, image: 'https://placehold.co/40x40/06b6d4/fff?text=CB'},
      {id: '2', title: 'Organic Protein Powder', variant: 'Chocolate - 1kg', price: 39.99, quantity: 1, image: 'https://placehold.co/40x40/ec4899/fff?text=PP'},
    ],
    discount: {type: 'percentage', value: 10, label: '10% off'},
    shipping: {method: 'Shipping', address: 'Philip Le\n123 Main St\nHo Chi Minh City, Vietnam', option: 'Standard Shipping', price: 5.99},
    payment: {brand: 'Visa', last4: '4242', expiry: '12/27'},
    note: 'Please deliver before 5pm',
    customAttributes: [],
    hasBox: false,
    isManual: false,
  },
  // 2. Dynamic box subscription
  box: {
    id: '9108724158',
    status: 'Active',
    createdAt: 'Mar 03, 2026',
    customer: {name: 'John Smith', email: 'john@example.com', phone: '+1 555 123 4567'},
    paymentType: 'Pay as you go',
    deliveryFrequency: 'Every 1 week',
    renewalDay: 'Monday',
    nextBillingDate: 'Mar 24, 2026',
    products: [
      {id: '1', title: 'Monthly Snack Box', variant: 'Premium', price: 49.99, quantity: 1, image: 'https://placehold.co/40x40/7c3aed/fff?text=SB', isBoxParent: true},
      {id: '2', title: 'Chocolate Chip Cookies', variant: 'Pack of 6', price: 8.99, quantity: 2, image: 'https://placehold.co/40x40/f59e0b/fff?text=CC', isBoxChild: true},
      {id: '3', title: 'Trail Mix', variant: '250g', price: 6.99, quantity: 1, image: 'https://placehold.co/40x40/10b981/fff?text=TM', isBoxChild: true},
      {id: '4', title: 'Granola Bar', variant: 'Oats & Honey', price: 3.99, quantity: 3, image: 'https://placehold.co/40x40/3b82f6/fff?text=GB', isBoxChild: true},
    ],
    discount: null,
    shipping: {method: 'Shipping', address: 'John Smith\n456 Oak Ave\nNew York, NY 10001', option: 'Express Shipping', price: 12.99},
    payment: {brand: 'Mastercard', last4: '8888', expiry: '06/28'},
    note: '',
    customAttributes: [],
    hasBox: true,
    isManual: false,
  },
  // 3. Manually created subscription
  manual: {
    id: '9108753649',
    status: 'Pending',
    createdAt: 'Mar 20, 2026',
    customer: {name: 'Vũ Ngọc', email: 'ngocvtb@avadagroup.com', phone: '+84 987 654 321'},
    paymentType: 'Auto-renew Prepaid',
    deliveryFrequency: 'Every 1 month',
    billingFrequency: 'Every 3 months',
    renewalDay: '15th',
    nextBillingDate: '---',
    products: [
      {id: '1', title: 'Daily Vitamin Pack', variant: '30-day supply', price: 19.99, quantity: 1, image: 'https://placehold.co/40x40/f59e0b/fff?text=VP'},
      {id: '2', title: 'Organic Protein Powder', variant: 'Vanilla - 1kg', price: 39.99, quantity: 1, image: 'https://placehold.co/40x40/ec4899/fff?text=PP', oneTime: true},
    ],
    discount: {type: 'fixed', value: 5, label: '$5.00 off'},
    shipping: {method: 'Shipping', address: 'Vũ Ngọc\n789 Pine Rd\nHo Chi Minh City, Vietnam', option: 'Standard Shipping', price: 5.99},
    payment: null,
    note: 'Customer called to subscribe - B2B wholesale pricing applied',
    customAttributes: [{key: 'source', value: 'manual'}, {key: 'sales_rep', value: 'Philip'}],
    hasBox: false,
    isManual: true,
  },
};

// ── Status Badge ──
function StatusBadge({status}) {
  const toneMap = {Active: 'success', Paused: 'warning', Cancelled: 'critical', Expired: undefined, Pending: 'info'};
  return <Badge tone={toneMap[status]}>{status}</Badge>;
}

// ── Payment Card Display ──
function PaymentCardBadge({brand}) {
  return (
    <div style={{
      width: '28px', height: '20px', borderRadius: '4px', border: '1px solid #ebebeb',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: brand === 'Visa' ? '#1a1f71' : '#eb001b',
      color: '#fff', fontSize: '8px', fontWeight: 700,
    }}>{brand === 'Visa' ? 'V' : 'MC'}</div>
  );
}

// ── Main Component ──
export default function SubscriptionDetail() {
  const {type} = useParams();
  const contract = contracts[type] || contracts.normal;
  const [selectedTab, setSelectedTab] = useState(0);

  const tabs = [
    {id: 'details', content: 'Details'},
    {id: 'upcoming', content: 'Upcoming orders'},
    {id: 'history', content: 'History'},
  ];

  const subtotal = contract.products.reduce((sum, p) => sum + p.price * p.quantity, 0);

  return (
    <Page
      backAction={{content: 'Subscriptions', url: '/subscriptions'}}
      title={`#${contract.id}`}
      titleMetadata={
        <InlineStack gap="200" blockAlign="center">
          <StatusBadge status={contract.status} />
          {contract.hasBox && (
            <Tooltip content="Contain dynamic box"><Icon source={PackageIcon} tone="subdued" /></Tooltip>
          )}
          {contract.isManual && (
            <Tooltip content="Created manually"><Icon source={BlogIcon} tone="subdued" /></Tooltip>
          )}
        </InlineStack>
      }
      subtitle={`Created on ${contract.createdAt}`}
      secondaryActions={[{content: 'View Customer Portal', icon: ViewIcon}]}
      pagination={{hasPrevious: true, hasNext: true}}
    >
      {/* Pending Banner */}
      {contract.status === 'Pending' && (
        <div style={{marginBottom: '16px'}}>
          <Banner tone="info">
            This subscription is waiting for customer email confirmation. The subscription will activate once the customer confirms.
          </Banner>
        </div>
      )}

      {/* No payment Banner */}
      {!contract.payment && (
        <div style={{marginBottom: '16px'}}>
          <Banner tone="warning">
            This customer doesn't have a payment method. A link has been sent to add their payment details.
          </Banner>
        </div>
      )}

      <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
        {selectedTab === 0 && (
          <div style={{paddingTop: '16px'}}>
            <Layout>
              {/* ── MAIN COLUMN ── */}
              <Layout.Section>
                <BlockStack gap="400">

                  {/* Products */}
                  <Card>
                    <BlockStack gap="400">
                      <InlineStack align="space-between">
                        <Text as="h2" variant="headingMd">Products</Text>
                        {contract.status === 'Active' && <Button size="slim">Add product</Button>}
                      </InlineStack>

                      {contract.products.map((product, idx) => (
                        <div key={product.id}>
                          <div style={{
                            display: 'flex', alignItems: 'center', gap: '12px',
                            paddingLeft: product.isBoxChild ? '32px' : '0',
                          }}>
                            <Thumbnail source={product.image} alt={product.title} size="small" />
                            <div style={{flex: 1, minWidth: 0}}>
                              <InlineStack gap="200" blockAlign="center">
                                <Text as="span" variant="bodyMd" fontWeight="semibold">{product.title}</Text>
                                {product.isBoxParent && <Badge tone="info" size="small">Box</Badge>}
                                {product.oneTime && <Badge tone="info" size="small">One-time purchase</Badge>}
                              </InlineStack>
                              <Text as="span" variant="bodySm" tone="subdued">{product.variant}</Text>
                              {contract.discount && !product.oneTime && !product.isBoxChild && (
                                <Text as="span" variant="bodySm" tone="subdued">💰 {contract.discount.label}</Text>
                              )}
                            </div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap'}}>
                              <Text as="span" variant="bodySm">${product.price.toFixed(2)}</Text>
                              <Text as="span" variant="bodySm" tone="subdued">×</Text>
                              <Text as="span" variant="bodySm">{product.quantity}</Text>
                            </div>
                            <div style={{width: '70px', textAlign: 'right'}}>
                              <Text as="span" variant="bodyMd" fontWeight="semibold">${(product.price * product.quantity).toFixed(2)}</Text>
                            </div>
                            <Button variant="monochromePlain">•••</Button>
                          </div>
                          {idx < contract.products.length - 1 && <div style={{paddingTop: '12px'}}><Divider /></div>}
                        </div>
                      ))}

                      <Divider />
                      <InlineStack align="end">
                        <div style={{width: '200px'}}>
                          <BlockStack gap="100">
                            <InlineStack align="space-between">
                              <Text as="span" variant="bodySm">Subtotal</Text>
                              <Text as="span" variant="bodySm">${subtotal.toFixed(2)}</Text>
                            </InlineStack>
                            <InlineStack align="space-between">
                              <Text as="span" variant="bodySm">Shipping</Text>
                              <Text as="span" variant="bodySm">${contract.shipping.price.toFixed(2)}</Text>
                            </InlineStack>
                            <InlineStack align="space-between">
                              <Text as="span" variant="headingSm">Total</Text>
                              <Text as="span" variant="headingSm">${(subtotal + contract.shipping.price).toFixed(2)}</Text>
                            </InlineStack>
                          </BlockStack>
                        </div>
                      </InlineStack>
                    </BlockStack>
                  </Card>

                  {/* Upcoming Order (only for active) */}
                  {contract.status === 'Active' && (
                    <Card>
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">Upcoming order</Text>
                        <InlineStack align="space-between">
                          <BlockStack gap="050">
                            <Text as="span" variant="bodySm">Next billing date</Text>
                            <Text as="span" variant="bodyMd" fontWeight="semibold">{contract.nextBillingDate}</Text>
                          </BlockStack>
                          <InlineStack gap="200">
                            <Button size="slim">Reschedule</Button>
                            <Button size="slim">Skip</Button>
                            <Button size="slim" variant="primary">Attempt billing</Button>
                          </InlineStack>
                        </InlineStack>
                      </BlockStack>
                    </Card>
                  )}
                </BlockStack>
              </Layout.Section>

              {/* ── SIDEBAR ── */}
              <Layout.Section variant="oneThird">
                <BlockStack gap="400">

                  {/* Notes */}
                  <Card>
                    <BlockStack gap="200">
                      <InlineStack align="space-between">
                        <Text as="h2" variant="headingMd">Notes</Text>
                        <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit note" />
                      </InlineStack>
                      <Text as="p" variant="bodySm" tone={contract.note ? undefined : 'subdued'}>
                        {contract.note || 'No notes from customer'}
                      </Text>
                    </BlockStack>
                  </Card>

                  {/* Payment Option */}
                  <Card>
                    <BlockStack gap="200">
                      <InlineStack align="space-between">
                        <Text as="h2" variant="headingMd">Payment option</Text>
                        <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit payment option" />
                      </InlineStack>
                      <BlockStack gap="050">
                        <Text as="span" variant="bodySm" tone="subdued">Payment type</Text>
                        <Text as="span" variant="bodySm">{contract.paymentType}</Text>
                      </BlockStack>
                      <BlockStack gap="050">
                        <Text as="span" variant="bodySm" tone="subdued">Delivery frequency</Text>
                        <Text as="span" variant="bodySm">{contract.deliveryFrequency}</Text>
                      </BlockStack>
                      {contract.billingFrequency && (
                        <BlockStack gap="050">
                          <Text as="span" variant="bodySm" tone="subdued">Billing frequency</Text>
                          <Text as="span" variant="bodySm">{contract.billingFrequency}</Text>
                        </BlockStack>
                      )}
                      <BlockStack gap="050">
                        <Text as="span" variant="bodySm" tone="subdued">Renewal day</Text>
                        <Text as="span" variant="bodySm">{contract.renewalDay}</Text>
                      </BlockStack>
                    </BlockStack>
                  </Card>

                  {/* Customer Information */}
                  <Card>
                    <BlockStack gap="200">
                      <Text as="h2" variant="headingMd">Customer information</Text>
                      <BlockStack gap="050">
                        <Button variant="plain" textAlign="start" url="https://admin.shopify.com/customers" external>
                          {contract.customer.name}
                        </Button>
                        <Text as="span" variant="bodySm" tone="subdued">{contract.customer.email}</Text>
                        {contract.customer.phone && <Text as="span" variant="bodySm" tone="subdued">{contract.customer.phone}</Text>}
                      </BlockStack>
                    </BlockStack>
                  </Card>

                  {/* Discounts */}
                  {contract.discount && (
                    <Card>
                      <BlockStack gap="200">
                        <InlineStack align="space-between">
                          <Text as="h2" variant="headingMd">Discounts</Text>
                          <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit discount" />
                        </InlineStack>
                        <Text as="span" variant="bodySm">{contract.discount.label}</Text>
                      </BlockStack>
                    </Card>
                  )}

                  {/* Delivery Information */}
                  <Card>
                    <BlockStack gap="300">
                      <Text as="h2" variant="headingMd">Delivery information</Text>
                      <BlockStack gap="200">
                        <InlineStack align="space-between">
                          <Text as="span" variant="headingSm">Delivery method</Text>
                          <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit delivery method" />
                        </InlineStack>
                        <Text as="span" variant="bodySm">{contract.shipping.method}</Text>
                      </BlockStack>
                      <BlockStack gap="200">
                        <InlineStack align="space-between">
                          <Text as="span" variant="headingSm">Shipping address</Text>
                          <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit address" />
                        </InlineStack>
                        <Text as="span" variant="bodySm">{contract.shipping.address.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}</Text>
                      </BlockStack>
                      <BlockStack gap="200">
                        <InlineStack align="space-between">
                          <Text as="span" variant="headingSm">Shipping option</Text>
                          <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit shipping option" />
                        </InlineStack>
                        <Text as="span" variant="bodySm">{contract.shipping.option}</Text>
                      </BlockStack>
                      <BlockStack gap="200">
                        <Text as="span" variant="headingSm">Delivery price</Text>
                        <Checkbox label="Use custom shipping price" checked={false} onChange={() => {}} />
                        <TextField label="" labelHidden disabled value={String(contract.shipping.price)} prefix="$" autoComplete="off" />
                      </BlockStack>
                    </BlockStack>
                  </Card>

                  {/* Custom Attributes */}
                  {contract.customAttributes.length > 0 && (
                    <Card>
                      <BlockStack gap="200">
                        <InlineStack align="space-between">
                          <Text as="h2" variant="headingMd">Custom attributes</Text>
                          <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit attributes" />
                        </InlineStack>
                        {contract.customAttributes.map((attr, i) => (
                          <InlineStack key={i} align="space-between">
                            <Text as="span" variant="bodySm" tone="subdued">{attr.key}</Text>
                            <Text as="span" variant="bodySm">{attr.value}</Text>
                          </InlineStack>
                        ))}
                      </BlockStack>
                    </Card>
                  )}

                  {/* Payment Method */}
                  <Card>
                    <BlockStack gap="200">
                      <InlineStack align="space-between">
                        <Text as="h2" variant="headingMd">Payment method</Text>
                        {contract.payment && <Button variant="monochromePlain" icon={EditIcon} accessibilityLabel="Edit payment" />}
                      </InlineStack>
                      {contract.payment ? (
                        <BlockStack gap="050">
                          <InlineStack gap="200" blockAlign="center">
                            <PaymentCardBadge brand={contract.payment.brand} />
                            <Text as="span" variant="bodySm" fontWeight="semibold">{contract.payment.brand} •••• •••• •••• {contract.payment.last4}</Text>
                          </InlineStack>
                          <Text as="span" variant="bodySm" tone="subdued">Expires {contract.payment.expiry}</Text>
                        </BlockStack>
                      ) : (
                        <Text as="span" variant="bodySm" tone="subdued">No payment method — waiting for customer to add</Text>
                      )}
                    </BlockStack>
                  </Card>

                </BlockStack>
              </Layout.Section>
            </Layout>
          </div>
        )}

        {selectedTab === 1 && (
          <div style={{padding: '16px 0'}}>
            <Card>
              <Text as="p" variant="bodySm" tone="subdued">
                {contract.status === 'Active' ? 'Upcoming orders will appear here.' : 'No upcoming orders — subscription is not active.'}
              </Text>
            </Card>
          </div>
        )}

        {selectedTab === 2 && (
          <div style={{padding: '16px 0'}}>
            <Card>
              <Text as="p" variant="bodySm" tone="subdued">Activity history will appear here.</Text>
            </Card>
          </div>
        )}
      </Tabs>
    </Page>
  );
}
