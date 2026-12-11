## ADDED Requirements

### Requirement: Mensagens enviadas a grupos se recuperam de falhas de decifração

O sistema SHALL processar recibos `retry` de grupos e reenviar a mensagem ao aparelho que pediu, inclusive quando a instância está com `groupsIgnore` ativo. Os demais recibos, mensagens e notificações de grupo MUST continuar ignorados quando `groupsIgnore` estiver ativo.

#### Scenario: Retry de grupo com groupsIgnore ativo
- **WHEN** a instância tem `groupsIgnore=true` e um participante do grupo envia um recibo `retry` para uma mensagem enviada pela instância
- **THEN** o recibo é processado e a mensagem é reenviada a esse participante

#### Scenario: Outros recibos de grupo com groupsIgnore ativo
- **WHEN** a instância tem `groupsIgnore=true` e chega um recibo de entrega ou leitura de grupo
- **THEN** o recibo é confirmado e descartado, como antes

### Requirement: Envios não invalidam sessões Signal estabelecidas

O sistema SHALL forçar a renovação da sessão Signal de um contato LID somente quando o mapeamento LID↔PN for novo ou tiver mudado. Para mapeamentos já conhecidos, o sistema MUST apenas garantir que a sessão exista, sem substituí-la.

#### Scenario: Primeiro mapeamento de um LID
- **WHEN** a consulta de aparelhos retorna um LID ainda não mapeado para o PN
- **THEN** o mapeamento é gravado e a sessão desse LID é renovada

#### Scenario: LID já mapeado
- **WHEN** a consulta de aparelhos retorna um LID igual ao já mapeado para o PN
- **THEN** a sessão existente é mantida e nenhuma prekey é buscada

#### Scenario: Retry de mensagem que não está no banco
- **WHEN** um aparelho pede reenvio de uma mensagem que não está no cache nem no banco
- **THEN** nada é reenviado (nenhuma mensagem vazia é relayada)

#### Scenario: LID alterado
- **WHEN** a consulta de aparelhos retorna um LID diferente do mapeado para o PN
- **THEN** o novo mapeamento é gravado e a sessão é renovada

### Requirement: Mensagens com LID são atribuídas ao número do contato

Quando uma mensagem individual chega com `remoteJid` em `@lid` sem `remoteJidAlt`, o sistema SHALL consultar o mapa LID↔PN e usar o número quando ele for conhecido. O mesmo vale para o `participant` de grupos. Sem mapeamento, o sistema MUST manter o LID e nunca o tratar como número de telefone.

#### Scenario: LID com mapeamento conhecido
- **WHEN** chega uma mensagem de `115612047151296@lid` sem `remoteJidAlt` e o mapa aponta para `5518997903179`
- **THEN** a mensagem é salva e enviada ao Chatwoot como `5518997903179@s.whatsapp.net`, com o LID em `remoteJidAlt`

#### Scenario: LID sem mapeamento no Chatwoot
- **WHEN** a mensagem chega só com o LID e não há mapeamento
- **THEN** o contato é buscado ou criado pelo identificador `@lid`, sem `phone_number`

#### Scenario: Contato LID ganha número
- **WHEN** chega mensagem com número para uma pessoa que só tinha contato com identificador `@lid` no Chatwoot
- **THEN** esse contato é atualizado com o número em vez de um novo ser criado

#### Scenario: Mensagem repetida
- **WHEN** uma mensagem com o mesmo `key.id` chega de novo à mesma caixa de entrada do Chatwoot
- **THEN** ela não é criada outra vez, mesmo que venha por outro JID
