# Tarefas de Implementação: [NOME DA FEATURE]

**Entrada**: Documentos de design em `specs/[###-nome-da-feature]/`  
**Pré-requisitos**: `plan.md` (obrigatório), `spec.md` (obrigatório), `data-model.md` / `contracts/` (quando existirem)

## Convenções
- **`[P]`**: Tarefa paralelizável (arquivos distintos, sem dependência direta de outra tarefa em aberto).
- **`[US#]`**: Mapeia a tarefa para a História de Usuário correspondente em `spec.md`.
- Sempre indique o caminho exato dos arquivos impactados.

---

## Fase 1: Preparação e Modelos Base (Setup)

- [ ] **T001** Definir interfaces/DTOs necessários em `src/app/demo/components/core/model.ts` (sem uso de `any`).
- [ ] **T002** [P] Criar/atualizar mappers ou utilitários em `src/app/demo/components/core/mappers/` (se aplicável).
- [ ] **T003** [P] Configurar módulo/rotas com lazy loading em `src/app/demo/components/[feature]/` e `src/app/app-routing.module.ts` (e item de menu em `src/app/layout/app.menu.component.ts` se necessário).

---

## Fase 2: Fundação de Serviços e Componentes Compartilhados *(bloqueia histórias)*

- [ ] **T004** Implementar/atualizar serviço HTTP em `src/app/demo/service/[feature].service.ts` com tipagem forte e tratamento de erros via `catchError`.
- [ ] **T005** [P] Criar testes unitários do serviço em `src/app/demo/service/[feature].service.spec.ts` cobrindo fluxos de sucesso e erro.
- [ ] **T006** [P] Criar ou adaptar componentes compartilhados em `src/app/demo/components/shared/` (se necessário).

**Checkpoint**: Fundação pronta — histórias de usuário podem ser implementadas.

---

## Fase 3: História de Usuário 1 — [Título] (Prioridade: P1) 🎯 MVP

**Objetivo**: [Resumo do valor entregue pela US1]  
**Critério de Teste Independente**: [Como validar a US1 isoladamente]

- [ ] **T007** [US1] Implementar componente principal (`ts`/`html`/`scss`) em `src/app/demo/components/[feature]/[componente]/` seguindo os padrões Sakai/PrimeNG/PrimeFlex da constituição.
- [ ] **T008** [US1] Garantir ReactiveForms / RxJS sem vazamento (`| async` ou `takeUntilDestroyed()`/`ngOnDestroy`) e mensagens em pt-BR.
- [ ] **T009** [P] [US1] Adicionar testes unitários em `src/app/demo/components/[feature]/[componente]/[componente].component.spec.ts`.

**Checkpoint**: História de Usuário 1 funcional e testável de forma independente.

---

## Fase 4: História de Usuário 2 — [Título] (Prioridade: P2)

**Objetivo**: [Resumo do valor entregue pela US2]  
**Critério de Teste Independente**: [Como validar a US2 isoladamente]

- [ ] **T010** [US2] Implementar componente/fluxo secundário em `src/app/demo/components/[feature]/[componente-2]/`.
- [ ] **T011** [P] [US2] Adicionar testes unitários em `src/app/demo/components/[feature]/[componente-2]/[componente-2].component.spec.ts`.

---

## Fase Final: Polimento, Qualidade e Validação

- [ ] **T012** Revisar conformidade visual com `.specify/memory/constitution.md` (Page Header, Form Footer, `<p-table>`, `.action-buttons-group` com `pTooltip`, responsividade).
- [ ] **T013** Verificar JSDoc em funções complexas e ausência de `any` ou `console.log`.
- [ ] **T014** Executar build de produção (`npm run build`) e verificar budgets do `angular.json`.
- [ ] **T015** Executar suíte de testes com cobertura (`npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`) e validar que tudo passa.
