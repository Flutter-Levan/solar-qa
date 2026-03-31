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
  Pagination,
  Select,
} from '@shopify/polaris';
import {NoteIcon} from '@shopify/polaris-icons';

// ── Sample Data ──
const sampleSubscribers = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@email.com',
    storeCredit: '$15.00',
    activeSubscriptions: 3,
    cancelledSubscriptions: 0,
    validPayments: 3,
    invalidPayments: 0,
    lifetimeRevenue: '$524.85',
  },
  {
    id: '2',
    name: 'Mike Chen',
    email: 'mike.chen@email.com',
    storeCredit: '$0.00',
    activeSubscriptions: 1,
    cancelledSubscriptions: 1,
    validPayments: 1,
    invalidPayments: 1,
    lifetimeRevenue: '$189.90',
  },
  {
    id: '3',
    name: 'Emily Davis',
    email: 'emily.davis@email.com',
    storeCredit: '$5.50',
    activeSubscriptions: 2,
    cancelledSubscriptions: 0,
    validPayments: 2,
    invalidPayments: 0,
    lifetimeRevenue: '$312.40',
  },
  {
    id: '4',
    name: 'Tom Wilson',
    email: 'tom.wilson@email.com',
    storeCredit: '$0.00',
    activeSubscriptions: 1,
    cancelledSubscriptions: 0,
    validPayments: 1,
    invalidPayments: 0,
    lifetimeRevenue: '$74.97',
  },
  {
    id: '5',
    name: 'Alex Brown',
    email: 'alex.brown@email.com',
    storeCredit: '$0.00',
    activeSubscriptions: 0,
    cancelledSubscriptions: 2,
    validPayments: 0,
    invalidPayments: 2,
    lifetimeRevenue: '$149.94',
  },
  {
    id: '6',
    name: 'Lisa Park',
    email: 'lisa.park@email.com',
    storeCredit: '$20.00',
    activeSubscriptions: 4,
    cancelledSubscriptions: 1,
    validPayments: 4,
    invalidPayments: 0,
    lifetimeRevenue: '$890.50',
  },
  {
    id: '7',
    name: 'James Lee',
    email: 'james.lee@email.com',
    storeCredit: '$0.00',
    activeSubscriptions: 1,
    cancelledSubscriptions: 0,
    validPayments: 0,
    invalidPayments: 1,
    lifetimeRevenue: '$44.99',
  },
  {
    id: '8',
    name: 'Rachel Green',
    email: 'rachel.green@email.com',
    storeCredit: '$10.00',
    activeSubscriptions: 2,
    cancelledSubscriptions: 0,
    validPayments: 2,
    invalidPayments: 0,
    lifetimeRevenue: '$267.80',
  },
];

// ── Payment Status Badges ──
function PaymentStatusBadges({valid, invalid}) {
  if (valid === 0 && invalid === 0) {
    return <Text as="span" tone="subdued">...</Text>;
  }
  return (
    <InlineStack gap="200">
      {valid > 0 && (
        <Badge tone="success">
          Valid{valid > 1 && invalid > 0 ? `: ${valid}` : ''}
        </Badge>
      )}
      {invalid > 0 && (
        <Badge tone="critical">
          Invalid{invalid > 1 && valid > 0 ? `: ${invalid}` : ''}
        </Badge>
      )}
    </InlineStack>
  );
}

// ── Main Component ──
export default function SubscribersList() {
  const [queryValue, setQueryValue] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode();

  const filteredSubscribers = sampleSubscribers.filter((sub) => {
    if (!queryValue) return true;
    const q = queryValue.toLowerCase();
    return sub.name.toLowerCase().includes(q) || sub.email.toLowerCase().includes(q);
  });

  return (
    <Page
      title="Subscribers"
      fullWidth
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      <Card padding="0">
        <IndexFilters
          queryValue={queryValue}
          queryPlaceholder="Search by name or email"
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
        {filteredSubscribers.length > 0 ? (
          <IndexTable
            resourceName={{singular: 'subscriber', plural: 'subscribers'}}
            itemCount={filteredSubscribers.length}
            headings={[
              {title: 'Name'},
              {title: 'Email'},
              {title: 'Store credit'},
              {title: 'Active subscriptions'},
              {title: 'Cancelled subscriptions'},
              {title: 'Payment status'},
              {title: 'Lifetime revenue'},
            ]}
            selectable={false}
          >
            {filteredSubscribers.map((sub, index) => (
              <IndexTable.Row id={sub.id} key={sub.id} position={index}>
                <IndexTable.Cell>
                  <Button variant="plain" textAlign="left">{sub.name}</Button>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text as="span" variant="bodySm">{sub.email}</Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text as="span">{sub.storeCredit}</Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text as="span">{sub.activeSubscriptions}</Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text as="span">{sub.cancelledSubscriptions}</Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <PaymentStatusBadges valid={sub.validPayments} invalid={sub.invalidPayments} />
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text as="span">{sub.lifetimeRevenue}</Text>
                </IndexTable.Cell>
              </IndexTable.Row>
            ))}
          </IndexTable>
        ) : (
          <div style={{padding: '40px', textAlign: 'center'}}>
            <BlockStack gap="200" inlineAlign="center">
              <Text as="p" variant="headingSm">No subscriber found</Text>
              <Text as="p" variant="bodyMd" tone="subdued">Try changing the filters or search term</Text>
            </BlockStack>
          </div>
        )}
        <div style={{padding: '12px 16px', borderTop: '1px solid #e3e3e3'}}>
          <InlineStack align="space-between" blockAlign="center">
            <div style={{width: '149px'}} />
            <Pagination hasPrevious={false} hasNext={false} label="Page 1/1" />
            <Select
              label="Items per page"
              labelInline
              options={[
                {label: '10', value: '10'},
                {label: '20', value: '20'},
                {label: '50', value: '50'},
                {label: '100', value: '100'},
              ]}
              value={itemsPerPage}
              onChange={setItemsPerPage}
            />
          </InlineStack>
        </div>
      </Card>
    </Page>
  );
}
