import {useState} from 'react';
import {
  Page,
  Card,
  BlockStack,
  InlineStack,
  Text,
  IndexTable,
  IndexFilters,
  useSetIndexFiltersMode,
  Badge,
  Button,
  Tooltip,
  Pagination,
  useIndexResourceState,
  Select,
  Tabs,
  Box,
  Link,
  Icon,
  List,
} from '@shopify/polaris';
import {NoteIcon, PlayIcon, MenuHorizontalIcon, PriceListIcon} from '@shopify/polaris-icons';

// ── Sample Data ──
const upcomingOrders = [
  {id: '1', chargeId: 'JOY1001-3', cycleIndex: 3, date: 'March 24, 2026 2:43 AM', customer: 'Philip Le', products: [{name: 'Coffee Subscription'}], total: '$2,629.95', status: 'Queued'},
  {id: '2', chargeId: 'JOY1002-1', cycleIndex: 1, date: 'March 31, 2026 6:05 AM', customer: 'Philip Le', products: [{name: 'Tea Box'}, {name: 'Coffee Beans'}], total: '$4,214.35', status: 'Queued'},
  {id: '3', chargeId: 'JOY1003-2', cycleIndex: 2, date: 'April 3, 2026 3:21 AM', customer: 'Vũ Ngọc', products: [{name: 'Premium Bundle'}], total: '$949.95', status: 'Queued'},
];

const successOrders = [
  {id: '1', orderNo: '#1052', chargeId: 'JOY1001-1', date: 'March 18, 2026 10:15 AM', customer: 'Philip Le', products: [{name: 'Coffee Subscription'}, {name: 'Tea Box'}], total: '$2,500.00', status: 'Charged', fulfillment: 'Fulfilled', attempts: 1},
  {id: '2', orderNo: '#1048', chargeId: 'JOY1002-1', date: 'March 15, 2026 2:30 PM', customer: 'Alex Brown', products: [{name: 'Monthly Box'}], total: '$1,200.50', status: 'Charged', fulfillment: 'Pending', attempts: 1},
  {id: '3', orderNo: '#1045', chargeId: 'JOY1000-3', date: 'March 12, 2026 9:45 AM', customer: 'Mike Chen', products: [{name: 'Premium Package'}], total: '$3,500.00', status: 'Charged', fulfillment: 'Fulfilled', attempts: 2},
];

const failureOrders = [
  {id: '1', chargeId: 'JOY1005-1', date: 'March 16, 2026 11:20 AM', customer: 'James Lee', products: [{name: 'Coffee Subscription'}], total: '$599.99', status: 'Failed', error: 'CARD_DECLINED', attempts: 3},
  {id: '2', chargeId: 'JOY1006-2', date: 'March 17, 2026 4:50 PM', customer: 'Anna Kim', products: [{name: 'Premium Box'}, {name: 'Add-ons'}], total: '$1,299.95', status: 'Failed', error: 'INSUFFICIENT_FUNDS', attempts: 2},
];

const skippedOrders = [
  {id: '1', chargeId: 'JOY1007-1', date: 'March 20, 2026 1:15 PM', customer: 'Tom Wilson', products: [{name: 'Weekly Box'}], total: '$199.99', status: 'Skipped', canResume: true},
  {id: '2', chargeId: 'JOY1008-2', date: 'March 22, 2026 7:30 AM', customer: 'Rachel Green', products: [{name: 'Monthly Subscription'}], total: '$449.99', status: 'Skipped', canResume: false},
];

// ── Popup List Component (simplified) ──
function PopupListProducts({products}) {
  return (
    <Tooltip content={products.map(p => p.name).join(', ')}>
      <Text as="span">
        {products.length} product{products.length !== 1 ? 's' : ''}
      </Text>
    </Tooltip>
  );
}

// ── Popover Action Component (simplified) ──
function PopoverAction({disabled, canResume}) {
  return (
    <Tooltip content={canResume ? 'Resume order' : ''}>
      <Button icon={MenuHorizontalIcon} variant="plain" disabled={disabled} />
    </Tooltip>
  );
}

// ── Status Badge ──
function StatusBadge({status}) {
  const toneMap = {
    Queued: 'info',
    Charged: 'success',
    Failed: 'critical',
    Skipped: 'warning',
  };
  return <Badge tone={toneMap[status]}>{status}</Badge>;
}

function FulfillmentBadge({status}) {
  const toneMap = {
    Fulfilled: 'success',
    Pending: 'attention',
  };
  return <Badge tone={toneMap[status]}>{status}</Badge>;
}

// ── Upcoming Tab ──
function UpcomingTab() {
  const [queryValue, setQueryValue] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode();
  const {selectedResources, allResourcesSelected, handleSelectionChange} = useIndexResourceState(upcomingOrders);

  return (
    <Card padding="0">
        <IndexFilters
          queryValue={queryValue}
          queryPlaceholder="Search by charge ID, subscription ID or customer name"
          onQueryChange={setQueryValue}
          onQueryClear={() => setQueryValue('')}
          tabs={[]}
          selected={0}
          onSelect={() => {}}
          mode={mode}
          setMode={setMode}
          canCreateNewView={false}
          filters={[]}
          onClearAll={() => {}}
          hideQueryField={false}
        />
        <IndexTable
          resourceName={{singular: 'order', plural: 'orders'}}
          itemCount={upcomingOrders.length}
          selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
          onSelectionChange={handleSelectionChange}
          headings={[
            {title: 'Joy charge ID'},
            {title: 'Next order date'},
            {title: 'Customer'},
            {title: 'Product'},
            {title: 'Total'},
            {title: 'Status'},
            {title: 'Actions'},
          ]}
          selectable
        >
          {upcomingOrders.map((order, index) => (
            <IndexTable.Row id={order.id} key={order.id} selected={selectedResources.includes(order.id)} position={index}>
              <IndexTable.Cell>
                <InlineStack align="start" wrap={false} gap="050">
                  <Link removeUnderline={true} monochrome={true}>
                    #{order.chargeId}
                  </Link>
                </InlineStack>
              </IndexTable.Cell>
              <IndexTable.Cell><Text as="span">{order.date}</Text></IndexTable.Cell>
              <IndexTable.Cell>
                <Link removeUnderline={true} monochrome={true}>
                  {order.customer}
                </Link>
              </IndexTable.Cell>
              <IndexTable.Cell><PopupListProducts products={order.products} /></IndexTable.Cell>
              <IndexTable.Cell><Text as="span">{order.total}</Text></IndexTable.Cell>
              <IndexTable.Cell><StatusBadge status={order.status} /></IndexTable.Cell>
              <IndexTable.Cell>
                <Tooltip content="Actions">
                  <Button icon={MenuHorizontalIcon} variant="plain" />
                </Tooltip>
              </IndexTable.Cell>
            </IndexTable.Row>
          ))}
        </IndexTable>
        <Box borderColor="border" borderBlockStartWidth="025" padding="300">
          <InlineStack align="space-between" blockAlign="center">
            <div style={{width: '149px'}} />
            <Pagination hasPrevious={false} hasNext={false} label="Page 1/1" />
            <Select label="Items per page" labelInline options={[{label: '10', value: '10'}, {label: '25', value: '25'}, {label: '50', value: '50'}]} value={itemsPerPage} onChange={setItemsPerPage} />
          </InlineStack>
        </Box>
      </Card>
  );
}

// ── Success Tab ──
function SuccessTab() {
  const [queryValue, setQueryValue] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode();
  const {selectedResources, allResourcesSelected, handleSelectionChange} = useIndexResourceState(successOrders);

  return (
    <Card padding="0">
      <IndexFilters
        queryValue={queryValue}
        queryPlaceholder="Search by order no, charge ID, subscription ID or customer name"
        onQueryChange={setQueryValue}
        onQueryClear={() => setQueryValue('')}
        tabs={[]}
        selected={0}
        onSelect={() => {}}
        mode={mode}
        setMode={setMode}
        canCreateNewView={false}
        filters={[]}
        onClearAll={() => {}}
      />
      <IndexTable
        resourceName={{singular: 'order', plural: 'orders'}}
        itemCount={successOrders.length}
        selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
        onSelectionChange={handleSelectionChange}
        headings={[
          {title: 'Order No.'},
          {title: 'Order date'},
          {title: 'Customer'},
          {title: 'Product'},
          {title: 'Total'},
          {title: 'Status'},
          {title: 'Fulfillment'},
          {title: 'Billing attempts'},
        ]}
        selectable
      >
        {successOrders.map((order, index) => (
          <IndexTable.Row id={order.id} key={order.id} selected={selectedResources.includes(order.id)} position={index}>
            <IndexTable.Cell>
              <Box paddingBlock="200">
                <BlockStack>
                  <Link removeUnderline={true}>
                    {order.orderNo}
                  </Link>
                  <Text as="span">#{order.chargeId}</Text>
                </BlockStack>
              </Box>
            </IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.date}</Text></IndexTable.Cell>
            <IndexTable.Cell>
              <Link removeUnderline={true} monochrome={true}>
                {order.customer}
              </Link>
            </IndexTable.Cell>
            <IndexTable.Cell><PopupListProducts products={order.products} /></IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.total}</Text></IndexTable.Cell>
            <IndexTable.Cell><StatusBadge status={order.status} /></IndexTable.Cell>
            <IndexTable.Cell><FulfillmentBadge status={order.fulfillment} /></IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.attempts}</Text></IndexTable.Cell>
          </IndexTable.Row>
        ))}
      </IndexTable>
      <Box borderColor="border" borderBlockStartWidth="025" padding="300">
        <InlineStack align="space-between" blockAlign="center">
          <div style={{width: '149px'}} />
          <Pagination hasPrevious={false} hasNext={false} label="Page 1/1" />
          <Select label="Items per page" labelInline options={[{label: '10', value: '10'}, {label: '25', value: '25'}, {label: '50', value: '50'}]} value={itemsPerPage} onChange={setItemsPerPage} />
        </InlineStack>
      </Box>
    </Card>
  );
}

// ── Failure Tab ──
function FailureTab() {
  const [queryValue, setQueryValue] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode();
  const {selectedResources, allResourcesSelected, handleSelectionChange} = useIndexResourceState(failureOrders);

  return (
    <Card padding="0">
      <IndexFilters
        queryValue={queryValue}
        queryPlaceholder="Search by charge ID, subscription ID or customer name"
        onQueryChange={setQueryValue}
        onQueryClear={() => setQueryValue('')}
        tabs={[]}
        selected={0}
        onSelect={() => {}}
        mode={mode}
        setMode={setMode}
        canCreateNewView={false}
        filters={[]}
        onClearAll={() => {}}
      />
      <IndexTable
        resourceName={{singular: 'order', plural: 'orders'}}
        itemCount={failureOrders.length}
        selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
        onSelectionChange={handleSelectionChange}
        headings={[
          {title: 'Charge ID'},
          {title: 'Last attempt'},
          {title: 'Customer'},
          {title: 'Product'},
          {title: 'Total'},
          {title: 'Status'},
          {title: 'Error'},
          {title: 'Billing attempts'},
        ]}
        selectable
      >
        {failureOrders.map((order, index) => (
          <IndexTable.Row id={order.id} key={order.id} selected={selectedResources.includes(order.id)} position={index}>
            <IndexTable.Cell>
              <InlineStack align="start" wrap={false} gap="050">
                <Link removeUnderline={true} monochrome={true}>
                  #{order.chargeId}
                </Link>
              </InlineStack>
            </IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.date}</Text></IndexTable.Cell>
            <IndexTable.Cell>
              <Link removeUnderline={true} monochrome={true}>
                {order.customer}
              </Link>
            </IndexTable.Cell>
            <IndexTable.Cell><PopupListProducts products={order.products} /></IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.total}</Text></IndexTable.Cell>
            <IndexTable.Cell>
              <BlockStack inlineAlign="start" gap="100">
                <StatusBadge status={order.status} />
                <Box style={{textWrap: 'wrap'}}>
                  <Text as="span" tone="critical">
                    {order.error}
                  </Text>
                </Box>
              </BlockStack>
            </IndexTable.Cell>
            <IndexTable.Cell><Badge tone="critical">{order.error}</Badge></IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.attempts}</Text></IndexTable.Cell>
          </IndexTable.Row>
        ))}
      </IndexTable>
      <Box borderColor="border" borderBlockStartWidth="025" padding="300">
        <InlineStack align="space-between" blockAlign="center">
          <div style={{width: '149px'}} />
          <Pagination hasPrevious={false} hasNext={false} label="Page 1/1" />
          <Select label="Items per page" labelInline options={[{label: '10', value: '10'}, {label: '25', value: '25'}, {label: '50', value: '50'}]} value={itemsPerPage} onChange={setItemsPerPage} />
        </InlineStack>
      </Box>
    </Card>
  );
}

// ── Skip Tab ──
function SkipTab() {
  const [queryValue, setQueryValue] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode();
  const {selectedResources, allResourcesSelected, handleSelectionChange} = useIndexResourceState(skippedOrders);

  return (
    <Card padding="0">
      <IndexFilters
        queryValue={queryValue}
        queryPlaceholder="Search by charge ID, subscription ID or customer name"
        onQueryChange={setQueryValue}
        onQueryClear={() => setQueryValue('')}
        tabs={[]}
        selected={0}
        onSelect={() => {}}
        mode={mode}
        setMode={setMode}
        canCreateNewView={false}
        filters={[]}
        onClearAll={() => {}}
      />
      <IndexTable
        resourceName={{singular: 'order', plural: 'orders'}}
        itemCount={skippedOrders.length}
        selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
        onSelectionChange={handleSelectionChange}
        headings={[
          {title: 'Charge ID'},
          {title: 'Date'},
          {title: 'Customer'},
          {title: 'Product'},
          {title: 'Total'},
          {title: 'Status'},
          {title: 'Actions', alignment: 'end'},
        ]}
        selectable
      >
        {skippedOrders.map((order, index) => (
          <IndexTable.Row id={order.id} key={order.id} selected={selectedResources.includes(order.id)} position={index}>
            <IndexTable.Cell>
              <InlineStack align="start" wrap={false} gap="050">
                <Link removeUnderline={true} monochrome={true}>
                  #{order.chargeId}
                </Link>
              </InlineStack>
            </IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.date}</Text></IndexTable.Cell>
            <IndexTable.Cell>
              <Link removeUnderline={true} monochrome={true}>
                {order.customer}
              </Link>
            </IndexTable.Cell>
            <IndexTable.Cell><PopupListProducts products={order.products} /></IndexTable.Cell>
            <IndexTable.Cell><Text as="span">{order.total}</Text></IndexTable.Cell>
            <IndexTable.Cell><StatusBadge status={order.status} /></IndexTable.Cell>
            <IndexTable.Cell>
              {order.canResume && (
                <Tooltip content="Resume order">
                  <Button icon={PlayIcon} variant="plain" />
                </Tooltip>
              )}
            </IndexTable.Cell>
          </IndexTable.Row>
        ))}
      </IndexTable>
      <Box borderColor="border" borderBlockStartWidth="025" padding="300">
        <InlineStack align="space-between" blockAlign="center">
          <div style={{width: '149px'}} />
          <Pagination hasPrevious={false} hasNext={false} label="Page 1/1" />
          <Select label="Items per page" labelInline options={[{label: '10', value: '10'}, {label: '25', value: '25'}, {label: '50', value: '50'}]} value={itemsPerPage} onChange={setItemsPerPage} />
        </InlineStack>
      </Box>
    </Card>
  );
}

// ── Main Component ──
export default function OrdersList() {
  const [selectedTab, setSelectedTab] = useState(0);

  const tabs = [
    {id: 'upcoming', content: 'Upcoming'},
    {id: 'success', content: 'Processed'},
    {id: 'failure', content: 'Failed'},
    {id: 'skip', content: 'Skipped'},
  ];

  const tabContent = [
    <UpcomingTab />,
    <SuccessTab />,
    <FailureTab />,
    <SkipTab />,
  ];

  return (
    <Page
      title="Orders"
      fullWidth
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
        {tabContent[selectedTab]}
      </Tabs>
    </Page>
  );
}
