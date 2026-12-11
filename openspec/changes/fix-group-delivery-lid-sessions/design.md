## Context

A Evolution usa `baileys@7.0.0-rc.9` com correções locais em `patches/baileys+7.0.0-rc.9.patch` (via `patch-package`). Os dois defeitos estão dentro do Baileys, então a correção vai no patch.

## Decisions

### 1. Deixar passar só os recibos `retry` de grupo

A issue #2783 sugere duas saídas: parar de ignorar grupos em `shouldIgnoreJid` (o Baileys passaria a decifrar todo o tráfego de grupo para a Evolution descartar depois) ou só documentar. Escolhemos uma terceira, mais estreita: em `handleReceipt`, o filtro `shouldIgnoreJid` não se aplica quando `attrs.type === 'retry'` e o `remoteJid` é grupo.

- `shouldIgnoreJid` só recebe o JID, não o tipo do nó, por isso o ajuste fica no Baileys, não no serviço.
- O reenvio usa `messageRetryManager.getRecentMessage` (cache ativo por padrão, `enableRecentMessageCache: true`, preenchido em `relayMessage`) e, como fallback, o `getMessage` da Evolution, que lê do banco. O caminho de envio da Evolution não consulta `groupsIgnore`, então a mensagem está disponível.
- Para `retry`, `getStatusFromReceiptType` não devolve status; nenhum evento `messages.update` ou `message-receipt.update` novo chega à Evolution.

### 2. Forçar renovação de sessão só para LIDs novos

O PR #3067 integrado faz uma leitura local antes de gravar usando `getLIDsForPNs(pns, { useUSync: false })`. Na rc.9, `getLIDsForPNs` não aceita esse parâmetro e consultaria o USync para PNs sem mapeamento. Por isso seguimos a abordagem descrita na issue do PR: `storeLIDPNMappings` já compara cada par com o mapeamento existente (cache e banco) e pula os iguais; basta devolver os pares gravados.

- `storeLIDPNMappings` devolve a lista dos pares originais (como recebidos) que foram gravados. Retornos antecipados passam a devolver `[]`.
- Em `getUSyncDevices`: `assertSessions(novos, true)` para os LIDs dos pares gravados; `assertSessions(conhecidos)` (sem forçar) para o resto, que valida a sessão e só busca chave se faltar.
- Mapeamento alterado (LID diferente para o mesmo PN) conta como novo, igual ao PR.

## Risks / Trade-offs

- Patch depende das linhas da rc.9; atualizar o Baileys exige revisar o patch (o trecho do #3067 deve sair quando a versão o trouxer).
- Com `groupsIgnore=true`, o Baileys passa a reenviar mensagens de grupo quando pedido. É o comportamento correto para quem envia a grupos.
