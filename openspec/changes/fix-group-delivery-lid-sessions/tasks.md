## 1. Recibos retry de grupo (#2783)

- [x] 1.1 Em `node_modules/baileys/lib/Socket/messages-recv.js` (`handleReceipt`), não aplicar `shouldIgnoreJid` a recibos `retry` de grupo

## 2. Sessões de LID (Baileys #3067)

- [x] 2.1 Em `lib/Signal/lid-mapping.js`, `storeLIDPNMappings` devolve os pares gravados (`[]` nos retornos antecipados)
- [x] 2.2 Em `lib/Socket/messages-send.js` (`getUSyncDevices`), forçar `assertSessions` só para LIDs novos/alterados e usar `assertSessions` normal para os conhecidos

## 3. Patch e validação

- [x] 3.1 Regenerar `patches/baileys+7.0.0-rc.9.patch` com `patch-package baileys` e conferir que os trechos anteriores continuam
- [x] 3.2 Teste em `tests/baileys-lid-session-refresh.test.ts` cobrindo `storeLIDPNMappings` (novo, conhecido, alterado). Recibo `retry` e `getUSyncDevices` validados por revisão de código; exigem teste com aparelho real
- [x] 3.3 Rodar o teste novo (5/5)
- [ ] 3.4 Validar em instância real com `groupsIgnore=true` num grupo que apresentava "Aguardando mensagem"
