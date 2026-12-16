export const records = [
  {
    recordId: 'AF-000001',
    title: 'First',
    category: 'computing',
    tags: ['history'],
    related: ['AF-000002'],
    sourceUrl: 'https://source.test/1',
    type: 'PAPER',
  },
  {
    recordId: 'AF-000002',
    title: 'Second',
    category: 'networks',
    tags: ['history'],
    related: [],
    sourceUrl: 'https://source.test/2',
    type: 'WEBSITE',
    openMode: 'external',
  },
  {
    recordId: 'AF-000003',
    title: 'Unrelated',
    category: 'networks',
    tags: [],
    related: [],
    sourceUrl: 'https://source.test/3',
    type: 'WEBSITE',
  },
];
export function topicFixture() {
  const topicRecords = records.map((record) => ({
    ...record,
    category: 'networks',
    published: '1950',
  }));
  const topics = [
    {
      id: 'network',
      category: 'networks',
      rootId: 'root',
      recordIds: topicRecords.map((r) => r.recordId),
      entityIds: ['root', 'branch'],
      views: [
        { id: 'structure', type: 'tree' },
        { id: 'chronology', type: 'timeline' },
        { id: 'connections', type: 'graph' },
      ],
    },
  ];
  const knowledge = {
    entities: [
      { id: 'root', kind: 'concept', label: 'Whole topic' },
      { id: 'branch', kind: 'concept', label: 'Branch' },
    ],
    relations: [
      { from: 'branch', to: 'root', type: 'belongs_to' },
      ...topicRecords.map((record) => ({
        from: record.recordId,
        to: 'branch',
        type: 'belongs_to',
      })),
    ],
  };
  return { topicRecords, topics, knowledge };
}
