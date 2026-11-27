---
description: Elaborar o plano técnico de implementação (plan.md) alinhado à constituição
---

# Spec Kit — Plan

## Objetivo
Traduzir `spec.md` em um plano técnico detalhado para Angular 17 + PrimeNG 17 + Sakai em `plan.md`.

## Instruções
1. Valide pré-requisitos (`constitution.md` e `spec.md`) usando `.\.specify\scripts\powershell\check-prerequisites.ps1`.
2. Prepare `plan.md` com `.\.specify\scripts\powershell\setup-plan.ps1` (ou copie `.specify/templates/plan-template.md`).
3. Inspecione os módulos, serviços e DTOs existentes no projeto (`src/app/app-routing.module.ts`, `src/app/demo/components/core/model.ts`, `src/app/demo/service/`, `src/app/demo/components/shared/`).
4. Preencha `plan.md` incluindo:
   - Contexto técnico e integração com API (`environment.apiUrl`);
   - **Constitution Check** completo contra `.specify/memory/constitution.md`;
   - Mapa exato de arquivos novos/alterados;
   - DTOs/interfaces (sem `any`) e tabela de endpoints;
   - Estratégia de testes Karma/Jasmine (`*.spec.ts`).
5. Para features complexas, gere também `research.md`, `data-model.md`, `quickstart.md` e contratos em `contracts/`.
6. Reporte o plano concluído e sugira `/speckit.tasks` como próximo passo.
