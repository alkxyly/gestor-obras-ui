# Especificações de Features (`specs/`)

Este diretório armazena as especificações, planos técnicos, contratos, checklists e tarefas de cada funcionalidade desenvolvida com o **GitHub Spec Kit (Spec-Driven Development)** no projeto `gestor-obras-ui`.

## Estrutura de uma Feature

Cada nova funcionalidade recebe uma pasta numerada sequencialmente (`NNN-nome-curto`):

```text
specs/
└── 001-exemplo-feature/
    ├── spec.md          # O que construir e por quê (histórias, requisitos, aceite)
    ├── plan.md          # Como construir (arquitetura Angular/PrimeNG, Constitution Check)
    ├── tasks.md         # Lista sequencial e granular de tarefas executáveis
    ├── research.md      # (Opcional) Pesquisas técnicas e decisões arquiteturais
    ├── data-model.md    # (Opcional) Detalhamento de DTOs e relacionamentos
    ├── quickstart.md    # (Opcional) Guia rápido de teste/validação local
    ├── contracts/       # (Opcional) Contratos de API (JSON/OpenAPI/tipos)
    └── checklists/      # Checklists de qualidade e aceite
```

## Fluxo Recomendado (Spec Kit)

1. **Constitution** (`/speckit.constitution`): revisar/atualizar `.specify/memory/constitution.md` quando regras do projeto mudarem.
2. **Specify** (`/speckit.specify`): criar `specs/NNN-nome-da-feature/spec.md` (ou rodar `.\.specify\scripts\powershell\create-new-feature.ps1 "Descrição da feature"`).
3. **Clarify** (`/speckit.clarify`): eliminar ambiguidades e lacunas no `spec.md`.
4. **Plan** (`/speckit.plan`): gerar `plan.md` validado contra a constituição do projeto (ou iniciar com `.\.specify\scripts\powershell\setup-plan.ps1 -FeatureName "NNN-nome-da-feature"`).
5. **Tasks** (`/speckit.tasks`): decompor o plano em tarefas acionáveis em `tasks.md`.
6. **Analyze** (`/speckit.analyze`): auditar consistência entre `constitution.md`, `spec.md`, `plan.md` e `tasks.md`.
7. **Implement** (`/speckit.implement`): executar as tarefas em ordem, marcar `[x]` em `tasks.md`, rodar testes e build.
