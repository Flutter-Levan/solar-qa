import React from 'react';
import {
  Card,
  BlockStack,
  InlineStack,
  Text,
  Tooltip,
} from '@shopify/polaris';
import {
  DonutChart,
  StackedAreaChart,
  LineChartPredictive,
  FunnelChart,
} from '@shopify/polaris-viz';
import {FormulaTooltip, TrendIndicator} from '../shared';

// ═══════════════════════════════════════════════════════════════
// CHURN TAB
// ═══════════════════════════════════════════════════════════════

const churnColors = {
  active: '#E53E3E',
  passive: '#9B2C2C',
  expired: '#A0AEC0',
};

const churnDonutData = [
  {name: 'Active churn', data: [{key: 'Active', value: 82}], color: churnColors.active},
  {name: 'Passive churn', data: [{key: 'Passive', value: 45}], color: churnColors.passive},
  {name: 'Expired', data: [{key: 'Expired', value: 23}], color: churnColors.expired},
];

const churnMrrDonutData = [
  {name: 'Active churn', data: [{key: 'Active', value: 8200}], color: churnColors.active},
  {name: 'Passive churn', data: [{key: 'Passive', value: 4500}], color: churnColors.passive},
  {name: 'Expired', data: [{key: 'Expired', value: 2300}], color: churnColors.expired},
];

const churnOverTimeData = [
  {
    name: 'Active churn',
    color: churnColors.active,
    data: [
      {key: 'Jan', value: 12}, {key: 'Feb', value: 15}, {key: 'Mar', value: 10},
      {key: 'Apr', value: 18}, {key: 'May', value: 14}, {key: 'Jun', value: 22},
      {key: 'Jul', value: 16}, {key: 'Aug', value: 20}, {key: 'Sep', value: 13},
      {key: 'Oct', value: 17}, {key: 'Nov', value: 11}, {key: 'Dec', value: 19},
    ],
  },
  {
    name: 'Passive churn',
    color: churnColors.passive,
    data: [
      {key: 'Jan', value: 6}, {key: 'Feb', value: 8}, {key: 'Mar', value: 5},
      {key: 'Apr', value: 10}, {key: 'May', value: 7}, {key: 'Jun', value: 12},
      {key: 'Jul', value: 9}, {key: 'Aug', value: 11}, {key: 'Sep', value: 6},
      {key: 'Oct', value: 8}, {key: 'Nov', value: 5}, {key: 'Dec', value: 10},
    ],
  },
  {
    name: 'Expired',
    color: churnColors.expired,
    data: [
      {key: 'Jan', value: 3}, {key: 'Feb', value: 2}, {key: 'Mar', value: 4},
      {key: 'Apr', value: 3}, {key: 'May', value: 2}, {key: 'Jun', value: 5},
      {key: 'Jul', value: 3}, {key: 'Aug', value: 4}, {key: 'Sep', value: 2},
      {key: 'Oct', value: 3}, {key: 'Nov', value: 2}, {key: 'Dec', value: 4},
    ],
  },
];

const churnRateOverTimeData = [
  // Actual data (Jan-Sep)
  {
    name: 'Active churn',
    color: churnColors.active,
    data: [
      {key: 'Jan', value: 3.2}, {key: 'Feb', value: 3.8}, {key: 'Mar', value: 2.6},
      {key: 'Apr', value: 4.5}, {key: 'May', value: 3.5}, {key: 'Jun', value: 5.5},
      {key: 'Jul', value: 4.0}, {key: 'Aug', value: 5.0}, {key: 'Sep', value: 3.3},
    ],
  },
  {
    name: 'Passive churn',
    color: churnColors.passive,
    data: [
      {key: 'Jan', value: 1.6}, {key: 'Feb', value: 2.0}, {key: 'Mar', value: 1.3},
      {key: 'Apr', value: 2.5}, {key: 'May', value: 1.8}, {key: 'Jun', value: 3.0},
      {key: 'Jul', value: 2.3}, {key: 'Aug', value: 2.8}, {key: 'Sep', value: 1.5},
    ],
  },
  {
    name: 'Expired',
    color: churnColors.expired,
    data: [
      {key: 'Jan', value: 0.8}, {key: 'Feb', value: 0.5}, {key: 'Mar', value: 1.0},
      {key: 'Apr', value: 0.8}, {key: 'May', value: 0.5}, {key: 'Jun', value: 1.3},
      {key: 'Jul', value: 0.8}, {key: 'Aug', value: 1.0}, {key: 'Sep', value: 0.5},
    ],
  },
  // Predictive data (Oct-Dec) — dashed lines
  {
    name: 'Active churn (predicted)',
    color: churnColors.active,
    metadata: {isPredictive: true, relatedIndex: 0},
    data: [
      {key: 'Sep', value: 3.3}, {key: 'Oct', value: 4.3}, {key: 'Nov', value: 2.8}, {key: 'Dec', value: 4.8},
    ],
  },
  {
    name: 'Passive churn (predicted)',
    color: churnColors.passive,
    metadata: {isPredictive: true, relatedIndex: 1},
    data: [
      {key: 'Sep', value: 1.5}, {key: 'Oct', value: 2.0}, {key: 'Nov', value: 1.3}, {key: 'Dec', value: 2.5},
    ],
  },
  {
    name: 'Expired (predicted)',
    color: churnColors.expired,
    metadata: {isPredictive: true, relatedIndex: 2},
    data: [
      {key: 'Sep', value: 0.5}, {key: 'Oct', value: 0.8}, {key: 'Nov', value: 0.5}, {key: 'Dec', value: 1.0},
    ],
  },
];

const churnedMrrOverTimeData = [
  {
    name: 'Active churn',
    color: churnColors.active,
    data: [
      {key: 'Jan', value: 1200}, {key: 'Feb', value: 1500}, {key: 'Mar', value: 980},
      {key: 'Apr', value: 1800}, {key: 'May', value: 1400}, {key: 'Jun', value: 2200},
      {key: 'Jul', value: 1600}, {key: 'Aug', value: 2000}, {key: 'Sep', value: 1300},
      {key: 'Oct', value: 1700}, {key: 'Nov', value: 1100}, {key: 'Dec', value: 1900},
    ],
  },
  {
    name: 'Passive churn',
    color: churnColors.passive,
    data: [
      {key: 'Jan', value: 600}, {key: 'Feb', value: 800}, {key: 'Mar', value: 500},
      {key: 'Apr', value: 1000}, {key: 'May', value: 700}, {key: 'Jun', value: 1200},
      {key: 'Jul', value: 900}, {key: 'Aug', value: 1100}, {key: 'Sep', value: 600},
      {key: 'Oct', value: 800}, {key: 'Nov', value: 500}, {key: 'Dec', value: 1000},
    ],
  },
  {
    name: 'Expired',
    color: churnColors.expired,
    data: [
      {key: 'Jan', value: 300}, {key: 'Feb', value: 200}, {key: 'Mar', value: 400},
      {key: 'Apr', value: 300}, {key: 'May', value: 200}, {key: 'Jun', value: 500},
      {key: 'Jul', value: 300}, {key: 'Aug', value: 400}, {key: 'Sep', value: 200},
      {key: 'Oct', value: 300}, {key: 'Nov', value: 200}, {key: 'Dec', value: 400},
    ],
  },
];

export function ChurnTab({dateRange}) {
  return (
    <BlockStack gap="400">
      <style>{`.full-height-card > div { height: 100%; } .churn-card { height: 420px; overflow: hidden; }`}</style>
      {/* Row 1: 3 Metric Cards */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', alignItems: 'stretch'}}>
        <div style={{display: 'flex', minHeight: 0}}>
          <div style={{flex: 1}} className="full-height-card churn-card">
            <Card>
              <BlockStack gap="300">
                <FormulaTooltip
                  title="Churn subscribers"
                  description="Total number of subscribers who no longer have any active subscriptions during the reporting period. Churn is recorded the day after the last subscription is canceled."
                  formula={[
                    {text: 'Churn subscribers', color: '#1a6d37'},
                    {text: ' = '},
                    {text: 'active churn', color: '#2c6ecb'},
                    {text: ' + '},
                    {text: 'passive churn', color: '#2c6ecb'},
                    {text: ' + '},
                    {text: 'expired churn', color: '#2c6ecb'},
                  ]}
                >
                  <Text as="span" fontWeight="medium" tone="subdued">Churn subscribers</Text>
                </FormulaTooltip>
                <div style={{height: 300, width: '100%'}}>
                  <DonutChart
                    comparisonMetric={{
                      accessibilityLabel: 'trending up 23%',
                      metric: '23%',
                      trend: 'negative',
                    }}
                    data={[
                      {name: 'Active churn', data: [{key: 'this month', value: 82}], color: churnColors.active},
                      {name: 'Passive churn', data: [{key: 'this month', value: 45}], color: churnColors.passive},
                      {name: 'Expired', data: [{key: 'this month', value: 23}], color: churnColors.expired},
                    ]}
                    legendPosition="bottom"
                    isAnimated
                  />
                </div>
              </BlockStack>
            </Card>
          </div>
        </div>

        <div style={{display: 'flex', minHeight: 0}}>
          <div style={{flex: 1}} className="full-height-card churn-card">
            <Card>
              <BlockStack gap="300">
                <FormulaTooltip
                  title="Subscriber churn rate"
                  description="The percentage of active subscribers who churned during the reporting period. This rate uses average daily active subscribers to accurately account for subscriber growth or decline."
                  formula={[
                    {text: 'Subscriber churn rate', color: '#1a6d37'},
                    {text: ' = '},
                    {text: 'churned subscribers', color: '#2c6ecb'},
                    {text: ' ÷ '},
                    {text: 'average daily active subscribers', color: '#2c6ecb'},
                    {text: ' × 100'},
                  ]}
                >
                  <Text as="span" fontWeight="medium" tone="subdued">Subscriber churn rate</Text>
                </FormulaTooltip>
                <InlineStack gap="200" blockAlign="end">
                  <Text as="span" variant="headingXl" fontWeight="bold">15%</Text>
                  <TrendIndicator change={-23} />
                </InlineStack>
                <Text as="span" variant="bodySm" fontWeight="semibold">150 out of 1000 subscribers churned in this period</Text>
                <div style={{height: 250, width: '100%'}}>
                  <FunnelChart
                    data={[
                      {
                        name: 'Churn funnel',
                        color: '#E14141',
                        data: [
                          {key: 'Subscribers', value: 1000},
                          {key: 'Churned', value: 150},
                        ],
                      },
                    ]}
                  />
                </div>
              </BlockStack>
            </Card>
          </div>
        </div>

        <div style={{display: 'flex', minHeight: 0}}>
          <div style={{flex: 1}} className="full-height-card churn-card">
            <Card>
              <BlockStack gap="300">
                <FormulaTooltip
                  title="Churned MRR"
                  description="Monthly recurring revenue lost when subscribers fully churned during the reporting period. Only counts MRR on the day a subscriber canceled their last remaining subscription — partial cancellations are not included."
                  formula={[
                    {text: 'Churned MRR', color: '#1a6d37'},
                    {text: ' = sum of MRR from all subscriptions on subscriber\'s churn date\n'},
                    {text: 'MRR', color: '#1a6d37'},
                    {text: ' = '},
                    {text: 'subscription price', color: '#2c6ecb'},
                    {text: ' × (30 ÷ '},
                    {text: 'billing interval in days', color: '#2c6ecb'},
                    {text: ')'},
                  ]}
                >
                  <Text as="span" fontWeight="medium" tone="subdued">Churned MRR</Text>
                </FormulaTooltip>
                <div style={{height: 300, width: '100%'}}>
                  <DonutChart
                    comparisonMetric={{
                      accessibilityLabel: 'trending up 12%',
                      metric: '12%',
                      trend: 'negative',
                    }}
                    data={[
                      {name: 'Active churn', data: [{key: 'this month', value: 8200}], color: churnColors.active},
                      {name: 'Passive churn', data: [{key: 'this month', value: 4500}], color: churnColors.passive},
                      {name: 'Expired', data: [{key: 'this month', value: 2300}], color: churnColors.expired},
                    ]}
                    legendPosition="bottom"
                    isAnimated
                  />
                </div>
              </BlockStack>
            </Card>
          </div>
        </div>
      </div>

      {/* Row 2: 3 Over Time Charts */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', alignItems: 'stretch'}}>
        <div style={{display: 'flex'}}><div style={{flex: 1}} className="churn-card">
          <Card>
            <BlockStack gap="300">
              <div style={{display: 'inline-block'}}>
                <Tooltip content="Number of subscribers who churned at each time interval, broken down by churn type." hasUnderline>
                  <Text as="span" fontWeight="medium" tone="subdued">Churn subscribers over time</Text>
                </Tooltip>
              </div>
              <div style={{height: 260}}>
                <StackedAreaChart data={churnOverTimeData} isAnimated xAxisOptions={{labelFormatter: (v) => v}} yAxisOptions={{labelFormatter: (v) => `${v}`}} />
              </div>
            </BlockStack>
          </Card>
        </div></div>

        <div style={{display: 'flex'}}><div style={{flex: 1}} className="churn-card">
          <Card>
            <BlockStack gap="300">
              <div style={{display: 'inline-block'}}>
                <Tooltip content="Percentage of active subscribers who churned at each time interval, broken down by churn type." hasUnderline>
                  <Text as="span" fontWeight="medium" tone="subdued">Churn rate over time</Text>
                </Tooltip>
              </div>
              <div style={{height: 260}}>
                <LineChartPredictive data={churnRateOverTimeData} isAnimated xAxisOptions={{labelFormatter: (v) => v}} yAxisOptions={{labelFormatter: (v) => `${v}%`}} />
              </div>
            </BlockStack>
          </Card>
        </div></div>

        <div style={{display: 'flex'}}><div style={{flex: 1}} className="churn-card">
          <Card>
            <BlockStack gap="300">
              <div style={{display: 'inline-block'}}>
                <Tooltip content="Monthly recurring revenue lost from subscriber churn at each time interval, broken down by churn type." hasUnderline>
                  <Text as="span" fontWeight="medium" tone="subdued">Churned MRR over time</Text>
                </Tooltip>
              </div>
              <div style={{height: 260}}>
                <StackedAreaChart data={churnedMrrOverTimeData} isAnimated xAxisOptions={{labelFormatter: (v) => v}} yAxisOptions={{labelFormatter: (v) => `$${v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v}`}} />
              </div>
            </BlockStack>
          </Card>
        </div></div>
      </div>
    </BlockStack>
  );
}
