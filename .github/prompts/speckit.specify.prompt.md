---
description: Criar uma nova especificação funcional de feature em specs/NNN-nome/spec.md
---

# Spec Kit — Specify

## Objetivo
Transformar a descrição em linguagem natural do usuário em uma especificação funcional clara, testável e sem detalhes prematuros de implementação.

## Instruções
1. Execute o script `.\.specify\scripts\powershell\create-new-feature.ps1 "<descrição>" -Json` (ou crie manualmente a próxima pasta `specs/NNN-nome-curto/` com subpastas `contracts/` e `checklists/` caso não use o script).
2. Leia `.specify/templates/spec-template.md` e `.specify/memory/constitution.md`.
3. Preencha `specs/NNN-nome-curto/spec.md` em **pt-BR**, cobrindo:
   - Resumo, problema, perfis/roles e fora de escopo;
   - Histórias de usuário priorizadas (P1, P2, ...) com cenários Dado/Quando/Então e critério de teste independente;
   - Requisitos funcionais verificáveis (`RF-001`, ...);
   - Casos de borda (estado vazio, erros HTTP, permissões, validação, responsividade);
   - Entidades envolvidas e critérios de sucesso mensuráveis.
4. Marque apenas dúvidas realmente críticas com `[PRECISA ESCLARECIMENTO: ...]`.
5. Crie `specs/NNN-nome-curto/checklists/requirements.md` baseado em `.specify/templates/checklist-template.md` para validar a qualidade da especificação.
6. Informe o caminho do `spec.md` gerado e sugira `/speckit.clarify` ou `/speckit.plan` como próximo passo.
