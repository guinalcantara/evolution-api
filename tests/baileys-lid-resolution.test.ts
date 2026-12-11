import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { BaileysStartupService } from '../src/api/integrations/channel/whatsapp/whatsapp.baileys.service';

const createService = (mapping: Record<string, string | null>) => {
  const service = Object.create(BaileysStartupService.prototype) as any;
  service.logger = { warn() {}, verbose() {}, info() {}, error() {} };
  service.client = {
    signalRepository: {
      lidMapping: {
        getPNForLID: async (lid: string) => {
          if (lid === 'boom@lid') throw new Error('store down');
          return mapping[lid] ?? null;
        },
      },
    },
  };
  return service as BaileysStartupService;
};

describe('BaileysStartupService.resolveLidToPn', () => {
  it('normalizes the device-specific PN returned by the mapping', async () => {
    const service = createService({ '115612047151296@lid': '5518997903179:0@s.whatsapp.net' });
    assert.equal(await service.resolveLidToPn('115612047151296@lid'), '5518997903179@s.whatsapp.net');
  });

  it('returns null when there is no mapping', async () => {
    const service = createService({});
    assert.equal(await service.resolveLidToPn('115612047151296@lid'), null);
  });

  it('ignores JIDs that are not LIDs', async () => {
    const service = createService({});
    assert.equal(await service.resolveLidToPn('5518997903179@s.whatsapp.net'), null);
    assert.equal(await service.resolveLidToPn('123@g.us'), null);
    assert.equal(await service.resolveLidToPn(undefined), null);
  });

  it('returns null instead of throwing when the store fails', async () => {
    const service = createService({});
    assert.equal(await service.resolveLidToPn('boom@lid'), null);
  });
});
