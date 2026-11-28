# Tarefas de Implementação: Listagem Paginada de Equipamentos (`002-listar-equipamentos`)

**Entrada**: Documentos de design em `specs/002-listar-equipamentos/`  
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [research.md](./research.md), [contracts/equipamentos-listar-api.md](./contracts/equipamentos-listar-api.md)

## Convenções
- **`[P]`**: Tarefa paralelizável (arquivos distintos, sem dependência direta de outra tarefa em aberto).
- **`[US#]`**: Mapeia a tarefa para a História de Usuário correspondente em [spec.md](./spec.md):
  - **`[US1]`**: Visualizar equipamentos paginados (10/página, sem ordenação forçada) com status visual de validade (P1 — MVP)
  - **`[US2]`**: Buscar por texto (`search`) e filtrar por encarregado responsável (`responsavelId`) (P1)
  - **`[US3]`**: Ações por equipamento (Certificado em nova aba + download, Atualizar, Excluir com confirmação) e experiência Mobile First (P1)
- Todas as tarefas respeitam `.specify/memory/constitution.md` (`v1.2.0`).

---

## Fase 1: Modelos, Utilitários de Data e Compatibilidade (Setup)

- [x] **T001** Adicionar `Pagination<T>`, `DirecaoOrdenacao`, `EquipamentoFiltroDTO` e alinhar `EquipamentoDTO` (`id: number`, `responsavelNome?: string`, `certificadoUrl?: string | null`) em `src/app/demo/components/core/model.ts`.
- [x] **T002** [P] Adicionar métodos puros `parseDataIsoLocal(dataIso)` e `formatarDataIsoBr(dataIso)` (formatando `YYYY-MM-DD` para `dd/MM/yyyy` sem drift `UTC-3`) com JSDoc em `src/app/demo/service/DateUtilService.ts`.
- [x] **T003** [P] Expandir `src/app/demo/service/DateUtilService.spec.ts` com testes unitários para `parseDataIsoLocal` e `formatarDataIsoBr` (datas ISO válidas, nulas/vazias → `'-'`, preservação do dia em `UTC-3`).
- [x] **T004** [P] Atualizar mocks de `EquipamentoDTO.id` (`number`) em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.spec.ts` para manter 100% de compatibilidade com o contrato atualizado.

**Checkpoint**: Modelos alinhados ao contrato real da API e utilitários de data local prontos.

---

## Fase 2: Serviços HTTP e Componente Reutilizável de Validade *(bloqueia histórias)*

- [x] **T005** Adicionar métodos tipados `listar(filtro: EquipamentoFiltroDTO): Observable<Pagination<EquipamentoDTO>>` (enviando `pagina`, `porPagina`, e opcionalmente `search`/`responsavelId`/`ordenacao`/`direcao` apenas quando preenchidos, com `catchError`) e `excluir(id: number): Observable<void>` (`DELETE /api/v1/equipamentos/{id}`, com `catchError`) em `src/app/demo/service/equipamento.service.ts`.
- [x] **T006** [P] Atualizar `src/app/demo/service/equipamento.service.spec.ts` (mocks `id: number`) adicionando testes unitários para `listar()` (padrão sem `ordenacao`/`direcao`, filtros `search` + `responsavelId`, omissão de vazios, erro HTTP) e `excluir(id)` (sucesso `204` e erro HTTP).
- [x] **T007** [P] Criar componente reutilizável `StatusValidadeComponent` em `src/app/demo/components/shared/status-validade/` (`status-validade.component.ts`, `.html`, `.scss`) utilizando PrimeNG `<p-tag>` (compatível com PrimeNG 17.2.0: `success` Válido, `warning` A vencer em até 30 dias, `danger` Vencido e estilo neutro para `Sem validade`) + `pTooltip` com detalhes em pt-BR e `@Input() referenciaHoje` opcional; declarar e exportar em `src/app/demo/components/shared/shared.module.ts` (importando `TagModule`).
- [x] **T008** [P] Criar testes unitários em `src/app/demo/components/shared/status-validade/status-validade.component.spec.ts` cobrindo os 4 status (`VENCIDO`, `A_VENCER` hoje e +30 dias, `VALIDO` +31 dias, `SEM_VALIDADE` nulo/inválido) e tooltips.

**Checkpoint**: `EquipamentoService` (`listar`/`excluir`) e `StatusValidadeComponent` em `shared/` prontos e com testes escritos.

---

## Fase 3: História de Usuário 1 — Listagem Paginada Server-Side com Status Visual (Prioridade: P1) 🎯 MVP

**Objetivo**: Substituir o placeholder de `/equipamentos` por `<p-table>` lazy server-side (`porPagina = 10`, opções `[10, 25, 50]`, sem `ordenacao`/`direcao`), exibindo dados formatados e `<app-status-validade>`.  
**Critério de Teste Independente**: Acessar `/equipamentos`, validar chamada `GET /api/v1/equipamentos?pagina=0&porPagina=10`, trocar de página/itens por página e validar estados vazio e erro com `"Tentar novamente"`.

- [x] **T009** [US1] Atualizar `src/app/demo/components/equipamentos/equipamentos.module.ts` importando `TableModule` (`primeng/table`) e `ConfirmDialogModule` (`primeng/confirmdialog`), sem re-prover `MessageService` nem `ConfirmationService`, e registrar rota `editar/:id` (protegida por `AuthGuard` + `Role.GERENCIAR_EQUIPAMENTO`) em `src/app/demo/components/equipamentos/equipamentos-routing.module.ts`.
- [x] **T010** [US1] Implementar base reativa de paginação lazy em `src/app/demo/components/equipamentos/listar-equipamentos/listar-equipamentos.component.ts` usando `TableLazyLoadEvent`, `Subject` + `switchMap` + `takeUntilDestroyed(this.destroyRef)` (cancelando chamadas anteriores em voo), padrão `porPagina = 10` (sem enviar `ordenacao`/`direcao`), controle de `carregando`, `erroCarregar` com `tentarNovamente()` e formatação de datas via `DateUtilsService.formatarDataIsoBr`.
- [x] **T011** [US1] Implementar `<p-table>` lazy com `responsiveLayout="stack"` (`breakpoint="960px"`), colunas (`Nome`, `Número de Série`, `Responsável`, `Último Certificado`, `Validade`, `Status`, `Ações`), `<app-status-validade>`, `emptymessage` diferenciado (vazio sem filtros vs. vazio com filtros) e estado de erro com retry em `src/app/demo/components/equipamentos/listar-equipamentos/listar-equipamentos.component.html`.

**Checkpoint**: Listagem paginada server-side funcional com status visual de validade (US1).

---

## Fase 4: História de Usuário 2 — Busca Textual e Filtro por Encarregado Responsável (Prioridade: P1)

**Objetivo**: Adicionar barra de filtros reativos Mobile First (`search` com debounce de 400ms e dropdown filtrável de encarregados `responsavelId`), resetando `pagina = 0` ao filtrar e permitindo limpar filtros.  
**Critério de Teste Independente**: Digitar termo em `search`, selecionar encarregado em `responsavelId`, confirmar query params + reset `pagina = 0` e validar ação **Limpar filtros**.

- [x] **T012** [US2] Adicionar `FormGroup<EquipamentoFiltroFormControls>` (`search`, `responsavelId`), carregamento resiliente de `encarregados$` (`UsuarioService.listarEncarregado()` com `catchError` → `of([])` para não bloquear a tabela), `debounceTime(400)` + `distinctUntilChanged()` em `search`, reação a `responsavelId`, reset de `first = 0` / `pagina = 0` ao filtrar e método `limparFiltros()` em `src/app/demo/components/equipamentos/listar-equipamentos/listar-equipamentos.component.ts`.
- [x] **T013** [US2] Adicionar barra de filtros Mobile First (`col-12` → `md:col-5` busca, `md:col-4` dropdown de encarregados sem `[loading]` para compatibilidade PrimeNG 17.2.0, `md:col-3` botões Buscar/Limpar) em `src/app/demo/components/equipamentos/listar-equipamentos/listar-equipamentos.component.html`.

**Checkpoint**: Filtros server-side (`search` e `responsavelId`) com reset de paginação funcionando (US2).

---

## Fase 5: História de Usuário 3 — Ações (Certificado, Atualizar, Excluir) e Mobile First (Prioridade: P1)

**Objetivo**: Disponibilizar ações padronizadas em `.action-buttons-group` (abrir certificado PDF em nova aba + baixar PDF, navegar para atualização e excluir com diálogo de confirmação + recuo seguro de página) e refinar ergonomia Mobile First.  
**Critério de Teste Independente**: Acionar abrir/baixar certificado, atualizar e excluir (confirmando e cancelando) e validar visualização mobile sem scroll horizontal.

- [x] **T014** [US3] Implementar ações em `src/app/demo/components/equipamentos/listar-equipamentos/listar-equipamentos.component.ts`:
  - `abrirCertificado(equipamento)`: `window.open(equipamento.certificadoUrl, '_blank', 'noopener,noreferrer')`;
  - `baixarCertificado(equipamento)`: aciona download direto do PDF usando `certificadoUrl` e nome `equipamento.certificado || 'certificado.pdf'`;
  - `atualizarEquipamento(equipamento)`: `router.navigate(['/equipamentos/editar', equipamento.id])`;
  - `confirmarExclusao(equipamento)`: `ConfirmationService.confirm(...)` em pt-BR → `EquipamentoService.excluir(equipamento.id)` → toast de sucesso via `MessageService` raiz → recua `pagina - 1` se último item de página `> 0` → recarrega listagem.
- [x] **T015** [US3] Adicionar `.action-buttons-group` com botões circulares (`[rounded]="true" [text]="true"`), `pTooltip="..." tooltipPosition="top"`, `aria-label`, severidades padronizadas (`help` para visualizar/baixar certificado, `info` para atualizar, `danger` para excluir) e `<p-confirmDialog>` no template `listar-equipamentos.component.html`, além de estilos Mobile First para stack table/ações em `listar-equipamentos.component.scss`.
- [x] **T016** [US3] Reescrever e ampliar `src/app/demo/components/equipamentos/listar-equipamentos/listar-equipamentos.component.spec.ts` cobrindo: carga inicial (`pagina=0`, `porPagina=10`, sem `ordenacao`/`direcao`), paginação, filtros `search` (debounce) e `responsavelId` com reset de página, `limparFiltros()`, estado de erro + `tentarNovamente()`, abrir certificado em nova aba (`noopener,noreferrer`), baixar certificado, navegar para `/equipamentos/editar/:id`, cancelar e confirmar exclusão (incluindo recuo de página quando último item da página > 0 é removido).

**Checkpoint**: Todas as histórias (US1, US2, US3) implementadas e com testes unitários criados.

---

## Fase Final: Polimento, Qualidade e Validação

- [x] **T017** Revisar todos os arquivos alterados/criados contra `.specify/memory/constitution.md` (`v1.2.0`): ausência de `any` e `console.log`, JSDoc em métodos complexos, RxJS seguro, compatibilidade PrimeNG 17.2.0 verificada em `.d.ts`, Mobile First e textos 100% em pt-BR.
- [x] **T018** Executar checagem TypeScript (`tsc --noEmit` em `tsconfig.app.json` e `tsconfig.spec.json`) e compilação Angular AOT (`ngc --noEmit`) — **todos com exit code 0**.
- [ ] **T019** Executar suíte de testes unitários da feature em `ChromeHeadlessCI` *(os specs compilam sem erros em `tsc --noEmit -p tsconfig.spec.json`, mas a execução do webpack+ChromeHeadlessCI foi interrompida por reinício do servidor sob pressão de RAM do host — executar no terminal local ou GitLab CI)*.
- [x] **T020** Atualizar `specs/002-listar-equipamentos/tasks.md` e `specs/002-listar-equipamentos/checklists/requirements.md` e validar `git status`.
