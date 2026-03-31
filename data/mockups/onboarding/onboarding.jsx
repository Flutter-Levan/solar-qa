/**
 * MOCKUP: Onboarding Flow
 * Reference: product/codebase/packages/assets/src/pages/Onboarding/
 *
 * Steps:
 * 0. Welcome — illustration + "Get started"
 * 1. Choose product — search + scrollable product list
 * 2. Set delivery options — frequency + discount + plans + preview
 * 3. Choose widget layout — 3 layout options + preview
 * 4. Enable app & add widget — 2 task cards
 */
import {useState, useCallback} from 'react';
import './onboarding.css';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Box,
  Text,
  Button,
  ButtonGroup,
  TextField,
  Icon,
  Thumbnail,
  Divider,
  InlineGrid,
  Scrollable,
  Select,
  Checkbox,
  useBreakpoints,
} from '@shopify/polaris';
import {
  SearchIcon,
  CheckIcon,
  DeleteIcon,
  PlusCircleIcon,
  ExternalIcon,
  EditIcon,
} from '@shopify/polaris-icons';

// ── Sample Data ──
const sampleProducts = [
  {id: 'p1', title: 'Colombian Single Origin Coffee', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=80&h=80&fit=crop'},
  {id: 'p2', title: 'Ethiopian Yirgacheffe Beans', image: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=80&h=80&fit=crop'},
  {id: 'p3', title: 'Organic Matcha Powder', image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=80&h=80&fit=crop'},
  {id: 'p4', title: 'Chamomile Herbal Tea', image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=80&h=80&fit=crop'},
  {id: 'p5', title: 'Cold Brew Concentrate', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=80&h=80&fit=crop'},
  {id: 'p6', title: 'Vanilla Protein Shake Mix', image: 'https://images.unsplash.com/photo-1622485831930-34623dafc5d8?w=80&h=80&fit=crop'},
];

// ── Progress Bar ──
function ProgressBar({step, total}) {
  return (
    <InlineStack gap="200" align="center">
      {Array.from({length: total}, (_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: '4px',
            borderRadius: '2px',
            background: i <= step ? 'var(--p-color-bg-fill-brand)' : 'var(--p-color-bg-fill-secondary)',
            transition: 'background 0.3s',
          }}
        />
      ))}
    </InlineStack>
  );
}

// ── Step 0: Welcome ──
function WelcomeStep({onNext}) {
  return (
    <InlineGrid columns={{xs: 1, md: 2}} gap="400">
      {/* Left: Illustration */}
      <Box padding="400" background="bg-surface-secondary" borderRadius="200">
        <InlineStack align="center" blockAlign="center">
          <div style={{height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Text as="p" variant="headingLg" tone="subdued">🎉</Text>
          </div>
        </InlineStack>
      </Box>

      {/* Right: Content */}
      <BlockStack align="center" gap="400">
        <Text alignment="center" as="h2" variant="headingXl">
          We're thrilled to have you on board!
        </Text>
        <BlockStack gap="200">
          <Text alignment="center" as="p" variant="bodyLg">
            Our support team is here to assist you every step of the way.
          </Text>
          <Text alignment="center" as="p" variant="bodyLg">
            Follow these easy steps to set up your first subscription and start selling.
          </Text>
        </BlockStack>
        <InlineStack align="center">
          <Button onClick={onNext} variant="primary">Get started</Button>
        </InlineStack>
      </BlockStack>
    </InlineGrid>
  );
}

// ── Step 1: Choose Products (V2 — multi-select with Checkbox) ──
function Step1({selected, onToggle}) {
  const [search, setSearch] = useState('');
  const filtered = sampleProducts.filter(p =>
    !search || p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <InlineStack align="center">
      <Box maxWidth="628px">
        <BlockStack gap="300">
          <Text alignment="center" as="h2" variant="headingXl">
            Choose products for your #1 subscription plan
          </Text>
          <Text alignment="center" as="p" variant="bodyLg">
            Customers will be able to subscribe to your product, in addition to making one-time purchase.
          </Text>

          <TextField
            autoComplete="off"
            label=""
            prefix={<Icon source={SearchIcon} />}
            placeholder="Search product"
            value={search}
            onChange={setSearch}
          />

          <div className="Avada-Scrollable__Wrapper">
            <Box borderWidth="025" borderColor="border" borderRadius="300">
              <Scrollable scrollbarWidth={filtered.length > 5 ? 'thin' : 'none'} scrollbarGutter="stable" style={{maxHeight: '380px'}}>
                {filtered.map((product) => {
                  const isSelected = selected.includes(product.id);
                  return (
                    <div
                      key={product.id}
                      className={['Avada-Scrollable__Item', isSelected && '--Active'].filter(Boolean).join(' ')}
                      onClick={() => onToggle(product.id)}
                    >
                      <Box padding="300">
                        <InlineStack align="space-between" blockAlign="center">
                          <InlineStack gap="300" blockAlign="center">
                            <Checkbox checked={isSelected} onChange={() => {}} label="" />
                            <Thumbnail size="small" source={product.image} alt={product.title} />
                            <Text as="p" variant="bodyMd" fontWeight="semibold">{product.title}</Text>
                          </InlineStack>
                        </InlineStack>
                      </Box>
                    </div>
                  );
                })}
              </Scrollable>
            </Box>
          </div>
        </BlockStack>
      </Box>
    </InlineStack>
  );
}

// ── Step 2: Set Delivery Options (V2) ──
function Step2({plans, setPlans, frequency, setFrequency, discountType, setDiscountType, paymentType, setPaymentType}) {
  const frequencyLabel = {DAY: 'day(s)', WEEK: 'week(s)', MONTH: 'month(s)'};
  const frequencyLabelShort = {DAY: 'day', WEEK: 'week', MONTH: 'month'};

  const addPlan = () => {
    if (plans.length >= 6) return;
    const lastPlan = plans[plans.length - 1];
    setPlans([...plans, {id: Date.now(), frequencyValue: String(Number(lastPlan.frequencyValue) + 1), discountValue: lastPlan.discountValue}]);
  };

  const removePlan = (id) => {
    if (plans.length <= 1) return;
    setPlans(plans.filter(p => p.id !== id));
  };

  const updatePlan = (id, key, value) => {
    setPlans(plans.map(p => p.id === id ? {...p, [key]: value} : p));
  };

  const discountSuffix = discountType === 'percentage' ? '%' : '$';
  const firstPlan = plans[0] || {};
  const discountLabel = Number(firstPlan.discountValue) > 0 ? `Save ${firstPlan.discountValue}${discountSuffix}` : '';

  return (
    <InlineGrid columns={{xs: 1, lg: '1fr 1fr'}} gap="400">
      {/* Left: Form */}
      <BlockStack gap="400">
        <Text as="h2" variant="headingXl">Set delivery options for this plan</Text>
        <Text as="p" variant="bodyMd">
          Customers will be able to choose how often they want to receive your product
        </Text>

        {/* 3 Dropdowns Row */}
        <InlineGrid columns={3} gap="300">
          <Select
            label="Payment type"
            options={[
              {label: 'Pay as you go', value: 'pay-as-you-go'},
              {label: 'Prepaid', value: 'prepaid'},
            ]}
            value={paymentType}
            onChange={setPaymentType}
          />
          <Select
            label="Delivery interval"
            options={[
              {label: 'Day', value: 'DAY'},
              {label: 'Week', value: 'WEEK'},
              {label: 'Month', value: 'MONTH'},
            ]}
            value={frequency}
            onChange={setFrequency}
          />
          <Select
            label="Discount type"
            options={[
              {label: 'Percentage', value: 'percentage'},
              {label: 'Fixed amount', value: 'fixed'},
            ]}
            value={discountType}
            onChange={setDiscountType}
          />
        </InlineGrid>

        {/* Plans Card */}
        <Card>
          <BlockStack gap="400">
            {plans.map((plan, index) => (
              <div key={plan.id}>
                <InlineStack gap="300" blockAlign="end" wrap={false}>
                  <div style={{flex: 1}}>
                    <TextField
                      label={index === 0 ? 'Delivery interval' : ''}
                      type="number"
                      prefix="Every"
                      suffix={frequencyLabel[frequency]}
                      value={plan.frequencyValue}
                      onChange={(val) => updatePlan(plan.id, 'frequencyValue', val)}
                      autoComplete="off"
                    />
                  </div>
                  <div style={{flex: 1}}>
                    <TextField
                      label={index === 0 ? 'Discount' : ''}
                      type="number"
                      prefix={discountSuffix}
                      value={plan.discountValue}
                      onChange={(val) => updatePlan(plan.id, 'discountValue', val)}
                      autoComplete="off"
                    />
                  </div>
                  {plans.length > 1 && (
                    <div style={{paddingBottom: '4px'}}>
                      <Button icon={DeleteIcon} onClick={() => removePlan(plan.id)} accessibilityLabel="Delete" />
                    </div>
                  )}
                </InlineStack>
              </div>
            ))}

            <Box>
              <Button
                disabled={plans.length >= 6}
                onClick={addPlan}
                variant="monochromePlain"
                icon={PlusCircleIcon}
              >
                <Text fontWeight="medium">Add option</Text>
              </Button>
            </Box>
          </BlockStack>
        </Card>

      </BlockStack>

      {/* Right: Widget Preview */}
      <div style={{background: 'linear-gradient(135deg, #f8f0ff 0%, #e8f4ff 100%)', borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{background: '#fff', borderRadius: '12px', padding: '20px', width: '100%', maxWidth: '320px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)'}}>
          <BlockStack gap="300">
            <Text as="h3" variant="headingLg">The Archived Snowboard</Text>
            <InlineStack gap="200" blockAlign="center">
              <Text as="span" variant="headingMd">$598.45</Text>
              <div style={{background: '#ffe4e4', borderRadius: '4px', padding: '2px 8px'}}>
                <Text as="span" variant="bodySm" fontWeight="semibold">Subscription · {discountLabel || 'Save 5%'}</Text>
              </div>
            </InlineStack>

            <Text as="p" variant="bodySm" fontWeight="medium">Purchase options</Text>
            <InlineGrid columns={2} gap="200">
              <Box borderWidth="025" borderColor="border" borderRadius="200" padding="300">
                <BlockStack gap="100" align="center">
                  <Text as="span" variant="bodySm" alignment="center">🛒</Text>
                  <Text as="span" variant="bodySm" alignment="center">One-time purchase</Text>
                </BlockStack>
              </Box>
              <Box borderWidth="050" borderColor="border-brand" borderRadius="200" padding="300" position="relative">
                <div style={{position: 'absolute', top: '-8px', right: '-4px', background: '#ffe4e4', borderRadius: '4px', padding: '1px 6px'}}>
                  <Text as="span" variant="bodySm" fontWeight="semibold">{discountLabel || 'Save 5%'}</Text>
                </div>
                <BlockStack gap="100" align="center">
                  <Text as="span" variant="bodySm" alignment="center">📦</Text>
                  <Text as="span" variant="bodySm" alignment="center">Subscribe and save</Text>
                </BlockStack>
              </Box>
            </InlineGrid>

            <Text as="p" variant="bodySm" fontWeight="medium">Delivery frequency</Text>
            {plans.map((plan) => (
              <Box key={plan.id} borderWidth="025" borderColor="border" borderRadius="200" padding="300">
                <InlineStack align="space-between" blockAlign="center">
                  <InlineStack gap="200" blockAlign="center">
                    <div style={{width: '16px', height: '16px', borderRadius: '50%', border: '2px solid #000'}} />
                    <BlockStack gap="0">
                      <Text as="span" variant="bodySm" fontWeight="medium">Every {plan.frequencyValue} {frequencyLabelShort[frequency]}</Text>
                      <InlineStack gap="100">
                        <Text as="span" variant="bodySm" fontWeight="semibold">
                          ${(598.45 * (1 - (Number(plan.discountValue) || 0) / 100)).toFixed(2)}
                        </Text>
                        {Number(plan.discountValue) > 0 && (
                          <Text as="span" variant="bodySm" tone="subdued" textDecorationLine="line-through">$629.95</Text>
                        )}
                      </InlineStack>
                    </BlockStack>
                  </InlineStack>
                  {Number(plan.discountValue) > 0 && (
                    <div style={{background: '#ffe4e4', borderRadius: '4px', padding: '2px 6px'}}>
                      <Text as="span" variant="bodySm" fontWeight="semibold">Save {plan.discountValue}{discountSuffix}</Text>
                    </div>
                  )}
                </InlineStack>
              </Box>
            ))}

            <Text as="p" variant="bodySm" tone="subdued">No obligation, modify or cancel your subscription anytime.</Text>

            <Box borderWidth="025" borderColor="border" borderRadius="200" padding="300">
              <Text as="p" variant="bodySm" fontWeight="medium" alignment="center">Add to cart</Text>
            </Box>
            <Box background="bg-fill" borderRadius="200" padding="300">
              <Text as="p" variant="bodySm" fontWeight="medium" alignment="center" tone="text-inverse">Buy it now</Text>
            </Box>
          </BlockStack>
        </div>
      </div>
    </InlineGrid>
  );
}

// ── Step 3: Choose Widget Layout ──
function Step3({layout, setLayout}) {
  const layouts = [
    {id: '0', label: 'Layout 1'},
    {id: '1', label: 'Layout 2'},
    {id: '2', label: 'Layout 3'},
  ];

  return (
    <InlineGrid columns={{xs: 1, lg: 2}} gap="400">
      {/* Left: Form */}
      <BlockStack gap="400">
        <Text as="h2" variant="headingXl">Choose widget layout</Text>
        <Text as="p" variant="bodyMd">
          Customers will see the chosen widget layout on product pages in your store.
        </Text>

        <InlineGrid columns={3} gap="200">
          {layouts.map((l) => (
            <div
              key={l.id}
              onClick={() => setLayout(l.id)}
              style={{
                cursor: 'pointer',
                border: layout === l.id ? '2px solid var(--p-color-border-brand)' : '1px solid var(--p-color-border)',
                borderRadius: '8px',
                padding: '12px',
                textAlign: 'center',
                background: layout === l.id ? 'var(--p-color-bg-surface-hover)' : 'transparent',
              }}
            >
              <BlockStack gap="200" align="center">
                <Box background="bg-surface-secondary" borderRadius="100" padding="400" minHeight="80px">
                  <Text as="p" variant="bodySm" tone="subdued" alignment="center">{l.label}</Text>
                </Box>
                <Text as="span" variant="bodySm" fontWeight={layout === l.id ? 'semibold' : undefined}>
                  {l.label}
                </Text>
              </BlockStack>
            </div>
          ))}
        </InlineGrid>

      </BlockStack>

      {/* Right: Preview */}
      <Box background="bg-surface-secondary" padding="400" borderRadius="200">
        <BlockStack gap="300" align="center">
          <Text as="h3" variant="headingSm" alignment="center">Preview</Text>
          <Card>
            <BlockStack gap="200">
              <Text as="p" variant="headingSm">Subscribe & Save</Text>
              <Box padding="200" background="bg-surface-secondary" borderRadius="100">
                <Text as="span" variant="bodySm">Every 1 month(s) — Save 10%</Text>
              </Box>
              <Text as="p" variant="bodySm" tone="subdued">Widget {layout === '0' ? 'Layout 1' : layout === '1' ? 'Layout 2' : 'Layout 3'}</Text>
            </BlockStack>
          </Card>
        </BlockStack>
      </Box>
    </InlineGrid>
  );
}

// ── Circle Icons (from codebase) ──
function CircleCheckSvg() {
  return (
    <svg width="21" height="20" viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10.5" cy="10" r="10" fill="#040404" />
      <path fillRule="evenodd" clipRule="evenodd" d="M16.2831 5.96934C16.4235 6.10997 16.5024 6.30059 16.5024 6.49934C16.5024 6.69809 16.4235 6.88871 16.2831 7.02934L9.78308 13.5293C9.64246 13.6698 9.45183 13.7487 9.25308 13.7487C9.05433 13.7487 8.86371 13.6698 8.72308 13.5293L5.47308 10.2793C5.3994 10.2107 5.34029 10.1279 5.2993 10.0359C5.25831 9.94388 5.23627 9.84456 5.23449 9.74386C5.23271 9.64316 5.25124 9.54313 5.28896 9.44974C5.32668 9.35635 5.38283 9.27152 5.45404 9.2003C5.52526 9.12908 5.6101 9.07294 5.70349 9.03522C5.79687 8.9975 5.8969 8.97897 5.99761 8.98075C6.09831 8.98252 6.19762 9.00457 6.28962 9.04556C6.38162 9.08655 6.46442 9.14565 6.53308 9.21934L9.25308 11.9393L15.2231 5.96934C15.3637 5.82889 15.5543 5.75 15.7531 5.75C15.9518 5.75 16.1425 5.82889 16.2831 5.96934Z" fill="white" />
    </svg>
  );
}

function CircleNotCheckSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="18" height="18" rx="8" fill="white" stroke="#8C9196" strokeWidth="2" strokeDasharray="4 4" />
    </svg>
  );
}

function OnboardingCircleIcon({completed}) {
  return completed ? <CircleCheckSvg /> : <CircleNotCheckSvg />;
}

// ── Onboarding images ──
const enableAppImg = new URL('./enableApp.webp', import.meta.url).href;
const addWidgetImg = new URL('./addWidget.webp', import.meta.url).href;

// ── Step 4: Enable App & Add Widget ──
function Step4() {
  const [appEnabled, setAppEnabled] = useState(false);
  const [widgetAdded, setWidgetAdded] = useState(false);
  const {mdUp} = useBreakpoints();

  const tasks = [
    {
      image: enableAppImg,
      heading: 'Enable app in theme',
      description: 'Enable Joy Subscriptions app embed in your Shopify theme.',
      buttonContent: 'Go to theme',
      completed: appEnabled,
      onRefresh: () => setAppEnabled(!appEnabled),
      onClick: () => setAppEnabled(true),
    },
    {
      image: addWidgetImg,
      heading: 'Add widget to product page',
      description: 'Add the subscription widget block to your product page template.',
      buttonContent: 'Add widget',
      completed: widgetAdded,
      onRefresh: () => setWidgetAdded(!widgetAdded),
      onClick: () => setWidgetAdded(true),
    },
  ];

  return (
    <BlockStack gap="400" align="center">
      <Text alignment="center" as="h2" variant="headingXl">Let us be alongside you</Text>
      <InlineStack align="center">
        <Box maxWidth="580px">
          <Text alignment="center" as="p" variant="bodyMd">
            Simply Click & Save to enable the app and add the subscription widget to your product pages.
          </Text>
        </Box>
      </InlineStack>

      <InlineGrid columns={mdUp ? 2 : 1} gap="400">
        {tasks.map((task) => (
          <Card key={task.heading} padding="400" background="bg-surface-secondary">
            <BlockStack gap="400">
              <div style={{background: '#ffffff'}}>
                <div style={{display: 'flex', justifyContent: 'center'}}>
                  <img src={task.image} alt="" />
                </div>
              </div>
              <BlockStack gap="200">
                <InlineStack gap="200">
                  <Box paddingBlockStart="025">
                    <OnboardingCircleIcon completed={task.completed} />
                  </Box>
                  <div style={{flex: 1}}>
                    <Text breakWord as="span" variant="headingMd">{task.heading}</Text>
                  </div>
                </InlineStack>
                <Box minHeight="40px">
                  <Text variant="bodyMd" as="p">{task.description}</Text>
                </Box>
              </BlockStack>
              <ButtonGroup>
                <Button onClick={task.onClick} icon={ExternalIcon}>{task.buttonContent}</Button>
                <Button variant="plain" onClick={task.onRefresh}>Refresh status</Button>
              </ButtonGroup>
            </BlockStack>
          </Card>
        ))}
      </InlineGrid>
    </BlockStack>
  );
}

// ── Main Onboarding Component ──
export default function Onboarding() {
  const [page, setPage] = useState(1); // 1-4 = steps (no welcome)
  const [selectedProducts, setSelectedProducts] = useState([]);
  const handleToggleProduct = (id) => {
    setSelectedProducts(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };
  const [plans, setPlans] = useState([
    {id: 1, frequencyValue: '1', discountValue: '10'},
    {id: 2, frequencyValue: '2', discountValue: '10'},
  ]);
  const [frequency, setFrequency] = useState('MONTH');
  const [discountType, setDiscountType] = useState('percentage');
  const [paymentType, setPaymentType] = useState('pay-as-you-go');

  const step = page - 1; // 0-3 for progress bar (page 1=step 0, page 4=step 3)
  const totalSteps = 3;

  const handleNext = useCallback(() => {
    if (page < 3) { setPage(page + 1); return; }
    // Finish → would redirect to dashboard
  }, [page]);

  const handleBack = useCallback(() => {
    if (page > 1) setPage(page - 1);
  }, [page]);

  const stepContent = () => {
    switch (page) {
      case 1: return <Step1 selected={selectedProducts} onToggle={handleToggleProduct} />;
      case 2: return <Step2 plans={plans} setPlans={setPlans} frequency={frequency} setFrequency={setFrequency} discountType={discountType} setDiscountType={setDiscountType} paymentType={paymentType} setPaymentType={setPaymentType} />;
      case 3: return <Step4 />;
      default: return null;
    }
  };

  return (
    <Page title="Hi Merchant! 👋🏻">
      <Layout>
        <Layout.Section>
          <Card padding="0">
            {/* Progress Bar */}
            <Box paddingInline="400" paddingBlockStart="600">
              <ProgressBar step={step} total={totalSteps} />
            </Box>

            {/* Step Content */}
            <Box padding="400" paddingBlockStart="400" paddingBlockEnd="400">
              {stepContent()}
            </Box>

            {/* Navigation */}
            <Box borderBlockStartWidth="025" borderColor="border" padding="400">
              <InlineStack align={page === 3 ? 'end' : 'space-between'}>
                {page < 3 && (
                  <Button variant="plain">Skip</Button>
                  )}
                  <ButtonGroup>
                    {page > 1 && (
                      <Button onClick={handleBack}>Back</Button>
                    )}
                    <Button
                      variant="primary"
                      onClick={handleNext}
                      disabled={page === 1 && selectedProducts.length === 0}
                    >
                      {page === 3 ? 'Finish' : 'Next'}
                    </Button>
                  </ButtonGroup>
                </InlineStack>
              </Box>
          </Card>

        </Layout.Section>
      </Layout>
    </Page>
  );
}
