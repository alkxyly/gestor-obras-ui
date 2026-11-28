---
description: Identificar e resolver ambiguidades na especificação ativa (spec.md)
---

# Spec Kit — Clarify

## Objetivo
Eliminar ambiguidades, regras de negócio implícitas e lacunas antes do planejamento técnico.

## Instruções
1. Localize o `spec.md` da feature ativa em `specs/NNN-*/spec.md`.
2. Analise o documento procurando:
   - Marcadores `[PRECISA ESCLARECIMENTO: ...]`;
   - Regras de validação, perfis (`Role`), estados de domínio ou fluxos alternativos subespecificados;
   - Contratos de dados ou comportamentos de erro/estado vazio indefinidos.
3. Faça no máximo 5 perguntas diretas e objetivas ao usuário (priorizando as de maior impacto arquitetural e funcional), propondo uma opção recomendada para cada uma.
4. Após as respostas do usuário, atualize `spec.md` diretamente, removendo os marcadores resolvidos e registrando as decisões tomadas.
