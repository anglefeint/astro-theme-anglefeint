import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDataTerminalSession } from '../packages/theme/src/scripts/data-terminal/session.js';
import { initialState, visibleRecords } from '../packages/theme/src/scripts/data-terminal/model.js';
const records = [
  {
    recordId: 'AF-000001',
    title: 'Original paper',
    category: 'ai',
    sourceUrl: 'https://source.test/paper',
    tags: [],
    related: [],
  },
  {
    recordId: 'AF-000002',
    title: 'Old network',
    category: 'networks',
    sourceUrl: 'https://source.test/network',
    previewUrl: 'https://source.test/read',
    tags: [],
    related: [],
  },
];
const labels = Object.fromEntries(
  [
    'help',
    'syntax',
    'usage',
    'notFound',
    'notDirectory',
    'isDirectory',
    'failed',
    'unknown',
    'empty',
  ].map((key) => [key, `${key}: {value}`])
);
function sessionFixture(siteSearch) {
  let state = initialState(records);
  const windowCalls = [];
  const session = createDataTerminalSession({
    records,
    siteSearch,
    labels,
    getState: () => state,
    onState: (next) => {
      state = next;
    },
    windowCommands: {
      command: async (command) => {
        windowCalls.push(command);
        return { lines: [command] };
      },
      reveal: () => windowCalls.push('reveal'),
    },
  });
  return { session, state: () => state, windowCalls };
}
test('the About filesystem/session handles paths, ls flags, cd, pwd, and completion for real link entries', async () => {
  const f = sessionFixture(),
    s = f.session;
  assert.deepEqual((await s.execute('pwd')).lines, ['/dldata/ai']);
  assert.deepEqual((await s.execute('ls -la')).lines, ['- AF-000001.url']);
  assert.equal(s.complete('vi AF-00000'), 'vi AF-000001.url');
  await s.execute('cd ..');
  assert.equal(f.state().category, '');
  assert.equal(f.state().cwd, '/dldata');
  assert.deepEqual((await s.execute('ls -l /dldata')).lines, ['d ai/', 'd networks/']);
  assert.equal(s.complete('cd net'), 'cd networks/');
  await s.execute('cd "networks"');
  assert.equal(f.state().category, 'networks');
  assert.equal(s.prompt, '/dldata/networks $ ');
  const before = f.state();
  assert.match((await s.execute('cd missing')).lines[0], /notFound/);
  assert.equal(f.state(), before);
  await s.execute('cd /');
  assert.equal(f.state().cwd, '/');
  assert.deepEqual((await s.execute('ls')).lines, ['dldata/', 'home/']);
  assert.equal(s.complete('cd /dl'), 'cd /dldata/');
  await s.execute('cd');
  assert.equal(s.prompt, '/dldata/ai $ ');
});
test('search completes filenames across directories and accepts the completed filename', async () => {
  const f = sessionFixture({
    load: async (term) => {
      assert.equal(term, 'AF-000002.url');
      return [records[1]];
    },
  });
  const s = f.session;
  const aliases = records.map((r) => r.recordId + '.url');
  assert.deepEqual(s.completion('search af', aliases), {
    input: 'search AF-00000',
    candidates: ['search AF-000001.url', 'search AF-000002.url'],
  });
  const command = s.completion('search af-000002', aliases).input;
  assert.equal(command, 'search AF-000002.url');
  assert.deepEqual(s.completion('search AF-00002.url', aliases).candidates, []);
  await s.execute(command);
  assert.deepEqual(visibleRecords(records, f.state()), [records[1]]);
  assert.equal(s.complete('search network'), 'search network');
  assert.equal(s.complete('open af-000002'), 'open AF-000002');
});
test('cat and vi/vim/view read the actual URL descriptor without fetching or inventing document content', async () => {
  const s = sessionFixture().session;
  const text = '[InternetShortcut]\nURL=https://source.test/read\n';
  assert.deepEqual((await s.execute('cat AF-000002')).lines, text.split('\n'));
  for (const command of ['vi', 'vim', 'view']) {
    const result = await s.execute(`${command} /dldata/networks/AF-000002.url`);
    assert.equal(result.reader.content, text);
    assert.equal(result.reader.title, 'Old network');
  }
  assert.match((await s.execute('cat /dldata')).lines[0], /isDirectory/);
  assert.match((await s.execute('vi "unfinished')).lines[0], /syntax/);
  assert.match((await s.execute('cat AF-000001 | sh')).lines[0], /usage/);
  assert.equal((await s.execute('clear')).clear, true);
});
test('record selection, back restoration, window operations and help stay connected to the shell', async () => {
  const f = sessionFixture(),
    s = f.session;
  await s.execute('open AF-000002');
  assert.equal(f.state().currentId, records[1].recordId);
  assert.equal(s.prompt, '/dldata/networks $ ');
  await s.sync({ ...f.state(), category: 'ai', cwd: '/dldata/ai' });
  assert.equal(s.prompt, '/dldata/ai $ ');
  for (const cmd of ['open', 'close', 'minimize', 'maximize', 'restore']) {
    await s.execute(cmd);
  }
  assert.deepEqual(f.windowCalls, ['reveal', 'open', 'close', 'minimize', 'maximize', 'restore']);
  const help = (await s.execute('help')).lines.join('\n');
  for (const command of [
    'pwd',
    'cat',
    'vi',
    'vim',
    'view',
    'open',
    'close',
    'minimize',
    'maximize',
    'restore',
    'random',
  ]) {
    assert.ok(help.includes(command));
  }
});

test('shared topic files are aliases of one canonical record, while personal files live under /home/user', async () => {
  const records = [
    {
      recordId: 'AF-000004',
      title: 'Shannon',
      category: 'science',
      topics: ['ai', 'cryptography'],
      sourceUrl: 'https://example.org/shannon',
      tags: [],
      related: [],
    },
    {
      recordId: 'U-PAPER',
      title: 'Personal',
      personal: true,
      category: 'user-research',
      topics: ['ai'],
      sourceUrl: 'https://example.org/private',
      tags: [],
      related: [],
    },
  ];
  let state = { currentId: 'AF-000004', category: 'ai', cwd: '/dldata/ai' };
  const shell = createDataTerminalSession({
    records,
    labels: {},
    getState: () => state,
    onState: (next) => {
      state = next;
    },
  });
  assert.deepEqual((await shell.execute('ls')).lines, ['AF-000004.url', 'U-PAPER.url']);
  const alias = await shell.execute('cat AF-000004.url');
  await shell.execute('cd /dldata/cryptography');
  assert.deepEqual((await shell.execute('cat AF-000004.url')).lines, alias.lines);
  await shell.execute('cd /home/user/research');
  assert.equal(state.category, 'user-research');
  assert.deepEqual((await shell.execute('ls')).lines, ['U-PAPER.url']);
});

test('search disabled removes help, command completion and local fallback', async () => {
  const f = sessionFixture();
  const s = f.session;
  const prev = f.state();
  assert.equal(s.complete('sear'), 'sear');
  assert.deepEqual(s.completion('search af', ['AF-000001.url']).candidates, []);
  assert.doesNotMatch((await s.execute('help')).lines.join(' '), /search/);
  await s.execute('search Original');
  assert.equal(f.state(), prev);
});
