# Especificação de Feature: Módulo de Gestão de Equipamentos — Atualização de Equipamento

**Branch da Feature**: `003-editar-equipamentos`  
**Criado em**: `2026-11-27`  
**Atualizado em**: `2026-11-27`  
**Status**: Esclarecida (Pronta para `/speckit.plan`)  
**Entrada original**: Implementação da atualização de equipamento (`GET /api/v1/equipamentos/{id}` + `PUT /api/v1/equipamentos/{id}`) utilizando o mesmo payload do cadastro, com suporte aos 3 cenários do certificado PDF: manter o atual (reenviando `remoteFileName`), substituir (novo upload em 2 etapas) ou remover (enviando `"certificado": null`).

---

## 1. Resumo e Objetivo

- **Problema / Necessidade**: A listagem paginada (`002-listar-equipamentos`) já possui o botão **Atualizar** que navega para `/equipamentos/editar/:id`, mas a tela atualmente abre apenas o formulário vazio em modo de cadastro. Os gestores precisam carregar os dados completos do equipamento via `GET /api/v1/equipamentos/{id}`, editar informações cadastrais e gerenciar o certificado PDF (visualizando em nova aba, mantendo, substituindo ou removendo o anexo existente) com segurança e ergonomia Mobile First.
- **Escopo desta Especificação (Entrega 3)**:
  - Carregamento completo dos dados do equipamento na rota `/equipamentos/editar/:id` via **`GET /api/v1/equipamentos/{id}`** (suportando navegação pela listagem, `F5` e acesso direto por URL).
  - Adaptação do formulário (`CadastrarEquipamentoComponent`) para operar em modo **Edição** sem duplicar código do cadastro (título `"Atualizar Equipamento"`, subtítulo, botão primário `"Atualizar Equipamento"`, feedback em pt-BR).
  - Suporte completo aos **3 comportamentos de `certificado`** em `PUT /api/v1/equipamentos/{id}`:
    1. **Manter certificado atual**: reenviar o mesmo `certificado` (`remoteFileName`, nunca `certificadoUrl`) sem chamar `/api/v1/upload`;
    2. **Substituir certificado**: executar upload em 2 etapas (`POST /api/v1/upload` + `PUT <uploadSignedUrl>` sem `Authorization`) e enviar o novo `remoteFileName`;
    3. **Remover certificado**: enviar `"certificado": null` sem chamar `/api/v1/upload` (mantendo as datas `dataUltimoCertificado` e `dataValidade` editáveis pelo usuário).
  - Evolução do componente reutilizável `<app-upload-pdf>` em `shared/` para exibir o certificado salvo, permitir **visualizar o PDF atual em nova aba** (`certificadoUrl`), **substituir** ou **remover** o certificado existente.
  - Redirecionamento automático para `/equipamentos` com toast de sucesso em pt-BR após `200 OK`.
- **Público-alvo / Perfis (Roles)**:
  - Usuários autenticados com permissão **`ROLE_GERENCIAR_EQUIPAMENTO`** (rota `/equipamentos/editar/:id` já protegida por `AuthGuard`).
- **Fora de Escopo desta Entrega**:
  - Histórico de versões de certificados antigos (o backend remove o PDF antigo automaticamente do S3 ao substituir ou remover).
  - Edição em lote de múltiplos equipamentos.

---

## 2. Histórias de Usuário e Cenários *(obrigatório)*

### História de Usuário 1 — Carregar por ID e editar equipamento mantendo o certificado atual (Prioridade: P1) 🎯 MVP

Como **usuário com permissão `ROLE_GERENCIAR_EQUIPAMENTO`**, quero **abrir um equipamento existente em `/equipamentos/editar/:id` com os dados carregados do servidor, visualizar o certificado atual se desejar e salvar alterações mantendo o certificado existente** para **atualizar informações sem precisar reenviar o PDF já anexado**.

**Por que esta prioridade**: Caso de uso mais frequente na manutenção cadastral (troca de encarregado responsável, ajuste de nome/série ou datas), além de garantir funcionamento mesmo após `F5` ou acesso direto pela URL.

**Teste Independente**: Acessar `/equipamentos/editar/1`, validar chamada `GET /api/v1/equipamentos/1`, conferir formulário pré-preenchido (inclusive datas sem drift `UTC-3` e certificado atual com botão para abrir em nova aba), alterar `nome` ou `responsavelId`, salvar e confirmar **0** chamadas a `/api/v1/upload`, `PUT /api/v1/equipamentos/1` com o mesmo `certificado` (`remoteFileName`, jamais `certificadoUrl`), toast de sucesso e redirecionamento para `/equipamentos`.

**Cenários de Aceite**:

1. **Dado** que o usuário acessa `/equipamentos/editar/:id`, **Quando** a tela carrega, **Então** o sistema busca `GET /api/v1/equipamentos/{id}`, exibe cabeçalho `"Atualizar Equipamento"`, botão primário `"Atualizar Equipamento"` e preenche `nome`, `numeroSerie`, `responsavelId`, `dataUltimoCertificado`, `dataValidade` e o bloco do certificado atual.
2. **Dado** que o equipamento possui `certificado` e `certificadoUrl`, **Quando** o usuário visualiza o bloco de certificado na edição, **Então** pode clicar em **Visualizar PDF** para abrir `certificadoUrl` em nova aba (`noopener,noreferrer`).
3. **Dado** que o equipamento já possui `certificado` (`remoteFileName`) e o usuário **não** seleciona novo arquivo nem remove o atual, **Quando** salva a edição, **Então** o sistema não chama `/api/v1/upload` e envia `PUT /api/v1/equipamentos/{id}` reenviando exatamente o mesmo `certificado` (`remoteFileName`) — **nunca** `certificadoUrl`.
4. **Dado** que `PUT /api/v1/equipamentos/{id}` retorna `200 OK`, **Quando** a requisição conclui, **Então** exibe toast `"Equipamento atualizado com sucesso!"` e redireciona para `/equipamentos`.

---

### História de Usuário 2 — Substituir o certificado PDF de um equipamento (Prioridade: P1)

Como **usuário atualizando a calibração de um equipamento**, quero **anexar um novo arquivo PDF (≤ 5 MB) e atualizar as datas de certificação/validade** para **substituir o certificado antigo de forma segura**.

**Por que esta prioridade**: Principal fluxo recorrente de renovação de calibração de equipamentos.

**Teste Independente**: Abrir `/equipamentos/editar/1`, selecionar um novo PDF válido (≤ 5 MB), atualizar datas, salvar e confirmar `POST /api/v1/upload` → `PUT <uploadSignedUrl>` (sem `Authorization`, `Content-Type: application/pdf`) → `PUT /api/v1/equipamentos/1` com o **novo** `remoteFileName`.

**Cenários de Aceite**:

1. **Dado** que o usuário está editando um equipamento (com ou sem certificado anterior), **Quando** seleciona um novo arquivo PDF válido (≤ 5 MB) no `<app-upload-pdf>`, **Então** o componente exibe o nome e tamanho do novo arquivo pronto para envio.
2. **Dado** que o usuário selecionou um novo PDF e clicou em **Atualizar Equipamento**, **Quando** o fluxo executa, **Então** executa o upload em 2 etapas e, somente após `200 OK` do S3, envia `PUT /api/v1/equipamentos/{id}` com o novo `remoteFileName` no campo `certificado`.
3. **Dado** que ocorre falha na Etapa A (`/api/v1/upload`) ou na Etapa B (`PUT` S3), **Quando** o upload falha, **Então** o sistema **aborta** `PUT /api/v1/equipamentos/{id}`, exibe erro em pt-BR e preserva todos os dados editados no formulário.

---

### História de Usuário 3 — Remover o certificado PDF existente na edição (Prioridade: P1)

Como **usuário editando um equipamento**, quero **remover o certificado PDF atualmente vinculado sem perder o controle sobre as datas do formulário** para **desvincular um certificado incorreto ou obsoleto**.

**Por que esta prioridade**: O backend suporta remoção explícita ao receber `"certificado": null`, excluindo o arquivo antigo do S3 automaticamente.

**Teste Independente**: Abrir `/equipamentos/editar/1` (com certificado existente), acionar **Remover certificado** no `<app-upload-pdf>`, verificar que `dataUltimoCertificado` e `dataValidade` permanecem editáveis, salvar e confirmar **0** chamadas a `/api/v1/upload` e `PUT /api/v1/equipamentos/1` enviando `"certificado": null`.

**Cenários de Aceite**:

1. **Dado** que o equipamento possui certificado salvo, **Quando** o usuário aciona **Remover certificado** no `<app-upload-pdf>`, **Então** o bloco de certificado indica claramente que o anexo foi removido (permitindo ainda anexar outro PDF antes de salvar) e **mantém** `dataUltimoCertificado` e `dataValidade` editáveis pelo usuário.
2. **Dado** que o usuário removeu o certificado existente e salvou sem anexar outro arquivo, **Quando** `PUT /api/v1/equipamentos/{id}` é enviado, **Então** envia `"certificado": null` sem chamar `/api/v1/upload`.
3. **Dado** que o usuário removeu o certificado existente mas depois selecionou um novo PDF antes de salvar, **Quando** salva, **Então** faz upload em 2 etapas do novo PDF e envia o novo `remoteFileName`.

---

### Casos de Borda (Edge Cases)

- **Recarregamento (`F5`) ou acesso direto via URL `/equipamentos/editar/1`**: Como os dados são carregados por `GET /api/v1/equipamentos/{id}`, o formulário funciona integralmente sem depender de `Router state`.
- **ID inválido (não numérico) ou erro no `GET /api/v1/equipamentos/{id}` (`404`/erro de rede)**: Exibir estado de erro claro em pt-BR com opções `"Tentar novamente"` e `"Voltar para listagem"` sem deixar o formulário parcialmente editável/quebrado.
- **Datas sem drift de fuso horário (`UTC-3`)**: Pré-preencher `p-calendar` usando `DateUtilsService.parseDataIsoLocal` para evitar recuo de 1 dia ao carregar ou re-salvar.
- **Validação de campos obrigatórios e datas**: Manter todas as validações do cadastro (`nome` e `numeroSerie` sem apenas espaços, `responsavelId` obrigatório, `dataValidade >= dataUltimoCertificado`, PDF ≤ 5 MB).
- **Submissão dupla**: Desabilitar ações e exibir rótulo contextual (`"Enviando certificado..."` / `"Atualizando equipamento..."`) enquanto salva.
- **Mobile First & Tabs**: Manter layout responsivo sem scroll horizontal e espaçamento seguro acima da barra de tabs mobile.

---

## 3. Requisitos Funcionais *(obrigatório)*

- **RF-001**: A rota `/equipamentos/editar/:id` (protegida por `AuthGuard` e `ROLE_GERENCIAR_EQUIPAMENTO`) DEVE buscar os dados completos do equipamento via **`GET /api/v1/equipamentos/{id}`** e preencher o formulário de edição (exibindo estado de carregamento e tratamento de erro com retry/voltar).
- **RF-002**: O formulário de edição DEVE reaproveitar `CadastrarEquipamentoComponent` (modo cadastro vs. modo edição) sem duplicação de código, adaptando cabeçalho, botão primário e mensagens em pt-BR.
- **RF-003**: Ao salvar em modo edição, o sistema DEVE enviar **`PUT /api/v1/equipamentos/{id}`** com o mesmo payload do cadastro (`nome`, `numeroSerie`, `responsavelId`, `dataUltimoCertificado`, `dataValidade`, `certificado`).
- **RF-004**: O campo `certificado` enviado em `PUT /api/v1/equipamentos/{id}` DEVE respeitar rigorosamente os 3 estados:
  - **Mantido**: reenvia o mesmo `certificado` (`remoteFileName`) original — **jamais** `certificadoUrl`;
  - **Substituído**: executa upload em 2 etapas e envia o novo `remoteFileName`;
  - **Removido** (ou inexistente): envia `null`.
- **RF-005**: O componente reutilizável `<app-upload-pdf>` em `shared/` DEVE evoluir para suportar em modo edição:
  - `@Input() existingFileName: string | null` e `@Input() existingFileUrl: string | null`;
  - Botão **Visualizar PDF** (abre `existingFileUrl` em nova aba `noopener,noreferrer`) quando existir URL;
  - Botão **Substituir PDF**;
  - Botão **Remover certificado** (emitindo `@Output() existingRemoved` para o componente pai marcar a remoção).
- **RF-006**: Remover o certificado PDF na edição DEVE desvincular apenas o anexo (`certificado: null`), mantendo os campos `dataUltimoCertificado` e `dataValidade` editáveis pelo usuário.
- **RF-007**: Ao pré-preencher datas (`dataUltimoCertificado` e `dataValidade`) a partir de `YYYY-MM-DD`, o sistema DEVE usar `parseDataIsoLocal` (sem drift `UTC-3`).
- **RF-008**: Após receber `200 OK` de `PUT /api/v1/equipamentos/{id}`, o sistema DEVE exibir toast `"Equipamento atualizado com sucesso!"` e redirecionar automaticamente para `/equipamentos`.
- **RF-009**: O modo cadastro (`/equipamentos/novo`) DEVE continuar funcionando sem nenhuma regressão.
- **RF-010**: A implementação DEVE cumprir integralmente `.specify/memory/constitution.md` (`v1.2.0`): Mobile First, tabs mobile, sem `any`, RxJS seguro, `ReactiveFormsModule`, `catchError` e testes unitários.

---

## 4. Entidades e Dados Envolvidos

- **Busca por ID (`GET /api/v1/equipamentos/{id}`) → `EquipamentoDTO`**:
  - `id: number`, `nome`, `numeroSerie`, `dataValidade`, `dataUltimoCertificado`, `certificado` (`remoteFileName`), `certificadoUrl`, `responsavelId`, `responsavelNome`.
- **Payload de Atualização (`PUT /api/v1/equipamentos/{id}`) → `CadastrarEquipamentoDTO`**:
  - `nome`, `numeroSerie`, `responsavelId`, `dataUltimoCertificado`, `dataValidade`, `certificado` (`remoteFileName` ou `null`, **nunca** `certificadoUrl`).

*(Contratos detalhados em [contracts/equipamentos-editar-api.md](./contracts/equipamentos-editar-api.md).)*

---

## 5. Requisitos de Interface e Experiência (UI/UX)

- **Cabeçalho da Página**: em modo edição, exibir `"Atualizar Equipamento"` com ícone `pi pi-pencil` e subtítulo explicativo, mantendo botão `"Listar Equipamentos"`.
- **Bloco de Certificado (`<app-upload-pdf>`)**:
  - Quando houver certificado salvo: exibir nome do arquivo atual e botões responsivos com `pTooltip`: **Visualizar PDF** (`help`, `pi pi-file-pdf`), **Substituir PDF** (`secondary`, `pi pi-refresh`) e **Remover certificado** (`danger`, `pi pi-trash`, `[rounded]="true" [outlined]="true"`).
  - Quando o certificado salvo for removido: exibir indicação clara de que o certificado atual será removido ao salvar, permitindo anexar novo PDF antes de confirmar.
- **Rodapé de Ação**: botão secundário `"Voltar"` (`/equipamentos`) e botão primário `"Atualizar Equipamento"` (com feedback `"Enviando certificado..."` / `"Atualizando equipamento..."`).
- **Mobile First**: botões e layout empilhados confortavelmente em viewports móveis sem scroll horizontal e respeitando a barra inferior de tabs.

---

## 6. Critérios de Sucesso *(mensuráveis)*

- **CS-001**: Acessar `/equipamentos/editar/:id` (inclusive após `F5`) carrega o equipamento via `GET /api/v1/equipamentos/{id}` e pré-preenche todos os campos sem drift de data `UTC-3`.
- **CS-002**: Edição mantendo certificado envia `PUT /api/v1/equipamentos/{id}` com o mesmo `remoteFileName` (nunca `certificadoUrl`) e **0** chamadas a `/api/v1/upload`.
- **CS-003**: Edição substituindo certificado executa Etapa A → Etapa B (S3 sem `Authorization`) → `PUT /api/v1/equipamentos/{id}` com o novo `remoteFileName`; falha no upload aborta o `PUT` e preserva o formulário.
- **CS-004**: Edição removendo certificado envia `PUT /api/v1/equipamentos/{id}` com `"certificado": null`, **0** chamadas a `/api/v1/upload` e mantém as datas editáveis.
- **CS-005**: Usuário consegue visualizar o certificado atual em nova aba diretamente da tela de edição quando `certificadoUrl` existir.
- **CS-006**: Modo cadastro (`/equipamentos/novo`) mantém 100% de compatibilidade sem regressão e toda a entrega cumpre `.specify/memory/constitution.md` (`v1.2.0`).

---

## 7. Decisões Registradas (`/speckit.clarify` — 2026-11-27)

1. **Busca por ID**: utilizar `GET /api/v1/equipamentos/{id}` (`id: number`) para carregar os dados completos do equipamento na edição (suportando `F5` e link direto).
2. **Visualização do certificado atual**: **Sim** — incluir ação para abrir `certificadoUrl` em nova aba (`noopener,noreferrer`) diretamente no `<app-upload-pdf>` na tela de edição.
3. **Datas ao remover certificado**: manter `dataUltimoCertificado` e `dataValidade` apenas editáveis pelo usuário (não limpar automaticamente ao remover o PDF).
