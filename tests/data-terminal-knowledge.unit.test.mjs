import { demoDlData } from './fixtures/data-topics.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateKnowledge,
  recordsForNode,
  decorateRecords,
} from '../packages/theme/src/scripts/data-terminal/atlas/knowledge.js';
import {
  atlasContext,
  validateAtlas,
} from '../packages/theme/src/scripts/data-terminal/atlas/model.js';
import {
  visibleRecords,
  recordText,
  initialState,
  categories,
  activeRecords,
  runCommand,
} from '../packages/theme/src/scripts/data-terminal/model.js';
import { createDataTerminalSession } from '../packages/theme/src/scripts/data-terminal/session.js';

// Load the demo config once. Each case gets independent records and graph data.
let demo;
async function collectionData() {
  demo ??= demoDlData();
  const { topics, records: raw, knowledge } = globalThis.structuredClone(await demo);
  validateKnowledge(raw, knowledge.entities, knowledge.relations, topics);
  const records = decorateRecords(raw, topics, knowledge);
  return { raw, records, topics, knowledge };
}

test('AI and cryptography listings agree with all three atlas views', async () => {
  const { records, topics, knowledge } = await collectionData();
  const approved = [
    'AF-000001',
    'AF-000019',
    'AF-000020',
    'AF-000068',
    'AF-000025',
    'AF-000061',
    'AF-000069',
    'AF-000028',
    'AF-000070',
    'AF-000031',
    'AF-000003',
  ];
  const iframeIds = records
    .filter((record) => approved.includes(record.recordId) && record.openMode === 'iframe')
    .map((record) => record.recordId)
    .sort();
  assert.deepEqual(iframeIds, [...approved].sort());
  const actual = visibleRecords(records, { category: 'ai-and-computing' }).map(
    (record) => record.recordId
  );
  assert.deepEqual(actual, approved);
  assert.deepEqual(categories(records), [
    'ai-and-computing',
    'cryptography',
    'cyberpunk',
    'resident-evil',
    'secret-war',
  ]);
  assert.equal(activeRecords(records).length, 62);
  const cryptoIds = ['AF-000036', 'AF-000037', 'AF-000040', 'AF-000041', 'AF-000005', 'AF-000045'];
  assert.deepEqual(
    visibleRecords(records, { category: 'cryptography' }).map((record) => record.recordId),
    cryptoIds
  );
  assert.equal(visibleRecords(records, { category: '' }).length, 62);
  assert.equal(visibleRecords(records, { mode: 'search', query: 'Gopher' }).length, 0);
  assert.ok(
    visibleRecords(records, { category: '', currentId: 'AF-000007' }).some(
      (record) => record.recordId === 'AF-000007'
    )
  );
  for (const atlasView of ['connections', 'structure', 'chronology']) {
    const projection = atlasContext(
      records,
      topics,
      { category: 'cryptography', atlasView },
      knowledge
    );
    assert.deepEqual(
      projection.nodes.map((record) => record.recordId),
      cryptoIds
    );
  }
  assert.notEqual(initialState(records, 'AF-000033').category, 'ai-and-computing');
  for (const view of ['connections', 'structure', 'chronology']) {
    const projected = atlasContext(
      records,
      topics,
      { category: 'ai-and-computing', atlasView: view },
      knowledge
    );
    assert.deepEqual(
      projected.nodes.map((record) => record.recordId),
      approved
    );
  }
  await assertShellListings(records, topics, approved);
});

async function assertShellListings(records, topics, approved) {
  const shell = createDataTerminalSession({
    records,
    topics,
    labels: {},
    getState: () => ({ category: 'ai-and-computing' }),
    onState() {},
  });
  assert.deepEqual(
    (await shell.execute('ls')).lines.map((line) => line.replace(/\.url$/, '')).sort(),
    [...approved].sort()
  );
  await shell.execute('cd /dldata');
  assert.equal(shell.completion('open ').candidates.length, 62);
  const rootListing = (await shell.execute('ls')).lines.join(' ');
  assert.match(rootListing, /ai-and-computing/);
  assert.match(rootListing, /cryptography/);
  assert.match(rootListing, /cyberpunk/);
  assert.match(rootListing, /secret-war/);
  assert.match(rootListing, /resident-evil/);
  assert.doesNotMatch(
    rootListing,
    /datasets|internet-archaeology|science-and-mathematics|history-and-geopolitics/
  );
}

test('universe sections preserve continuity labels and chapter membership', async () => {
  const { records, topics, knowledge } = await collectionData();
  const universe = topics.find((topic) => topic.category === 'resident-evil');
  assert.equal(universe.kind, 'universe');
  assert.equal(universe.collection, '005');
  assert.equal(universe.recordIds.length, 17);
  assert.deepEqual(
    universe.sections.map((section) => section.recordIds.length),
    [4, 4, 5, 4]
  );
  assert.deepEqual(
    universe.views.map((view) => view.type),
    ['tree']
  );
  const universeRecords = visibleRecords(records, { category: 'resident-evil' });
  assert.deepEqual(
    universeRecords.map((record) => record.title),
    [
      'Umbrella Corporation',
      'The Hive',
      'Umbrella Prime',
      'Raccoon City',
      'Red Queen',
      'White Queen',
      'U.M.F.-013',
      'T-A.L.O.S.',
      'Progenitor Virus',
      'T-Virus',
      'G-Virus',
      'Project Alice',
      'Human Cloning',
      'Apache Hive',
      'AI Alignment',
      'Autonomous Facilities',
      'Bio-Digital Convergence',
    ]
  );
  assert.equal(
    universeRecords.filter((record) => record.continuity.includes('Real World')).length,
    4
  );
  assert.deepEqual(
    universeRecords
      .filter((record) => record.continuity.length === 2)
      .map((record) => record.title),
    ['Umbrella Corporation', 'Raccoon City', 'T-Virus']
  );
  assert.ok(
    universeRecords.slice(0, 13).every((record) => !record.continuity.includes('Real World'))
  );
  assert.ok(
    universeRecords
      .slice(13)
      .every((record) => record.continuity.length === 1 && record.continuity[0] === 'Real World')
  );
  assert.ok(
    recordText(universeRecords.find((r) => r.title === 'Apache Hive')).includes('Real World')
  );
  for (const section of universe.sections) {
    assert.deepEqual(recordsForNode(records, knowledge, section.nodeId), section.recordIds);
  }
});

test('secret war chapter filters retain the full atlas and groups', async () => {
  const { records, topics, knowledge } = await collectionData();
  const secret = topics.find((topic) => topic.category === 'secret-war');
  assert.equal(secret.sections.length, 6);
  assert.equal(secret.title, 'Communist Espionage');
  assert.deepEqual(secret.sections.find((section) => section.id === 'tradecraft').recordIds, [
    'AF-000084',
    'AF-000087',
    'AF-000088',
    'AF-000089',
    'AF-000090',
  ]);
  for (const section of secret.sections) {
    assert.deepEqual(recordsForNode(records, knowledge, section.nodeId), section.recordIds);
  }
  assert.equal(secret.recordIds.length, 18);
  assert.deepEqual(secret.sections.find((section) => section.id === 'war-never-ended').recordIds, [
    'AF-000083',
    'AF-000092',
    'AF-000093',
    'AF-000094',
  ]);
  assert.ok(
    secret.sections.find((section) => section.id === 'cold-war').recordIds.includes('AF-000091')
  );
  assert.deepEqual(
    secret.sections.flatMap((section) => section.recordIds),
    secret.recordIds
  );
  const secretMap = atlasContext(records, topics, { category: 'secret-war' }, knowledge);
  assert.equal(secretMap.view.type, 'tree');
  assert.deepEqual(
    secretMap.groups.map((group) => group.title),
    secret.sections.map((section) => `${section.number} / ${section.title}`)
  );
  assert.equal(secretMap.nodes.length, 18);
  const cold = secret.sections.find((section) => section.id === 'cold-war');
  assert.deepEqual(cold.recordIds, [
    'AF-000081',
    'AF-000082',
    'AF-000091',
    'AF-000095',
    'AF-000096',
  ]);
  const chapterIds = recordsForNode(records, knowledge, cold.nodeId);
  const filteredSecret = atlasContext(
    records,
    topics,
    { category: 'secret-war', nodeId: cold.nodeId, recordFilter: chapterIds },
    knowledge
  );
  assert.equal(
    visibleRecords(records, { category: 'secret-war', recordFilter: chapterIds }).length,
    5
  );
  assert.equal(filteredSecret.nodes.length, 18);
  assert.deepEqual(filteredSecret.groups, secretMap.groups);
  assert.equal(records.find((record) => record.recordId === 'AF-000080').published, '1996-08');
});

test('cyberpunk works have canonical IDs and evidenced relationships', async () => {
  const { records, topics, knowledge } = await collectionData();
  const cyberpunk = topics.find((topic) => topic.category === 'cyberpunk');
  const cyberIds = [
    'AF-000071',
    'AF-000072',
    'AF-000073',
    'AF-000026',
    'AF-000066',
    'AF-000074',
    'AF-000075',
    'AF-000076',
    'AF-000077',
    'AF-000078',
  ];
  assert.deepEqual(cyberpunk.recordIds, cyberIds);
  assert.deepEqual(
    visibleRecords(records, { category: 'cyberpunk' }).map((record) => record.recordId),
    cyberIds
  );
  assert.equal(records.filter((record) => record.recordId === 'AF-000026').length, 1);
  assert.equal(records.filter((record) => record.recordId === 'AF-000066').length, 1);
  assert.ok(
    knowledge.relations
      .filter((edge) => cyberIds.includes(edge.from) && cyberIds.includes(edge.to))
      .every((edge) => edge.type !== 'influenced')
  );
});

test('random selection stays in the active collection', async () => {
  const { records } = await collectionData();
  for (let i = 0; i <= 10; i++) {
    const picked = runCommand(records, { currentId: 'AF-000001' }, 'random', () => i / 10);
    assert.ok(activeRecords(records).some((record) => record.recordId === picked.state.currentId));
  }
});

test('atlas filtering and citations preserve source evidence and exclude unlisted works', async () => {
  const { raw, records, topics, knowledge } = await collectionData();
  validateAtlas(topics, records);
  assert.equal(topics.find((topic) => topic.category === 'cryptography').views[0].type, 'timeline');
  assert.ok(records.length >= 60);
  assert.deepEqual(records.find((record) => record.recordId === 'AF-000004').topics, []);
  assert.ok(recordsForNode(records, knowledge, 'person-alan-turing').includes('AF-000001'));
  const ids = recordsForNode(records, knowledge, 'concept-connectionism');
  assert.ok(ids.includes('AF-000025') && ids.includes('AF-000061'));
  const filtered = visibleRecords(records, { category: 'ai-and-computing', recordFilter: ids });
  assert.ok(filtered.every((record) => ids.includes(record.recordId)));
  const bitcoin = atlasContext(
    records,
    topics,
    { category: 'cryptography', currentId: 'AF-000045', atlasView: 'connections' },
    knowledge
  );
  assert.equal(
    bitcoin.edges.some((edge) => edge.to === 'AF-000044'),
    false
  );
  const citation = knowledge.relations.find(
    (edge) => edge.from === 'AF-000045' && edge.to === 'AF-000044'
  );
  assert.equal(citation.type, 'cites');
  assert.equal(citation.basis, 'source');
  assert.equal(citation.evidence[0], 'https://bitcoin.org/bitcoin.pdf');
  const context = atlasContext(
    records,
    topics,
    { category: 'ai-and-computing', currentId: 'AF-000061', nodeId: 'concept-connectionism' },
    knowledge
  );
  assert.equal(context.view.type, 'graph');
  assert.equal(context.view.layout, 'lineage');
  assert.ok(!context.nodes.some((node) => node.recordId === 'AF-000049'));
  assert.ok(!bitcoin.nodes.some((node) => node.recordId === 'AF-000049'));
  assert.ok(!context.nodes.some((node) => node.recordId === 'AF-000004'));
  assert.ok(!bitcoin.nodes.some((node) => node.recordId === 'AF-000004'));
  for (const record of raw.filter((record) => record.verified)) {
    assert.ok(record.edition);
    assert.ok(record.verificationSources.length);
  }
});

test('each collection keeps navigation and edges scoped to its listing', async () => {
  const { records, topics, knowledge } = await collectionData();
  for (const category of [
    'ai-and-computing',
    'cryptography',
    'cyberpunk',
    'secret-war',
    'resident-evil',
  ]) {
    const context = atlasContext(records, topics, { category, currentId: 'AF-000001' }, knowledge);
    const listed = visibleRecords(records, { category });
    assert.deepEqual(
      context.nodes.map((node) => node.recordId).sort(),
      listed.map((record) => record.recordId).sort()
    );
    assert.equal(new Set(context.nodes.map((node) => node.recordId)).size, listed.length);
    assert.ok(context.nodes.every((node) => node.recordId.startsWith('AF-')));
    assert.deepEqual(
      context.groups.flatMap((group) => group.records.map((record) => record.recordId)).sort(),
      listed.map((record) => record.recordId).sort()
    );
    assert.equal(context.timeline.length, listed.length); // Undated works also have a node.
    const leaf = atlasContext(
      records,
      topics,
      { category, currentId: listed[0].recordId, recordFilter: [listed[0].recordId] },
      knowledge
    );
    assert.deepEqual(leaf.nodes, context.nodes);
    assert.ok(
      context.edges.every(
        (edge) =>
          listed.some((record) => record.recordId === edge.from) &&
          listed.some((record) => record.recordId === edge.to)
      )
    );
  }
});

test('semantic validation rejects missing evidence, false curation claims, dangling identities and classification cycles', () => {
  const entities = [
    { id: 'a', kind: 'concept' },
    { id: 'b', kind: 'concept' },
  ];
  const edge = {
    id: 'r',
    from: 'a',
    to: 'b',
    type: 'influenced',
    basis: 'source',
    evidence: ['https://example.org/source'],
  };
  assert.throws(() => validateKnowledge([], entities, [{ ...edge, evidence: [] }]), /evidence/);
  assert.throws(
    () => validateKnowledge([], entities, [{ ...edge, basis: 'curation' }]),
    /source evidence/
  );
  assert.throws(() => validateKnowledge([], entities, [{ ...edge, to: 'missing' }]), /Invalid/);
  assert.throws(
    () =>
      validateKnowledge([], entities, [
        { ...edge, type: 'belongs_to' },
        { ...edge, id: 's', from: 'b', to: 'a', type: 'belongs_to' },
      ]),
    /Cyclic/
  );
});
