import test from 'node:test';
import assert from 'node:assert/strict';

import { ClaudeUpdate } from '../src/main/claude-update.js';

function setup({ installed, latest, preRelease = false, lands = true }) {
  const disk = { version: installed };
  const sent = [];
  const calls = [];
  const update = new ClaudeUpdate({
    extensions: {
      version: () => disk.version,
      update: async (_id, version) => { calls.push(version); if (lands) disk.version = version; return disk.version; },
    },
    mirror: { writeExtensions: () => calls.push('mirror') },
    send: (state) => sent.push(state),
    fetch: async () => ({ ok: Boolean(latest), status: 503, json: async () => ({ version: latest, preRelease }) }),
  });
  return { update, disk, sent, calls };
}

test('a newer version is offered, compared as numbers', async () => {
  const { update } = setup({ installed: '2.1.99', latest: '2.1.100' });
  await update.check();
  assert.equal(update.state.available, '2.1.100');
});

test('the same, an older, a pre-release, no answer and no install all offer nothing', async () => {
  for (const one of [
    { installed: '2.1.100', latest: '2.1.100' },
    { installed: '2.1.100', latest: '2.1.99' },
    { installed: '2.1.100', latest: '2.1.101', preRelease: true },
    { installed: '2.1.100', latest: null },
    { installed: null, latest: '2.1.100' },
  ]) {
    const { update } = setup(one);
    await update.check();
    assert.equal(update.state.available, null, JSON.stringify(one));
  }
});

test('the server updating on its own withdraws the offer', async () => {
  const { update, disk } = setup({ installed: '2.1.1', latest: '2.1.2' });
  await update.check();
  disk.version = '2.1.2';
  assert.equal(update.state.available, null);
});

test('install says so while it runs, once, and repoints the profiles after', async () => {
  const { update, sent, calls } = setup({ installed: '2.1.1', latest: '2.1.2' });
  await update.check();
  const [first, second] = await Promise.all([update.install(), update.install()]);
  assert.deepEqual(first, { wanted: '2.1.2', installed: '2.1.2' });
  assert.equal(second, null);
  assert.deepEqual(calls, ['2.1.2', 'mirror']);
  assert.deepEqual(sent.map((state) => state.updating), [false, true, false]);
  assert.equal(sent.at(-1).available, null);
});

test('an install that did not land is reported and still offered', async () => {
  const { update } = setup({ installed: '2.1.1', latest: '2.1.2', lands: false });
  await update.check();
  assert.deepEqual(await update.install(), { wanted: '2.1.2', installed: '2.1.1' });
  assert.equal(update.state.available, '2.1.2');
});
