# Especificação de Feature: Módulo de Gestão de Equipamentos — Listagem Paginada

**Branch da Feature**: `002-listar-equipamentos`  
**Criado em**: `2026-11-27`  
**Atualizado em**: `2026-11-27`  
**Status**: Esclarecida (Pronta para `/speckit.plan`)  
**Entrada original**: Implementação da listagem paginada de equipamentos (`GET /api/v1/equipamentos`) com paginação server-side, busca textual, filtro por responsável, status visual de validade e ações por item (exibir/baixar certificado em nova aba, atualizar e excluir).

---

## 1. Resumo e Objetivo

- **Problema / Necessidade**: Após a entrega do cadastro de equipamentos (`001-cadastro-equipamentos`), a rota `/equipamentos` exibe apenas uma tela base informativa. Os gestores precisam consultar, buscar, filtrar por encarregado responsável, identificar visualmente o status de validade dos certificados e navegar paginadamente pelos equipamentos cadastrados, além de visualizar/baixar o certificado PDF, iniciar atualização e excluir registros tanto no desktop quanto em dispositivos móveis.
- **Escopo desta Especificação (Entrega 2)**:
  - Substituir o estado inicial da tela `/equipamentos` pela **listagem paginada server-side** consumindo `GET /api/v1/equipamentos` com padrão de **10 itens por página** e **sem ordenação forçada no front-end** (o backend define a ordenação padrão).
  - Filtros de consulta: busca textual (`search`) e filtro por encarregado responsável (`responsavelId`).
  - Exibição dos dados do equipamento (`nome`, `numeroSerie`, `responsavelNome`, `dataUltimoCertificado`, `dataValidade`) com **status visual da validade** (`Válido`, `A vencer`, `Vencido`, `Sem validade`).
  - Ações por equipamento em `.action-buttons-group`:
    1. **Certificado PDF**: exibir o certificado em anexo (`certificadoUrl`) abrindo em **nova aba** (com opção de visualização e download) quando houver anexo;
    2. **Atualizar**: direcionar para o fluxo de edição do equipamento (`/equipamentos/editar/:id`);
    3. **Excluir**: solicitar confirmação em diálogo pt-BR e remover o equipamento (`DELETE /api/v1/equipamentos/{id}`), atualizando a listagem.
  - Experiência **Mobile First** (layout responsivo sem scroll horizontal indesejado, integrado à navegação por tabs mobile) mantendo o CTA `"Novo Equipamento"` (`/equipamentos/novo`).
- **Público-alvo / Perfis (Roles)**:
  - Usuários autenticados com permissão **`ROLE_GERENCIAR_EQUIPAMENTO`** (mantendo a proteção já configurada em `EquipamentosRoutingModule`, menu lateral e tabs mobile).
- **Fora de Escopo desta Entrega (próxima iteração do módulo)**:
  - Implementação completa do formulário de atualização (`PUT /api/v1/equipamentos/{id}` — será especificada em `003-editar-equipamentos`; caso o usuário acione **Atualizar** antes da entrega de edição, a rota `/equipamentos/editar/:id` não deve cair em `/notfound`).
  - Ordenação clicável por colunas no front-end (delegada ao backend conforme decisão de refinamento).
  - Exportação da listagem em PDF/Excel.

---

## 2. Histórias de Usuário e Cenários *(obrigatório)*

### História de Usuário 1 — Visualizar equipamentos paginados com status visual de validade (Prioridade: P1) 🎯 MVP

Como **usuário com permissão `ROLE_GERENCIAR_EQUIPAMENTO`**, quero **visualizar a listagem paginada de equipamentos (10 por página) com destaque visual da validade do certificado ao acessar `/equipamentos`** para **acompanhar rapidamente todos os equipamentos e identificar certificados vencidos ou próximos do vencimento**.

**Por que esta prioridade**: Entrega o núcleo funcional da listagem e conclui o fluxo pós-cadastro (que já redireciona para `/equipamentos`).

**Teste Independente**: Acessar `/equipamentos` com usuário autorizado, validar chamada `GET /api/v1/equipamentos?pagina=0&porPagina=10` (sem `ordenacao`/`direcao`), conferir exibição de `nome`, `numeroSerie`, `responsavelNome`, `dataUltimoCertificado`, `dataValidade`, badge de status de validade (`Válido`, `A vencer`, `Vencido`, `Sem validade`) e troca de página no servidor.

**Cenários de Aceite**:

1. **Dado** que o usuário autorizado acessa `/equipamentos`, **Quando** a tela é carregada, **Então** o sistema deve consultar `GET /api/v1/equipamentos?pagina=0&porPagina=10` (sem enviar `ordenacao`/`direcao`) e exibir os itens retornados com o `total` de registros e controles de paginação.
2. **Dado** que existem mais registros do que `porPagina`, **Quando** o usuário avança de página ou altera a quantidade de itens por página (`10`, `25`, `50`), **Então** o sistema deve disparar nova consulta server-side atualizando `pagina` e `porPagina` mantendo os filtros ativos.
3. **Dado** que um equipamento possui `dataValidade`, **Quando** a listagem é renderizada, **Então** deve exibir um status visual claro (`<p-tag>`):
   - **Vencido** (`danger`) quando `dataValidade < hoje`;
   - **A vencer** (`warning`) quando `hoje <= dataValidade <= hoje + 30 dias`;
   - **Válido** (`success`) quando `dataValidade > hoje + 30 dias`;
   - **Sem validade** (`secondary`) quando `dataValidade` não estiver informada.
4. **Dado** que o usuário deseja cadastrar um novo item, **Quando** clica em `"Novo Equipamento"` no cabeçalho, **Então** navega para `/equipamentos/novo`.

---

### História de Usuário 2 — Buscar por texto e filtrar por encarregado responsável (Prioridade: P1)

Como **usuário gerenciando equipamentos**, quero **pesquisar equipamentos por texto e filtrar por encarregado responsável** para **localizar rapidamente qualquer equipamento ou consultar todos os equipamentos sob responsabilidade de um encarregado**.

**Por que esta prioridade**: O endpoint fornece `search` e `responsavelId`, essenciais para operação prática da listagem paginada.

**Teste Independente**: Digitar um termo na busca (ex.: `"torquimetro"`), selecionar um encarregado no filtro de responsável e acionar limpar filtros, validando os query params enviados e o reset para `pagina=0`.

**Cenários de Aceite**:

1. **Dado** que o usuário digita um termo no campo de busca (`search`), **Quando** aciona a busca (ou após debounce), **Então** o sistema deve consultar `GET /api/v1/equipamentos` enviando `search=<termo>` e reiniciando `pagina=0`.
2. **Dado** que o usuário seleciona um encarregado no filtro **Responsável**, **Quando** o filtro é aplicado, **Então** o sistema deve enviar `responsavelId=<uuid>` reiniciando `pagina=0` e combinando com `search` quando preenchido.
3. **Dado** que existem filtros ativos, **Quando** o usuário aciona **Limpar**, **Então** os filtros `search` e `responsavelId` são removidos e a listagem retorna à página `0`.

---

### História de Usuário 3 — Ações por equipamento (Certificado em nova aba, Atualizar e Excluir) e experiência Mobile First (Prioridade: P1)

Como **usuário em escritório ou em campo no celular**, quero **visualizar/baixar o certificado PDF em nova aba, acessar a atualização e excluir equipamentos com confirmação, tudo de forma confortável no mobile** para **operar o ciclo de gestão de equipamentos diretamente da listagem**.

**Por que esta prioridade**: Completa as ações solicitadas pelo usuário e respeita os padrões Sakai/PrimeNG e Mobile First da Constituição (`v1.2.0`).

**Teste Independente**: Acionar o botão de certificado (verificando abertura em nova aba + opção de download), acionar **Atualizar**, acionar **Excluir** (confirmando e cancelando o diálogo) e validar layout em viewport mobile (`375px`) sem scroll horizontal e sem sobreposição da barra de tabs.

**Cenários de Aceite**:

1. **Dado** que um equipamento possui `certificadoUrl`, **Quando** o usuário clica na ação de **Visualizar/Baixar Certificado**, **Então** o PDF é aberto em uma **nova aba** segura (`noopener,noreferrer`) permitindo visualização e download; além disso, o usuário pode acionar o download do anexo diretamente quando desejado.
2. **Dado** que um equipamento **não** possui `certificadoUrl`, **Quando** o item é exibido, **Então** a ação de certificado não é habilitada (ou fica oculta/desabilitada com tooltip `"Sem certificado anexado"`).
3. **Dado** que o usuário clica na ação **Atualizar** (`info`) em um equipamento, **Quando** o clique é acionado, **Então** o sistema navega para `/equipamentos/editar/:id`.
4. **Dado** que o usuário clica na ação **Excluir** (`danger`) em um equipamento, **Quando** o clique é acionado, **Então** o sistema exibe diálogo de confirmação em pt-BR citando o nome/número de série do equipamento; se o usuário confirmar, chama `DELETE /api/v1/equipamentos/{id}`, exibe toast de sucesso e recarrega a listagem (recuando uma página se o último item da página atual for excluído). Se cancelar, nenhuma requisição é disparada.
5. **Dado** que o usuário acessa `/equipamentos` em viewport mobile (`360px`–`430px`), **Quando** visualiza filtros, lista de equipamentos, ações e paginador, **Então** não há scroll horizontal indesejado e o conteúdo mantém espaçamento inferior seguro acima da barra de tabs mobile.

---

### Casos de Borda (Edge Cases)

- **Lista vazia (sem registros cadastrados)**: Exibir estado vazio amigável em pt-BR com botão para cadastrar o primeiro equipamento.
- **Lista vazia com filtros ativos**: Exibir `"Nenhum equipamento encontrado para os filtros informados"` com botão para limpar filtros.
- **Exclusão do último item de uma página > 0**: Se o usuário excluir o único registro exibido na página `N` (`N > 0`), recuar automaticamente para `pagina = N - 1` ao recarregar.
- **Falha na API (`GET /api/v1/equipamentos` ou `DELETE /api/v1/equipamentos/{id}`)**: Exibir feedback claro em pt-BR e, em falha de carregamento da listagem, oferecer botão `"Tentar novamente"` sem travar o estado de carregamento.
- **Falha ao carregar encarregados do filtro**: A listagem principal deve continuar funcionando normalmente mesmo que `GET /api/v1/usuarios/encarregado` falhe.
- **Parâmetros vazios**: `search` vazio/espaços e `responsavelId` nulo não devem ser enviados na query string; `ordenacao` e `direcao` não são enviados por padrão.
- **Alinhamento do `EquipamentoDTO`**: O retorno real da API traz `id: number`, `responsavelNome` e `certificadoUrl`; atualizar a interface em `core/model.ts` mantendo compatibilidade com o cadastro (`001-cadastro-equipamentos`).

---

## 3. Requisitos Funcionais *(obrigatório)*

- **RF-001**: O sistema DEVE exibir a listagem paginada server-side de equipamentos na rota `/equipamentos`, acessível apenas a usuários com **`ROLE_GERENCIAR_EQUIPAMENTO`**.
- **RF-002**: O sistema DEVE consumir `GET /api/v1/equipamentos` enviando `pagina` (base 0) e `porPagina` (padrão `10`), além de `search` e `responsavelId` somente quando preenchidos, **sem enviar `ordenacao` nem `direcao`** por padrão (deixando a ordenação sob responsabilidade do backend).
- **RF-003**: O sistema DEVE exibir para cada equipamento: **Nome** (`nome`), **Número de Série** (`numeroSerie`), **Responsável** (`responsavelNome`), **Último Certificado** (`dataUltimoCertificado` em `dd/MM/yyyy` ou `-`), **Validade** (`dataValidade` em `dd/MM/yyyy` ou `-`) e **Status Visual da Validade** (`Válido`, `A vencer`, `Vencido`, `Sem validade`).
- **RF-004**: O sistema DEVE fornecer barra de filtros Mobile First contendo campo de busca textual (`search`), dropdown filtrável de encarregados (`responsavelId` carregado via `GET /api/v1/usuarios/encarregado`) e botão **Limpar filtros**.
- **RF-005**: Alterar qualquer filtro (`search` ou `responsavelId`) DEVE resetar a paginação para `pagina = 0`.
- **RF-006**: O sistema DEVE suportar paginação server-side com padrão de **10 itens por página** (opções `[10, 25, 50]`), exibindo o total de registros (`total`).
- **RF-007**: O sistema DEVE disponibilizar em cada equipamento um grupo `.action-buttons-group` com botões circulares (`[rounded]="true" [text]="true"`) e `pTooltip="..." tooltipPosition="top"`:
  - **Certificado PDF** (`severity="help"`): quando `certificadoUrl` existir, abrir o PDF em **nova aba** (`noopener,noreferrer`) para visualização com opção de download (e disponibilizar download direto quando aplicável);
  - **Atualizar** (`severity="info"`): navegar para `/equipamentos/editar/:id`;
  - **Excluir** (`severity="danger"`): abrir diálogo de confirmação em pt-BR e, confirmado, chamar `DELETE /api/v1/equipamentos/{id}`, exibir toast de sucesso e recarregar a listagem.
- **RF-008**: A lógica/exibição do **Status Visual de Validade** DEVE ser extraída para um **componente reutilizável** em `shared/` (conforme princípio de componentização da Constituição v1.2.0), permitindo reuso em listagens, detalhes e relatórios futuros.
- **RF-009**: A interface DEVE seguir abordagem **Mobile First** (PrimeNG `<p-table>` responsivo/cards no mobile sem scroll horizontal), respeitando a barra inferior de tabs mobile e os padrões visuais Sakai/PrimeNG.
- **RF-010**: Datas recebidas no formato ISO `YYYY-MM-DD` DEVEM ser formatadas em `dd/MM/yyyy` sem deslocamento de fuso horário local (`UTC-3`).

---

## 4. Entidades e Dados Envolvidos

- **Filtro de Equipamentos (`EquipamentoFiltroDTO`)**:
  - `pagina`: `number` (padrão `0`)
  - `porPagina`: `number` (padrão `10`)
  - `search?`: `string`
  - `responsavelId?`: `string` (UUID do encarregado)
  - `ordenacao?`: `string` *(opcional — não enviado por padrão)*
  - `direcao?`: `'ASC' | 'DESC'` *(opcional — não enviado por padrão)*
- **Resposta Paginada Genérica (`Pagination<T>`)**:
  - `currentPage`: `number`
  - `perPage`: `number`
  - `total`: `number`
  - `itens`: `T[]`
- **Equipamento (`EquipamentoDTO` — contrato atualizado)**:
  - `id`: `number`
  - `nome`: `string`
  - `numeroSerie`: `string`
  - `dataValidade?`: `string | null` (`YYYY-MM-DD`)
  - `dataUltimoCertificado?`: `string | null` (`YYYY-MM-DD`)
  - `certificado?`: `string | null`
  - `certificadoUrl?`: `string | null`
  - `responsavelId`: `string`
  - `responsavelNome?`: `string`
- **Status de Validade (`StatusValidadeCertificado`)**:
  - `'VALIDO' | 'A_VENCER' | 'VENCIDO' | 'SEM_VALIDADE'`

*(Contratos detalhados em [contracts/equipamentos-listar-api.md](./contracts/equipamentos-listar-api.md).)*

---

## 5. Requisitos de Interface e Experiência (UI/UX)

- **Navegação / Rota**: `/equipamentos` (menu lateral **Equipamentos → Listar Equipamentos** e tab mobile **Equipamentos**).
- **Cabeçalho da Página**: padrão unificado Sakai (`Equipamentos`, ícone `pi pi-wrench`, subtítulo explicativo e botão primário `"Novo Equipamento"` → `/equipamentos/novo`).
- **Filtros (Mobile First)**: grid `col-12` no mobile evoluindo para `md:col-5` (busca), `md:col-4` (encarregado responsável), `md:col-3` (botões Buscar/Limpar).
- **Listagem**: `<p-table>` lazy-loaded (`[lazy]="true"`, `[paginator]="true"`, `[rows]="10"`, `[rowsPerPageOptions]="[10, 25, 50]"`, `[totalRecords]="totalRegistros"`) com apresentação Mobile First (`responsiveLayout="stack"` com rótulos `.p-column-title` no mobile), badge reutilizável de validade (`<app-status-validade>`) e `.action-buttons-group` com severidades padronizadas (`help` Certificado, `info` Atualizar, `danger` Excluir) + `<p-confirmDialog>` para exclusão.
- **Idioma e Formatação**: 100% em **Português (pt-BR)**, datas exibidas como `dd/MM/yyyy` sem drift de fuso horário.

---

## 6. Critérios de Sucesso *(mensuráveis)*

- **CS-001**: Ao acessar `/equipamentos`, a listagem carrega paginadamente via `GET /api/v1/equipamentos?pagina=0&porPagina=10` (sem `ordenacao`/`direcao`), exibindo dados, `total` e status visual da validade.
- **CS-002**: Busca textual (`search`), filtro por encarregado (`responsavelId`) e paginação enviam exatamente os query params esperados e resetam `pagina=0` ao alterar filtros.
- **CS-003**: A ação de certificado abre `certificadoUrl` em nova aba (`noopener,noreferrer`) permitindo visualização e download; a ação **Atualizar** navega para `/equipamentos/editar/:id`; a ação **Excluir** solicita confirmação, executa `DELETE /api/v1/equipamentos/{id}` e atualiza a tabela.
- **CS-004**: A tela funciona em viewport mobile (`360px`–`430px`) sem scroll horizontal e sem sobreposição pela barra inferior de tabs.
- **CS-005**: A implementação cumpre integralmente `.specify/memory/constitution.md` (`v1.2.0`), com componente reutilizável de status de validade em `shared/`, sem `any`, `catchError`, RxJS seguro e testes unitários passando em `ChromeHeadlessCI`.

---

## 7. Decisões Registradas (`/speckit.clarify` — 2026-11-27)

1. **Paginação**: padrão de **10 itens por página** (opções `[10, 25, 50]`).
2. **Ordenação**: deixar **sem ordenação** no front-end (não enviar `ordenacao`/`direcao`; o backend define a ordenação padrão).
3. **Ações por item**: **Exibir/baixar certificado em anexo**, **Atualizar** (`/equipamentos/editar/:id`) e **Excluir** (`DELETE /api/v1/equipamentos/{id}` com confirmação).
4. **Abertura do certificado**: abrir `certificadoUrl` em uma **nova aba** (`noopener,noreferrer`) com visualização e opção de download.
5. **Status visual da validade**: exibir tag visual (`Válido`, `A vencer` em até 30 dias, `Vencido`, `Sem validade`) encapsulada em componente reutilizável em `shared/`.
