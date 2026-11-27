# Checklist de Qualidade da Especificação: Cadastro de Equipamentos

**Propósito**: Validar completude, clareza e aderência da especificação, plano e entrega.  
**Criado em**: `2026-11-26`  
**Atualizado em**: `2026-11-26`  
**Feature**: [spec.md](../spec.md)

---

## Qualidade da Especificação
- [x] CHK001 O objetivo e o escopo ("o que" e "por quê") estão claros e sem detalhes prematuros de implementação?
- [x] CHK002 Todas as histórias de usuário possuem prioridade e cenários de aceite testáveis (Dado/Quando/Então)?
- [x] CHK003 Não restam marcadores `[PRECISA ESCLARECIMENTO]` em aberto? *(Todos os 5 pontos resolvidos no `/speckit.clarify`)*
- [x] CHK004 Casos de borda (falha de upload S3, erro de API, arquivo inválido, submissão dupla, mobile) foram especificados?

## Conformidade Arquitetural (Constituição)
- [x] CHK005 Trechos/padrões reutilizados extraídos em componentes reutilizáveis (`UploadPdfComponent` em `shared/` e `AppMobileTabsComponent` em `layout/`)?
- [x] CHK006 Todos os modelos e DTOs estão tipados sem uso de `any` (`CadastrarEquipamentoDTO`, `EquipamentoDTO`, `EquipamentoFormControls`, `MobileTabItem`, `UploadService`)?
- [x] CHK007 Inscrições RxJS usam `| async` (`encarregados$`) e `takeUntilDestroyed(this.destroyRef)`?
- [x] CHK008 Formulários utilizam `ReactiveFormsModule` com validações explícitas (`required`, `pattern(/\S/)`, `validarIntervaloDatasCertificado`)?
- [x] CHK009 Erros HTTP são tratados com `catchError` em `EquipamentoService` e `UploadService` e exibem feedback claro em pt-BR (inclusive para falhas do S3 via `fetch`)?
- [x] CHK010 Rotas respeitam lazy loading (`AppRoutingModule`), `AuthGuard` e a permissão `ROLE_GERENCIAR_EQUIPAMENTO`?

## Padrão Visual Sakai / PrimeNG / PrimeFlex
- [x] CHK011 Layout segue abordagem **Mobile First** (PrimeFlex) e integra **navegação por tabs** na versão mobile (`< 992px`) com padding inferior seguro?
- [x] CHK012 Cabeçalho unificado e rodapé responsivo implementados conforme Constituição v1.2.0?
- [x] CHK013 Compilação Angular AOT (`ngc --noEmit`) e templates validados em runtime nos testes Karma/Jasmine sem erros?

## Verificação e Entrega
- [x] CHK014 Testes unitários (`*.spec.ts`) criados e passando em `ChromeHeadlessCI` (**33 de 33 aprovados**)?
- [ ] CHK015 `npm run build` de produção validado no terminal local / GitLab CI *(compilação `tsc --noEmit` e `ngc --noEmit` AOT passaram com 0 erros; `ng build` atingiu limite de RAM do ambiente durante minificação)*.
