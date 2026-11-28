# Checklist de Qualidade: Atualização de Equipamento

**Propósito**: Validar qualidade, completude e conformidade da especificação, plano e entrega.  
**Criado em**: `2026-11-27`  
**Atualizado em**: `2026-11-27`  
**Feature**: [spec.md](../spec.md)

---

## Qualidade da Especificação
- [x] CHK001 O objetivo e o escopo ("o que" e "por quê") estão claros e sem detalhes prematuros de implementação?
- [x] CHK002 Todas as histórias de usuário cobrem os 3 cenários de certificado (manter, substituir, remover) com cenários testáveis?
- [x] CHK003 Não restam marcadores `[PRECISA ESCLARECIMENTO]` em aberto? *(Todos os 3 pontos resolvidos no `/speckit.clarify`)*
- [x] CHK004 Casos de borda (F5/URL direta via `GET /{id}`, 404, fuso UTC-3 nas datas, falha no upload abortando PUT, submissão dupla) foram especificados?

## Conformidade Arquitetural (Constituição)
- [x] CHK005 Reutilização priorizada (reaproveitamento do `CadastrarEquipamentoComponent` e evolução do `<app-upload-pdf>` em `shared/`)?
- [x] CHK006 Todos os modelos, eventos e métodos tipados sem `any`?
- [x] CHK007 Inscrições RxJS usam `| async` (`encarregados$`) e `takeUntilDestroyed(this.destroyRef)`?
- [x] CHK008 Formulário mantém `ReactiveFormsModule` e validações de cadastro sem regressão?
- [x] CHK009 `EquipamentoService.buscarPorId` e `atualizar` usam `catchError`?
- [x] CHK010 Rota `/equipamentos/editar/:id` mantém `AuthGuard` e `ROLE_GERENCIAR_EQUIPAMENTO`?

## Padrão Visual Sakai / PrimeNG / PrimeFlex
- [x] CHK011 Abordagem Mobile First e compatibilidade com tabs mobile preservadas na edição?
- [x] CHK012 Ações no `<app-upload-pdf>` usam ícones `primeicons`, severidades padronizadas (`help`, `secondary`, `danger`) e `pTooltip`?

## Verificação e Entrega
- [x] CHK013 Testes unitários (`*.spec.ts`) criados/atualizados cobrindo `GET /{id}`, `PUT /{id}`, os 3 cenários do certificado e modo cadastro sem regressão (`TSC_SPEC=0`)?
- [x] CHK014 Compilação TypeScript (`tsconfig.app.json` + `tsconfig.spec.json`) e Angular AOT (`ngc --noEmit`) aprovadas com 0 erros?
