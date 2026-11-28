# Tarefas de Implementação: Atualização de Equipamento (`003-editar-equipamentos`)

**Entrada**: Documentos de design em `specs/003-editar-equipamentos/`  
**Pré-requisitos**: [plan.md](./plan.md), [spec.md](./spec.md), [data-model.md](./data-model.md), [research.md](./research.md), [contracts/equipamentos-editar-api.md](./contracts/equipamentos-editar-api.md)

## Convenções
- **`[P]`**: Tarefa paralelizável (arquivos distintos, sem dependência direta de outra tarefa em aberto).
- **`[US#]`**: Mapeia a tarefa para a História de Usuário correspondente em [spec.md](./spec.md):
  - **`[US1]`**: Carregar por ID (`GET /api/v1/equipamentos/{id}`) e editar mantendo o certificado atual (P1 — MVP)
  - **`[US2]`**: Substituir o certificado PDF via fluxo em 2 etapas na edição (P1)
  - **`[US3]`**: Remover o certificado PDF existente (`"certificado": null`) mantendo datas editáveis (P1)
- Todas as tarefas respeitam `.specify/memory/constitution.md` (`v1.2.0`).

---

## Fase 1: Serviços HTTP (`EquipamentoService`) *(bloqueia histórias)*

- [x] **T001** Adicionar métodos tipados `buscarPorId(id: number): Observable<EquipamentoDTO>` (`GET /api/v1/equipamentos/{id}`) e `atualizar(id: number, dto: CadastrarEquipamentoDTO): Observable<EquipamentoDTO>` (`PUT /api/v1/equipamentos/{id}`), ambos com JSDoc e `catchError`, em `src/app/demo/service/equipamento.service.ts`.
- [x] **T002** [P] Adicionar testes unitários para `buscarPorId(id)` e `atualizar(id, dto)` (sucesso `200 OK` e propagação de erro HTTP `404`/`409`/`500`) em `src/app/demo/service/equipamento.service.spec.ts`.

**Checkpoint**: Endpoints `GET /{id}` e `PUT /{id}` implementados e testados no `EquipamentoService`.

---

## Fase 2: Evolução do Componente Reutilizável `<app-upload-pdf>` (`shared/`) *(bloqueia histórias)*

- [x] **T003** Evoluir `src/app/demo/components/shared/upload-pdf/upload-pdf.component.ts` e `.html` adicionando `@Input() existingFileUrl: string | null = null`, `@Output() existingFileRemoved = new EventEmitter<void>()`, métodos `visualizarArquivoExistente()` (`window.open(existingFileUrl, '_blank', 'noopener,noreferrer')`) e `removerArquivoExistente()` (emite `existingFileRemoved`), e estado visual dedicado para certificado salvo no servidor com botões **Visualizar PDF** (`help`, `pi pi-external-link`, `pTooltip`), **Substituir PDF** (`secondary`, `pi pi-refresh`) e **Remover certificado** (`danger`, `pi pi-trash`, `[rounded]="true" [outlined]="true"`, `pTooltip`), mantendo 100% de retrocompatibilidade com o modo cadastro.
- [x] **T004** [P] Expandir `src/app/demo/components/shared/upload-pdf/upload-pdf.component.spec.ts` cobrindo exibição de `existingFileName`, abertura de `existingFileUrl` em nova aba (`noopener,noreferrer`) e emissão de `existingFileRemoved` (respeitando `[disabled]="true"`).

**Checkpoint**: `<app-upload-pdf>` pronto para visualizar, substituir e remover certificados já salvos.

---

## Fase 3: História de Usuário 1 — Carregar por ID e Editar Mantendo Certificado (Prioridade: P1) 🎯 MVP

**Objetivo**: Habilitar modo edição no `CadastrarEquipamentoComponent` via `ActivatedRoute`, buscar `GET /api/v1/equipamentos/{id}`, pré-preencher o formulário sem drift de data `UTC-3` e salvar via `PUT /api/v1/equipamentos/{id}` reenviando `remoteFileName` atual sem upload.  
**Critério de Teste Independente**: Abrir `/equipamentos/editar/1`, verificar `GET /api/v1/equipamentos/1`, conferir campos preenchidos, editar `nome`, salvar confirmando **0** chamadas a `UploadService`, `PUT /api/v1/equipamentos/1` com `certificado` = `remoteFileName` (nunca `certificadoUrl`), toast `"Equipamento atualizado com sucesso!"` e navegação para `/equipamentos`.

- [x] **T005** [US1] Atualizar `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.ts` para injetar `ActivatedRoute`, detectar `:id` numérico (tratando ID inválido), carregar equipamento via `EquipamentoService.buscarPorId(id)` com `takeUntilDestroyed(this.destroyRef)`, pré-preencher `form` usando `DateUtilsService.parseDataIsoLocal` para `dataUltimoCertificado` e `dataValidade`, armazenar separadamente `certificadoAtualNome` (`remoteFileName`) e `certificadoAtualUrl` (`certificadoUrl`), e expor `modoEdicao`, `carregandoEquipamento`, `erroCarregarEquipamento` e `recarregarEquipamento()`.
- [x] **T006** [US1] Atualizar `salvar()` em `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.ts` para resolver o valor de `certificado` nos 3 cenários (manter `certificadoAtualNome` sem upload, substituir com upload em 2 etapas, ou remover enviando `null` sem upload), chamar `EquipamentoService.atualizar(id, payload)` em modo edição ou `cadastrar(payload)` em modo cadastro, exibir toast contextual e redirecionar para `/equipamentos`.
- [x] **T007** [US1] Atualizar `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.html` adaptando cabeçalho (`"Atualizar Equipamento"` / `"Cadastrar Equipamento"`), ícone, subtítulo, rótulo do botão primário (`"Atualizar Equipamento"` / `"Atualizando equipamento..."`), estados de carregamento e erro da busca por ID (com `"Tentar novamente"` e `"Voltar"`), e bindings `[existingFileName]` / `[existingFileUrl]` / `(existingFileRemoved)` no `<app-upload-pdf>`.

**Checkpoint**: Modo edição carrega por ID e atualiza mantendo certificado sem upload (US1).

---

## Fase 4: Histórias de Usuário 2 e 3 — Substituir e Remover Certificado na Edição (Prioridade: P1)

**Objetivo**: Garantir fluxo completo de substituição de PDF (upload em 2 etapas → `PUT` com novo `remoteFileName`, abortando em caso de falha) e remoção de certificado existente (`"certificado": null` sem upload, mantendo datas editáveis e permitindo desfazer/anexar novo PDF antes de salvar).

- [x] **T008** [US2][US3] Implementar handlers `onCertificadoExistenteRemovido()`, `desfazerRemocaoCertificado()` e alerta visual discreto no template `cadastrar-equipamento.component.ts` e `.html` indicando quando o certificado atual foi marcado para remoção (sem limpar `dataUltimoCertificado` nem `dataValidade`, e limpando o estado de remoção caso o usuário selecione um novo PDF antes de salvar).
- [x] **T009** [US1][US2][US3] Expandir `src/app/demo/components/equipamentos/cadastrar-equipamento/cadastrar-equipamento.component.spec.ts` mantendo todos os testes do modo cadastro e adicionando testes completos do modo edição:
  - Carga por ID (`GET /api/v1/equipamentos/1`) e pré-preenchimento de datas locais sem drift `UTC-3`;
  - Erro na carga por ID e retry (`recarregarEquipamento()`);
  - Salvar **mantendo** certificado atual (0 chamadas a `UploadService`, `PUT` recebe `remoteFileName` e nunca `certificadoUrl`);
  - Salvar **substituindo** certificado (Etapa A → Etapa B → `PUT` recebe novo `remoteFileName`; falha no S3 aborta `PUT`);
  - Salvar **removendo** certificado (0 chamadas a `UploadService`, `PUT` recebe `certificado: null`, datas preservadas);
  - Remover certificado e depois anexar novo PDF antes de salvar (faz upload e envia novo `remoteFileName`).

**Checkpoint**: Todos os 3 cenários do campo `certificado` na edição e não-regressão do cadastro cobertos por testes.

---

## Fase Final: Polimento, Qualidade e Validação

- [x] **T010** Revisar todos os arquivos alterados contra `.specify/memory/constitution.md` (`v1.2.0`): ausência de `any` e `console.log`, JSDoc, RxJS seguro, compatibilidade PrimeNG 17.2.0, Mobile First e textos 100% em pt-BR.
- [x] **T011** Executar checagem TypeScript (`tsc --noEmit` em `tsconfig.app.json` e `tsconfig.spec.json`) e compilação Angular AOT (`ngc --noEmit`) — **todos com exit code 0**.
- [x] **T012** Atualizar `specs/003-editar-equipamentos/tasks.md` e `specs/003-editar-equipamentos/checklists/requirements.md` e validar `git status`.
