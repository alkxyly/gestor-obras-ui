# Checklist de Qualidade: Listagem Paginada de Equipamentos

**Propósito**: Validar qualidade, completude e conformidade da especificação, plano e entrega.  
**Criado em**: `2026-11-27`  
**Atualizado em**: `2026-11-27`  
**Feature**: [spec.md](../spec.md)

---

## Qualidade da Especificação
- [x] CHK001 O objetivo e o escopo ("o que" e "por quê") estão claros e sem detalhes prematuros de implementação?
- [x] CHK002 Todas as histórias de usuário possuem prioridade e cenários de aceite testáveis (Dado/Quando/Então)?
- [x] CHK003 Não restam marcadores `[PRECISA ESCLARECIMENTO]` em aberto? *(Todos os 5 pontos resolvidos no `/speckit.clarify`)*
- [x] CHK004 Casos de borda (lista vazia, filtros sem resultado, erro de API, equipamento sem certificado, exclusão do último item da página, mobile) foram especificados?

## Conformidade Arquitetural (Constituição)
- [x] CHK005 Padrões reutilizáveis extraídos (`StatusValidadeComponent` em `shared/` e `Pagination<T>` em `core/model.ts`)?
- [x] CHK006 Todos os modelos e DTOs (`Pagination<T>`, `EquipamentoFiltroDTO`, `EquipamentoDTO` com `id: number`, `responsavelNome`, `certificadoUrl`) tipados sem `any`?
- [x] CHK007 Inscrições RxJS usam `| async` (`encarregados$`), `switchMap` e `takeUntilDestroyed(this.destroyRef)`?
- [x] CHK008 Barra de filtros utiliza `ReactiveFormsModule` (`FormGroup<EquipamentoFiltroFormControls>`)?
- [x] CHK009 Erros HTTP tratados com `catchError` em `EquipamentoService` (`listar`/`excluir`) com estado de erro + retry em pt-BR?
- [x] CHK010 Rotas `/equipamentos` e `/equipamentos/editar/:id` mantêm lazy loading, `AuthGuard` e `ROLE_GERENCIAR_EQUIPAMENTO`?

## Padrão Visual Sakai / PrimeNG / PrimeFlex
- [x] CHK011 Abordagem **Mobile First** (`responsiveLayout="stack"` com cards no mobile) e compatibilidade com a barra de tabs mobile implementadas?
- [x] CHK012 `<p-table>` lazy (`porPagina=10`, sem `ordenacao`/`direcao`), cabeçalho unificado e `.action-buttons-group` com `pTooltip` implementados e bindings verificados no PrimeNG 17.2.0?
- [x] CHK013 Compilação Angular AOT (`ngc --noEmit`) validada sem erros?

## Verificação e Entrega
- [ ] CHK014 Testes unitários (`*.spec.ts`) escritos e tipados (`TSC_SPEC=0`); pendente execução em `ChromeHeadlessCI` no terminal local/CI (interrompida aqui por reinício de memória do host).
- [x] CHK015 Compilação TypeScript (`tsconfig.app.json` + `tsconfig.spec.json`) e Angular AOT (`ngc --noEmit`) aprovadas com 0 erros.
