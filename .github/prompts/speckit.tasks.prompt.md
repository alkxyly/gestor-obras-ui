---
description: Quebrar o plano técnico em uma lista ordenada e executável de tarefas (tasks.md)
---

# Spec Kit — Tasks

## Objetivo
Gerar `specs/NNN-nome/tasks.md` com tarefas granulares, ordenadas por dependência e mapeadas às Histórias de Usuário.

## Instruções
1. Valide que `spec.md` e `plan.md` existem (`check-prerequisites.ps1 -RequirePlan`).
2. Leia `.specify/templates/tasks-template.md`, `spec.md`, `plan.md` e `.specify/memory/constitution.md`.
3. Organize `tasks.md` em fases claras:
   - **Fase 1 (Setup)**: modelos/DTOs em `core/model.ts`, mappers, rotas lazy-loaded;
   - **Fase 2 (Fundação)**: serviços HTTP com `catchError`, componentes `shared/`, testes de serviço;
   - **Fase 3+ (Histórias de Usuário)**: uma fase por história (P1 MVP primeiro), cada uma com entrega e teste independentes;
   - **Fase Final (Polimento & Qualidade)**: aderência visual Sakai/PrimeNG, JSDoc, `npm run build` e testes `ChromeHeadlessCI`.
4. Cada item deve seguir o formato `- [ ] **T001** [P?] [US#?] Descrição objetiva com caminho exato do arquivo`.
5. Sugira `/speckit.analyze` antes de iniciar `/speckit.implement`.
