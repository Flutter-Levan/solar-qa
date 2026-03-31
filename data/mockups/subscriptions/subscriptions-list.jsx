import {useState, useCallback} from 'react';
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
  Icon,
  Pagination,
  useIndexResourceState,
  Select,
  Thumbnail,
  Layout,
  Box,
  EmptyState,
  EmptySearchResult,
} from '@shopify/polaris';
import {NoteIcon, PlusIcon, PackageIcon, BlogIcon} from '@shopify/polaris-icons';
import {useHistory} from 'react-router-dom';

// ── Sample Data ──
const sampleSubscriptions = [
  {
    id: '1',
    contractId: '#9157709414',
    createdAt: 'Mar 15, 2026',
    products: [
      {image: 'https://placehold.co/40x40/7c3aed/fff?text=MS', title: 'The Multi-managed Snowboard'},
      {image: 'https://placehold.co/40x40/06b6d4/fff?text=ST', title: 'Storefront Template'},
      {image: 'https://placehold.co/40x40/ec4899/fff?text=PR', title: 'Premium Pack'},
      {image: 'https://placehold.co/40x40/f59e0b/fff?text=EX', title: 'Exclusive Bundle'},
    ],
    status: 'Active',
    total: '$4,214.35',
    frequency: 'Deliver every 1 week',
    nextOrderDate: 'Mar 31, 2026',
    customer: 'Philip Le',
    hasBox: true,
  },
  {
    id: '2',
    contractId: '#9108753649',
    createdAt: 'Mar 03, 2026',
    products: [
      {image: 'https://placehold.co/40x40/3b82f6/fff?text=IN', title: 'The Inventory Not Tracked Snowboard'},
    ],
    status: 'Pending',
    total: '$949.95',
    frequency: 'Deliver every 1 month',
    nextOrderDate: '---',
    customer: 'Vũ Ngọc',
    isManual: true,
  },
  {
    id: '3',
    contractId: '#9108724158',
    createdAt: 'Mar 03, 2026',
    products: [
      {image: 'https://placehold.co/40x40/8b5cf6/fff?text=DR', title: 'The Draft Snowboard'},
    ],
    status: 'Active',
    total: '$2,629.95',
    frequency: 'Deliver every 1 week',
    nextOrderDate: 'Mar 24, 2026',
    customer: 'Philip Le',
  },
  {
    id: '4',
    contractId: '1040',
    createdAt: 'Feb 20, 2026',
    products: [
      {image: 'https://placehold.co/40x40/06b6d4/fff?text=BB', title: 'Basic Bundle'},
    ],
    status: 'Paused',
    total: '$599.99',
    frequency: 'Deliver every 2 weeks',
    nextOrderDate: '---',
    customer: 'John Smith',
    hasBox: true,
  },
  {
    id: '5',
    contractId: '1035',
    createdAt: 'Feb 15, 2026',
    products: [
      {image: 'https://placehold.co/40x40/ef4444/fff?text=PP', title: 'Premium Product'},
      {image: 'https://placehold.co/40x40/10b981/fff?text=ST', title: 'Standard'},
    ],
    status: 'Cancelled',
    total: '$449.99',
    frequency: 'Deliver every 1 month',
    nextOrderDate: '---',
    customer: 'Emily Wilson',
    isManual: true,
  },
];

// ── Product Group Component (like actual app) ──
function ProductGroup({products}) {
  return (
    <InlineStack gap="300" blockAlign="start">
      <div style={{display: 'flex', gap: '-8px', position: 'relative'}}>
        {products.slice(0, 2).map((product, idx) => (
          <div
            key={idx}
            style={{
              position: 'relative',
              display: 'inline-block',
              marginRight: idx === 0 ? '-8px' : '0',
              zIndex: products.length - idx,
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                backgroundColor: product.image ? 'transparent' : '#e8e8e8',
                backgroundImage: `url(${product.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                border: '2px solid #fff',
                boxSizing: 'border-box',
              }}
            />
            {products.length > 2 && idx === 1 && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-4px',
                  right: '-4px',
                  backgroundColor: '#1c1c1c',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '600',
                  borderRadius: '4px',
                  padding: '2px 5px',
                  minWidth: '24px',
                  textAlign: 'center',
                  border: '2px solid #fff',
                  boxSizing: 'border-box',
                }}
              >
                +{products.length - 1}
              </div>
            )}
          </div>
        ))}
      </div>
      <BlockStack gap="050">
        <Text variant="bodyMd" fontWeight="semibold" truncate>
          {products[0].title}
        </Text>
        {products.length > 1 && (
          <Text as="span" variant="bodySm" tone="subdued">
            and +{products.length - 1} more
          </Text>
        )}
      </BlockStack>
    </InlineStack>
  );
}

// ── Status Badge ──
function StatusBadge({status}) {
  const toneMap = {
    Active: 'success',
    Paused: 'warning',
    Cancelled: 'critical',
    Expired: undefined,
    Pending: 'info',
  };
  return <Badge tone={toneMap[status]}>{status}</Badge>;
}

// ── Main Component ──
export default function SubscriptionsList() {
  const history = useHistory();
  const [selectedTab, setSelectedTab] = useState(0);
  const [queryValue, setQueryValue] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const {mode, setMode} = useSetIndexFiltersMode();

  const tabs = [
    {id: 'all', content: 'All'},
    {id: 'active', content: 'Active'},
    {id: 'paused', content: 'Paused'},
    {id: 'cancelled', content: 'Cancelled'},
    {id: 'expired', content: 'Expired'},
  ];

  const statusMap = {0: null, 1: 'Active', 2: 'Paused', 3: 'Cancelled', 4: 'Expired'};

  const filteredSubs = sampleSubscriptions.filter((sub) => {
    const matchesTab = !statusMap[selectedTab] || sub.status === statusMap[selectedTab];
    const matchesSearch = !queryValue ||
      sub.customer.toLowerCase().includes(queryValue.toLowerCase()) ||
      sub.contractId.includes(queryValue);
    return matchesTab && matchesSearch;
  });

  const isEmptyState = filteredSubs.length === 0 && selectedTab === 0 && queryValue === '';
  const isEmptySearch = filteredSubs.length === 0 && (selectedTab > 0 || queryValue !== '');

  const [currentPage, setCurrentPage] = useState(1);

  const {selectedResources, allResourcesSelected, handleSelectionChange} = useIndexResourceState(filteredSubs);

  const handleFiltersClearAll = useCallback(() => {
    setQueryValue('');
    setSelectedTab(0);
    setCurrentPage(1);
  }, []);

  const promotedBulkActions = [
    {content: 'Update subscription status'},
    {content: 'Update shipping price'},
  ];

  const bulkActions = [
    {content: 'Edit minimum required orders'},
    {content: 'Edit maximum orders'},
    {content: 'Edit product price'},
    {content: 'Update next order date'},
    {content: 'Add product'},
    {content: 'Swap product'},
    {content: 'Remove products'},
    {content: 'Update discount'},
    {content: 'Delete subscription', destructive: true},
  ];

  return (
    <Page
      title="Subscriptions"
      fullWidth
      primaryAction={{content: 'Create subscription', icon: PlusIcon, onAction: () => history.push('/subscriptions/create')}}
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      <Card padding="0">
        {!isEmptyState && (
          <IndexFilters
            queryValue={queryValue}
            queryPlaceholder="Search by product name, customer email, customer name or subscription ID"
            onQueryChange={setQueryValue}
            onQueryClear={() => setQueryValue('')}
            tabs={tabs}
            selected={selectedTab}
            onSelect={setSelectedTab}
            mode={mode}
            setMode={setMode}
            canCreateNewView={false}
            filters={[]}
            appliedFilters={[]}
            onClearAll={handleFiltersClearAll}
            cancelAction={{onAction: handleFiltersClearAll, disabled: false, loading: false}}
            sortOptions={[
              {label: 'Created date (newest)', value: 'createdAt desc'},
              {label: 'Created date (oldest)', value: 'createdAt asc'},
            ]}
            sortSelected={['createdAt desc']}
            onSort={() => {}}
          />
        )}
        <div className="Avada-IndexTable --unclickable">
          <IndexTable
            resourceName={{singular: 'subscription', plural: 'subscriptions'}}
            itemCount={filteredSubs.length}
            selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
            onSelectionChange={handleSelectionChange}
            headings={[
              {title: 'Subscription ID'},
              {title: 'Date'},
              {title: 'Product'},
              {title: 'Status'},
              {title: 'Total'},
              {title: 'Product(s)'},
              {title: 'Frequency'},
              {title: 'Next order date'},
              {title: 'Customer'},
            ]}
            promotedBulkActions={promotedBulkActions}
            bulkActions={bulkActions}
            hasMoreItems
            paginatedSelectAllText={`Selected ${selectedResources.length} subscription${selectedResources.length !== 1 ? 's' : ''}`}
            paginatedSelectAllActionText={`Select all ${filteredSubs.length} subscriptions`}
            emptyState={
              isEmptyState ? (
                <EmptyState
                  heading="No subscriptions yet"
                  image=""
                >
                  <p>Start by creating your first subscription plan to see active subscriptions here.</p>
                </EmptyState>
              ) : (
                <EmptySearchResult
                  withIllustration
                  title="No subscriptions found"
                  description="Try adjusting your filters or search terms"
                />
              )
            }
          >
            {(() => {
              const {Row, Cell} = IndexTable;
              return filteredSubs.map((sub, index) => (
                <Row
                  id={sub.id}
                  key={sub.id}
                  selected={selectedResources.includes(sub.id)}
                  position={index}
                >
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px', gap: '6px'}}>
                      <Button variant="monochromePlain" onClick={() => {
                        const type = sub.hasBox ? 'box' : sub.isManual ? 'manual' : 'normal';
                        history.push(`/subscriptions/detail/${type}`);
                      }}>#{sub.contractId}</Button>
                      {sub.hasBox && (
                        <Tooltip content="Contain dynamic box">
                          <Icon source={PackageIcon} tone="subdued" />
                        </Tooltip>
                      )}
                      {sub.isManual && (
                        <Tooltip content="Created manually">
                          <Icon source={BlogIcon} tone="subdued" />
                        </Tooltip>
                      )}
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <Text as="span" variant="bodySm">{sub.createdAt}</Text>
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <ProductGroup products={sub.products} />
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <StatusBadge status={sub.status} />
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <Text as="span" variant="bodySm">{sub.total}</Text>
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <Text as="span" variant="bodySm">{sub.products.length}</Text>
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <BlockStack gap="100">
                        <Text as="span" variant="bodySm">{sub.frequency}</Text>
                        {sub.frequencySub && (
                          <Text as="span" variant="bodySm" tone="subdued">{sub.frequencySub}</Text>
                        )}
                      </BlockStack>
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <Text as="span" variant="bodySm">{sub.nextOrderDate}</Text>
                    </div>
                  </Cell>
                  <Cell>
                    <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
                      <Button variant="monochromePlain">{sub.customer}</Button>
                    </div>
                  </Cell>
                </Row>
              ));
            })()}
          </IndexTable>
        </div>
        {filteredSubs.length > 0 && (
          <Box borderColor="border" borderBlockStartWidth="025" padding="300">
            <InlineStack align="space-between" blockAlign="center">
              <div style={{width: '149px'}} />
              <Pagination
                hasPrevious={currentPage > 1}
                onPrevious={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                hasNext={filteredSubs.length >= parseInt(itemsPerPage)}
                onNext={() => setCurrentPage(prev => prev + 1)}
                label={`Page ${currentPage}/1`}
              />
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
                onChange={v => {setItemsPerPage(v); setCurrentPage(1);}}
              />
            </InlineStack>
          </Box>
        )}
      </Card>
    </Page>
  );
}
