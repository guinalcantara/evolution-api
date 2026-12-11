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

## 4. Mensagens e contatos LID

- [x] 4.1 `getMessage` devolve `undefined` na falta (#2705)
- [x] 4.2 `resolveLidToPn` e uso no `messages.upsert` para `remoteJid` e `participant` sem Alt
- [x] 4.3 Chatwoot: `findContactByIdentifier` sem `client.get/post`; `createContact` sem telefone falso para LID
- [x] 4.4 Chatwoot: `createConversation` resolve LID, busca por identificador e atualiza contato LID antigo
- [x] 4.5 Chatwoot: pular `messages.upsert` com `WAID` já existente na caixa de entrada
- [x] 4.6 Testes `tests/baileys-lid-resolution.test.ts` (4/4) e `tests/baileys-call-handler.test.ts` (8/8, com `--test-force-exit`); `tsc` e `npm run build` sem erro
- [ ] 4.7 Mesclar manualmente no Chatwoot os contatos 39195 → 16796 e os demais LID duplicados
