import {useState} from 'react';
import {
  Card,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  Box,
  Divider,
} from '@shopify/polaris';
import {
  DonutChart,
  StackedAreaChart,
  LineChart,
  BarChart,
  FunnelChart,
} from '@shopify/polaris-viz';
import {FormulaTooltip, TrendIndicator} from '../shared';

// ═══════════════════════════════════════════════════════════════
// OVERVIEW TAB — Key subscriber metrics at a glance
// ═══════════════════════════════════════════════════════════════

export function OverviewTab() {
  return (
    <BlockStack gap="400">
      {/* Row 1: 3 Cards */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', alignItems: 'stretch'}}>
        {/* Total active subscribers — DonutChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Total active subscribers"
              description={<>Total number of active subscribers at the end of the reporting period, including:<br/><b>Ongoing subscribers</b> — were active before this period.<br/><b>Newly started subscribers</b> — first subscription was activated during this period.<br/><b>Reactivated subscribers</b> — returned from cancelled status during this period.</>}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Total active subscribers</Text>
            </FormulaTooltip>
            <div style={{height: 300, width: '100%'}}>
              <DonutChart
                comparisonMetric={{
                  accessibilityLabel: 'trending up 23%',
                  metric: '23%',
                  trend: 'positive',
                }}
                data={[
                  {name: 'Ongoing from before this period', data: [{key: 'subs', value: 1090}], color: [{offset: 0, color: '#48B2ED'}, {offset: 100, color: '#258ED0'}]},
                  {name: 'Newly started this period', data: [{key: 'subs', value: 74}], color: [{offset: 0, color: '#2CE0E3'}, {offset: 100, color: '#2AB4B6'}]},
                  {name: 'Re-activated this period', data: [{key: 'subs', value: 30}], color: [{offset: 0, color: '#B08FFF'}, {offset: 100, color: '#8F71EF'}]},
                ]}
                legendPosition="bottom"
                isAnimated
              />
            </div>
          </BlockStack>
        </Card>

        {/* Average active subscriber value — 4 mini metrics */}
        <Card>
          <BlockStack gap="300">
            <Text as="span" fontWeight="medium" tone="subdued">Average active subscriber value</Text>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '12px', height: 300}}>
              <Box borderWidth="025" borderColor="border" borderRadius="200" padding="400">
                <BlockStack gap="100">
                  <FormulaTooltip
                    title="Average revenue"
                    description="Average subscription revenue per active subscriber over their lifetime, as of the last day of the reporting period. Revenue excludes shipping and tax."
                    formula={[{text: 'Average revenue = Total lifetime subscription revenue ÷ Active subscribers'}]}
                  >
                    <Text as="span" variant="bodySm" tone="subdued">Average revenue</Text>
                  </FormulaTooltip>
                  <InlineStack gap="200" blockAlign="end">
                    <Text as="span" variant="headingLg" fontWeight="semibold">$362</Text>
                    <TrendIndicator change={12} />
                  </InlineStack>
                </BlockStack>
              </Box>
              <Box borderWidth="025" borderColor="border" borderRadius="200" padding="400">
                <BlockStack gap="100">
                  <FormulaTooltip
                    title="Average orders"
                    description="Average number of subscription orders per active subscriber over their lifetime, as of the last day of the reporting period."
                    formula={[{text: 'Average orders = Total lifetime subscription orders ÷ Active subscribers'}]}
                  >
                    <Text as="span" variant="bodySm" tone="subdued">Average orders</Text>
                  </FormulaTooltip>
                  <InlineStack gap="200" blockAlign="end">
                    <Text as="span" variant="headingLg" fontWeight="semibold">16</Text>
                    <TrendIndicator change={8} />
                  </InlineStack>
                </BlockStack>
              </Box>
              <Box borderWidth="025" borderColor="border" borderRadius="200" padding="400">
                <BlockStack gap="100">
                  <FormulaTooltip
                    title="Average active subs"
                    description="Average number of active subscriptions per active subscriber, as of the last day of the reporting period."
                    formula={[{text: 'Average active subs = Total active subscriptions ÷ Active subscribers'}]}
                  >
                    <Text as="span" variant="bodySm" tone="subdued">Average active subs</Text>
                  </FormulaTooltip>
                  <InlineStack gap="200" blockAlign="end">
                    <Text as="span" variant="headingLg" fontWeight="semibold">1.4</Text>
                    <TrendIndicator change={5} />
                  </InlineStack>
                </BlockStack>
              </Box>
              <Box borderWidth="025" borderColor="border" borderRadius="200" padding="400">
                <BlockStack gap="100">
                  <FormulaTooltip
                    title="Average active days"
                    description="Average number of days active subscribers have been active, as of the last day of the reporting period. Paused periods count as active. Cancelled periods do not count."
                    formula={[{text: 'Average active days = Total active days of all subscribers ÷ Active subscribers'}]}
                  >
                    <Text as="span" variant="bodySm" tone="subdued">Average active days</Text>
                  </FormulaTooltip>
                  <InlineStack gap="200" blockAlign="end">
                    <Text as="span" variant="headingLg" fontWeight="semibold">240</Text>
                    <TrendIndicator change={15} />
                  </InlineStack>
                </BlockStack>
              </Box>
            </div>
          </BlockStack>
        </Card>

        {/* Churned subscribers — Area chart */}
        <Card padding="0">
          <Box padding="400" paddingBlockEnd="0">
            <BlockStack gap="300">
              <FormulaTooltip
                title="Churned subscribers"
                description={<>Total number of subscribers who no longer have any active subscriptions during the reporting period, including:<br/><b>Active churn</b> - canceled manually by the customer or merchant.<br/><b>Passive churn</b> - auto-canceled by Payment Recovery after all retry attempts failed.<br/><b>Expired churn</b> - subscription reached its end date or completed all prepaid charges.</>}
              >
                <Text as="span" fontWeight="medium" tone="subdued">Churned subscribers</Text>
              </FormulaTooltip>
              <InlineStack gap="200" blockAlign="end">
                <Text as="span" variant="headingXl" fontWeight="bold">144</Text>
                <TrendIndicator change={23} />
              </InlineStack>
            </BlockStack>
          </Box>
          <div style={{height: 200}}>
              <StackedAreaChart
                data={[
                  {
                    name: 'Churned',
                    color: '#E14141',
                    data: [
                      {key: '01 Jan', value: 45}, {key: '05 Jan', value: 62}, {key: '08 Jan', value: 78},
                      {key: '10 Jan', value: 55}, {key: '13 Jan', value: 88}, {key: '15 Jan', value: 72},
                      {key: '18 Jan', value: 95}, {key: '20 Jan', value: 68}, {key: '23 Jan', value: 82},
                      {key: '25 Jan', value: 75}, {key: '28 Jan', value: 90}, {key: '30 Jan', value: 85},
                    ],
                  },
                ]}
                isAnimated
                showLegend={false}
              />
          </div>
        </Card>
      </div>

      {/* Row 2: 3 Cards */}
      <InlineGrid columns={3} gap="400">
        {/* Active subscriber growth over time — LineChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Active subscriber growth over time"
              description="Number of active subscribers at each time interval during the reporting period. The dashed line shows the average."
            >
              <Text as="span" fontWeight="medium" tone="subdued">Active subscriber growth over time</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">1,194</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 260}}>
              <LineChart
                data={[
                  {
                    name: 'Active subscribers',
                    color: [{offset: 0, color: '#48B2ED'}, {offset: 100, color: '#258ED0'}],
                    data: [
                      {key: '01 Jan', value: 920}, {key: '04 Jan', value: 945}, {key: '08 Jan', value: 980},
                      {key: '11 Jan', value: 1010}, {key: '15 Jan', value: 1050}, {key: '18 Jan', value: 1085},
                      {key: '22 Jan', value: 1120}, {key: '25 Jan', value: 1155}, {key: '30 Jan', value: 1194},
                    ],
                  },
                  {
                    name: 'Average data from Jan 01 – Jan 30, 2024',
                    color: '#258ED0',
                    isComparison: true,
                    data: [
                      {key: '01 Jan', value: 970}, {key: '04 Jan', value: 970}, {key: '08 Jan', value: 970},
                      {key: '11 Jan', value: 970}, {key: '15 Jan', value: 970}, {key: '18 Jan', value: 970},
                      {key: '22 Jan', value: 970}, {key: '25 Jan', value: 970}, {key: '30 Jan', value: 970},
                    ],
                  },
                ]}
                isAnimated
                showLegend
                yAxisOptions={{hide: true}}
              />
            </div>
          </BlockStack>
        </Card>

        {/* Subscriber change over time — BarChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Subscriber change over time"
              description={<>Net change in subscribers during the reporting period, calculated as:<br/><b>New subscribers</b> - started their first subscription.<br/><b>Reactivated subscribers</b> - returned from cancelled status.<br/><b>Churned subscribers</b> - no longer have any active subscriptions.</>}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Subscriber change over time</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">-67</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <div style={{height: 260}}>
              <BarChart
                data={[
                  {
                    name: 'New',
                    color: [{offset: 0, color: '#48B2ED'}, {offset: 100, color: '#258ED0'}],
                    data: [
                      {key: 'Week 1', value: 120}, {key: 'Week 2', value: 95},
                      {key: 'Week 3', value: 110}, {key: 'Week 4', value: 85},
                      {key: 'Week 5', value: 105}, {key: 'Week 6', value: 75},
                      {key: 'Week 7', value: 90}, {key: 'Week 8', value: 55},
                    ],
                  },
                  {
                    name: 'Churned',
                    color: [{offset: 0, color: '#F07070'}, {offset: 100, color: '#E14141'}],
                    data: [
                      {key: 'Week 1', value: -80}, {key: 'Week 2', value: -120},
                      {key: 'Week 3', value: -60}, {key: 'Week 4', value: -150},
                      {key: 'Week 5', value: -70}, {key: 'Week 6', value: -100},
                      {key: 'Week 7', value: -50}, {key: 'Week 8', value: -95},
                    ],
                  },
                  {
                    name: 'Reactivated',
                    color: [{offset: 0, color: '#B08FFF'}, {offset: 100, color: '#8F71EF'}],
                    data: [
                      {key: 'Week 1', value: 30}, {key: 'Week 2', value: 20},
                      {key: 'Week 3', value: 40}, {key: 'Week 4', value: 15},
                      {key: 'Week 5', value: 35}, {key: 'Week 6', value: 25},
                      {key: 'Week 7', value: 45}, {key: 'Week 8', value: 20},
                    ],
                  },
                ]}
                isAnimated
                type="stacked"
                tooltipOptions={{
                  renderTooltipContent: ({dataSeries}) => {
                    const items = dataSeries || [];
                    const net = items.reduce((sum, item) => sum + (item.data?.[0]?.value || 0), 0);
                    return (
                      <div style={{background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.15)', border: '1px solid #e5e7eb', padding: '8px 12px', minWidth: 160}}>
                        {items.map((item, i) => (
                          <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 0', gap: 16}}>
                            <span style={{display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6b7280'}}>
                              <span style={{width: 8, height: 8, borderRadius: 2, backgroundColor: typeof item.color === 'string' ? item.color : '#258ED0', display: 'inline-block'}} />
                              {item.name}
                            </span>
                            <span style={{fontWeight: 600, fontSize: 12, color: '#1f2937'}}>{item.data?.[0]?.value || 0}</span>
                          </div>
                        ))}
                        <div style={{borderTop: '1px solid rgba(255,255,255,0.2)', marginTop: 6, paddingTop: 6, display: 'flex', justifyContent: 'space-between'}}>
                          <span style={{fontWeight: 600, fontSize: 12, color: '#6b7280'}}>Net change</span>
                          <span style={{fontWeight: 700, fontSize: 12, color: net >= 0 ? '#16a34a' : '#dc2626'}}>{net >= 0 ? '+' : ''}{net}</span>
                        </div>
                      </div>
                    );
                  },
                }}
              />
            </div>
          </BlockStack>
        </Card>

        {/* Subscriber churn rate — FunnelChart */}
        <Card>
          <BlockStack gap="300">
            <FormulaTooltip
              title="Subscriber churn rate"
              description="The percentage of active subscribers who churned during the reporting period. This rate uses average daily active subscribers to accurately account for subscriber growth or decline."
              formula={[{text: 'Subscriber churn rate = Churned subscribers ÷ Average daily active subscribers × 100'}]}
            >
              <Text as="span" fontWeight="medium" tone="subdued">Subscriber churn rate</Text>
            </FormulaTooltip>
            <InlineStack gap="200" blockAlign="end">
              <Text as="span" variant="headingXl" fontWeight="bold">15%</Text>
              <TrendIndicator change={23} />
            </InlineStack>
            <Text as="p" variant="bodySm" tone="subdued">
              150 out of 1000 subscribers churned in this period
            </Text>
            <div style={{height: 220}}>
              <FunnelChart
                data={[
                  {
                    data: [{key: 'Subscribers', value: 1000}, {key: 'Churned', value: 150}],
                    name: 'Churn funnel',
                    color: '#E14141',
                  },
                ]}
                isAnimated
              />
            </div>
          </BlockStack>
        </Card>
      </InlineGrid>
    </BlockStack>
  );
}
