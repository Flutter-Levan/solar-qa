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
  Button,
  Tooltip,
  Pagination,
  EmptyState,
  useIndexResourceState,
  Select,
  Modal,
  TextContainer,
  Popover,
  ActionList,
  Layout,
  Box,
  Banner,
  ProgressBar,
  ButtonGroup,
  Icon,
} from '@shopify/polaris';
import {PlusIcon, EditIcon, DeleteIcon, NoteIcon, CheckIcon} from '@shopify/polaris-icons';

// ── Sample Data ──
const samplePlans = [
  {
    id: '1',
    name: 'Premium Coffee Subscription',
    frequencyCount: 3,
    status: 'Active',
    productCount: 2,
    variantCount: 6,
    type: 'Automatic charges',
  },
  {
    id: '2',
    name: 'Basic Plan',
    frequencyCount: 1,
    status: 'Active',
    productCount: 5,
    variantCount: 0,
    type: 'Automatic charges',
  },
  {
    id: '3',
    name: 'Seasonal Box',
    frequencyCount: 2,
    status: 'Inactive',
    productCount: 8,
    variantCount: 12,
    type: 'Recurring invoices',
  },
  {
    id: '4',
    name: 'Weekly Delivery',
    frequencyCount: 4,
    status: 'Active',
    productCount: 3,
    variantCount: 4,
    type: 'Automatic charges',
  },
];

// ── Bullet Icon Component ──
function BulletIcon({tone = 'success'}) {
  const colors = {success: '#259b0d', disabled: '#5b5b5b'};
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect
        x="0.625"
        y="0.625"
        width="6.75"
        height="6.75"
        rx="2.375"
        fill={colors[tone]}
        stroke="#616161"
        strokeWidth="1.25"
      />
    </svg>
  );
}

// ── Status Popover Component (Match Real App) ──
function StatusPopover({value, onChange}) {
  const [popoverActive, setPopoverActive] = useState(false);

  return (
    <Popover
      active={popoverActive}
      activator={
        <Button onClick={() => setPopoverActive(true)} disclosure>
          <InlineStack blockAlign="center" gap="200">
            <BulletIcon tone={value ? 'success' : 'disabled'} />
            <Text as="span" variant="bodySm">
              {value ? 'Active' : 'Inactive'}
            </Text>
          </InlineStack>
        </Button>
      }
      autofocusTarget="first-node"
      onClose={() => setPopoverActive(false)}
    >
      <ActionList
        actionRole="menuitem"
        items={[
          {label: 'Active', value: true},
          {label: 'Inactive', value: false}
        ].map(item => ({
          content: (
            <InlineStack gap="100">
              <Text as="span" variant="bodySm">{item.label}</Text>
              {item.value === value && <Icon source={CheckIcon} />}
            </InlineStack>
          ),
          onAction: () => {
            onChange(item.value);
            setPopoverActive(false);
          }
        }))}
      />
    </Popover>
  );
}

// ── Disable Page Banner (Feature Locking) ──
function DisablePageBanner() {
  return (
    <Banner status="warning">
      <BlockStack gap="200">
        <Text as="p" variant="bodyMd">
          Subscription plans are available on the <strong>Starter</strong> plan and above.
        </Text>
        <Button>Upgrade plan</Button>
      </BlockStack>
    </Banner>
  );
}

// ── Main Component ──
export default function PlansList() {
  const [plans] = useState(samplePlans);
  const [selectedTab, setSelectedTab] = useState(0);
  const [queryValue, setQueryValue] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState('10');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingPlan, setDeletingPlan] = useState(null);
  const [isExecuting] = useState(false);
  const [bgProgress] = useState({executed: 0, total: 0});
  const [isLocked] = useState(false); // Feature locking state

  const {mode, setMode} = useSetIndexFiltersMode();

  const tabs = [
    {id: 'all', content: 'All'},
    {id: 'active', content: 'Active'},
    {id: 'inactive', content: 'Inactive'},
  ];

  // Filter plans by tab and search
  const filteredPlans = plans.filter((plan) => {
    const matchesTab =
      selectedTab === 0 ||
      (selectedTab === 1 && plan.status === 'Active') ||
      (selectedTab === 2 && plan.status === 'Inactive');
    const matchesSearch =
      !queryValue || plan.name.toLowerCase().includes(queryValue.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const resourceName = {singular: 'plan', plural: 'plans'};

  const {
    selectedResources,
    allResourcesSelected,
    handleSelectionChange,
  } = useIndexResourceState(filteredPlans);

  const handleTabChange = useCallback((index) => setSelectedTab(index), []);
  const handleQueryChange = useCallback((value) => setQueryValue(value), []);
  const handleQueryClear = useCallback(() => setQueryValue(''), []);
  const handleFiltersClearAll = useCallback(() => {
    setQueryValue('');
    setSelectedTab(0);
    setCurrentPage(1);
  }, []);

  const handleDeleteClick = useCallback((plan) => {
    setDeletingPlan(plan);
    setDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    setDeleteModalOpen(false);
    setDeletingPlan(null);
  }, []);

  // Bulk actions
  const hasActive = selectedResources.some(id => plans.find(p => p.id === id)?.status === 'Active');
  const hasInactive = selectedResources.some(id => plans.find(p => p.id === id)?.status === 'Inactive');

  const promotedBulkActions = [
    ...(hasInactive ? [{content: 'Set as Active'}] : []),
    ...(hasActive ? [{content: 'Set as Inactive'}] : []),
    {content: 'Delete selected plans', destructive: true},
  ];

  const {Row, Cell} = IndexTable;

  const rowMarkup = filteredPlans.map((plan, index) => (
    <Row
      id={plan.id}
      key={plan.id}
      selected={selectedResources.includes(plan.id)}
      position={index}
    >
      <Cell className="Avada-TableCell--first">
        <div className="Avada-TableCell-TitleWrapper">
          <BlockStack gap="100">
            <Box>
              <Button variant="monochromePlain">
                <Text alignment="start" variant="bodyMd" fontWeight="bold" as="span">
                  {plan.name}
                </Text>
              </Button>
            </Box>
            <Text as="span" variant="bodySm" tone="subdued">
              {plan.frequencyCount} frequency option{plan.frequencyCount !== 1 ? 's' : ''}
            </Text>
          </BlockStack>
        </div>
      </Cell>
      <Cell>
        <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
          <StatusPopover
            value={plan.status === 'Active'}
            onChange={(val) => console.log('Status changed:', val)}
          />
        </div>
      </Cell>
      <Cell>
        <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
          <Text as="span" variant="bodySm">
            {plan.productCount} products, {plan.variantCount} variants
          </Text>
        </div>
      </Cell>
      <Cell>
        <div style={{display: 'flex', alignItems: 'center', height: '60px'}}>
          <Text as="span" variant="bodySm">{plan.type}</Text>
        </div>
      </Cell>
      <Cell>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'flex-end', height: '60px'}}>
          <ButtonGroup>
            <Tooltip content="Edit plan">
              <Button icon={EditIcon} variant="plain" />
            </Tooltip>
            <Tooltip content="Delete plan">
              <Button
                icon={DeleteIcon}
                variant="plain"
                onClick={() => handleDeleteClick(plan)}
              />
            </Tooltip>
          </ButtonGroup>
        </div>
      </Cell>
    </Row>
  ));

  return (
    <Page
      title="Subscription plans"
      fullWidth
      primaryAction={{content: 'Create plan', icon: PlusIcon, url: '#/plans/create'}}
      secondaryActions={[{content: 'Read guide', icon: NoteIcon}]}
    >
      <Layout>
        {/* Progress Banner for background bulk operations */}
        {isExecuting && (
          <Layout.Section>
            <Banner
              title="Creating subscription plans..."
              status="info"
              onDismiss={() => {}}
            >
              <Box paddingBlockStart="200">
                <Text as="p">{`Processing ${bgProgress.executed} of ${bgProgress.total} products`}</Text>
                <Box paddingBlockStart="200">
                  <ProgressBar
                    size="small"
                    progress={(bgProgress.executed / bgProgress.total) * 100}
                  />
                </Box>
              </Box>
            </Banner>
          </Layout.Section>
        )}

        {/* Feature Locking Banner */}
        {isLocked && (
          <Layout.Section>
            <DisablePageBanner />
          </Layout.Section>
        )}

        <Layout.Section>
          <Card padding="0">
            <IndexFilters
              queryValue={queryValue}
              queryPlaceholder="Search plans..."
              onQueryChange={handleQueryChange}
              onQueryClear={handleQueryClear}
              tabs={tabs}
              selected={selectedTab}
              onSelect={handleTabChange}
              mode={mode}
              setMode={setMode}
              canCreateNewView={false}
              filters={[]}
              appliedFilters={[]}
              onClearAll={handleFiltersClearAll}
              cancelAction={{onAction: handleFiltersClearAll, disabled: false, loading: false}}
              sortOptions={[
                {label: 'Name', value: 'name'},
                {label: 'Date created', value: 'created'},
              ]}
              sortSelected={['name']}
              onSort={() => {}}
            />
            {filteredPlans.length > 0 ? (
              <div className="Avada-IndexTable --unclickable">
                <IndexTable
                  resourceName={resourceName}
                  itemCount={filteredPlans.length}
                  selectedItemsCount={
                    allResourcesSelected ? 'All' : selectedResources.length
                  }
                  onSelectionChange={handleSelectionChange}
                  headings={[
                    {title: 'Plan name'},
                    {title: 'Status'},
                    {title: 'Applies to product'},
                    {title: 'Type'},
                    {title: 'Actions', alignment: 'end'},
                  ]}
                  promotedBulkActions={promotedBulkActions}
                  hasMoreItems
                  paginatedSelectAllText={`Selected ${selectedResources.length} plan${selectedResources.length !== 1 ? 's' : ''}`}
                  paginatedSelectAllActionText={`Select all ${filteredPlans.length} plans`}
                >
                  {rowMarkup}
                </IndexTable>
              </div>
            ) : (
              <div style={{padding: '16px'}}>
                {queryValue ? (
                  <BlockStack gap="200" inlineAlign="center">
                    <Text as="p" variant="bodyMd" tone="subdued" alignment="center">
                      No plans found matching "{queryValue}"
                    </Text>
                    <Button onClick={handleQueryClear}>Clear search</Button>
                  </BlockStack>
                ) : (
                  <EmptyState
                    heading="Create your first subscription plan"
                    action={{content: 'Create plan', icon: PlusIcon, url: '#/plans/create'}}
                    image=""
                  >
                    <p>
                      Set up subscription plans to let your customers subscribe to your products
                      with recurring delivery and automatic payments.
                    </p>
                  </EmptyState>
                )}
              </div>
            )}
            {/* Pagination inside card */}
            {filteredPlans.length > 0 && (
              <Box borderColor="border" borderBlockStartWidth="025" padding="300">
                <InlineStack align="space-between" blockAlign="center">
                  <div style={{width: '149px'}} />
                  <Pagination
                    hasPrevious={currentPage > 1}
                    onPrevious={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    hasNext={filteredPlans.length >= parseInt(itemsPerPage)}
                    onNext={() => setCurrentPage(prev => prev + 1)}
                    label={`Page ${currentPage}/1`}
                  />
                  <Select
                    label="Items per page"
                    labelInline
                    options={[
                      {label: '10', value: '10'},
                      {label: '25', value: '25'},
                      {label: '50', value: '50'},
                    ]}
                    value={itemsPerPage}
                    onChange={v => {setItemsPerPage(v); setCurrentPage(1);}}
                  />
                </InlineStack>
              </Box>
            )}
          </Card>
        </Layout.Section>
      </Layout>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete plan"
        primaryAction={{
          content: 'Delete',
          destructive: true,
          onAction: handleDeleteConfirm,
        }}
        secondaryActions={[
          {content: 'Cancel', onAction: () => setDeleteModalOpen(false)},
        ]}
      >
        <Modal.Section>
          <TextContainer>
            <p>
              Are you sure you want to delete <strong>{deletingPlan?.name}</strong>?
              This will remove the plan and its frequency options. Products assigned
              to this plan will no longer offer subscription purchasing.
            </p>
          </TextContainer>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
