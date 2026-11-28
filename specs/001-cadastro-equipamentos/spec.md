# Especificação de Feature: Módulo de Gestão de Equipamentos — Cadastro de Equipamentos

**Branch da Feature**: `001-cadastro-equipamentos`  
**Criado em**: `2026-11-26`  
**Atualizado em**: `2026-11-26`  
**Status**: Esclarecida (Pronta para `/speckit.plan`)  
**Entrada original**: Novo módulo de gestão de equipamentos como item separado no menu (CRUD completo: cadastrar, atualizar, listar com paginação), com foco inicial no **cadastro de equipamentos** incluindo fluxo de upload de certificado PDF em 2 etapas.

---

## 1. Resumo e Objetivo

- **Problema / Necessidade**: O Gestor de Obras precisa controlar equipamentos técnicos utilizados em campo (como torquímetros e instrumentos calibráveis), mantendo registro de identificação, número de série, encarregado responsável e, quando houver, dados de certificação/validade e o respectivo certificado em PDF, de forma acessível tanto no desktop quanto em dispositivos móveis.
- **Escopo desta Especificação (Entrega 1)**:
  - Criação do novo módulo **Gestão de Equipamentos** com item dedicado e separado no menu principal da aplicação (e integração à navegação por tabs na versão mobile).
  - Tela e fluxo completo de **Cadastro de Equipamento**, incluindo seleção de encarregado responsável, datas opcionais de certificação/validade e **upload opcional de certificado PDF em 2 etapas** (obtenção de URL pré-assinada + envio direto do binário ao S3 antes de persistir o equipamento).
  - Rota de destino da **listagem de equipamentos** disponível no módulo para receber o redirecionamento pós-cadastro sem erro de rota (`404`/NotFound).
- **Público-alvo / Perfis (Roles)**:
  - Usuários autenticados que possuam a permissão **`ROLE_GERENCIAR_EQUIPAMENTO`**.
- **Fora de Escopo desta Entrega (próximas iterações do módulo)**:
  - Implementação completa da listagem paginada de equipamentos com filtros, ordenação e ações de tabela (planejada para a próxima especificação do módulo; nesta entrega garante-se apenas a rota de destino para redirecionamento).
  - Edição/atualização (`PUT /api/v1/equipamentos/{id}`) e visualização/download de certificado de equipamentos já cadastrados.
  - Exclusão ou inativação de equipamentos.
  - Alertas automáticos ou notificações de vencimento de certificado.

---

## 2. Histórias de Usuário e Cenários *(obrigatório)*

### História de Usuário 1 — Acessar o módulo e cadastrar equipamento com ou sem certificado PDF (Prioridade: P1) 🎯 MVP

Como **usuário com permissão `ROLE_GERENCIAR_EQUIPAMENTO`**, quero **acessar o módulo de Equipamentos em um item dedicado no menu e cadastrar um novo equipamento informando os dados obrigatórios e, opcionalmente, o certificado em PDF e suas datas** para **manter o controle de responsabilidade e calibração dos equipamentos da obra**.

**Por que esta prioridade**: Entrega o valor central desta especificação — habilitar o módulo no menu e permitir o registro de equipamentos com ou sem anexo de certificado.

**Teste Independente**: Acessar o novo item de Equipamentos no menu (desktop e tab mobile), cadastrar um equipamento apenas com os campos obrigatórios (`nome`, `numeroSerie`, `responsavelId`) e cadastrar outro equipamento também com datas e arquivo `.pdf` válido (≤ 5 MB), confirmando `201 Created`, toast de sucesso e redirecionamento para a tela de listagem de equipamentos.

**Cenários de Aceite**:

1. **Dado** que o usuário possui `ROLE_GERENCIAR_EQUIPAMENTO`, **Quando** visualiza o menu principal (ou a navegação por tabs no mobile), **Então** deve ver o item separado de **Equipamentos** com acesso ao **Cadastro de Equipamento**.
2. **Dado** que o usuário **não** possui `ROLE_GERENCIAR_EQUIPAMENTO`, **Quando** visualiza o menu principal (ou tenta acessar a rota diretamente), **Então** o item de menu não deve ser exibido e o acesso à tela de cadastro não deve ser permitido.
3. **Dado** que o usuário preencheu os campos obrigatórios (`nome`, `numeroSerie` e selecionou um encarregado em `responsavelId`) e **não** anexou certificado PDF, **Quando** clicar em **Salvar**, **Então** o sistema deve enviar diretamente `POST /api/v1/equipamentos` (sem chamar `/api/v1/upload`), exibir mensagem de sucesso em pt-BR ao receber `201 Created` e redirecionar para a tela de listagem de equipamentos.
4. **Dado** que o usuário preencheu os campos obrigatórios, informou `dataUltimoCertificado` e `dataValidade` e anexou um arquivo `.pdf` válido (≤ 5 MB), **Quando** clicar em **Salvar**, **Então** o sistema deve:
   1. Solicitar a URL pré-assinada em `POST /api/v1/upload` informando `originalFileName` e `contentLength`;
   2. Enviar o binário do PDF diretamente para a URL pré-assinada (`PUT`, `Content-Type: application/pdf`, sem cabeçalho `Authorization`);
   3. Somente após o upload retornar `200 OK`, enviar `POST /api/v1/equipamentos` com o `remoteFileName` retornado no campo `certificado`;
   4. Exibir mensagem de confirmação em pt-BR ao receber `201 Created` e redirecionar para a tela de listagem de equipamentos.
5. **Dado** que o usuário deixou algum campo obrigatório (`nome`, `numeroSerie` ou `responsavelId`) em branco, **Quando** tentar salvar o cadastro, **Então** o sistema não deve iniciar o upload nem enviar a requisição de cadastro, destacando os campos inválidos com mensagens claras em pt-BR.

---

### História de Usuário 2 — Validação e controle do anexo opcional de certificado PDF (Prioridade: P1)

Como **usuário cadastrando um equipamento**, quero **receber validação imediata ao selecionar um arquivo PDF (até 5 MB) e feedback claro durante o envio** para **evitar envio de arquivos incompatíveis e saber exatamente o andamento ou motivo de falha no upload**.

**Por que esta prioridade**: O fluxo de upload em 2 etapas possui regras estritas (apenas PDF, limite de 5 MB, ausência de `Authorization` no S3) e pontos de falha independentes da API de equipamentos.

**Teste Independente**: Selecionar um arquivo não-PDF ou maior que 5 MB, substituir/remover o PDF selecionado antes de salvar e simular falha na etapa de upload para confirmar que `POST /api/v1/equipamentos` não é chamado indevidamente e os dados do formulário são preservados.

**Cenários de Aceite**:

1. **Dado** que o usuário interage com o seletor de certificado, **Quando** abre o seletor de arquivos, **Então** apenas arquivos PDF (`application/pdf`, `.pdf`) devem ser aceitos.
2. **Dado** que o usuário seleciona um arquivo com extensão/MIME diferente de PDF, vazio (0 bytes) ou maior que **5 MB** (`5.242.880` bytes), **Quando** o arquivo é escolhido, **Então** o sistema deve rejeitá-lo imediatamente e exibir mensagem clara em pt-BR informando o motivo.
3. **Dado** que o usuário já selecionou um PDF válido, **Quando** visualiza o campo de certificado antes de salvar, **Então** deve ver o nome e o tamanho formatado do arquivo selecionado e ter opção para **remover** (voltando ao estado sem anexo) ou **substituir** o arquivo.
4. **Dado** que ocorre erro na Etapa A (`POST /api/v1/upload`) ou na Etapa B (`PUT` para o S3), **Quando** o usuário aciona salvar, **Então** o sistema deve abortar o `POST /api/v1/equipamentos`, exibir mensagem de erro clara em pt-BR e manter todos os dados preenchidos no formulário para nova tentativa.
5. **Dado** que o upload ou o cadastro está em andamento, **Quando** as requisições estão sendo processadas, **Então** o botão de salvar deve ficar desabilitado com indicador visual de carregamento para impedir envios duplicados.

---

### História de Usuário 3 — Experiência Mobile First e seleção assistida de encarregado responsável (Prioridade: P2)

Como **usuário operando em celular ou tablet em campo**, quero **preencher o cadastro de equipamento confortavelmente no mobile com busca fácil de encarregado e navegação por tabs** para **registrar equipamentos diretamente da obra sem dificuldade**.

**Por que esta prioridade**: Alinha a tela às diretrizes Mobile First e de navegação por tabs da constituição do projeto (`1.2.0`), garantindo usabilidade real no cenário de obra.

**Teste Independente**: Abrir a tela em viewport mobile (ex.: 375px), navegar até Equipamentos pela barra de tabs mobile, filtrar/selecionar um encarregado, preencher os campos e salvar sem scroll horizontal e sem sobreposição do rodapé pela barra de tabs.

**Cenários de Aceite**:

1. **Dado** que o usuário acessa o sistema em viewport mobile, **Quando** navega para o módulo de Equipamentos, **Então** o acesso ocorre por meio da navegação por tabs mobile, e o formulário ocupa largura total em coluna única com espaçamento inferior seguro (sem que a barra de tabs cubra os botões de ação).
2. **Dado** que o usuário abre o campo de **Responsável**, **Quando** visualiza ou digita parte do nome, **Então** o seletor lista **apenas os usuários encarregados**, permite filtragem por nome e armazena o UUID correspondente em `responsavelId`.

---

### Casos de Borda (Edge Cases)

- **Falha no carregamento de encarregados**: Se a busca da lista de encarregados falhar ou retornar vazia, o sistema deve informar o usuário em pt-BR e permitir nova tentativa sem travar a tela.
- **Datas incoerentes (quando ambas informadas)**: Como `dataUltimoCertificado` e `dataValidade` são opcionais, se ambas forem preenchidas e `dataValidade` for anterior a `dataUltimoCertificado`, o formulário deve alertar e impedir o envio até correção.
- **Expiração da URL pré-assinada (`expiresAt`)**: Como o upload ocorre no momento de salvar (Etapa A → Etapa B → Cadastro), reduz-se o risco de expiração; caso o S3 retorne erro de URL expirada/inválida (`403`/`400`), o sistema deve permitir reexecutar o fluxo completo desde a Etapa A ao clicar em salvar novamente.
- **Erro de negócio no `POST /api/v1/equipamentos`** (ex.: `400` validação, `409` número de série duplicado, `401`/`403` sessão/permissão, `500` erro interno): Deve exibir a mensagem tratada em pt-BR sem perder os dados digitados no formulário.
- **Arquivo vazio (0 bytes), não-PDF ou > 5 MB**: Deve ser barrado na validação local antes de chamar `/api/v1/upload`.
- **Submissão dupla**: Cliques repetidos em "Salvar" durante o upload/cadastro devem ser ignorados enquanto o envio estiver em progresso.

---

## 3. Requisitos Funcionais *(obrigatório)*

- **RF-001**: O sistema DEVE disponibilizar um novo módulo dedicado de **Gestão de Equipamentos** acessível como item separado no menu principal (desktop) e integrado à navegação por tabs (mobile), visível e acessível apenas para usuários com a permissão **`ROLE_GERENCIAR_EQUIPAMENTO`**.
- **RF-002**: O sistema DEVE disponibilizar um formulário de cadastro de equipamento contendo os campos:
  - **Nome do equipamento** (`nome`, texto — **obrigatório**);
  - **Número de série** (`numeroSerie`, texto — **obrigatório**);
  - **Responsável** (`responsavelId`, seleção de encarregado — **obrigatório**);
  - **Data do último certificado** (`dataUltimoCertificado`, data formatada como `YYYY-MM-DD` no envio — **opcional**);
  - **Data de validade** (`dataValidade`, data formatada como `YYYY-MM-DD` no envio — **opcional**);
  - **Certificado em PDF** (`certificado`, arquivo `.pdf` enviado via fluxo em 2 etapas — **opcional**).
- **RF-003**: O sistema DEVE validar obrigatoriedade de `nome`, `numeroSerie` e `responsavelId` (além da coerência de `dataValidade >= dataUltimoCertificado` quando ambas forem informadas) antes de iniciar o envio do arquivo ou do cadastro.
- **RF-004**: O campo **Responsável** DEVE carregar e apresentar lista filtrável contendo **apenas usuários encarregados** (`GET /api/v1/usuarios/encarregado`) e enviar o UUID correspondente em `responsavelId`.
- **RF-005**: O seletor de arquivo de certificado DEVE aceitar apenas arquivos PDF (`accept="application/pdf,.pdf"`), rejeitando arquivos com tipo/extensão inválidos, tamanho `0` ou tamanho superior a **5 MB** (`5.242.880` bytes) antes do upload.
- **RF-006**: Quando um certificado PDF for anexado, ao salvar o sistema DEVE executar o upload em 2 etapas antes do cadastro:
  1. `POST /api/v1/upload` enviando `{ originalFileName, contentLength }`;
  2. `PUT <uploadSignedUrl>` enviando o binário `File` com header `Content-Type: application/pdf` e **sem** header `Authorization`.
- **RF-007**: Quando houver certificado anexado, somente após receber resposta de sucesso (`200 OK`) do S3 o sistema DEVE enviar `POST /api/v1/equipamentos` com o `remoteFileName` retornado na Etapa A no campo `certificado`. Quando nenhum certificado for anexado, o sistema DEVE enviar `POST /api/v1/equipamentos` diretamente, omitindo ou enviando `null` nos campos opcionais não preenchidos (conforme contrato da API).
- **RF-008**: O sistema DEVE exibir feedback claro em pt-BR para estados de carregamento, sucesso (`201 Created`) e erro (diferenciando falha no upload de falha no salvamento do equipamento).
- **RF-009**: Após o cadastro bem-sucedido (`201 Created`), o sistema DEVE exibir confirmação de sucesso e **redirecionar automaticamente para a tela de listagem de equipamentos** do módulo.
- **RF-010**: O componente de upload de certificado PDF DEVE ser projetado como **componente reutilizável** em `shared/`, preparado para ser reaproveitado na futura tela de edição/atualização de equipamentos (conforme princípio de componentização da constituição).
- **RF-011**: O sistema DEVE impedir envios duplicados durante o processamento do upload e do cadastro, desabilitando a ação primária e sinalizando progresso ao usuário.
- **RF-012**: A interface DEVE ser totalmente responsiva com abordagem **Mobile First**, sem scroll horizontal indesejado e compatível com a navegação por tabs na versão mobile.

---

## 4. Entidades e Dados Envolvidos

- **Equipamento (Cadastro / `EquipamentoDTO`)**:
  - `id` *(retornado na resposta `201 Created`, quando aplicável)*
  - `nome`: texto **(obrigatório)** — nome descritivo do equipamento (ex.: `"Torquímetro Digital 200Nm"`)
  - `numeroSerie`: texto **(obrigatório)** — identificador serial (ex.: `"TRQ-2026-0001"`)
  - `responsavelId`: UUID **(obrigatório)** — identificador do encarregado responsável pelo equipamento
  - `dataUltimoCertificado`: data `YYYY-MM-DD` **(opcional)** — data da última calibração/certificação (ex.: `"2026-11-26"`)
  - `dataValidade`: data `YYYY-MM-DD` **(opcional)** — data de vencimento do certificado (ex.: `"2027-11-26"`)
  - `certificado`: texto **(opcional)** — nome remoto (`remoteFileName`) do PDF armazenado no S3 (ex.: `"550e8400-e29b-41d4-a716-446655440000.pdf"`)
- **Solicitação e Resposta de Upload (`UploadRequestDTO` / `UploadResponseDTO`)**:
  - Entrada: `originalFileName` (texto), `contentLength` (inteiro em bytes, máximo `5.242.880`)
  - Saída: `uploadSignedUrl` (URL pré-assinada S3), `remoteFileName` (nome remoto `.pdf`), `contentLength`, `contentType`, `expiresAt`
- **Responsável (`UsuarioDTO` — Encarregados)**:
  - `id` (UUID), `nome`, `cargo`, `ativo`
- **Permissão (`Role`)**:
  - `ROLE_GERENCIAR_EQUIPAMENTO`

*(Detalhes dos payloads e endpoints estão documentados em [contracts/equipamentos-api.md](./contracts/equipamentos-api.md).)*

---

## 5. Requisitos de Interface e Experiência (UI/UX)

- **Navegação / Rota**:
  - Item separado no menu lateral Sakai: **Equipamentos** (visível apenas para `ROLE_GERENCIAR_EQUIPAMENTO`), contendo **Cadastrar Equipamento** e **Listar Equipamentos**.
  - Na versão mobile, acesso integrado à **navegação por tabs** conforme `.specify/memory/constitution.md` (respeitando `ROLE_GERENCIAR_EQUIPAMENTO`).
- **Padrões Visuais (Sakai + PrimeNG 17 + PrimeFlex — Mobile First)**:
  - **Cabeçalho da página**: padrão unificado (ou componente `header-pagina`) com ícone temático PrimeIcons, título `"Cadastrar Equipamento"` e subtítulo explicativo.
  - **Formulário Mobile First**: campos em coluna única no mobile (`col-12`), expandindo progressivamente em telas médias/grandes (`md:col-6`), utilizando componentes PrimeNG (`inputText`, `p-calendar` em formato pt-BR `dd/mm/yy`, `p-dropdown` com filtro para encarregado responsável e componente reutilizável de upload de PDF).
  - **Indicação visual de obrigatoriedade**: destacar claramente os campos obrigatórios (`Nome`, `Número de Série`, `Responsável`) e identificar a seção/campos de certificado como opcionais.
  - **Bloco de Certificado PDF (Opcional)**: área clara para selecionar arquivo `.pdf` (até 5 MB), exibição de nome e tamanho do arquivo selecionado, ação de remoção/substituição e feedback visual de erro/envio.
  - **Rodapé de ações**: padrão responsivo da constituição (`Voltar` secundário à esquerda, `Salvar Equipamento` primário à direita, empilhados de forma ergonômica no mobile com `flex-column-reverse sm:flex-row`).
- **Idioma e Formatação**: 100% em **Português (pt-BR)**, datas exibidas no padrão brasileiro (`dd/mm/aaaa`) e convertidas para `YYYY-MM-DD` no payload.

---

## 6. Critérios de Sucesso *(mensuráveis)*

- **CS-001**: Usuário com `ROLE_GERENCIAR_EQUIPAMENTO` consegue localizar o novo módulo **Equipamentos** no menu (desktop e tabs mobile), cadastrar equipamentos com e sem certificado PDF recebendo `201 Created` e ser redirecionado à listagem de equipamentos sem erros no console.
- **CS-002**: Usuários sem `ROLE_GERENCIAR_EQUIPAMENTO` não visualizam o item no menu/tabs nem acessam a rota de cadastro.
- **CS-003**: 100% das tentativas de upload de PDF (≤ 5 MB) para o S3 ocorrem via `PUT <uploadSignedUrl>` com `Content-Type: application/pdf` e **sem** envio de header `Authorization`.
- **CS-004**: Falhas na Etapa A (`/api/v1/upload`) ou na Etapa B (`PUT` S3) impedem em 100% dos casos o disparo de `POST /api/v1/equipamentos` e preservam os dados preenchidos no formulário.
- **CS-005**: O formulário é utilizável em viewport mobile (`360px`–`430px`) sem scroll horizontal e sem sobreposição de elementos pela navegação por tabs.
- **CS-006**: A implementação cumpre integralmente `.specify/memory/constitution.md` (componente de upload reutilizável em `shared/`, sem `any`, `ReactiveFormsModule`, RxJS seguro, `catchError`, build e testes unitários passando em `ChromeHeadlessCI`).

---

## 7. Decisões Registradas (`/speckit.clarify` — 2026-11-26)

1. **Permissão**: utilizar `ROLE_GERENCIAR_EQUIPAMENTO` no controle de menu/tabs e acesso ao módulo.
2. **Responsável**: listar **apenas encarregados** (`GET /api/v1/usuarios/encarregado`).
3. **Obrigatoriedade**: obrigatórios apenas `nome`, `numeroSerie` e `responsavelId`; todo o conjunto de certificado (anexo PDF `certificado`, `dataUltimoCertificado` e `dataValidade`) é opcional.
4. **Limite de arquivo**: máximo de **5 MB** (`5.242.880` bytes) para o PDF do certificado.
5. **Pós-cadastro**: redirecionar automaticamente para a **tela de listagem de equipamentos** após `201 Created`.
