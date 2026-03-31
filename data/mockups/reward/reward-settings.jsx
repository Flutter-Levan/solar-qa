import {useState} from 'react';
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  ButtonGroup,
  TextField,
  Select,
  Box,
  Icon,
  Divider,

  Tag,
  Autocomplete,
  Banner,
  Popover,
  ActionList,
  Badge,
  RadioButton,
  Modal,
  Thumbnail,
  ResourceList,
  ResourceItem,
} from '@shopify/polaris';
import {
  DeleteIcon,
  FileIcon,
  ConnectIcon,
  PersonIcon,
  DiscountIcon,
  GiftCardIcon,
  DeliveryIcon,
  SearchIcon,
  ExternalIcon,
  MenuIcon,
  CalendarIcon,
  FolderIcon,
  DesktopIcon,
  ProductIcon,
} from '@shopify/polaris-icons';

// ── Toggle Switch (same as settings-page) ──
function ToggleSwitch({checked, onChange}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: '32px',
        height: '20px',
        borderRadius: '6px',
        border: 'none',
        backgroundColor: checked ? '#303030' : '#e3e3e3',
        cursor: 'pointer',
        position: 'relative',
        transition: 'background-color 0.2s',
        flexShrink: 0,
      }}
    >
      <div style={{
        width: '12px',
        height: '12px',
        borderRadius: '3px',
        backgroundColor: '#fff',
        position: 'absolute',
        top: '4px',
        left: checked ? '16px' : '4px',
        transition: 'left 0.2s',
      }} />
    </button>
  );
}

// ── Condition Row ──
function ConditionRow({condition, conditionFields, conditionConfig, onChange, onDelete}) {
  const config = conditionConfig[condition.field] || {};
  const operators = (config.operators || []).map(op => ({label: op, value: op}));
  const isTrigger = config.type === 'trigger';
  const isProduct = config.type === 'product' || config.type === 'collection';

  const handleFieldChange = (val) => {
    const newConfig = conditionConfig[val] || {};
    const newOps = newConfig.operators || [];
    onChange({
      ...condition,
      field: val,
      operator: newOps.length > 0 ? newOps[0] : '',
      value: '',
      unit: newConfig.unit || '',
      prefix: newConfig.prefix || '',
    });
  };

  return (
    <InlineStack gap="200" blockAlign="center" wrap={false}>
      <div style={{flex: '2 1 0', minWidth: 0}}>
        <Select
          label=""
          labelHidden
          options={conditionFields}
          value={condition.field}
          onChange={handleFieldChange}
        />
      </div>
      {!isTrigger && !isProduct && operators.length > 0 && (
        <div style={{flex: '1.2 1 0', minWidth: 0}}>
          <Select
            label=""
            labelHidden
            options={operators}
            value={condition.operator}
            onChange={(val) => onChange({...condition, operator: val})}
          />
        </div>
      )}
      {!isTrigger && !isProduct && config.type !== 'tag' && (
        <div style={{flex: '0.8 1 0', minWidth: 0}}>
          <TextField
            label=""
            labelHidden
            type={config.type === 'date' ? 'date' : 'text'}
            value={condition.value}
            onChange={(val) => onChange({...condition, value: val})}
            prefix={config.prefix || undefined}
            suffix={config.unit || undefined}
            autoComplete="off"
          />
        </div>
      )}
      {config.type === 'tag' && (
        <div style={{flex: '1 1 0', minWidth: 0}}>
          <TextField
            label=""
            labelHidden
            placeholder="Enter tags"
            value={condition.value}
            onChange={(val) => onChange({...condition, value: val})}
            autoComplete="off"
          />
        </div>
      )}
      {isProduct && (
        <div style={{flex: '1 1 0', minWidth: 0}}>
          <Button variant="plain">Select {config.type === 'collection' ? 'collection' : 'product'}</Button>
        </div>
      )}
      {isTrigger && (
        <div style={{flex: '1 1 0', minWidth: 0}}>
          <Text variant="bodySm" tone="subdued">{config.triggerText || 'Triggers automatically'}</Text>
        </div>
      )}
      <Button icon={DeleteIcon} variant="plain" onClick={onDelete} accessibilityLabel="Delete" />
    </InlineStack>
  );
}

export default function RewardSettings() {
  const [selectedTab, setSelectedTab] = useState(0);
  const [rewardType, setRewardType] = useState('Store credit');
  const [discountMode, setDiscountMode] = useState('fixed');
  const [rewardAmount, setRewardAmount] = useState('');
  const [conditionGroups, setConditionGroups] = useState([]);
  const [visibilityEnabled, setVisibilityEnabled] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [tagSearchValue, setTagSearchValue] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('auto-add');
  const [campaignActive, setCampaignActive] = useState(true);
  const [statusPopoverActive, setStatusPopoverActive] = useState(false);

  // Free gift product picker state
  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [tempSelectedProduct, setTempSelectedProduct] = useState(null);
  const [productSearchValue, setProductSearchValue] = useState('');

  const sampleProducts = [
    {id: '1', title: 'Jade Plant - Small Pot', price: '$24.99', image: 'https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-product-1_large.png'},
    {id: '2', title: 'Snake Plant - Medium', price: '$32.00', image: 'https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-product-2_large.png'},
    {id: '3', title: 'Pothos - Hanging Basket', price: '$18.50', image: 'https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-product-3_large.png'},
    {id: '4', title: 'Peace Lily - Large', price: '$45.00', image: 'https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-product-4_large.png'},
    {id: '5', title: 'Monstera Deliciosa', price: '$55.00', image: 'https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-product-5_large.png'},
  ];

  const filteredProducts = sampleProducts.filter(p =>
    !productSearchValue || p.title.toLowerCase().includes(productSearchValue.toLowerCase())
  );

  // Display settings state
  const [displayTitle, setDisplayTitle] = useState('Subscription rewards');
  const [displayButton, setDisplayButton] = useState('View details');
  const [displayDescription, setDisplayDescription] = useState('Check your progress and claim your rewards');
  const [channelToggles, setChannelToggles] = useState({
    management: false,
    details: false,
    orderDetails: false,
  });

  const rewardTypes = [
    {label: 'Store credit', value: 'Store credit'},
    {label: 'Discount', value: 'Discount'},
    {label: 'Free gift', value: 'Free gift'},
    {label: 'Free shipping', value: 'Free shipping'},
  ];

  const discountModes = [
    {label: 'Fixed amount ($)', value: 'fixed'},
    {label: 'Percentage (%)', value: 'percentage'},
  ];

  // Condition config: mỗi type có operators và unit riêng theo PRD
  const conditionConfig = {
    'Total subscription orders': {
      operators: ['is equal to', 'is greater than', 'is less than', 'is ≥', 'is ≤'],
      unit: 'order(s)',
      type: 'number',
    },
    'Recurring items quantity': {
      operators: ['is equal to', 'is greater than', 'is less than', 'is ≥', 'is ≤'],
      unit: 'item(s)',
      type: 'number',
    },
    'Total subscription spent': {
      operators: ['is equal to', 'is greater than', 'is less than', 'is ≥', 'is ≤'],
      prefix: '$',
      type: 'number',
    },
    'Subscription creation date': {
      operators: ['On', 'After', 'Before', 'On or after', 'On or before'],
      type: 'date',
    },
    'Subscription renewal': {
      operators: [],
      type: 'trigger',
      triggerText: 'Trigger when renew subscription',
    },
    'One-time purchase': {
      operators: [],
      type: 'trigger',
      triggerText: 'Trigger when order have one-time product',
    },
    'New subscriber': {
      operators: [],
      type: 'trigger',
      triggerText: 'Trigger for first-time subscriber',
    },
    'Subscription reactivation': {
      operators: [],
      type: 'trigger',
      triggerText: 'Trigger when subscription reactivated',
    },
  };

  const conditionFields = Object.keys(conditionConfig).map(key => ({label: key, value: key}));


  const availableTags = ['Return customer', 'Return subscriber', 'Return vip member'];

  const handleAddGroup = () => {
    const operator = conditionGroups.length === 0 ? null : 'Or';
    setConditionGroups([
      ...conditionGroups,
      {
        id: Date.now(),
        operator,
        conditions: [
          {id: Date.now(), field: 'Total subscription orders', operator: 'is equal to', value: '', unit: 'order(s)', prefix: ''},
        ],
      },
    ]);
  };

  const handleAddConditionToGroup = (groupIndex) => {
    const updated = [...conditionGroups];
    updated[groupIndex].conditions.push({
      id: Date.now(),
      field: 'Total subscription orders',
      operator: 'is equal to',
      value: '',
      unit: 'order(s)',
    });
    setConditionGroups(updated);
  };

  const handleDeleteGroup = (groupIndex) => {
    setConditionGroups(conditionGroups.filter((_, i) => i !== groupIndex));
  };

  const handleDeleteCondition = (groupIndex, condIndex) => {
    const updated = [...conditionGroups];
    if (updated[groupIndex].conditions.length === 1) {
      setConditionGroups(conditionGroups.filter((_, i) => i !== groupIndex));
    } else {
      updated[groupIndex].conditions = updated[groupIndex].conditions.filter((_, i) => i !== condIndex);
      setConditionGroups(updated);
    }
  };

  const handleUpdateCondition = (groupIndex, condIndex, newCond) => {
    const updated = [...conditionGroups];
    updated[groupIndex].conditions[condIndex] = newCond;
    setConditionGroups(updated);
  };

  const handleRemoveTag = (tag) => setSelectedTags(selectedTags.filter(t => t !== tag));

  // Get all conditions for summary
  const allConditions = conditionGroups.flatMap(g => g.conditions);

  // Reward type → icon mapping
  const rewardIconMap = {
    'Store credit': FileIcon,
    'Discount': DiscountIcon,
    'Free gift': GiftCardIcon,
    'Free shipping': DeliveryIcon,
  };

  // ====================
  //  CAMPAIGN SETTINGS
  // ====================
  const campaignSettings = (
    <Layout>
      {/* LEFT — default is 2/3 */}
      <Layout.Section>
        <BlockStack gap="400">
          {/* ── Choose a reward ── */}
          <Card>
            <BlockStack gap="300">
              <BlockStack gap="100">
                <Text as="h3" variant="headingMd">Choose a reward</Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Select the reward customers will receive when conditions are met.
                </Text>
              </BlockStack>

              <InlineStack gap="300" wrap={false}>
                <div style={{flex: 1}}>
                  <Select
                    label="Reward type"
                    options={rewardTypes}
                    value={rewardType}
                    onChange={setRewardType}
                  />
                </div>
                <div style={{flex: 1}}>
                  {rewardType === 'Free gift' ? (
                    <BlockStack gap="100">
                      <Text variant="bodyMd">Product</Text>
                      {/* In real app: shopify.resourcePicker({type: 'product', multiple: false}) */}
                      <Button
                        icon={ProductIcon}
                        fullWidth
                        onClick={() => {
                          setTempSelectedProduct(selectedProduct?.id || null);
                          setProductSearchValue('');
                          setProductPickerOpen(true);
                        }}
                      >
                        {selectedProduct ? '1 product selected' : 'Select products'}
                      </Button>
                    </BlockStack>
                  ) : rewardType === 'Free shipping' ? null : rewardType === 'Discount' ? (
                    <InlineStack gap="200" wrap={false}>
                      <div style={{flex: 1}}>
                        <Select
                          label="Discount type"
                          options={discountModes}
                          value={discountMode}
                          onChange={setDiscountMode}
                        />
                      </div>
                      <div style={{flex: 1}}>
                        <TextField
                          label={discountMode === 'percentage' ? 'Percentage' : 'Amount'}
                          value={rewardAmount}
                          onChange={setRewardAmount}
                          prefix={discountMode === 'fixed' ? '$' : undefined}
                          suffix={discountMode === 'percentage' ? '%' : undefined}
                          autoComplete="off"
                        />
                      </div>
                    </InlineStack>
                  ) : (
                    <TextField
                      label="Fixed amount"
                      value={rewardAmount}
                      onChange={setRewardAmount}
                      prefix="$"
                      autoComplete="off"
                    />
                  )}
                </div>
              </InlineStack>
            </BlockStack>
          </Card>

          {/* ── Product Picker Modal (single select) ── */}
          <Modal
            open={productPickerOpen}
            onClose={() => setProductPickerOpen(false)}
            title="Select a product"
            primaryAction={{
              content: 'Save',
              onAction: () => {
                const product = sampleProducts.find(p => p.id === tempSelectedProduct);
                setSelectedProduct(product || null);
                setProductPickerOpen(false);
              },
              disabled: !tempSelectedProduct,
            }}
            secondaryActions={[{content: 'Cancel', onAction: () => setProductPickerOpen(false)}]}
          >
            <Modal.Section>
              <BlockStack gap="300">
                <TextField
                  label=""
                  labelHidden
                  placeholder="Search products"
                  value={productSearchValue}
                  onChange={setProductSearchValue}
                  prefix={<Icon source={SearchIcon} tone="subdued" />}
                  autoComplete="off"
                />
                <ResourceList
                  items={filteredProducts}
                  renderItem={(item) => (
                    <ResourceItem
                      id={item.id}
                      media={<Thumbnail source={item.image} alt={item.title} size="small" />}
                      onClick={() => setTempSelectedProduct(item.id)}
                    >
                      <InlineStack align="space-between" blockAlign="center">
                        <BlockStack gap="0">
                          <Text variant="bodyMd" fontWeight="semibold">{item.title}</Text>
                          <Text variant="bodySm" tone="subdued">{item.price}</Text>
                        </BlockStack>
                        <RadioButton
                          label=""
                          labelHidden
                          checked={tempSelectedProduct === item.id}
                          onChange={() => setTempSelectedProduct(item.id)}
                        />
                      </InlineStack>
                    </ResourceItem>
                  )}
                />
              </BlockStack>
            </Modal.Section>
          </Modal>

          {/* ── Set condition ── */}
          <Card>
            <BlockStack gap="300">
              <BlockStack gap="100">
                <Text as="h3" variant="headingMd">Set condition</Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Define when the reward should be granted.
                </Text>
              </BlockStack>

              {/* Condition groups */}
              {conditionGroups.map((group, gIdx) => (
                <BlockStack key={group.id} gap="200">
                  {group.operator && (
                    <Box paddingBlockStart="200" paddingBlockEnd="200">
                      <InlineStack gap="200" blockAlign="center" wrap={false}>
                        <Text variant="bodySm" tone="subdued">{group.operator}</Text>
                        <div style={{flex: 1}}><Divider /></div>
                      </InlineStack>
                    </Box>
                  )}

                  <Box
                    background="bg-surface-secondary"
                    padding="300"
                    borderRadius="200"
                  >
                    <BlockStack gap="200">
                      {group.conditions.map((cond, cIdx) => (
                        <BlockStack key={cond.id} gap="200">
                          {cIdx > 0 && (
                            <InlineStack gap="200" blockAlign="center" wrap={false}>
                              <Text variant="bodySm" tone="subdued">And</Text>
                              <div style={{flex: 1}}><Divider /></div>
                            </InlineStack>
                          )}
                          <ConditionRow
                            condition={cond}
                            conditionFields={conditionFields}
                            conditionConfig={conditionConfig}
                            onChange={(newCond) => handleUpdateCondition(gIdx, cIdx, newCond)}
                            onDelete={() => handleDeleteCondition(gIdx, cIdx)}
                          />
                        </BlockStack>
                      ))}
                      <InlineStack align="space-between">
                        <Button variant="plain" onClick={() => handleAddConditionToGroup(gIdx)}>
                          + Add condition
                        </Button>
                        <Button variant="plain" tone="critical" onClick={() => handleDeleteGroup(gIdx)}>
                          Delete group
                        </Button>
                      </InlineStack>
                    </BlockStack>
                  </Box>
                </BlockStack>
              ))}

              <InlineStack align="start">
                <Button variant="plain" onClick={handleAddGroup}>
                  + Add group
                </Button>
              </InlineStack>
            </BlockStack>
          </Card>

          {/* ── Visibility ── */}
          <Card>
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="start" wrap={false}>
                <BlockStack gap="100">
                  <Text as="h3" variant="headingMd">Visibility</Text>
                  <Text as="p" variant="bodySm" tone="subdued">
                    Limit this reward to customers with specific tags. Customers without matching tags won't see this reward.
                  </Text>
                </BlockStack>
                <ToggleSwitch checked={visibilityEnabled} onChange={setVisibilityEnabled} />
              </InlineStack>

              {visibilityEnabled && (
                <Autocomplete
                  allowMultiple
                  options={availableTags
                    .filter(t => !tagSearchValue || t.toLowerCase().includes(tagSearchValue.toLowerCase()))
                    .map(t => ({value: t, label: t}))}
                  selected={selectedTags}
                  onSelect={(selected) => setSelectedTags(selected)}
                  textField={
                    <Autocomplete.TextField
                      label=""
                      labelHidden
                      placeholder="Search tag"
                      value={tagSearchValue}
                      onChange={setTagSearchValue}
                      prefix={<Icon source={SearchIcon} tone="subdued" />}
                      autoComplete="off"
                    />
                  }
                />
              )}
              {visibilityEnabled && selectedTags.length > 0 && (
                <InlineStack gap="200" wrap>
                  {selectedTags.map((tag) => (
                    <Tag key={tag} onRemove={() => handleRemoveTag(tag)}>
                      {tag}
                    </Tag>
                  ))}
                </InlineStack>
              )}
            </BlockStack>
          </Card>
        </BlockStack>
      </Layout.Section>

      {/* RIGHT 1/3 SIDEBAR */}
      <Layout.Section variant="oneThird">
        <BlockStack gap="400">
          {/* ── Summary card ── */}
          <Card>
            <BlockStack gap="400">
              <Text as="h3" variant="headingMd">Summary</Text>

              {/* Reward */}
              <BlockStack gap="200">
                <Text variant="bodyMd" fontWeight="bold">Reward</Text>
                <InlineStack align="space-between" blockAlign="center">
                  <InlineStack gap="200" blockAlign="center">
                    <Icon source={rewardIconMap[rewardType] || FileIcon} tone="subdued" />
                    <Text variant="bodyMd">{rewardType}</Text>
                  </InlineStack>
                  <Badge tone="subdued">
                    {rewardType === 'Discount' && discountMode === 'percentage' ? `${rewardAmount || '0'}%` :
                     rewardType === 'Discount' && discountMode === 'fixed' ? `-$${rewardAmount || '0'}` :
                     rewardType === 'Free gift' ? (selectedProduct?.title || 'No product') :
                     rewardType === 'Free shipping' ? 'Free' :
                     `+$${rewardAmount || '0'}`}
                  </Badge>
                </InlineStack>
              </BlockStack>

              <Divider />

              {/* Conditions */}
              <BlockStack gap="200">
                <Text variant="bodyMd" fontWeight="bold">Conditions</Text>
                {allConditions.length === 0 ? (
                  <div style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
                    <Icon source={ConnectIcon} tone="subdued" />
                    <Text variant="bodyMd" tone="subdued">No condition set</Text>
                  </div>
                ) : (
                  <BlockStack gap="200">
                    {conditionGroups.map((group, gIdx) => (
                      <BlockStack key={group.id} gap="200">
                        {gIdx > 0 && (
                          <InlineStack gap="200" blockAlign="center" wrap={false}>
                            <Text variant="bodySm" tone="subdued">Or</Text>
                            <div style={{flex: 1}}><Divider /></div>
                          </InlineStack>
                        )}
                        <Box background="bg-surface-secondary" padding="300" borderRadius="200">
                          <BlockStack gap="200">
                          {group.conditions.map((cond, cIdx) => (
                            <BlockStack key={cond.id} gap="200">
                              {cIdx > 0 && (
                                <InlineStack gap="200" blockAlign="center" wrap={false}>
                                  <Text variant="bodySm" tone="subdued">And</Text>
                                  <div style={{flex: 1}}><Divider /></div>
                                </InlineStack>
                              )}
                              <InlineStack gap="200" blockAlign="start" wrap={false}>
                                <div style={{paddingTop: '2px'}}>
                                  <Icon source={ConnectIcon} tone="subdued" />
                                </div>
                                <BlockStack gap="050">
                                  <Text variant="bodyMd" fontWeight="semibold">{cond.field}</Text>
                                  <Text variant="bodySm" tone="subdued">
                                    {cond.operator}{cond.value ? ` ${cond.prefix || ''}${cond.value}` : ''} {cond.unit || ''}
                                  </Text>
                                </BlockStack>
                              </InlineStack>
                            </BlockStack>
                          ))}
                          </BlockStack>
                        </Box>
                      </BlockStack>
                    ))}
                  </BlockStack>
                )}
              </BlockStack>

              <Divider />

              {/* Visible to */}
              <BlockStack gap="200">
                <Text variant="bodyMd" fontWeight="bold">Visible to</Text>
                <InlineStack gap="200" blockAlign="start" wrap={false}>
                  <div style={{paddingTop: '2px'}}>
                    <Icon source={PersonIcon} tone="subdued" />
                  </div>
                  {visibilityEnabled && selectedTags.length > 0 ? (
                    <BlockStack gap="050">
                      {selectedTags.map((tag) => (
                        <Text key={tag} variant="bodyMd">{tag}</Text>
                      ))}
                    </BlockStack>
                  ) : (
                    <Text variant="bodyMd">All customers</Text>
                  )}
                </InlineStack>
              </BlockStack>
            </BlockStack>
          </Card>

          {/* ── Delivery method card (SEPARATE) ── */}
          <Card>
            <BlockStack gap="300">
              <Text as="h3" variant="headingMd">Delivery method</Text>

              <BlockStack gap="300">
                <RadioButton
                  label="Auto-add"
                  helpText="Automatically applied to the upcoming order"
                  checked={deliveryMethod === 'auto-add'}
                  id="delivery-auto-add"
                  name="delivery"
                  onChange={() => setDeliveryMethod('auto-add')}
                />
                <RadioButton
                  label="Claimable"
                  helpText="Customer must claim in Customer Portal"
                  checked={deliveryMethod === 'claimable'}
                  id="delivery-claimable"
                  name="delivery"
                  onChange={() => setDeliveryMethod('claimable')}
                />
              </BlockStack>
            </BlockStack>
          </Card>
        </BlockStack>
      </Layout.Section>
    </Layout>
  );

  // ====================
  //  DISPLAY SETTINGS
  // ====================
  const displaySettings = (
    <Layout>
      <Layout.Section>
        <BlockStack gap="400">
          {/* ── Channel ── */}
          <Card>
            <BlockStack gap="300">
              <BlockStack gap="100">
                <Text as="h3" variant="headingMd">Channel</Text>
                <Text as="p" variant="bodySm" tone="subdued">
                  Choose where customers can see their reward progress and available rewards
                </Text>
              </BlockStack>

              <Box borderColor="border" borderWidth="025" borderRadius="200">
                <BlockStack gap="0">
                  <Box padding="300" borderColor="border" borderBlockEndWidth="025">
                    <Text variant="bodyMd" fontWeight="semibold">Customer portal</Text>
                  </Box>
                  {[
                    {key: 'management', label: 'Subscription management'},
                    {key: 'details', label: 'Subscription details'},
                    {key: 'orderDetails', label: 'Order details'},
                  ].map((item, idx, arr) => (
                    <Box key={item.key} padding="300" borderColor="border" borderBlockEndWidth={idx < arr.length - 1 ? '025' : '0'}>
                      <InlineStack align="space-between" blockAlign="center">
                        <Text variant="bodyMd">{item.label}</Text>
                        <ToggleSwitch
                          checked={channelToggles[item.key]}
                          onChange={(val) => setChannelToggles({...channelToggles, [item.key]: val})}
                        />
                      </InlineStack>
                    </Box>
                  ))}
                </BlockStack>
              </Box>

              <Box borderColor="border" borderWidth="025" borderRadius="200" padding="300">
                <BlockStack gap="200">
                  <Text variant="bodyMd" fontWeight="semibold">Post-purchase</Text>
                  <InlineStack align="space-between" blockAlign="end" wrap={false}>
                    <BlockStack gap="100">
                      <Text as="p" variant="bodySm" tone="subdued">
                        Add Reward block to your Thank you page and Customer account pages.
                      </Text>
                      <div>
                        <Button variant="plain" url="#">View instruction</Button>
                      </div>
                    </BlockStack>
                    <Button icon={ExternalIcon} url="#">Add block</Button>
                  </InlineStack>
                </BlockStack>
              </Box>
            </BlockStack>
          </Card>

          {/* ── Display content ── */}
          <Card>
            <BlockStack gap="300">
              <Text as="h3" variant="headingMd">Display content</Text>

              <InlineStack gap="300" wrap={false}>
                <div style={{flex: 1}}>
                  <TextField
                    label="Title"
                    value={displayTitle}
                    onChange={setDisplayTitle}
                    autoComplete="off"
                  />
                </div>
                <div style={{flex: 1}}>
                  <TextField
                    label="Button"
                    value={displayButton}
                    onChange={setDisplayButton}
                    autoComplete="off"
                  />
                </div>
              </InlineStack>

              <TextField
                label="Description"
                value={displayDescription}
                onChange={setDisplayDescription}
                multiline={3}
                showCharacterCount
                maxLength={120}
                autoComplete="off"
              />
            </BlockStack>
          </Card>
        </BlockStack>
      </Layout.Section>

      {/* Preview sidebar */}
      <Layout.Section variant="oneThird">
        <Card>
          <BlockStack gap="300">
            {/* Preview toolbar */}
            <InlineStack align="space-between" blockAlign="center">
              <Button variant="tertiary" disclosure="down">Preview in English</Button>
              <Button variant="tertiary" icon={DesktopIcon}>Desktop</Button>
            </InlineStack>

            <Divider />

            {/* Mock storefront preview */}
            <Box background="bg-surface-secondary" padding="400" borderRadius="300">
              <BlockStack gap="400">
                {/* Store header */}
                <InlineStack align="space-between" blockAlign="center">
                  <Icon source={MenuIcon} tone="base" />
                  <InlineStack gap="100" blockAlign="center">
                    <Text variant="headingSm" fontWeight="bold">🌿 PLANT</Text>
                  </InlineStack>
                  <Icon source={PersonIcon} tone="base" />
                </InlineStack>

                <Text variant="headingLg" fontWeight="bold">Subscriptions</Text>

                {/* Reward card */}
                <Box background="bg-surface" padding="400" borderRadius="300">
                  <BlockStack gap="300">
                    <InlineStack gap="200" blockAlign="center">
                      <Text variant="bodyMd" fontWeight="semibold">{displayTitle}</Text>
                      <Badge tone="info">{`0/1 completed`}</Badge>
                    </InlineStack>
                    <Text variant="bodySm" tone="subdued">{displayDescription}</Text>
                    <div>
                      <Button size="slim">{displayButton}</Button>
                    </div>
                  </BlockStack>
                </Box>

                {/* Tab navigation */}
                <Box background="bg-surface" padding="200" borderRadius="300">
                  <InlineStack gap="100">
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '4px',
                      padding: '6px 12px', borderRadius: '8px',
                      backgroundColor: '#e8f0fe', color: '#1a73e8',
                    }}>
                      <Icon source={CalendarIcon} tone="info" />
                      <Text variant="bodySm" fontWeight="semibold" tone="info">Upcoming orders</Text>
                    </div>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '4px',
                      padding: '6px 12px', borderRadius: '8px',
                    }}>
                      <Icon source={FolderIcon} tone="subdued" />
                      <Text variant="bodySm" tone="subdued">My sub...</Text>
                    </div>
                  </InlineStack>
                </Box>

                {/* Scheduled order card */}
                <Box background="bg-surface" padding="300" borderRadius="300">
                  <BlockStack gap="300">
                    <InlineStack gap="200" blockAlign="center">
                      <Icon source={CalendarIcon} tone="base" />
                      <BlockStack gap="0">
                        <Text variant="bodyMd" fontWeight="semibold">Scheduled</Text>
                        <Text variant="bodySm" tone="subdued">May 21</Text>
                      </BlockStack>
                    </InlineStack>

                    <InlineStack gap="200">
                      <div style={{
                        width: '80px', height: '80px', borderRadius: '8px',
                        backgroundColor: '#e8e8e8', overflow: 'hidden',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Text variant="bodySm" tone="subdued">🌿</Text>
                      </div>
                      <div style={{
                        width: '80px', height: '80px', borderRadius: '8px',
                        backgroundColor: '#e8e8e8', overflow: 'hidden',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Text variant="bodySm" tone="subdued">🪴</Text>
                      </div>
                    </InlineStack>
                  </BlockStack>
                </Box>
              </BlockStack>
            </Box>
          </BlockStack>
        </Card>
      </Layout.Section>
    </Layout>
  );

  return (
    <Page
      title="Reward"
      secondaryActions={
        <Popover
          active={statusPopoverActive}
          activator={
            <Button
              disclosure={statusPopoverActive ? 'up' : 'down'}
              onClick={() => setStatusPopoverActive((v) => !v)}
            >
              {campaignActive ? 'Active' : 'Inactive'}
            </Button>
          }
          onClose={() => setStatusPopoverActive(false)}
        >
          <ActionList
            actionRole="menuitem"
            items={[
              {content: 'Active', onAction: () => { setCampaignActive(true); setStatusPopoverActive(false); }},
              {content: 'Inactive', onAction: () => { setCampaignActive(false); setStatusPopoverActive(false); }},
            ]}
          />
        </Popover>
      }
    >
      <BlockStack gap="400">
        <Box paddingBlockEnd="100">
          <InlineStack gap="100" blockAlign="center">
            <Text as="p" variant="bodyMd" tone="subdued">
              Create your reward campaign to incentivize subscription customers with store credit, discounts, gifts, or free shipping.
            </Text>
            <Button variant="plain" url="#" size="slim">Read guide</Button>
          </InlineStack>
        </Box>
        <ButtonGroup variant="segmented">
          <Button pressed={selectedTab === 0} onClick={() => setSelectedTab(0)}>Campaign settings</Button>
          <Button pressed={selectedTab === 1} onClick={() => setSelectedTab(1)}>Display settings</Button>
        </ButtonGroup>
        {selectedTab === 0 ? campaignSettings : displaySettings}
      </BlockStack>
    </Page>
  );
}
