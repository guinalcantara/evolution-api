import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

// Exercises the patched Baileys code (patches/baileys+7.0.0-rc.9.patch).
import { LIDMappingStore } from '../node_modules/baileys/lib/Signal/lid-mapping.js';

const silentLogger = { trace() {}, debug() {}, info() {}, warn() {}, error() {} };

const makeKeys = (initial: Record<string, string> = {}) => {
  const data: Record<string, string> = { ...initial };
  const writes: Record<string, string>[] = [];
  return {
    data,
    writes,
    get: async (_type: string, ids: string[]) =>
      Object.fromEntries(ids.filter((id) => data[id] !== undefined).map((id) => [id, data[id]])),
    set: async (values: Record<string, Record<string, string>>) => {
      writes.push(values['lid-mapping']);
      Object.assign(data, values['lid-mapping']);
    },
    transaction: async (fn: () => Promise<unknown>) => fn(),
  };
};

const PN = '5511888888888@s.whatsapp.net';
const LID = '222222222222222@lid';

describe('LIDMappingStore.storeLIDPNMappings (patched)', () => {
  it('returns the pair the first time a LID is mapped', async () => {
    const keys = makeKeys();
    const store = new LIDMappingStore(keys as any, silentLogger as any);
    const written = await store.storeLIDPNMappings([{ lid: LID, pn: PN }]);
    assert.deepEqual(written, [{ lid: LID, pn: PN }]);
    assert.equal(keys.data['5511888888888'], '222222222222222');
  });

  it('returns nothing and does not write when the mapping is already stored', async () => {
    const keys = makeKeys({ '5511888888888': '222222222222222' });
    const store = new LIDMappingStore(keys as any, silentLogger as any);
    const written = await store.storeLIDPNMappings([{ lid: LID, pn: PN }]);
    assert.deepEqual(written, []);
    assert.equal(keys.writes.length, 0);
  });

  it('returns the pair when the LID mapped to a PN changed', async () => {
    const keys = makeKeys({ '5511888888888': '333333333333333' });
    const store = new LIDMappingStore(keys as any, silentLogger as any);
    const written = await store.storeLIDPNMappings([{ lid: LID, pn: PN }]);
    assert.deepEqual(written, [{ lid: LID, pn: PN }]);
    assert.equal(keys.data['5511888888888'], '222222222222222');
  });

  it('returns only new pairs from a mixed batch, keeping the given order of lid/pn', async () => {
    const keys = makeKeys({ '5511777777777': '444444444444444' });
    const store = new LIDMappingStore(keys as any, silentLogger as any);
    const written = await store.storeLIDPNMappings([
      { lid: '444444444444444@lid', pn: '5511777777777@s.whatsapp.net' },
      { lid: PN, pn: LID },
    ]);
    assert.deepEqual(written, [{ lid: PN, pn: LID }]);
  });

  it('a second store of the same pair is reported as known', async () => {
    const keys = makeKeys();
    const store = new LIDMappingStore(keys as any, silentLogger as any);
    await store.storeLIDPNMappings([{ lid: LID, pn: PN }]);
    assert.deepEqual(await store.storeLIDPNMappings([{ lid: LID, pn: PN }]), []);
  });
});
