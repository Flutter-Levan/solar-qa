/**
 * MOCKUP: Cancellation Flow — Retention configuration
 * Source: feat/cancellation-flow branch on GitLab (avada/subscriptions)
 * Reference: CancellationFlow.js, MainForm.js, RetentionFlowTab.js, SettingsTab.js, EditReason.js, ActionsBlock.js
 *
 * Stages:
 * 1. General — Tabs (Cancel / Pause / Settings) with reason list + drag reorder
 * 2. Add/Edit Reason — Conditions + Actions configuration
 */
import {useState, useCallback} from 'react';
import {
  Page, Layout, Card, BlockStack, InlineStack, InlineGrid, Box, Text,
  Button, TextField, Select, RadioButton, Checkbox, Tabs, Badge,
  Icon, Popover, ActionList, Divider, Thumbnail,
  IndexTable, IndexFilters, useSetIndexFiltersMode, useIndexResourceState, Link,
} from '@shopify/polaris';
import {
  PlusIcon, DeleteIcon, DragHandleIcon, ChatIcon, SettingsIcon,
  AutomationIcon, ChevronLeftIcon, ProductIcon, CalendarIcon,
  FilterIcon, ExportIcon
} from '@shopify/polaris-icons';
import PaginationBar from '../../components/PaginationBar';
import {MetricCard} from '../analytics/shared';

function ToggleSwitch({checked, onChange}) {
  return (
    <button onClick={() => onChange(!checked)} style={{
      width: '32px', height: '20px', borderRadius: '6px', border: 'none',
      backgroundColor: checked ? '#303030' : '#e3e3e3', cursor: 'pointer',
      position: 'relative', transition: 'background-color 0.2s', flexShrink: 0,
    }}>
      <div style={{
        width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#fff',
        position: 'absolute', top: '4px', left: checked ? '16px' : '4px', transition: 'left 0.2s',
      }} />
    </button>
  );
}

// ── Constants ──

const FLOW_TYPES = {CANCEL: 'cancel', PAUSE: 'pause'};

const FLOW_LABELS = {
  cancel: {
    optionsTitle: 'Cancellation options',
    immediateOption: 'Cancel immediately',
    retentionOption: 'Customer retention flow',
    reasonsTitle: 'Cancellation reasons',
    reasonsSubtitle: 'Collect customer feedback to enhance your offerings and boost retention',
    addReason: 'Add reason',
    customAnswerTitle: 'Custom answer',
    keepLabel: 'Keep subscription',
    continueLabel: 'Continue cancellation',
    confirmLabel: 'Cancel anyway',
    addReasonTitle: 'Add cancellation reason',
    editReasonTitle: 'Edit cancellation reason',
  },
  pause: {
    optionsTitle: 'Pause options',
    immediateOption: 'Pause immediately',
    retentionOption: 'Customer retention flow',
    reasonsTitle: 'Pause reasons',
    reasonsSubtitle: 'Collect customer feedback to understand why customers pause their subscriptions',
    addReason: 'Add reason',
    customAnswerTitle: 'Custom answer',
    keepLabel: 'Keep subscription',
    continueLabel: 'Continue to pause',
    confirmLabel: 'Pause anyway',
    addReasonTitle: 'Add pause reason',
    editReasonTitle: 'Edit pause reason',
  }
};

const ACTION_TYPES = {
  NO_ACTION: 'no_action', OFFER_DISCOUNT: 'offer_discount', OFFER_GIFT: 'offer_gift',
  SKIP_NEXT_ORDER: 'skip_next_order', ORDER_NOW: 'order_now',
  PAUSE_SUBSCRIPTION: 'pause_subscription', SWAP_PRODUCT: 'swap_product',
  EDIT_PRODUCT_QUANTITY: 'edit_product_quantity', CHANGE_NEXT_ORDER_DATE: 'change_next_order_date',
  CHANGE_ADDRESS: 'change_address', CHANGE_FREQUENCY: 'change_frequency',
  CONTACT_SUPPORT: 'contact_support',
};

const ACTION_LABELS = {
  no_action: 'No action', offer_discount: 'Offer discount', offer_gift: 'Offer gift',
  skip_next_order: 'Skip next order', order_now: 'Order now',
  pause_subscription: 'Pause subscription', swap_product: 'Swap product',
  edit_product_quantity: 'Edit product quantity', change_next_order_date: 'Change next order date',
  change_address: 'Change address', change_frequency: 'Change frequency',
  contact_support: 'Contact support',
};

const CONDITION_TYPES = [
  {group: 'Customer Based', items: [
    {value: 'customer_tag', label: 'Customer tag'},
    {value: 'total_subscription_orders', label: 'Total subscription orders'},
    {value: 'total_subscription_spent', label: 'Total subscription spent'},
  ]},
  {group: 'Subscription Based', items: [
    {value: 'total_quantity', label: 'Total quantity'},
    {value: 'total_subscription_value', label: 'Total subscription value'},
    {value: 'subscription_creation_date', label: 'Subscription creation date'},
    {value: 'discount_code', label: 'Discount code'},
    {value: 'order_count', label: 'Order count'},
    {value: 'delivery_frequency', label: 'Delivery frequency'},
    {value: 'subscription_country', label: 'Subscription country'},
    {value: 'subscription_status', label: 'Subscription status'},
    {value: 'subscription_type', label: 'Subscription type'},
  ]},
  {group: 'Product Based', items: [
    {value: 'contains_products', label: 'Contains products'},
    {value: 'exclude_products', label: 'Exclude products'},
  ]},
];

const DEFAULT_REASONS = [
  {id: 1, title: 'I already have more than I need', message: 'Did you know you can skip your next order or adjust your product quantity?', conditions: [{type: 'customer_tag', operator: 'is_equal_to', values: ['Return customer', 'subscriber']}, {type: 'total_subscription_spent', operator: 'is_less_than', values: ['1000']}], connector: 'and', actions: [{type: 'skip_next_order'}, {type: 'edit_product_quantity'}]},
  {id: 2, title: 'Not the items I want', message: 'Would you prefer to swap for a different product?', conditions: [], actions: [{type: 'swap_product'}]},
  {id: 3, title: "It's too expensive", message: 'May we assist you with a 10% discount on your next order?', conditions: [], actions: [{type: 'offer_discount', config: {discountType: 'percentage', discountValue: 10, applyToOrders: 1}}]},
  {id: 4, title: 'I receive it too early or too late', message: 'Did you know you can change order frequency instead?', conditions: [], actions: [{type: 'change_frequency'}]},
  {id: 5, title: 'Other reasons', message: "We're sorry to see you go.", conditions: [], actions: [{type: 'no_action'}]},
];

const DEFAULT_PAUSE_REASONS = [
  {id: 1, title: 'I already have more than I need', message: 'Would you like to skip your next order instead of pausing?', conditions: [], actions: [{type: 'skip_next_order'}, {type: 'edit_product_quantity'}]},
  {id: 2, title: 'Not the items I want', message: 'Would you prefer to swap for a different product?', conditions: [], actions: [{type: 'swap_product'}]},
  {id: 3, title: "It's too expensive", message: 'May we assist you with a 10% discount?', conditions: [], actions: [{type: 'offer_discount', config: {discountType: 'percentage', discountValue: 10, applyToOrders: 1}}]},
  {id: 4, title: 'I receive it too early or too late', message: 'Did you know you can change your delivery frequency instead?', conditions: [], actions: [{type: 'change_frequency'}]},
  {id: 5, title: 'Other reasons', message: "We understand. You can resume your subscription at any time.", conditions: [], actions: [{type: 'no_action'}]},
];

// ── Sub-components ──

function ReasonCard({reason, index, onEdit, onDelete}) {
  const formatType = (t) => t.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const formatAction = (action) => {
    const base = formatType(action.type);
    if (action.config?.discountValue) {
      const suffix = action.config.discountType === 'percentage' ? '%' : '$';
      return `${base}: ${action.config.discountValue}${suffix} off ${action.config.applyToOrders || 1} order(s)`;
    }
    return base;
  };

  return (
    <Card>
      <InlineStack blockAlign="start" gap="300" wrap={false}>
        <Box minWidth="20px">
          <div style={{cursor: 'grab', display: 'flex', alignItems: 'center', paddingTop: 2}}>
            <Icon source={DragHandleIcon} tone="base" />
          </div>
        </Box>
        <Box width="100%">
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center">
              <Text variant="headingSm" as="h3">{reason.title || 'Untitled reason'}</Text>
              <InlineStack gap="200">
                <Button onClick={() => onDelete(index)} tone="critical" variant="plain">Delete</Button>
                <Button onClick={() => onEdit(reason)} variant="plain">Edit</Button>
              </InlineStack>
            </InlineStack>

            <BlockStack gap="200">
              {reason.message && (
                <InlineStack gap="200" blockAlign="start" wrap={false}>
                  <Box minWidth="20px"><Icon source={ChatIcon} tone="base" /></Box>
                  <Text as="span" variant="bodySm" tone="subdued">Message: {reason.message}</Text>
                </InlineStack>
              )}

              {reason.conditions?.length > 0 && (
                <InlineStack gap="200" blockAlign="start" wrap={false}>
                  <Box minWidth="20px"><Icon source={SettingsIcon} tone="base" /></Box>
                  <BlockStack gap="100">
                    <Text as="span" variant="bodySm" tone="subdued">Condition:</Text>
                    <InlineStack gap="100" wrap>
                      {reason.conditions.map((c, i) => (
                        <Badge key={i} tone="info">{formatType(c.type)} {c.operator ? formatType(c.operator) : ''} {c.values?.join(', ')}</Badge>
                      ))}
                    </InlineStack>
                  </BlockStack>
                </InlineStack>
              )}

              {reason.actions?.length > 0 && (
                <InlineStack gap="200" blockAlign="start" wrap={false}>
                  <Box minWidth="20px"><Icon source={AutomationIcon} tone="base" /></Box>
                  <InlineStack gap="100" wrap blockAlign="center">
                    <Text as="span" variant="bodySm" tone="subdued">Action:</Text>
                    {reason.actions.map((a, i) => (
                      <Badge key={i} tone="info">{formatAction(a)}</Badge>
                    ))}
                  </InlineStack>
                </InlineStack>
              )}
            </BlockStack>
          </BlockStack>
        </Box>
      </InlineStack>
    </Card>
  );
}

function OfferDiscountConfig({action, index, onChange}) {
  const dt = action.config?.discountType || 'percentage';
  const dv = action.config?.discountValue || '';
  const ao = action.config?.applyToOrders || 1;
  return (
    <BlockStack gap="200">
      <Text variant="bodyMd">Discount value</Text>
      <InlineGrid columns={3} gap="300">
        <TextField label="Value" labelHidden type="number" value={String(dv)}
          onChange={v => onChange(index, 'discountValue', parseFloat(v) || 0)}
          suffix={dt === 'percentage' ? '%' : undefined} prefix={dt === 'fixed_amount' ? '$' : undefined}
          autoComplete="off" min={0} />
        <Select label="Type" labelHidden options={[{label: 'Percentage', value: 'percentage'}, {label: 'Fixed amount', value: 'fixed_amount'}]}
          value={dt} onChange={v => onChange(index, 'discountType', v)} />
        <TextField label="Orders" labelHidden type="number" value={String(ao)}
          onChange={v => onChange(index, 'applyToOrders', parseInt(v) || 1)}
          prefix="Next" suffix="order(s)" autoComplete="off" min={1} />
      </InlineGrid>
      <Text variant="bodySm" tone="subdued">This discount will be combined with your existing subscription discount.</Text>
    </BlockStack>
  );
}

function PauseSubscriptionConfig({action, index, onChange}) {
  const specify = action.config?.specifyDuration || false;
  const options = action.config?.pauseOptions || [{interval: 7, unit: 'days'}, {interval: 14, unit: 'days'}, {interval: 30, unit: 'days'}];
  return (
    <BlockStack gap="300">
      <Checkbox label="Specify the duration for pause options" checked={specify}
        onChange={v => onChange(index, 'specifyDuration', v)} />
      {specify && (
        <BlockStack gap="200">
          {options.map((opt, i) => (
            <InlineStack key={i} gap="300" blockAlign="center" wrap={false}>
              <div style={{flex: 1}}>
                <TextField label="Interval" labelHidden type="number" value={String(opt.interval)} autoComplete="off" min={1}
                  onChange={v => {const n=[...options]; n[i]={...n[i], interval: parseInt(v)||1}; onChange(index, 'pauseOptions', n);}} />
              </div>
              <div style={{width: 120}}>
                <Select label="Unit" labelHidden options={[{label:'Day(s)',value:'days'},{label:'Week(s)',value:'weeks'},{label:'Month(s)',value:'months'}]}
                  value={opt.unit} onChange={v => {const n=[...options]; n[i]={...n[i], unit: v}; onChange(index, 'pauseOptions', n);}} />
              </div>
              <Button icon={DeleteIcon} variant="plain" disabled={options.length <= 1}
                onClick={() => {const n=options.filter((_,j)=>j!==i); onChange(index, 'pauseOptions', n);}} />
            </InlineStack>
          ))}
          <Button variant="plain" onClick={() => onChange(index, 'pauseOptions', [...options, {interval: 7, unit: 'days'}])}>+ Add option</Button>
        </BlockStack>
      )}
    </BlockStack>
  );
}

function ContactSupportConfig({action, index, onChange}) {
  return (
    <TextField type="email" value={action.config?.supportEmail || ''}
      onChange={v => onChange(index, 'supportEmail', v)} placeholder="support@example.com" autoComplete="off" />
  );
}

function ActionItem({action, index, allActions, onTypeChange, onConfigChange, onRemove}) {
  const usedTypes = allActions.map(a => a.type);
  const options = Object.entries(ACTION_LABELS)
    .filter(([t]) => t === action.type || !usedTypes.includes(t))
    .map(([value, label]) => ({value, label}));

  return (
    <InlineStack gap="200" wrap={false} blockAlign="center">
      <Box background="bg-fill-secondary" padding="400" borderRadius="200" width="100%">
        <BlockStack gap="300">
          <Select options={options} value={action.type} onChange={v => onTypeChange(index, v)} />
          {action.type === ACTION_TYPES.OFFER_DISCOUNT && <OfferDiscountConfig action={action} index={index} onChange={onConfigChange} />}
          {action.type === ACTION_TYPES.PAUSE_SUBSCRIPTION && <PauseSubscriptionConfig action={action} index={index} onChange={onConfigChange} />}
          {action.type === ACTION_TYPES.CONTACT_SUPPORT && <ContactSupportConfig action={action} index={index} onChange={onConfigChange} />}
        </BlockStack>
      </Box>
      <Button icon={DeleteIcon} variant="plain" onClick={() => onRemove(index)} />
    </InlineStack>
  );
}

function ActionsBlock({actions, onChange}) {
  const [popoverActive, setPopoverActive] = useState(false);
  const usedTypes = actions.map(a => a.type);
  const items = Object.entries(ACTION_LABELS)
    .filter(([t]) => !usedTypes.includes(t))
    .map(([type, label]) => ({content: label, onAction: () => { onChange([...actions, {type}]); setPopoverActive(false); }}));

  const handleConfigChange = (idx, key, value) => {
    const n = [...actions];
    if (!n[idx].config) n[idx].config = {};
    n[idx].config[key] = value;
    onChange(n);
  };
  const handleTypeChange = (idx, newType) => {
    const n = [...actions]; n[idx] = {type: newType}; onChange(n);
  };

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2">Actions</Text>
        {actions.map((action, i) => (
          <ActionItem key={i} action={action} index={i} allActions={actions}
            onTypeChange={handleTypeChange} onConfigChange={handleConfigChange}
            onRemove={idx => onChange(actions.filter((_, j) => j !== idx))} />
        ))}
        <div>
          <Popover active={popoverActive}
            activator={<Button onClick={() => setPopoverActive(!popoverActive)} icon={PlusIcon} disabled={!items.length}>Add action</Button>}
            onClose={() => setPopoverActive(false)}>
            <ActionList items={items} />
          </Popover>
        </div>
      </BlockStack>
    </Card>
  );
}

// ── Edit Reason Stage ──

function EditReasonView({reason, onUpdate, onBack}) {
  const [form, setForm] = useState({...reason});
  const [condPopover, setCondPopover] = useState(false);
  const [connPopover, setConnPopover] = useState(false);

  const handleChange = (key, value) => {
    const updated = {...form, [key]: value};
    setForm(updated);
    onUpdate(updated);
  };

  const addedTypes = form.conditions.map(c => c.type);
  const condSections = CONDITION_TYPES.map(g => ({
    title: g.group,
    items: g.items.filter(i => !addedTypes.includes(i.value)).map(i => ({
      content: i.label,
      onAction: () => {
        handleChange('conditions', [...form.conditions, {type: i.value, operator: 'is_equal_to', values: []}]);
        setCondPopover(false);
      }
    }))
  })).filter(s => s.items.length > 0);

  const operatorOptions = [{label: 'Is Equal To', value: 'is_equal_to'}, {label: 'Is Not Equal To', value: 'is_not_equal_to'}, {label: 'Is Greater Than', value: 'is_greater_than'}, {label: 'Is Less Than', value: 'is_less_than'}];

  return (
    <BlockStack gap="400">
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" as="h2">Display</Text>
          <TextField label="Reason" value={form.title} onChange={v => handleChange('title', v)} autoComplete="off" />
          <TextField label="Message" value={form.message} onChange={v => handleChange('message', v)} autoComplete="off" />
        </BlockStack>
      </Card>

      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" as="h2">Conditions</Text>
          {form.conditions.map((cond, idx) => (
            <div key={idx}>
              <InlineStack gap="200" blockAlign="center" wrap={false}>
                <Box background="bg-fill-secondary" padding="400" borderRadius="200" width="100%">
                  <BlockStack gap="200">
                    <div style={{display: 'flex', gap: 8}}>
                      <div style={{flex: 1}}>
                        <Select options={CONDITION_TYPES.flatMap(g => g.items.filter(i => i.value === cond.type || !addedTypes.includes(i.value)).map(i => ({label: i.label, value: i.value})))}
                          value={cond.type} onChange={v => {
                            const n = [...form.conditions]; n[idx] = {...n[idx], type: v, values: []}; handleChange('conditions', n);
                          }} />
                      </div>
                      <div style={{flex: 1}}>
                        <Select options={operatorOptions} value={cond.operator}
                          onChange={v => {const n=[...form.conditions]; n[idx]={...n[idx], operator: v}; handleChange('conditions', n);}} />
                      </div>
                      <div style={{flex: 1}}>
                        <TextField placeholder="Enter value" value={cond.values?.[0] || ''} autoComplete="off"
                          onChange={v => {const n=[...form.conditions]; n[idx]={...n[idx], values: [v]}; handleChange('conditions', n);}} />
                      </div>
                    </div>
                    {cond.values?.length > 0 && cond.values[0] && (
                      <InlineStack gap="100">
                        {cond.values.map((v, vi) => <Badge key={vi} tone="info">{v}</Badge>)}
                      </InlineStack>
                    )}
                  </BlockStack>
                </Box>
                <Button icon={DeleteIcon} variant="plain"
                  onClick={() => handleChange('conditions', form.conditions.filter((_, j) => j !== idx))} />
              </InlineStack>

              {idx < form.conditions.length - 1 && (
                <div style={{paddingLeft: 16, paddingTop: 8, paddingBottom: 8}}>
                  {idx === 0 ? (
                    <Popover active={connPopover}
                      activator={<Button onClick={() => setConnPopover(!connPopover)} disclosure>{(form.connector || 'or').toUpperCase()}</Button>}
                      onClose={() => setConnPopover(false)}>
                      <ActionList items={[
                        {content: 'OR', onAction: () => {handleChange('connector', 'or'); setConnPopover(false);}},
                        {content: 'AND', onAction: () => {handleChange('connector', 'and'); setConnPopover(false);}},
                      ]} />
                    </Popover>
                  ) : (
                    <Button disabled>{(form.connector || 'or').toUpperCase()}</Button>
                  )}
                </div>
              )}
            </div>
          ))}

          <div>
            <Popover active={condPopover}
              activator={<Button onClick={() => setCondPopover(!condPopover)} icon={PlusIcon} disabled={!condSections.length}>Add condition</Button>}
              onClose={() => setCondPopover(false)}>
              <ActionList sections={condSections} />
            </Popover>
          </div>
        </BlockStack>
      </Card>

      <ActionsBlock actions={form.actions || []} onChange={a => handleChange('actions', a)} />
    </BlockStack>
  );
}

// ── Retention Flow Tab ──

function RetentionFlowTab({flowType, flowData, onChange, onEditReason, onAddReason}) {
  const labels = FLOW_LABELS[flowType];

  return (
    <BlockStack gap="400">
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" as="h2">{labels.optionsTitle}</Text>
          <RadioButton label={labels.immediateOption} checked={flowData.option === 'immediately'}
            id={`${flowType}_imm`} name={`${flowType}_opt`} onChange={() => onChange('option', 'immediately')} />
          <RadioButton label={labels.retentionOption} checked={flowData.option === 'retention_flow'}
            id={`${flowType}_ret`} name={`${flowType}_opt`} onChange={() => onChange('option', 'retention_flow')} />
        </BlockStack>
      </Card>

      {flowData.option === 'retention_flow' && (
        <>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">Display</Text>
              <TextField label="Heading" value={flowData.display.heading}
                onChange={v => onChange('display.heading', v)} autoComplete="off" />
              <TextField label="Description" value={flowData.display.description}
                onChange={v => onChange('display.description', v)} autoComplete="off" />
            </BlockStack>
          </Card>

          <Card>
            <BlockStack gap="400">
              <BlockStack gap="200">
                <Text variant="headingMd" as="h2">{labels.reasonsTitle}</Text>
                <Text as="p" tone="subdued">{labels.reasonsSubtitle}</Text>
              </BlockStack>
              <BlockStack gap="300">
                {flowData.reasons.map((reason, index) => (
                  <ReasonCard key={reason.id} reason={reason} index={index}
                    onEdit={onEditReason} onDelete={idx => onChange('reasons', flowData.reasons.filter((_, j) => j !== idx))} />
                ))}
              </BlockStack>
              <Box>
                <Button icon={PlusIcon} onClick={onAddReason} variant="plain" textAlign="left">
                  {labels.addReason}
                </Button>
              </Box>
            </BlockStack>
          </Card>

          <Card>
            <BlockStack gap="400">
              <InlineStack align="space-between" blockAlign="center">
                <Text variant="headingMd" as="h2">{labels.customAnswerTitle}</Text>
                <ToggleSwitch checked={flowData.customAnswer.enabled}
                  onChange={v => onChange('customAnswer.enabled', v)} />
              </InlineStack>
              {flowData.customAnswer.enabled && (
                <BlockStack gap="300">
                  <RadioButton label="Always show" checked={flowData.customAnswer.displayType === 'always_show'}
                    id={`${flowType}_always`} name={`${flowType}_ca`}
                    onChange={() => onChange('customAnswer.displayType', 'always_show')} />
                  <RadioButton label="When customer select answer(s)" checked={flowData.customAnswer.displayType === 'when_customer_select'}
                    id={`${flowType}_select`} name={`${flowType}_ca`}
                    onChange={() => onChange('customAnswer.displayType', 'when_customer_select')} />
                  {flowData.customAnswer.displayType === 'when_customer_select' && (
                    <Box paddingInlineStart="800">
                      <BlockStack gap="200">
                        {flowData.reasons.map(r => (
                          <Checkbox key={r.id} label={r.title}
                            checked={flowData.customAnswer.selectedReasonIds?.includes(r.id)}
                            onChange={checked => {
                              const ids = checked ? [...(flowData.customAnswer.selectedReasonIds || []), r.id]
                                : (flowData.customAnswer.selectedReasonIds || []).filter(id => id !== r.id);
                              onChange('customAnswer.selectedReasonIds', ids);
                            }} />
                        ))}
                      </BlockStack>
                    </Box>
                  )}
                  <TextField label="Description" value={flowData.customAnswer.description}
                    onChange={v => onChange('customAnswer.description', v)} autoComplete="off" />
                </BlockStack>
              )}
            </BlockStack>
          </Card>
        </>
      )}
    </BlockStack>
  );
}

// ── Settings Tab ──

function SettingsTab({settings, onChange}) {
  const [actionPopover, setActionPopover] = useState(false);
  const actionOptions = Object.entries(ACTION_LABELS).map(([value, label]) => ({value, label}));

  return (
    <Card>
      <BlockStack gap="400">
        <Checkbox label="Customers can cancel/pause the subscription without providing a reason"
          checked={settings.allowSkipReason} onChange={v => onChange('allowSkipReason', v)} />

        {settings.allowSkipReason && (
          <Box paddingInlineStart="800">
            <BlockStack gap="400">
              <Text as="p" tone="subdued">When customers continue without selecting a reason, apply this action:</Text>
              <RadioButton label="No action" checked={settings.skipReasonAction === 'no_action'}
                id="sett_no" name="sett_action" onChange={() => onChange('skipReasonAction', 'no_action')} />
              <BlockStack gap="300">
                <RadioButton label="Select action" checked={settings.skipReasonAction === 'select_action'}
                  id="sett_sel" name="sett_action" onChange={() => onChange('skipReasonAction', 'select_action')} />
                {settings.skipReasonAction === 'select_action' && (
                  <Box background="bg-fill-secondary" padding="400" borderRadius="200">
                    <BlockStack gap="300">
                      <Select label="Action type" labelHidden options={actionOptions}
                        value={settings.skipReasonActionConfig?.type || 'no_action'}
                        onChange={v => onChange('skipReasonActionConfig', {type: v})} />
                      {settings.skipReasonActionConfig?.type === 'offer_discount' && (
                        <OfferDiscountConfig action={settings.skipReasonActionConfig} index={0}
                          onChange={(_, key, val) => onChange('skipReasonActionConfig', {...settings.skipReasonActionConfig, config: {...(settings.skipReasonActionConfig.config || {}), [key]: val}})} />
                      )}
                    </BlockStack>
                  </Box>
                )}
              </BlockStack>
            </BlockStack>
          </Box>
        )}

        <TextField label="Set days until customers can use another cancellation discount"
          type="number" value={String(settings.discountCooldownDays || 100)}
          onChange={v => onChange('discountCooldownDays', parseInt(v) || 0)} autoComplete="off" min={0} />
      </BlockStack>
    </Card>
  );
}

// ── Preview Panel ──

function PreviewPanel({flowType, flowData, stage, currentReason, settings, selectedTab}) {
  const labels = FLOW_LABELS[flowType];
  const isPause = flowType === 'pause';

  if (flowData.option === 'immediately') {
    return (
      <Card>
        <InlineStack align="center">
          <Box paddingBlock="800">
            <Text variant="bodyMd" tone="subdued">No preview available</Text>
          </Box>
        </InlineStack>
      </Card>
    );
  }

  if (selectedTab === 2) {
    return (
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" fontWeight="bold">{flowData.display.heading}</Text>
          <Text variant="bodySm" tone="subdued">We're sorry to see you go. We appreciate having you as a subscriber.</Text>
          <InlineStack align="end" gap="200">
            <Button variant="plain">{labels.keepLabel}</Button>
            <Button variant={isPause ? 'primary' : undefined} tone={isPause ? undefined : 'critical'}>{labels.confirmLabel}</Button>
          </InlineStack>
        </BlockStack>
      </Card>
    );
  }

  if ((stage === 'edit_reason' || stage === 'add_reason') && currentReason) {
    return (
      <Card>
        <BlockStack gap="400">
          <Text variant="headingMd" fontWeight="bold">{flowData.display.heading}</Text>
          <Text variant="bodySm" tone="subdued">{currentReason.message}</Text>
          <BlockStack gap="200">
            {(currentReason.actions || []).map((a, i) => (
              <Button key={i} variant="secondary" fullWidth>{ACTION_LABELS[a.type] || a.type}</Button>
            ))}
          </BlockStack>
          <InlineStack align="end" gap="200">
            <Button variant="plain">{labels.keepLabel}</Button>
            <Button variant={isPause ? 'primary' : undefined} tone={isPause ? undefined : 'critical'}>{labels.confirmLabel}</Button>
          </InlineStack>
        </BlockStack>
      </Card>
    );
  }

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" fontWeight="bold">{flowData.display.heading}</Text>
        <Text variant="bodySm" tone="subdued">{flowData.display.description}</Text>
        <BlockStack gap="200">
          {flowData.reasons.map(r => (
            <Box key={r.id} padding="200" borderWidth="025" borderColor="border" borderRadius="200">
              <Text variant="bodySm">{r.title}</Text>
            </Box>
          ))}
        </BlockStack>
        <InlineStack align="end" gap="200">
          <Button variant="plain">{labels.keepLabel}</Button>
          <Button variant={isPause ? 'primary' : undefined} tone={isPause ? undefined : 'critical'}>{labels.continueLabel}</Button>
        </InlineStack>
      </BlockStack>
    </Card>
  );
}

// ── Event Tab ──

// ── Event Data (PRD-aligned) ──

const EVENT_DATA = [
  {id: 1, date: 'Mar 29, 2026', contractId: '#91790147950', flowType: 'cancel', product: 'Coffee Subscription - Monthly', reason: "It's too expensive", response: null, offer: 'Discount 10% (1 order)', offerType: 'offer_discount', result: 'retained', mrr: 29.99, price: 29.99, intervalDays: 30},
  {id: 2, date: 'Mar 29, 2026', contractId: '#91737719150', flowType: 'cancel', product: 'Tea Box - Weekly', reason: 'I already have more than I need', response: null, offer: 'Skip next order', offerType: 'skip_next_order', result: 'retained', mrr: 64.28, price: 15.00, intervalDays: 7},
  {id: 3, date: 'Mar 28, 2026', contractId: '#91577090414', flowType: 'cancel', product: 'Daily Vitamins - 60 days', reason: 'Not the items I want', response: null, offer: 'Swap product', offerType: 'swap_product', result: 'lost', mrr: 25.00, price: 50.00, intervalDays: 60},
  {id: 4, date: 'Mar 28, 2026', contractId: '#91087536494', flowType: 'pause', product: 'Smoothie Box - Bi-weekly', reason: 'I receive it too early or too late', response: null, offer: 'Change frequency', offerType: 'change_frequency', result: 'retained', mrr: 42.86, price: 20.00, intervalDays: 14},
  {id: 5, date: 'Mar 27, 2026', contractId: '#91087241582', flowType: 'cancel', product: 'Glow Kit - Monthly', reason: 'Other reasons', response: 'Moving to a different country', offer: '-', offerType: 'no_action', result: 'lost', mrr: 45.00, price: 45.00, intervalDays: 30},
  {id: 6, date: 'Mar 27, 2026', contractId: '#90985432110', flowType: 'pause', product: 'Pet Food - Monthly', reason: "It's too expensive", response: null, offer: 'Discount 10% (1 order)', offerType: 'offer_discount', result: 'retained', mrr: 35.99, price: 35.99, intervalDays: 30},
  {id: 7, date: 'Mar 26, 2026', contractId: '#90876219385', flowType: 'cancel', product: 'Fresh Bakes - Weekly', reason: 'I already have more than I need', response: null, offer: 'Edit quantity', offerType: 'edit_product_quantity', result: 'retained', mrr: 85.71, price: 20.00, intervalDays: 7},
  {id: 8, date: 'Mar 26, 2026', contractId: '#90765108274', flowType: 'cancel', product: 'Fit Supps - Monthly', reason: "It's too expensive", response: null, offer: 'Discount 10% (1 order)', offerType: 'offer_discount', result: 'lost', mrr: 59.99, price: 59.99, intervalDays: 30},
  {id: 9, date: 'Mar 25, 2026', contractId: '#90654097163', flowType: 'cancel', product: 'Organic Box - Bi-weekly', reason: 'Not the items I want', response: null, offer: 'Swap product', offerType: 'swap_product', result: 'retained', mrr: 32.14, price: 15.00, intervalDays: 14},
  {id: 10, date: 'Mar 25, 2026', contractId: '#90542986052', flowType: 'pause', product: 'Fresh Juice - Weekly', reason: 'I already have more than I need', response: 'Too much stock at home', offer: 'Skip next order', offerType: 'skip_next_order', result: 'lost', mrr: 51.43, price: 12.00, intervalDays: 7},
  {id: 11, date: 'Mar 24, 2026', contractId: '#90431874941', flowType: 'cancel', product: 'Beauty Box - Monthly', reason: "It's too expensive", response: null, offer: 'Discount 10% (1 order)', offerType: 'offer_discount', result: 'retained', mrr: 39.99, price: 39.99, intervalDays: 30},
  {id: 12, date: 'Mar 23, 2026', contractId: '#90320763830', flowType: 'cancel', product: 'Snack Box - Monthly', reason: 'Other reasons', response: 'Found a cheaper alternative', offer: '-', offerType: 'no_action', result: 'lost', mrr: 19.99, price: 19.99, intervalDays: 30},
];

const ALL_REASONS = [
  {value: 'all', label: 'All reasons'},
  {value: "It's too expensive", label: "It's too expensive"},
  {value: 'I already have more than I need', label: 'I already have more than I need'},
  {value: 'Not the items I want', label: 'Not the items I want'},
  {value: 'I receive it too early or too late', label: 'I receive it too early or too late'},
  {value: 'Other reasons', label: 'Other reasons'},
];

function EventTab() {
  const [eventTab, setEventTab] = useState(0);
  const [queryValue, setQueryValue] = useState('');
  const [resultFilter, setResultFilter] = useState('');
  const [reasonFilter, setReasonFilter] = useState('');
  const [dateRange, setDateRange] = useState('last_30');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode('FILTERING');

  const eventTabs = [
    {id: 'cancel', content: 'Cancel'},
    {id: 'pause', content: 'Pause'},
  ];
  const activeFlowType = eventTab === 0 ? 'cancel' : 'pause';

  // Apply filters — flow type from tab, rest from filters
  const filtered = EVENT_DATA.filter(e => {
    if (e.flowType !== activeFlowType) return false;
    if (resultFilter && e.result !== resultFilter) return false;
    if (reasonFilter && e.reason !== reasonFilter) return false;
    if (queryValue.length >= 2) {
      const q = queryValue.toLowerCase();
      if (!e.contractId.toLowerCase().includes(q) && !e.product.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  // Metrics
  const flowEntries = filtered.length;
  const retainedEvents = filtered.filter(e => e.result === 'retained');
  const subsRetained = retainedEvents.length;
  const mrrRetained = retainedEvents.reduce((sum, e) => sum + e.mrr, 0);
  const retentionRate = flowEntries > 0 ? Math.round((subsRetained / flowEntries) * 100) : null;

  // Tooltip definitions
  const mrrTooltip = 'Monthly recurring revenue retained from subscriptions kept active through the retention flow.';
  const retentionTooltip = 'Percentage of subscribers who chose to keep their subscription after entering the retention flow.';
  const subsRetainedTooltip = "Total subscriptions kept active through the retention flow.";
  const flowEntriesTooltip = 'Total times the retention flow was displayed and completed by subscribers.';

  // IndexFilters config (same pattern as Subscribers)
  const filters = [
    {key: 'dateRange', label: 'Date range', filter: (
      <Select label="Date range" labelHidden options={[
        {label: 'Yesterday', value: 'yesterday'},
        {label: 'Last 7 days', value: 'last_7'},
        {label: 'Last 30 days', value: 'last_30'},
        {label: 'Last 90 days', value: 'last_90'},
      ]} value={dateRange} onChange={setDateRange} />
    ), shortcut: true},
    {key: 'result', label: 'Result', filter: (
      <Select label="Result" labelHidden options={[
        {label: 'All', value: ''},
        {label: 'Retained', value: 'retained'},
        {label: 'Lost', value: 'lost'},
      ]} value={resultFilter} onChange={setResultFilter} />
    ), shortcut: true},
    {key: 'reason', label: 'Reason', filter: (
      <Select label="Reason" labelHidden options={[
        {label: 'All reasons', value: ''},
        ...ALL_REASONS.filter(r => r.value !== 'all'),
      ]} value={reasonFilter} onChange={setReasonFilter} />
    ), shortcut: true},
  ];

  const appliedFilters = [
    {key: 'dateRange', label: `Date: ${dateRange === 'last_30' ? 'Last 30 days' : dateRange === 'last_7' ? 'Last 7 days' : dateRange === 'last_90' ? 'Last 90 days' : 'Yesterday'}`, onRemove: () => setDateRange('last_30')},
    ...(resultFilter ? [{key: 'result', label: `Result: ${resultFilter}`, onRemove: () => setResultFilter('')}] : []),
    ...(reasonFilter ? [{key: 'reason', label: `Reason: ${reasonFilter}`, onRemove: () => setReasonFilter('')}] : []),
  ];

  const handleFiltersClearAll = () => {
    setResultFilter('');
    setReasonFilter('');
    setDateRange('last_30');
  };

  const eventsRowMarkup = filtered.map((event, index) => (
    <IndexTable.Row id={String(event.id)} key={event.id} position={index}>
      <IndexTable.Cell>
        <Link removeUnderline monochrome>{event.contractId}</Link>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text variant="bodySm">{event.date}</Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text variant="bodySm">{event.reason}</Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text variant="bodySm">{event.offer}</Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={event.result === 'retained' ? 'success' : 'critical'}>
          {event.result === 'retained' ? 'Retained' : 'Lost'}
        </Badge>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <BlockStack gap="400">
      {/* Overview Metrics */}
      <InlineGrid columns={4} gap="400">
        <Card>
          <MetricCard title="MRR retained" tooltip={mrrTooltip}
            value={`$${mrrRetained.toFixed(2)}`} change={23} />
        </Card>
        <Card>
          <MetricCard title="Retention rate" tooltip={retentionTooltip}
            value={retentionRate !== null ? `${retentionRate}%` : '-'} change={5} />
        </Card>
        <Card>
          <MetricCard title="Subscriptions retained" tooltip={subsRetainedTooltip}
            value={subsRetained} change={12} />
        </Card>
        <Card>
          <MetricCard title="Flow entries" tooltip={flowEntriesTooltip}
            value={flowEntries} change={-8} />
        </Card>
      </InlineGrid>

      {/* Cancellation Events Table — tabs like Orders page */}
      <Tabs tabs={eventTabs} selected={eventTab} onSelect={setEventTab}>
        <Card padding="0">
        <IndexFilters
          queryValue={queryValue}
          queryPlaceholder="Search by contract ID or product"
          onQueryChange={setQueryValue}
          onQueryClear={() => setQueryValue('')}
          tabs={[]}
          selected={0}
          onSelect={() => {}}
          mode={mode}
          setMode={setMode}
          canCreateNewView={false}
          filters={filters}
          appliedFilters={appliedFilters}
          onClearAll={handleFiltersClearAll}
        />
        {filtered.length > 0 ? (
          <IndexTable
            resourceName={{singular: 'event', plural: 'events'}}
            itemCount={filtered.length}
            headings={[
              {title: 'Contract ID'},
              {title: 'Date'},
              {title: 'Reason'},
              {title: 'Offer'},
              {title: 'Result'},
            ]}
            selectable={false}
          >
            {eventsRowMarkup}
          </IndexTable>
        ) : (
          <Box padding="800">
            <BlockStack gap="200" inlineAlign="center">
              <Text as="p" variant="headingSm">No cancellation events found</Text>
              <Text as="p" variant="bodyMd" tone="subdued">Try changing the filters or search term</Text>
            </BlockStack>
          </Box>
        )}
        <PaginationBar
          pageNum={1}
          totalPages={2}
          hasPrevious={false}
          hasNext={true}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={setItemsPerPage}
        />
        </Card>
      </Tabs>
    </BlockStack>
  );
}

// ── Main Component ──

export default function CancellationFlow() {
  const [stage, setStage] = useState('general');
  const [selectedTab, setSelectedTab] = useState(0);
  const [currentFlowType, setCurrentFlowType] = useState('cancel');
  const [currentReason, setCurrentReason] = useState(null);

  const [cancelData, setCancelData] = useState({
    option: 'retention_flow',
    display: {heading: 'Cancel subscription', description: "Please let us know why you're canceling this subscription. Every bit of feedback helps."},
    reasons: DEFAULT_REASONS,
    customAnswer: {enabled: false, displayType: 'always_show', selectedReasonIds: [], description: 'Anything you want to share with us? (Optional)'},
  });

  const [pauseData, setPauseData] = useState({
    option: 'retention_flow',
    display: {heading: 'Pause subscription', description: "Please let us know why you're pausing this subscription. Every bit of feedback helps."},
    reasons: DEFAULT_PAUSE_REASONS,
    customAnswer: {enabled: false, displayType: 'always_show', selectedReasonIds: [], description: 'Anything you want to share with us? (Optional)'},
  });

  const [settings, setSettings] = useState({
    allowSkipReason: false,
    skipReasonAction: 'no_action',
    skipReasonActionConfig: {type: 'no_action'},
    discountCooldownDays: 100,
  });

  const activeData = currentFlowType === 'pause' ? pauseData : cancelData;
  const setActiveData = currentFlowType === 'pause' ? setPauseData : setCancelData;

  const handleFlowChange = useCallback((path, value) => {
    setActiveData(prev => {
      const updated = {...prev};
      const keys = path.split('.');
      let current = updated;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = {...current[keys[i]]};
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return updated;
    });
  }, [currentFlowType]);

  const handleSettingsChange = (key, value) => setSettings(prev => ({...prev, [key]: value}));

  const handleTabChange = (idx) => {
    setSelectedTab(idx);
    if (idx === 0) setCurrentFlowType('cancel');
    else if (idx === 1) setCurrentFlowType('pause');
  };

  const handleEditReason = (reason) => {
    setCurrentReason({...reason});
    setStage('edit_reason');
  };

  const handleAddReason = () => {
    const newId = (activeData.reasons?.length || 0) + 1;
    setCurrentReason({id: newId, title: '', message: '', connector: 'and', conditions: [], actions: []});
    setStage('add_reason');
  };

  const handleReasonUpdate = (updated) => {
    setCurrentReason(updated);
    setActiveData(prev => {
      const reasons = prev.reasons || [];
      const idx = reasons.findIndex(r => r.id === updated.id);
      const newReasons = idx !== -1 ? reasons.map((r, i) => i === idx ? updated : r) : [...reasons, updated];
      return {...prev, reasons: newReasons};
    });
  };

  const tabs = [
    {id: 'cancel', content: 'Cancel', panelID: 'cancel-panel'},
    {id: 'pause', content: 'Pause', panelID: 'pause-panel'},
    {id: 'settings', content: 'Settings', panelID: 'settings-panel'},
  ];

  // Events = separate fullWidth page
  if (stage === 'events') {
    return (
      <Page title="Cancellation events"
        fullWidth backAction={{onAction: () => setStage('general')}} subtitle="Track how subscribers interact with your cancellation and pause retention flows"
        secondaryActions={[{content: 'Export', icon: ExportIcon}]}>
        <div style={{paddingBottom: '60px'}}>
          <EventTab />
        </div>
      </Page>
    );
  }

  const stageTitle = stage === 'general' ? 'Cancellation flow'
    : stage === 'add_reason' ? FLOW_LABELS[currentFlowType].addReasonTitle
    : FLOW_LABELS[currentFlowType].editReasonTitle;

  const stageSubtitle = stage === 'general' ? 'Create retention process for customers who track reasons for cancellation on your Analytics page' : undefined;

  return (
    <Page title={stageTitle} subtitle={stageSubtitle}
      backAction={{onAction: stage === 'general' ? undefined : () => setStage('general')}}
      secondaryActions={stage === 'general' ? [{content: 'Events', onAction: () => setStage('events')}] : []}>
      <div style={{paddingBottom: '60px'}}>
      <Layout>
        <Layout.Section>
          {stage === 'general' ? (
            <BlockStack gap="400">
              <Tabs tabs={tabs} selected={selectedTab} onSelect={handleTabChange}>
                {selectedTab === 0 && (
                  <RetentionFlowTab flowType="cancel" flowData={cancelData}
                    onChange={(path, val) => {setCancelData(prev => {const u={...prev}; const k=path.split('.'); let c=u; for(let i=0;i<k.length-1;i++){c[k[i]]={...c[k[i]]};c=c[k[i]];} c[k[k.length-1]]=val; return u;});}}
                    onEditReason={handleEditReason} onAddReason={handleAddReason} />
                )}
                {selectedTab === 1 && (
                  <RetentionFlowTab flowType="pause" flowData={pauseData}
                    onChange={(path, val) => {setPauseData(prev => {const u={...prev}; const k=path.split('.'); let c=u; for(let i=0;i<k.length-1;i++){c[k[i]]={...c[k[i]]};c=c[k[i]];} c[k[k.length-1]]=val; return u;});}}
                    onEditReason={handleEditReason} onAddReason={handleAddReason} />
                )}
                {selectedTab === 2 && (
                  <SettingsTab settings={settings} onChange={handleSettingsChange} />
                )}
              </Tabs>
            </BlockStack>
          ) : (
            <EditReasonView reason={currentReason} onUpdate={handleReasonUpdate} onBack={() => setStage('general')} />
          )}
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <div style={{position: 'sticky', top: 10}}>
            <BlockStack gap="400">
              <Text variant="headingSm" as="h3">Preview</Text>
              <PreviewPanel flowType={currentFlowType} flowData={activeData}
                stage={stage} currentReason={currentReason} settings={settings} selectedTab={selectedTab} />
            </BlockStack>
          </div>
        </Layout.Section>
      </Layout>
      </div>
    </Page>
  );
}
