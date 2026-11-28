# Plano de Implementação Técnica: Listagem Paginada de Equipamentos

**Branch**: `002-listar-equipamentos` | **Data**: `2026-11-27` | **Spec**: [spec.md](./spec.md)  
**Entrada**: Especificação funcional esclarecida em [spec.md](./spec.md) e contratos em [contracts/equipamentos-listar-api.md](./contracts/equipamentos-listar-api.md)

---

## 1. Resumo Técnico

Evolução da rota `/equipamentos` (`ListarEquipamentosComponent`) no módulo lazy-loaded `EquipamentosModule` para implementar a **listagem paginada server-side** consumindo `GET /api/v1/equipamentos` (padrão de **10 itens por página**, **sem ordenação enviada** pelo front-end), filtros reativos (`search` com debounce e `responsavelId` com lista de encarregados), **status visual de validade** encapsulado em componente reutilizável (`StatusValidadeComponent` em `shared/`), e ações por item em `.action-buttons-group` (**Visualizar certificado PDF em nova aba**, **Baixar certificado PDF**, **Atualizar** e **Excluir** com confirmação via `<p-confirmDialog>`).

---

## 2. Contexto Técnico

- **Framework / Linguagem**: Angular `^17.0.5` / TypeScript `~5.2.2` / RxJS `~7.8.1`
- **UI / Estilização**: PrimeNG `17.2.0` (`TableModule`, `TagModule`, `ConfirmDialogModule`, `DropdownModule`, `InputTextModule`, `ButtonModule`, `TooltipModule`), PrimeFlex `^3.3.1`, PrimeIcons `6.0.1`, Sakai
- **Módulos / Serviços Impactados**:
  - `core/model.ts` (`Pagination<T>`, `EquipamentoFiltroDTO`, atualização de `EquipamentoDTO` com `id: number`, `responsavelNome`, `certificadoUrl`)
  - `DateUtilsService` (adição de `formatarDataIsoBr` para exibir `YYYY-MM-DD` como `dd/MM/yyyy` sem drift UTC-3)
  - `SharedModule` (novo componente reutilizável `StatusValidadeComponent` + `TagModule`)
  - `EquipamentoService` (novos métodos `listar(filtro)` e `excluir(id)` com `catchError`)
  - `EquipamentosModule` e `EquipamentosRoutingModule` (adição de `TableModule`, `ConfirmDialogModule` e rota `editar/:id` protegida por `ROLE_GERENCIAR_EQUIPAMENTO`)
  - `ListarEquipamentosComponent` (substituição do placeholder pela listagem paginada Mobile First)
  - Atualização de mocks nos testes da `001-cadastro-equipamentos` onde `EquipamentoDTO.id` passou de `string` para `number`
- **Integração Backend (API)**:
  - `GET ${environment.apiUrl}/api/v1/equipamentos?pagina=0&porPagina=10[&search=...][&responsavelId=...]` → `200 OK` (`Pagination<EquipamentoDTO>`)
  - `DELETE ${environment.apiUrl}/api/v1/equipamentos/{id}` → `204 No Content` / `200 OK`
  - `GET ${environment.apiUrl}/api/v1/usuarios/encarregado` → `200 OK` (`UsuarioDTO[]`)
- **Singletons Compartilhados**: Reutilizar `MessageService` e `ConfirmationService` já providos em `AppModule` (não re-prover em `EquipamentosModule`).
- **Testes**: Jasmine + Karma (`ChromeHeadlessCI`).

---

## 3. Constitution Check *(obrigatório antes de codificar)*

Validação contra `.specify/memory/constitution.md` (`v1.2.0`):

- [x] **Componentização & Reuso**: Criação de `StatusValidadeComponent` em `src/app/demo/components/shared/status-validade/` (exportado por `SharedModule`) e tipo genérico `Pagination<T>` em `core/model.ts`.
- [x] **Sem `any`**: Uso de `TableLazyLoadEvent`, `Pagination<EquipamentoDTO>`, `EquipamentoFiltroDTO`, `FormGroup<EquipamentoFiltroFormControls>` e `StatusValidadeCertificado` sem nenhum `any`.
- [x] **RxJS seguro**: `encarregados$` com `| async`; debounce de `search`, carregamento paginado (`switchMap` cancelando requisições anteriores em voo) e exclusão gerenciados com `takeUntilDestroyed(this.destroyRef)`.
- [x] **ReactiveFormsModule**: Barra de filtros construída com `NonNullableFormBuilder` / `FormGroup` tipado (`search`, `responsavelId`).
- [x] **Tratamento de Erros**: `catchError` em `EquipamentoService.listar` e `excluir`; tratamento de estado de erro na listagem com botão `"Tentar novamente"` e preservação da tabela funcional se a carga de encarregados falhar.
- [x] **Padrão Visual Sakai/PrimeNG**: Page Header unificado, `<p-table>` lazy com `responsiveLayout="stack"`, `.action-buttons-group` com botões `[rounded]="true" [text]="true"`, severidades padronizadas (`help`, `info`, `danger`) e `pTooltip` obrigatório em todas as ações.
- [x] **Mobile First & Navegação por Tabs**: Filtros em coluna única no mobile (`col-12` → `md:col-*`), tabela empilhada (`responsiveLayout="stack"`, `breakpoint="960px"`) sem scroll horizontal e respeitando a barra inferior de tabs (`AppMobileTabsComponent`).
- [x] **Lazy Loading & Guard**: Rota `/equipamentos` e `/equipamentos/editar/:id` sob `AuthGuard` e `data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }`.
- [x] **Testes Unitários**: Cobertura prevista para `DateUtilsService.formatarDataIsoBr`, `StatusValidadeComponent`, `EquipamentoService` (`listar`/`excluir`) e `ListarEquipamentosComponent`.

---

## 4. Estrutura de Arquivos Impactados

```text
src/app/demo/
├── service/
│   ├── DateUtilService.ts                                         # [alterar] adicionar formatarDataIsoBr + parseDataIsoLocal
│   ├── DateUtilService.spec.ts                                    # [alterar] testes de formatação dd/MM/yyyy sem drift UTC
│   ├── equipamento.service.ts                                     # [alterar] adicionar listar(filtro) e excluir(id)
│   └── equipamento.service.spec.ts                                # [alterar] atualizar mock id: number + testes listar() e excluir()
└── components/
    ├── core/
    │   └── model.ts                                               # [alterar] adicionar Pagination<T>, EquipamentoFiltroDTO; alinhar EquipamentoDTO
    ├── shared/
    │   ├── shared.module.ts                                       # [alterar] declarar/exportar StatusValidadeComponent + TagModule
    │   └── status-validade/
    │       ├── status-validade.component.ts                       # [novo] componente reutilizável de badge de validade (Válido/A vencer/Vencido/Sem validade)
    │       ├── status-validade.component.html                     # [novo]
    │       ├── status-validade.component.scss                     # [novo]
    │       └── status-validade.component.spec.ts                  # [novo] testes para todos os 4 status e tooltips
    └── equipamentos/
        ├── equipamentos.module.ts                                 # [alterar] importar TableModule e ConfirmDialogModule
        ├── equipamentos-routing.module.ts                         # [alterar] adicionar rota 'editar/:id' (AuthGuard + ROLE_GERENCIAR_EQUIPAMENTO)
        ├── cadastrar-equipamento/
        │   └── cadastrar-equipamento.component.spec.ts            # [alterar] atualizar mock id: number
        └── listar-equipamentos/
            ├── listar-equipamentos.component.ts                   # [alterar] paginação lazy, filtros reativos, ações Certificado/Atualizar/Excluir
            ├── listar-equipamentos.component.html                 # [alterar] Page Header, barra de filtros Mobile First, <p-table> stack, <p-confirmDialog>
            ├── listar-equipamentos.component.scss                 # [alterar] estilos Mobile First para stack table e ações
            └── listar-equipamentos.component.spec.ts              # [alterar] testes paginação, filtros, certificado, atualizar, excluir com confirmação
```

---

## 5. Fluxo Reativo de Listagem e Exclusão (`ListarEquipamentosComponent`)

```text
Eventos que disparam recarga (paginação, filtro search com debounce 400ms, filtro responsavelId, limpar, retry, pós-exclusão)
  │
  ├─► filtroAlterado? → reset first = 0, pagina = 0
  │
  ├─► consultaTrigger$.next()
  │     └─► switchMap (cancela requisição anterior em voo)
  │           └─► EquipamentoService.listar({ pagina, porPagina, search?, responsavelId? })
  │                 ├─► Sucesso: equipamentos = res.itens, totalRegistros = res.total, erroCarregar = false
  │                 └─► Erro: equipamentos = [], erroCarregar = true (oferece botão "Tentar novamente")
  │
  └─► Ações por linha:
        ├─► Visualizar Certificado: window.open(certificadoUrl, '_blank', 'noopener,noreferrer')
        ├─► Baixar Certificado: download direto via link/helper para certificadoUrl
        ├─► Atualizar: router.navigate(['/equipamentos/editar', equipamento.id])
        └─► Excluir: ConfirmationService.confirm(...)
              └─► Aceito → EquipamentoService.excluir(id)
                    ├─► Sucesso: toast pt-BR; se ultimo item da página > 0 → recua pagina - 1; recarrega lista
                    └─► Erro: errorInterceptor exibe feedback; tabela permanece consistente
```

---

## 6. Decisões Arquiteturais e Pesquisa (Phase 0)

Ver detalhamento completo em [research.md](./research.md):
1. Alinhamento do `EquipamentoDTO` (`id: number`, `responsavelNome`, `certificadoUrl`) e `Pagination<T>` genérico.
2. Conversão local de datas ISO (`YYYY-MM-DD` → `dd/MM/yyyy`) sem uso do `DatePipe` direto em string `YYYY-MM-DD` (evita bug de -1 dia em `UTC-3`).
3. Componente reutilizável `StatusValidadeComponent` em `shared/` com cálculo puramente local e `diasAlerta = 30`.
4. `TableLazyLoadEvent` tipado + `switchMap` para evitar race conditions em digitação rápida no campo `search`.
5. `<p-table responsiveLayout="stack" breakpoint="960px">` com `.p-column-title` para experiência Mobile First sem scroll horizontal.
6. Ação de certificado dupla e ergonômica: abrir em nova aba (`pi pi-external-link` ou `pi pi-file-pdf`) + opção de download (`pi pi-download`), ambos respeitando severidade `help` e `pTooltip`.

---

## 7. Estratégia de Testes e Validação

- `DateUtilsService.spec.ts`: `formatarDataIsoBr('2027-11-26') === '26/11/2027'`, nulos/vazios → `'-'`, `parseDataIsoLocal`.
- `StatusValidadeComponent.spec.ts`: testa `VENCIDO` (< hoje), `A_VENCER` (hoje e +30 dias), `VALIDO` (+31 dias) e `SEM_VALIDADE` (`null`/vazio).
- `EquipamentoService.spec.ts`: `listar()` enviando apenas `pagina` e `porPagina` (sem `ordenacao`/`direcao`), enviando `search` e `responsavelId` quando preenchidos, omitindo vazios; `excluir(id)` chamando `DELETE /api/v1/equipamentos/{id}` e propagando erros via `catchError`.
- `ListarEquipamentosComponent.spec.ts`: carregamento inicial (`pagina=0`, `porPagina=10`), troca de página/rows, filtro `search` e `responsavelId` resetando `pagina=0`, limpar filtros, estado de erro + retry, abrir certificado em nova aba (`noopener,noreferrer`), navegar para `/equipamentos/editar/:id`, confirmar/cancelar exclusão e recuo de página ao excluir o último item da página > 0.
- Validação técnica: `tsc --noEmit`, `ngc --noEmit` (AOT) e testes em `ChromeHeadlessCI`.

---

## 8. Registro de Desvios da Constituição

| Regra da Constituição | Motivo do Desvio | Alternativa mais simples rejeitada |
| :--- | :--- | :--- |
| *Nenhum desvio necessário* | Todos os requisitos e padrões da Constituição `v1.2.0` são atendidos integralmente. | — |
