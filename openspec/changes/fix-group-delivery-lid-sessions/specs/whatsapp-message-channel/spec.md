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

#### Scenario: LID alterado
- **WHEN** a consulta de aparelhos retorna um LID diferente do mapeado para o PN
- **THEN** o novo mapeamento é gravado e a sessão é renovada
