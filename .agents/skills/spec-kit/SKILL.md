---
name: spec-kit
description: >-
  Fluxo Spec-Driven Development (GitHub Spec Kit) configurado para o projeto
  gestor-obras-ui (Angular 17 + PrimeNG 17 + Sakai). Use quando o usuário pedir
  para especificar, esclarecer, planejar, quebrar tarefas, analisar ou
  implementar features seguindo o Spec Kit (.specify/ e specs/).
---

# GitHub Spec Kit — `gestor-obras-ui`

Este workspace está configurado com a estrutura do **GitHub Spec Kit** para desenvolvimento orientado a especificações (SDD).

## Arquivos Principais

- **Constituição**: `.specify/memory/constitution.md` (regras não negociáveis de arquitetura, Angular 17, PrimeNG/PrimeFlex/Sakai, RxJS, ReactiveForms, testes e qualidade).
- **Templates**: `.specify/templates/` (`spec-template.md`, `plan-template.md`, `tasks-template.md`, `checklist-template.md`, `agent-file-template.md`).
- **Scripts PowerShell**: `.specify/scripts/powershell/` (`common.ps1`, `create-new-feature.ps1`, `setup-plan.ps1`, `check-prerequisites.ps1`).
- **Prompts de Fase**: `.github/prompts/speckit.*.prompt.md`.
- **Workspace de Features**: `specs/NNN-nome-da-feature/`.

## Como Executar cada Fase

Sempre leia `.specify/memory/constitution.md` e o prompt correspondente em `.github/prompts/` antes de executar a fase solicitada:

1. **Constitution** → `.github/prompts/speckit.constitution.prompt.md`
2. **Specify** → `.github/prompts/speckit.specify.prompt.md`
3. **Clarify** → `.github/prompts/speckit.clarify.prompt.md`
4. **Plan** → `.github/prompts/speckit.plan.prompt.md`
5. **Tasks** → `.github/prompts/speckit.tasks.prompt.md`
6. **Analyze** → `.github/prompts/speckit.analyze.prompt.md`
7. **Implement** → `.github/prompts/speckit.implement.prompt.md`
