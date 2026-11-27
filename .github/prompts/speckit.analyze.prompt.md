---
description: Auditar consistência entre constitution.md, spec.md, plan.md e tasks.md antes de codificar
---

# Spec Kit — Analyze

## Objetivo
Executar uma auditoria somente leitura entre todos os artefatos da feature ativa para detectar lacunas, contradições ou violações da constituição antes da implementação.

## Instruções
1. Leia `.specify/memory/constitution.md`, `spec.md`, `plan.md` e `tasks.md` da feature ativa.
2. Verifique:
   - **Cobertura**: todo requisito funcional (`RF-*`) e história de usuário possui tarefas correspondentes em `tasks.md`?
   - **Constituição**: algum item viola tipagem sem `any`, RxJS seguro, ReactiveForms, `catchError`, padrão visual Sakai/PrimeNG ou testes unitários?
   - **Consistência**: nomes de DTOs, serviços, rotas e componentes batem entre `plan.md`, `tasks.md` e o código real em `src/app/`?
   - **Ambiguidade**: existe algum `[PRECISA ESCLARECIMENTO]` pendente ou tarefa vaga sem caminho de arquivo?
3. Entregue um relatório estruturado por severidade (**Crítico**, **Alto**, **Médio**, **Baixo**) com recomendações objetivas de correção. Não altere código-fonte nesta etapa.
