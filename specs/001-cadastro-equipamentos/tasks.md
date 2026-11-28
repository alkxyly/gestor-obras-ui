# Tarefas de Implementação: Módulo de Gestão de Equipamentos — Cadastro de Equipamentos

**Entrada**: Documentos de design em `specs/001-cadastro-equipamentos/`  
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [research.md](./research.md), [contracts/equipamentos-api.md](./contracts/equipamentos-api.md)

## Convenções
- **`[P]`**: Tarefa paralelizável (arquivos distintos, sem dependência direta de outra tarefa em aberto).
- **`[US#]`**: Mapeia a tarefa para a História de Usuário correspondente em [spec.md](./spec.md):
  - **`[US1]`**: Acessar o módulo e cadastrar equipamento com ou sem certificado PDF (P1 — MVP)
  - **`[US2]`**: Validação e controle do anexo opcional de certificado PDF (P1)
  - **`[US3]`**: Experiência Mobile First e navegação por tabs + seleção assistida de encarregado (P2)
- Todas as tarefas respeitam `.specify/memory/constitution.md` (`v1.2.0`).

---

## Fase 1: Preparação, Modelos Base e Utilitários (Setup)

- [x] **T001** Adicionar `Role.GERENCIAR_EQUIPAMENTO = 'ROLE_GERENCIAR_EQUIPAMENTO'` e as interfaces `CadastrarEquipamentoDTO` e `EquipamentoDTO` (sem uso de `any`) em `src/app/demo/components/core/model.ts`.
- [x] **T002** [P] Garantir acesso seguro `this.jwtPayload?.roles?.includes(role)` em `src/app/demo/components/auth/auth.service.ts` para evitar exceção quando o payload JWT não trouxer `roles`.
- [x] **T003** [P] Adicionar método puro `formatarDataIsoLocal(data: Date | string | null | undefined): string | null` com JSDoc em `src/app/demo/service/DateUtilService.ts` (formatando `YYYY-MM-DD` sem drift de fuso UTC).
- [x] **T004** [P] Criar testes unitários para `formatarDataIsoLocal` em `src/app/demo/service/DateUtilService.spec.ts` cobrindo objetos `Date` locais, strings ISO e valores nulos/indefinidos.

**Checkpoint**: Modelos de domínio, permissão e utilitário de data prontos.

---

## Fase 2: Fundação de Serviços e Componentes Reutilizáveis *(bloqueia histórias)*

- [x] **T005** Refinar `src/app/demo/service/upload.service.ts` para remover `any`, adicionar `catchError` em `obterUrlPreAssinada` e tipar `uploadFile(url: string, file: File, contentType?: string): Observable<Response>` garantindo header `Content-Type: application/pdf` (via parâmetro/fallback) e envio via `fetch` **sem** header `Authorization`.
- [x] **T006** [P] Criar testes unitários em `src/app/demo/service/upload.service.spec.ts` validando `POST /api/v1/upload` (`HttpTestingController`), `PUT <uploadSignedUrl>` via mock de `fetch` com `Content-Type: application/pdf` e ausência de `Authorization`, além de tratamento de erro.
- [x] **T007** [P] Criar `src/app/demo/service/equipamento.service.ts` com método tipado `cadastrar(dto: CadastrarEquipamentoDTO): Observable<EquipamentoDTO>` apontando para `POST ${environment.apiUrl}/api/v1/equipamentos`, com JSDoc e `catchError`.
- [x] **T008** [P] Criar testes unitários em `src/app/demo/service/equipamento.service.spec.ts` cobrindo envio de payload completo e payload mínimo (sem certificado), retorno `201 Created` (`EquipamentoDTO`) e propagação de erros HTTP (`400`/`409`/`500`).
- [x] **T009** [P] Criar componente reutilizável `UploadPdfComponent` em `src/app/demo/components/shared/upload-pdf/` (`upload-pdf.component.ts`, `.html`, `.scss`) utilizando `<input type="file" accept="application/pdf,.pdf" />`, validação de extensão/MIME PDF, rejeição de arquivo vazio (`0` bytes) e limite configurável padrão de **5 MB** (`5.242.880` bytes), exibição de nome/tamanho formatado em pt-BR, ações de substituir/remover e suporte a `@Input() existingFileName` para futura edição; registrar e exportar em `src/app/demo/components/shared/shared.module.ts` (importando `TooltipModule`).
- [x] **T010** [P] Criar testes unitários em `src/app/demo/components/shared/upload-pdf/upload-pdf.component.spec.ts` validando seleção de PDF válido ≤ 5 MB, rejeição de extensão/MIME inválido, arquivo vazio, arquivo > 5 MB, substituição e remoção de anexo.

**Checkpoint**: Fundação de serviços (`EquipamentoService`, `UploadService`) e componente reutilizável (`UploadPdfComponent`) testados e prontos.

---

## Fase 3: História de Usuário 1 — Acesso ao Módulo e Cadastro de Equipamento (Prioridade: P1) 🎯 MVP

**Objetivo**: Disponibilizar o módulo lazy-loaded de Equipamentos no menu (protegido por `ROLE_GERENCIAR_EQUIPAMENTO`), permitir cadastrar equipamento com ou sem certificado PDF e redirecionar para a listagem após `201 Created`.  
**Critério de Teste Independente**: Acessar `/equipamentos/novo` com usuário autorizado, cadastrar sem PDF (chamando direto `POST /api/v1/equipamentos`) e com PDF (Etapa A → Etapa B → `POST /api/v1/equipamentos`), confirmando toast de sucesso e navegação para `/equipamentos`.

- [x] **T011** [US1] Criar componente base destino de listagem em `src/app/demo/components/equipamentos/listar-equipamentos/` (`listar-equipamentos.component.ts`, `.html`, `.scss`) com Page Header Sakai (`"Equipamentos"`), estado informativo inicial e botão primário `"Novo Equipamento"` navegando para `/equipamentos/novo`.
- [x] **T012** [P] [US1] Criar teste unitário básico em `src/app/demo/components/equipamentos/listar-equipamentos/listar-equipamentos.component.spec.ts` verificando renderização do cabeçalho e ação para `/equipamentos/novo`.
- [x] **T013** [US1] Criar `src/app/demo/components/equipamentos/equipamentos-routing.module.ts` (`''` → `ListarEquipamentosComponent` e `'novo'` → `CadastrarEquipamentoComponent`, ambos com `canActivate: [AuthGuard]` e `data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }`) e `src/app/demo/components/equipamentos/equipamentos.module.ts` importando `CommonModule`, `ReactiveFormsModule`, `SharedModule` e módulos PrimeNG necessários (**sem** re-prover `MessageService`).
- [x] **T014** [US1] Registrar rota lazy-loaded `equipamentos` em `src/app/app-routing.module.ts` e adicionar seção dedicada `'Equipamentos'` (com subitens `'Cadastrar Equipamento'` → `/equipamentos/novo` e `'Listar Equipamentos'` → `/equipamentos`, visível apenas para `Role.GERENCIAR_EQUIPAMENTO`) em `src/app/layout/app.menu.component.ts`.
- [x] **T015** [US1] Implementar lógica de `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.ts` com `FormGroup<EquipamentoFormControls>` tipado (`nome`, `numeroSerie`, `responsavelId` obrigatórios; `dataUltimoCertificado`, `dataValidade` opcionais com validador cross-field `dataValidade >= dataUltimoCertificado`), carregamento de encarregados via `UsuarioService.listarEncarregado()` (`Observable<UsuarioDTO[]>` + `| async` / tratamento de erro), fluxo reativo condicional em 2 etapas (`UploadService` → `EquipamentoService`) com `takeUntilDestroyed(this.destroyRef)` e `finalize`, toast de sucesso via `MessageService` raiz e redirecionamento para `['/equipamentos']`.
- [x] **T016** [US1] Implementar template e estilos Mobile First em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.html` e `.scss` seguindo a Constituição v1.2.0: Page Header unificado, grid `col-12` → `md:col-6`, `p-dropdown` filtrável de encarregados, `p-calendar` em pt-BR (`dd/mm/yy`), seção opcional de certificado integrando `<app-upload-pdf>`, mensagens de erro em pt-BR e Form Footer responsivo (`Voltar` → `/equipamentos` + `Salvar Equipamento`).
- [x] **T017** [P] [US1] Criar testes unitários em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.spec.ts` cobrindo inicialização do `FormGroup`, carregamento de encarregados, validação de campos obrigatórios, validação de `dataValidade < dataUltimoCertificado`, cadastro direto sem PDF e cadastro completo em 2 etapas com PDF e redirecionamento para `/equipamentos`.

**Checkpoint**: MVP completo (US1) funcional, protegido por `ROLE_GERENCIAR_EQUIPAMENTO` e testado de forma independente.

---

## Fase 4: História de Usuário 2 — Validação, Controle de PDF e Robustez do Fluxo em 2 Etapas (Prioridade: P1)

**Objetivo**: Garantir feedback imediato na seleção/validação do PDF, prevenção de envios duplicados e preservação dos dados do formulário em caso de erro na Etapa A, Etapa B (S3) ou cadastro.  
**Critério de Teste Independente**: Simular arquivo inválido (> 5 MB ou não-PDF), erro no `/api/v1/upload`, erro no `PUT` S3 e erro no `POST /api/v1/equipamentos`, garantindo que o cadastro é abortado em falha de upload, o botão fica bloqueado durante envio e o formulário mantém os dados preenchidos.

- [x] **T018** [US2] Integrar em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.ts` e `.html` o tratamento de `validationError` do `<app-upload-pdf>`, indicação de estado de envio (`salvando` desabilitando `Salvar Equipamento` e `<app-upload-pdf>` com feedback de progresso), toast específico pt-BR para falha na Etapa B (S3 `fetch`, fora do `errorInterceptor`) e preservação intacta do formulário em qualquer falha.
- [x] **T019** [US2] Adicionar testes unitários de cenários de falha e proteção em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.spec.ts`: falha na Etapa A aborta Etapa B e `POST /api/v1/equipamentos`; falha na Etapa B (S3) aborta `POST /api/v1/equipamentos`, exibe toast de erro e preserva dados do formulário; cliques duplicados durante `salvando = true` são ignorados; erro de validação do `UploadPdfComponent` impede envio inválido.
- [x] **T020** [P] [US2] Verificar comportamento de recarregamento de encarregados quando `UsuarioService.listarEncarregado()` falhar ou retornar vazio, exibindo feedback em pt-BR e botão/opção para tentar novamente em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.ts` e `.html`.

**Checkpoint**: Fluxo em 2 etapas resiliente e protegido contra envios inválidos ou duplicados (US2).

---

## Fase 5: História de Usuário 3 — Experiência Mobile First e Navegação por Tabs (Prioridade: P2)

**Objetivo**: Entregar navegação por tabs na versão mobile (`< 992px`) com acesso direto a Equipamentos (filtrado por `ROLE_GERENCIAR_EQUIPAMENTO`) e garantir ergonomia Mobile First sem sobreposição de rodapé ou scroll horizontal.  
**Critério de Teste Independente**: Em viewport mobile (`375px`), navegar até Equipamentos pela barra inferior de tabs, verificar que o formulário e o rodapé de ações permanecem totalmente visíveis acima das tabs e que a tab Equipamentos não aparece para usuários sem `ROLE_GERENCIAR_EQUIPAMENTO`.

- [x] **T021** [US3] Criar componente reutilizável de navegação mobile por tabs `AppMobileTabsComponent` em `src/app/layout/app.mobile-tabs.component.ts`, `app.mobile-tabs.component.html` e `app.mobile-tabs.component.scss` (visível em `< 992px`, fixo no rodapé com `env(safe-area-inset-bottom)`, tabs tipadas por `MobileTabItem` filtradas por `AuthService.temPermissao`, incluindo `Equipamentos` com `Role.GERENCIAR_EQUIPAMENTO` e tab `Menu` acionando `layoutService.onMenuToggle()`).
- [x] **T022** [US3] Declarar `AppMobileTabsComponent` em `src/app/layout/app.layout.module.ts`, renderizar `<app-mobile-tabs></app-mobile-tabs>` em `src/app/layout/app.layout.component.html` e ajustar espaçamento inferior mobile (`padding-bottom` seguro em `< 992px` para `.layout-main-container`) em `src/assets/layout/styles/layout/_responsive.scss`.
- [x] **T023** [P] [US3] Criar testes unitários em `src/app/layout/app.mobile-tabs.component.spec.ts` cobrindo exibição condicional da tab `Equipamentos` conforme `Role.GERENCIAR_EQUIPAMENTO`, renderização de tabs autenticadas e disparo de `layoutService.onMenuToggle()` na tab `Menu`.
- [x] **T024** [US3] Revisar ergonomia Mobile First do formulário e do `<app-upload-pdf>` em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.html` / `.scss` e `src/app/demo/components/shared/upload-pdf/upload-pdf.component.scss` (alvos de toque >= 44px, ausência de overflow horizontal em 360px–430px, `p-dropdown` com `[filter]="true"` e `appendTo="body"` quando necessário).
- [x] **T025** [P] [US3] Garantir acessibilidade básica (`aria-label` na barra de tabs mobile e botões de ícone, associação `for`/`id` nos labels dos campos, `pTooltip` com `tooltipPosition="top"` em ações com ícone) nos novos templates.

**Checkpoint**: Experiência Mobile First e navegação mobile por tabs completas e testadas (US3).

---

## Fase Final: Polimento, Qualidade e Validação

- [x] **T026** Revisar todos os arquivos novos/alterados contra `.specify/memory/constitution.md` (`v1.2.0`): ausência de `any`, ausência de `console.log`, JSDoc em funções complexas, RxJS sem vazamento, textos 100% em pt-BR e padrão visual Sakai/PrimeNG.
- [ ] **T027** Executar build de produção (`npm run build`) e confirmar ausência de erros e aderência aos budgets do `angular.json`. *(Compilação TypeScript `tsc --noEmit` e Angular AOT `ngc --noEmit` passaram com 0 erros; `ng build` de produção atingiu limite de memória do host — executar localmente no terminal ou no GitLab CI.)*
- [x] **T028** Executar suíte de testes unitários dos arquivos da feature em `ChromeHeadlessCI` e confirmar 100% de aprovação (**33 de 33 testes aprovados**).
- [x] **T029** Atualizar `specs/001-cadastro-equipamentos/checklists/requirements.md` marcando os itens de verificação concluídos após testes e compilação AOT.
- [x] **T030** Revisar `git status` para confirmar que apenas arquivos previstos no plano foram criados/modificados.
