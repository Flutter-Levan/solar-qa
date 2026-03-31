import React, {useState, useCallback} from 'react';
import {useHistory} from 'react-router-dom';
import {
  Page,
  BlockStack,
  InlineStack,
  Text,
  Tabs,
  Button,
  Icon,
  Popover,
  ActionList,
  Tooltip,
} from '@shopify/polaris';
import {
  NoteIcon,
  RefreshIcon,
  CalendarIcon,
  ChevronDownIcon,
  CashDollarIcon,
  HashtagDecimalIcon,
} from '@shopify/polaris-icons';

import {OverviewTab} from './overview';

import {LtvTab} from './ltv';
import {RetentionTab} from './retention';
import {ChurnTab} from './churn';

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════

export default function SubscriberAnalytics() {
  const history = useHistory();
  const [selectedTab, setSelectedTab] = useState(2); // LTV tab active
  const [dateRange, setDateRange] = useState('last12m');
  const [titlePopoverActive, setTitlePopoverActive] = useState(false);
  const [currencyPopoverActive, setCurrencyPopoverActive] = useState(false);
  const [valueMode, setValueMode] = useState('dollar'); // 'dollar' | 'percent'
  const [retentionMode, setRetentionMode] = useState('percent'); // 'percent' | 'count'
  const [retentionPopoverActive, setRetentionPopoverActive] = useState(false);

  const handleTabChange = useCallback((index) => setSelectedTab(index), []);
  const handleDateChange = useCallback((value) => setDateRange(value), []);

  const tabs = [
    {id: 'overview', content: 'Overview'},
    {id: 'retention', content: 'Retention'},
    {id: 'ltv', content: 'LTV'},
    {id: 'churn', content: 'Churn'},
  ];

  const defaultDateOptions = [
    {label: 'Last 7 days', value: 'last7'},
    {label: 'Last 30 days', value: 'last30'},
    {label: 'Last 90 days', value: 'last90'},
    {label: 'Last 6 months', value: 'last6m'},
    {label: 'Last 12 months', value: 'last12m'},
    {label: 'Custom', value: 'custom'},
  ];

  const ltvDateOptions = [
    {label: 'Last 3 months', value: 'last3m'},
    {label: 'Last 6 months', value: 'last6m'},
    {label: 'Last 9 months', value: 'last9m'},
    {label: 'Last 12 months', value: 'last12m'},
    {label: 'Custom (monthly, max 12)', value: 'custom'},
  ];

  // LTV tab (index 2) uses monthly-only filter
  const dateOptions = selectedTab === 2 ? ltvDateOptions : defaultDateOptions;

  const renderTabContent = () => {
    switch (selectedTab) {
      case 0: return <OverviewTab />;
      case 1: return <RetentionTab dateRange={dateRange} showCount={retentionMode === 'count'} />;
      case 2: return <LtvTab valueMode={valueMode} />;
      case 3: return <ChurnTab dateRange={dateRange} />;
      default: return null;
    }
  };

  return (
    <Page
      fullWidth
      title={
        <Popover
          active={titlePopoverActive}
          activator={
            <button
              onClick={() => setTitlePopoverActive(v => !v)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                display: 'inline-flex', alignItems: 'center', gap: '4px',
                fontSize: '20px', fontWeight: 600, lineHeight: '24px', color: '#1a1a1a',
              }}
            >
              Analytics: Subscriber
              <Icon source={ChevronDownIcon} tone="base" />
            </button>
          }
          onClose={() => setTitlePopoverActive(false)}
          preferredAlignment="left"
        >
          <ActionList
            items={[
              {content: 'Performance', onAction: () => { setTitlePopoverActive(false); history.push('/analytics'); }},
              {content: 'Subscriber', active: true, onAction: () => setTitlePopoverActive(false)},
              {content: 'Inventory forecast', onAction: () => { setTitlePopoverActive(false); history.push('/analytics/forecasting'); }},
            ]}
          />
        </Popover>
      }
      secondaryActions={[
        {content: 'Read guide', icon: NoteIcon},
        {content: 'Reload data', icon: RefreshIcon},
      ]}
    >
      <BlockStack gap="400">
        {/* Filters — pill style matching screenshot */}
        <InlineStack gap="300">
          <Button icon={CalendarIcon} disclosure onClick={() => {}}>
            {dateOptions.find(o => o.value === dateRange)?.label}
          </Button>
          <Button disclosure onClick={() => {}}>
            All products
          </Button>
          {/* LTV tab — USD / Percent toggle */}
          {selectedTab === 2 && (
            <Popover
              active={currencyPopoverActive}
              activator={
                <Button disclosure onClick={() => setCurrencyPopoverActive(v => !v)}>
                  {valueMode === 'dollar' ? 'USD $' : 'Percent %'}
                </Button>
              }
              onClose={() => setCurrencyPopoverActive(false)}
              preferredAlignment="left"
            >
              <ActionList
                items={[
                  {content: 'USD $', active: valueMode === 'dollar', onAction: () => { setValueMode('dollar'); setCurrencyPopoverActive(false); }},
                  {content: 'Percent %', active: valueMode === 'percent', onAction: () => { setValueMode('percent'); setCurrencyPopoverActive(false); }},
                ]}
              />
            </Popover>
          )}
          {/* Retention tab — Percent / Count toggle */}
          {selectedTab === 1 && (
            <Popover
              active={retentionPopoverActive}
              activator={
                <Button disclosure onClick={() => setRetentionPopoverActive(v => !v)}>
                  {retentionMode === 'percent' ? 'Percent %' : 'Count #'}
                </Button>
              }
              onClose={() => setRetentionPopoverActive(false)}
              preferredAlignment="left"
            >
              <ActionList
                items={[
                  {content: 'Percent %', active: retentionMode === 'percent', onAction: () => { setRetentionMode('percent'); setRetentionPopoverActive(false); }},
                  {content: 'Count #', active: retentionMode === 'count', onAction: () => { setRetentionMode('count'); setRetentionPopoverActive(false); }},
                ]}
              />
            </Popover>
          )}
        </InlineStack>

        {/* Tabs */}
        <Tabs tabs={tabs} selected={selectedTab} onSelect={handleTabChange}>
          <div style={{marginTop: '16px'}}>
            {renderTabContent()}
          </div>
        </Tabs>
      </BlockStack>
    </Page>
  );
}
