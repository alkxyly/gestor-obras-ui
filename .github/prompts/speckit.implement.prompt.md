---
description: Executar as tarefas de tasks.md seguindo o plano e a constituição do projeto
---

# Spec Kit — Implement

## Objetivo
Implementar a feature passo a passo a partir de `specs/NNN-nome/tasks.md`, mantendo total conformidade com `.specify/memory/constitution.md`.

## Instruções
1. Valide pré-requisitos com `check-prerequisites.ps1 -RequirePlan -RequireTasks`.
2. Leia `.specify/memory/constitution.md`, `spec.md`, `plan.md`, `tasks.md` e eventuais checklists em `checklists/`.
3. Execute as tarefas fase por fase, respeitando dependências:
   - Crie/edite os arquivos Angular seguindo rigorosamente a constituição (sem `any`, `ReactiveFormsModule`, `| async` ou limpeza RxJS, `catchError` em serviços, padrões PrimeNG/PrimeFlex/Sakai, textos em pt-BR).
   - Marque cada tarefa concluída com `- [x]` em `tasks.md`.
4. Ao final, execute as validações obrigatórias:
   - `npm run build`
   - `npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`
5. Reporte o resumo das tarefas concluídas, arquivos alterados e resultados de build/testes.
