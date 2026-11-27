# Plano de Implementação Técnica: Módulo de Gestão de Equipamentos — Cadastro de Equipamentos

**Branch**: `001-cadastro-equipamentos` | **Data**: `2026-11-26` | **Spec**: [spec.md](./spec.md)  
**Entrada**: Especificação funcional esclarecida em [spec.md](./spec.md) e contratos em [contracts/equipamentos-api.md](./contracts/equipamentos-api.md)

---

## 1. Resumo Técnico

Implementação do novo módulo lazy-loaded **Gestão de Equipamentos** (`EquipamentosModule`) em Angular 17 + PrimeNG 17 + PrimeFlex 3.3.1, protegido pela role `ROLE_GERENCIAR_EQUIPAMENTO` via `AuthGuard`, com foco no **Cadastro de Equipamentos** (`CadastrarEquipamentoComponent`) e no **fluxo de upload opcional de certificado PDF em 2 etapas** (`POST /api/v1/upload` + `PUT <uploadSignedUrl>` sem `Authorization` + `POST /api/v1/equipamentos`).

Seguindo a Constituição v1.2.0 do projeto:
- Extração de um componente reutilizável **`UploadPdfComponent`** em `src/app/demo/components/shared/upload-pdf/` (pronto para reuso na futura edição de equipamentos e outros módulos).
- Abordagem **Mobile First** no formulário e criação do componente **`AppMobileTabsComponent`** no layout Sakai (`src/app/layout/`) para fornecer **navegação por tabs** na versão mobile (`< 992px`) com acesso ao módulo de Equipamentos e respeito às roles do usuário.
- Inclusão da rota e componente base **`ListarEquipamentosComponent`** em `/equipamentos` para receber o redirecionamento pós-cadastro (`201 Created`) sem erro 404, deixando o módulo preparado para a próxima entrega (listagem paginada + edição).

---

## 2. Contexto Técnico

- **Framework / Linguagem**: Angular `^17.0.5` / TypeScript `~5.2.2` / RxJS `~7.8.1`
- **UI / Estilização**: PrimeNG `17.2.0`, PrimeFlex `^3.3.1`, PrimeIcons `6.0.1`, Template Sakai, SCSS
- **Módulos / Serviços Impactados**:
  - `AppRoutingModule` (nova rota lazy-loaded `/equipamentos`)
  - `AppMenuComponent` e `AppLayoutModule` / `AppLayoutComponent` (item de menu Equipamentos + navegação por tabs mobile)
  - `SharedModule` (novo componente reutilizável `UploadPdfComponent`)
  - `core/model.ts` (`Role.GERENCIAR_EQUIPAMENTO`, `CadastrarEquipamentoDTO`, `EquipamentoDTO`)
  - `UploadService` (refinamento tipado sem `any` com garantia de `Content-Type: application/pdf` e `catchError`)
  - `DateUtilsService` (utilitário puro `formatarDataIsoLocal` sem deslocamento de fuso UTC)
  - `UsuarioService` (reuso de `listarEncarregado()`)
  - Novo `EquipamentoService` (`POST /api/v1/equipamentos` com tipagem forte e `catchError`)
  - Novo `EquipamentosModule` + `EquipamentosRoutingModule` + `CadastrarEquipamentoComponent` + `ListarEquipamentosComponent` (base)
- **Integração Backend (API)**:
  - `GET ${environment.apiUrl}/api/v1/usuarios/encarregado`
  - `POST ${environment.apiUrl}/api/v1/upload`
  - `PUT <uploadSignedUrl>` (direto ao S3 via `fetch`, sem `Authorization`, `Content-Type: application/pdf`)
  - `POST ${environment.apiUrl}/api/v1/equipamentos` → `201 Created` (`EquipamentoDTO`)
- **Autenticação / Autorização**: `AuthGuard` com `data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }` e checagem via `AuthService.temPermissao(Role.GERENCIAR_EQUIPAMENTO)` no menu lateral e nas tabs mobile.
- **Notificações (Toast)**: Reutilizar o `MessageService` raiz provido em `AppModule` (onde reside `<p-toast/>` em `app.component.html`). **Não** redeclarar `MessageService` em `EquipamentosModule.providers` para evitar instância isolada invisível.
- **Testes**: Jasmine + Karma (`npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`)
- **Restrições**: Budgets do `angular.json` (`initial` <= 5mb, `anyComponentStyle` <= 8kb), interface 100% em `pt-BR`, Mobile First sem scroll horizontal.

---

## 3. Constitution Check *(obrigatório antes de codificar)*

Validação contra `.specify/memory/constitution.md` (v1.2.0):

- [x] **Componentização & Reuso**: Upload de certificado PDF extraído para componente reutilizável `UploadPdfComponent` em `src/app/demo/components/shared/upload-pdf/` com `@Input()`/`@Output()` tipados; navegação mobile por tabs encapsulada em `AppMobileTabsComponent`.
- [x] **Sem `any`**: Todos os novos DTOs, interfaces, FormGroups tipados (`FormControl<...>`), assinaturas de `EquipamentoService` e método atualizado de `UploadService` sem uso de `any`.
- [x] **RxJS seguro**: Lista de encarregados exposta como `Observable<UsuarioDTO[]>` com `| async` (ou `takeUntilDestroyed(this.destroyRef)`); submissão encadeada de forma reativa (`of`/`switchMap`/`finalize`) com `takeUntilDestroyed(this.destroyRef)`.
- [x] **ReactiveFormsModule**: Formulário construído com `NonNullableFormBuilder` / `FormGroup` tipado, validadores síncronos (`Validators.required`, validador cross-field de intervalo de datas `dataValidade >= dataUltimoCertificado`) e mensagens de erro claras.
- [x] **Tratamento de Erros**: `catchError` em `EquipamentoService` e `UploadService`; erros de S3 (`fetch`) tratados explicitamente com toast pt-BR (já que `fetch` não passa pelo `errorInterceptor`); erros HTTP de API integrados ao `errorInterceptor` sem duplicar toasts.
- [x] **Padrão Visual Sakai/PrimeNG**: Page Header unificado, Form Footer responsivo (`flex-column-reverse sm:flex-row`), ícones `primeicons 6.0.1`, componentes PrimeNG (`inputText`, `p-dropdown`, `p-calendar`, `p-button`, `p-divider`).
- [x] **Mobile First & Navegação por Tabs**: Layout construído Mobile First (`col-12` → `md:col-6`), sem scroll horizontal; barra de tabs fixa no rodapé em mobile (`AppMobileTabsComponent`) com padding inferior seguro em `.layout-main-container`.
- [x] **Lazy Loading & Guard**: Rota `/equipamentos` carregada via `loadChildren` em `AppRoutingModule`, protegida por `AuthGuard` e `data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }`.
- [x] **Testes Unitários**: Cobertura prevista para `EquipamentoService`, `UploadService`, `DateUtilsService`, `UploadPdfComponent`, `CadastrarEquipamentoComponent` e `AppMobileTabsComponent`.

---

## 4. Estrutura de Arquivos Impactados

```text
src/app/
├── app-routing.module.ts                                       # [alterar] adicionar rota lazy 'equipamentos'
├── layout/
│   ├── app.layout.module.ts                                    # [alterar] declarar AppMobileTabsComponent
│   ├── app.layout.component.html                               # [alterar] renderizar <app-mobile-tabs> e classe de espaçamento mobile
│   ├── app.menu.component.ts                                   # [alterar] adicionar seção 'Equipamentos' com Role.GERENCIAR_EQUIPAMENTO
│   ├── app.mobile-tabs.component.ts                            # [novo] barra de navegação por tabs (mobile < 992px)
│   ├── app.mobile-tabs.component.html                          # [novo]
│   ├── app.mobile-tabs.component.scss                          # [novo]
│   └── app.mobile-tabs.component.spec.ts                       # [novo] testes de visibilidade por role e navegação
└── demo/
    ├── service/
    │   ├── DateUtilService.ts                                  # [alterar] adicionar formatarDataIsoLocal(date)
    │   ├── DateUtilService.spec.ts                             # [novo] testes de formatação YYYY-MM-DD sem drift UTC
    │   ├── upload.service.ts                                   # [alterar] tipar uploadFile (sem any), garantir Content-Type e catchError
    │   ├── upload.service.spec.ts                              # [novo] testes Etapa A (POST) e Etapa B (PUT sem Authorization)
    │   ├── equipamento.service.ts                              # [novo] POST /api/v1/equipamentos com catchError
    │   └── equipamento.service.spec.ts                         # [novo] testes HTTP sucesso (201) e erros (400/409/500)
    └── components/
        ├── core/
        │   └── model.ts                                        # [alterar] adicionar Role.GERENCIAR_EQUIPAMENTO, CadastrarEquipamentoDTO, EquipamentoDTO
        ├── shared/
        │   ├── shared.module.ts                                # [alterar] declarar e exportar UploadPdfComponent (importar TooltipModule)
        │   └── upload-pdf/
        │       ├── upload-pdf.component.ts                     # [novo] componente reutilizável de seleção/validação de PDF (≤ 5MB)
        │       ├── upload-pdf.component.html                   # [novo] UI Mobile First com input accept="application/pdf,.pdf"
        │       ├── upload-pdf.component.scss                   # [novo]
        │       └── upload-pdf.component.spec.ts                # [novo] testes MIME, tamanho 0, > 5MB, substituir/remover
        └── equipamentos/
            ├── equipamentos.module.ts                          # [novo] ReactiveFormsModule, SharedModule, PrimeNG (sem re-prover MessageService)
            ├── equipamentos-routing.module.ts                  # [novo] '' -> Listar, 'novo' -> Cadastrar (com AuthGuard + role)
            ├── cadastrar-equipamento/
            │   ├── cadastrar-equipamento.component.ts          # [novo] FormGroup tipado, fluxo 2 etapas condicional, redirect /equipamentos
            │   ├── cadastrar-equipamento.component.html        # [novo] Page Header, formulário Mobile First, UploadPdfComponent, Form Footer
            │   ├── cadastrar-equipamento.component.scss        # [novo]
            │   └── cadastrar-equipamento.component.spec.ts     # [novo] testes validações, com/sem PDF, falha S3 abortando POST, redirect
            └── listar-equipamentos/
                ├── listar-equipamentos.component.ts            # [novo] tela base destino do redirecionamento pós-cadastro
                ├── listar-equipamentos.component.html          # [novo] Page Header + CTA "Novo Equipamento" (preparada p/ 002-listar-equipamentos)
                ├── listar-equipamentos.component.scss          # [novo]
                └── listar-equipamentos.component.spec.ts       # [novo] teste básico de renderização e navegação para /equipamentos/novo
```

---

## 5. Modelo de Dados e Contratos de API

Detalhamento completo de interfaces, enum, formulário tipado e regras de validação em [data-model.md](./data-model.md) e [contracts/equipamentos-api.md](./contracts/equipamentos-api.md).

### Fluxo Reativo de Submissão (`CadastrarEquipamentoComponent`)

```text
Clique em "Salvar Equipamento"
  │
  ├─► Formulário inválido ou salvando === true?
  │     └─► Sim: markAllAsTouched() + feedback visual (aborta)
  │
  ├─► salvando = true
  │
  ├─► Possui arquivo PDF selecionado?
  │     ├─► SIM:
  │     │     1. UploadService.obterUrlPreAssinada({ originalFileName, contentLength })
  │     │        └─► Erro: aborta cadastro (errorInterceptor exibe toast)
  │     │     2. switchMap → UploadService.uploadFile(uploadSignedUrl, file, 'application/pdf')
  │     │        └─► PUT sem Authorization + Content-Type: application/pdf
  │     │        └─► Erro: aborta cadastro + exibe toast pt-BR de falha no upload
  │     │     3. switchMap → EquipamentoService.cadastrar({ ...payload, certificado: remoteFileName })
  │     │
  │     └─► NÃO:
  │           1. EquipamentoService.cadastrar({ ...payload, certificado: null })
  │
  ├─► Sucesso (201 Created):
  │     - messageService.add({ severity: 'success', summary: 'Sucesso', detail: 'Equipamento cadastrado com sucesso!' })
  │     - router.navigate(['/equipamentos'])
  │
  └─► finalize(() => salvando = false)
```

---

## 6. Decisões Arquiteturais e Pesquisa (Phase 0)

As decisões técnicas detalhadas, riscos avaliados e alternativas descartadas estão documentadas em [research.md](./research.md):

1. **Reutilização e fortalecimento do `UploadService`**: aproveitar o serviço já existente em `src/app/demo/service/upload.service.ts` (que já usa `fetch` fora do `HttpClient`, garantindo ausência de `Authorization`), removendo `any`, forçando `Content-Type: application/pdf` como parâmetro/fallback e adicionando `catchError`.
2. **Componente reutilizável `UploadPdfComponent` em `shared/`**: utiliza `<input type="file" accept="application/pdf,.pdf" />` estilizado Mobile First para garantir total controle sobre validação de extensão/MIME, tamanho `<= 5 MB` (`5.242.880` bytes), exibição do arquivo selecionado e futura compatibilidade com `existingFileName` na edição.
3. **Navegação Mobile por Tabs (`AppMobileTabsComponent`)**: introduzida no `AppLayoutComponent` apenas em viewports `< 992px`, exibindo tabs principais filtradas por permissão (`Início`, `RDO`, `Equipamentos`, `Contratos`, `Menu`), com `padding-bottom` seguro no container principal mobile.
4. **Formatação local de datas (`YYYY-MM-DD`)**: helper puro em `DateUtilsService` evitando bug de fuso horário de `Date.toISOString()` no Brasil (`UTC-3`).
5. **Toast compartilhado**: usar o `MessageService` singleton do `AppModule` sem sombreamento no `EquipamentosModule`.
6. **Tela base `ListarEquipamentosComponent`**: garante destino funcional em `/equipamentos` após `201 Created` sem misturar o escopo da listagem paginada completa (próxima feature).

---

## 7. Estratégia de Testes e Validação

- **Testes Unitários (Karma + Jasmine)**:
  - `DateUtilsService`: formatação `YYYY-MM-DD` sem variação de fuso horário, valores `null`/`undefined`.
  - `UploadService`: `POST /api/v1/upload` com `HttpTestingController` + mock de `window.fetch` garantindo `method: 'PUT'`, `Content-Type: 'application/pdf'` e ausência de `Authorization`.
  - `EquipamentoService`: `POST /api/v1/equipamentos` com payload completo e mínimo (sem certificado), além de propagação de erro via `catchError`.
  - `UploadPdfComponent`: aceitação de `.pdf` válido ≤ 5 MB, rejeição de extensão/MIME não-PDF, rejeição de arquivo vazio (0 bytes) e > 5 MB, remoção e substituição de arquivo.
  - `CadastrarEquipamentoComponent`: carregamento de encarregados via `UsuarioService.listarEncarregado()`, validação de campos obrigatórios, validação de `dataValidade < dataUltimoCertificado`, envio direto sem PDF, fluxo 2 etapas com PDF, aborto do `POST /api/v1/equipamentos` em erro de upload/S3 preservando formulário, bloqueio de submissão dupla e redirecionamento para `/equipamentos` após sucesso.
  - `AppMobileTabsComponent`: exibição condicional da tab `Equipamentos` conforme `Role.GERENCIAR_EQUIPAMENTO` e abertura do drawer de menu.
- **Validação de Build e CI**:
  - `npm run build`
  - `npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`
  - Verificação manual guiada em [quickstart.md](./quickstart.md).

---

## 8. Registro de Desvios da Constituição

| Regra da Constituição | Motivo do Desvio | Alternativa mais simples rejeitada |
| :--- | :--- | :--- |
| *Nenhum desvio necessário* | Todos os requisitos e padrões da Constituição v1.2.0 são atendidos integralmente. | — |
