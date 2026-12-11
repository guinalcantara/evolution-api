## Why

Usuários relatam que mensagens enviadas para **alguns** grupos não chegam: em parte dos aparelhos do grupo elas ficam em "Aguardando mensagem". O padrão (só alguns grupos, intermitente) coincide com a migração gradual do WhatsApp para endereçamento por LID e com dois defeitos no caminho de envio:

1. **`groupsIgnore` bloqueia a recuperação de mensagens enviadas a grupos** ([evolution-api#2783](https://github.com/evolution-foundation/evolution-api/issues/2783), aberta em 06/11/2026, sem PR). Quando um aparelho do grupo não consegue decifrar a mensagem, ele manda um recibo `retry`. Com `groupsIgnore=true`, o `shouldIgnoreJid` da Evolution devolve `true` para todo `@g.us` e o Baileys descarta o recibo em `handleReceipt` antes de reenviar.
2. **O Baileys recria a sessão Signal de cada contato LID em quase todo envio** ([Baileys#3067](https://github.com/WhiskeySockets/Baileys/pull/3067), integrado em 11/12/2026, fora da `7.0.0-rc.9` usada aqui). `getUSyncDevices` chama `assertSessions(lids, true)` para todos os LIDs retornados, não só os novos. Cada chamada substitui a sessão aberta com o aparelho principal do contato e queima uma prekey dele; em grupos isso se multiplica pelo número de participantes e deixa aparelhos incapazes de decifrar.

As correções de LID já feitas no fork (`60aa56a0`, `6ef20c9c`, `92c2ace7`) tratam histórico, recebimento, chamadas e Chatwoot; nenhuma toca o envio nem o tratamento de `retry`.

## What Changes

- Patch do Baileys (`patches/baileys+7.0.0-rc.9.patch`), `messages-recv.js`: recibos `retry` de grupo passam pelo filtro `shouldIgnoreJid`; os demais recibos de grupo continuam ignorados quando `groupsIgnore=true`.
- Patch do Baileys, `lid-mapping.js`: `storeLIDPNMappings` passa a devolver os pares que de fato gravou (novos ou alterados). Chamadores existentes ignoram o retorno.
- Patch do Baileys, `messages-send.js`: `getUSyncDevices` força a renovação de sessão (`assertSessions(..., true)`) só para LIDs recém-mapeados; LIDs já conhecidos usam `assertSessions` normal, que só busca chave se a sessão não existir.
- `whatsapp.baileys.service.ts`:
  - `getMessage` devolve `undefined` quando não acha a mensagem, em vez de `{ conversation: '' }`, que o Baileys reenviava vazio num `retry` ([#2705](https://github.com/evolution-foundation/evolution-api/issues/2705)).
  - Novo `resolveLidToPn`: converte `@lid` em número pelo mapa LID↔PN do Baileys.
  - `messages.upsert` ao vivo: quando `remoteJidAlt`/`participantAlt` não vêm, usa o mapa para trocar o LID pelo número.
- `chatwoot.service.ts`:
  - `findContactByIdentifier` deixa de chamar `client.get`/`client.post`, que não existem e lançavam `TypeError` (base: [#2848](https://github.com/evolution-foundation/evolution-api/pull/2848), [#2754](https://github.com/evolution-foundation/evolution-api/pull/2754)).
  - `createContact` não grava os dígitos do LID como telefone e procura o contato LID pelo identificador.
  - `createConversation` trata como LID todo `remoteJid` em `@lid`, mesmo sem `addressingMode`, tenta o mapa antes de criar o contato, e atualiza o contato LID antigo com o número quando ele passa a ser conhecido. O participante de grupo também passa pelo mapa.
  - `messages.upsert` não cria de novo uma mensagem cujo `WAID` já existe na caixa de entrada, em qualquer conversa (base: [#2716](https://github.com/evolution-foundation/evolution-api/pull/2716), ampliado de conversa para caixa de entrada).

### Caso que motivou a segunda parte

Conta 16: a mesma pessoa virou dois contatos (16796 com número, 39195 com `115612047151296@lid` e telefone falso `+115612047151296`). A mensagem `3AC0ABF1DB8DA7B8A068` entrou duas vezes, uma pelo número e outra pelo LID, e a resposta da atendente foi copiada para a conversa errada. O LID sem `remoteJidAlt` passava direto pelo `messages.upsert` e virava contato novo no Chatwoot.

## Capabilities

### Modified Capabilities

- `whatsapp-message-channel`: entrega de mensagens a grupos se recupera de falhas de decifração mesmo com `groupsIgnore`, e envios não invalidam sessões Signal já estabelecidas.

## Impact

- Arquivos afetados: `patches/baileys+7.0.0-rc.9.patch` (aplicado no `postinstall` via `patch-package`), `whatsapp.baileys.service.ts`, `chatwoot.service.ts`.
- Contatos LID já duplicados no Chatwoot não são mesclados automaticamente; precisam de mesclagem manual.
- Avaliados e não aplicados: [#2688](https://github.com/evolution-foundation/evolution-api/pull/2688) (9º dígito, mexe em `createJid` e no cache e conflita com a regra atual de mesclagem de contatos BR), [#2703](https://github.com/evolution-foundation/evolution-api/pull/2703) (só o Manager), [#2756](https://github.com/evolution-foundation/evolution-api/pull/2756) (limite de 20 conversas por contato, inclui migrations).
- Com `groupsIgnore=true`, o Baileys passa a processar recibos `retry` de grupos; mensagens recebidas de grupo continuam descartadas.
- Ao atualizar o Baileys para uma versão com o #3067, remover o trecho correspondente do patch.
