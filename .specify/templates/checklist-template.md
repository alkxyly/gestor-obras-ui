# Checklist de Qualidade: [NOME DA FEATURE]

**Propósito**: Validar qualidade, completude e conformidade da especificação, plano e entrega antes de avançar de fase.  
**Criado em**: `[AAAA-MM-DD]`  
**Feature**: [spec.md](../spec.md)

---

## Qualidade da Especificação
- [ ] CHK001 O objetivo e o escopo ("o que" e "por quê") estão claros e sem detalhes prematuros de implementação?
- [ ] CHK002 Todas as histórias de usuário possuem prioridade e cenários de aceite testáveis (Dado/Quando/Então)?
- [ ] CHK003 Não restam marcadores `[PRECISA ESCLARECIMENTO]` em aberto?
- [ ] CHK004 Casos de borda (lista vazia, erro de API, permissão negada, campos inválidos, mobile) foram especificados?

## Conformidade Arquitetural (Constituição)
- [ ] CHK005 Trechos/padrões muito reutilizados foram extraídos em componentes reutilizáveis (`shared/`) ou reaproveitam componentes existentes?
- [ ] CHK006 Todos os modelos e DTOs estão tipados sem uso de `any`?
- [ ] CHK007 Inscrições RxJS usam `| async`, `takeUntilDestroyed()` ou limpeza em `ngOnDestroy`?
- [ ] CHK008 Formulários utilizam `ReactiveFormsModule` com validações explícitas?
- [ ] CHK009 Erros HTTP são tratados com `catchError` nos serviços e exibem feedback claro em pt-BR?
- [ ] CHK010 Rotas respeitam lazy loading, `AuthGuard` e permissões (`Role`) aplicáveis?

## Padrão Visual Sakai / PrimeNG / PrimeFlex
- [ ] CHK011 O layout segue abordagem **Mobile First** (PrimeFlex) e respeita a **navegação por tabs** na versão mobile (sem sobreposição de conteúdo ou scroll horizontal indevido)?
- [ ] CHK012 Cabeçalhos de página seguem o padrão unificado (título + ícone PrimeIcons + subtítulo + botão primário)?
- [ ] CHK013 Rodapés de formulário seguem o padrão responsivo (Voltar à esquerda, ação primária à direita)?
- [ ] CHK014 Tabelas usam `<p-table>` e ações usam `.action-buttons-group` com `[rounded]="true" [text]="true"`, severidade padronizada e `pTooltip`?
- [ ] CHK015 `FormArray` / listas dinâmicas usam cards padronizados com badges e botão circular de remoção?

## Verificação e Entrega
- [ ] CHK016 Testes unitários (`*.spec.ts`) foram criados/atualizados **e efetivamente executados e verificados** em `ChromeHeadlessCI` com 100% de aprovação e sem erros de console/runtime?
- [ ] CHK017 `npm run build` executa sem erros e dentro dos budgets do `angular.json`?
