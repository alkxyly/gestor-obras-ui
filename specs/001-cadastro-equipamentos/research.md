# Pesquisa Técnica e Decisões Arquiteturais (Phase 0) — `001-cadastro-equipamentos`

## 1. Fluxo de Upload S3 em 2 Etapas sem Header `Authorization`

- **Descoberta na base**: Já existe `UploadService` em `src/app/demo/service/upload.service.ts` com:
  - `obterUrlPreAssinada(uploadRequestDTO: UploadRequestDTO)` → `POST /api/v1/upload` via `HttpClient` (envia Bearer JWT automaticamente via `@auth0/angular-jwt`).
  - `uploadFile(url: string, file: File)` → `PUT <uploadSignedUrl>` via `fetch()` nativo (não passa pelos interceptors do Angular nem pelo `@auth0/angular-jwt`, garantindo que **nenhum header `Authorization`** seja enviado ao S3).
- **Lacunas encontradas no `UploadService` atual**:
  1. Retorno tipado como `Observable<any>` (viola a Constituição).
  2. Cabeçalho usa `'Content-Type': file.type`; no Windows/browsers, alguns arquivos `.pdf` podem vir com `file.type === ''`, o que faria o S3 rejeitar a assinatura se a URL pré-assinada exigir `Content-Type: application/pdf`.
  3. Não utiliza `catchError` na Etapa A (`obterUrlPreAssinada`).
- **Decisão**: Manter retrocompatibilidade com módulos existentes (`solicitacao-compra`, `relatorio-diario`), tipando `uploadFile(url: string, file: File, contentType?: string): Observable<Response>` e resolvendo o header como `contentType || file.type || 'application/octet-stream'`. No cadastro de equipamentos, passar explicitamente `'application/pdf'`.

---

## 2. Tratamento de Erros HTTP vs. Erros de `fetch()` (S3)

- **Descoberta na base**:
  - `CoreModule` registra `errorInterceptor` (`global-error.interceptor.ts`), que intercepta automaticamente erros de `HttpClient` (status `0`, `400`, `401`, `403`, `404`, `409`, `500`) e exibe toast via `MessageService`.
  - `AppComponent` declara `<p-toast/>` e `AppModule` provê `MessageService`.
  - Atenção: módulos que re-provêem `MessageService` (como ocorreu em `SolicitacaoCompraModule`) criam instância local desconectada do `<p-toast/>` global caso não tenham seu próprio `<p-toast/>`.
- **Decisão**:
  - `EquipamentosModule` **não** re-provê `MessageService` — injeta o singleton do `AppModule`.
  - `EquipamentoService` e `UploadService` usam `catchError` para log/normalização e reemissão tipada do erro.
  - Como o `PUT` ao S3 via `fetch` não passa pelo `errorInterceptor`, o componente exibe toast específico em pt-BR quando a Etapa B falha (`"Não foi possível enviar o certificado PDF. Tente novamente."`) e **aborta** o `POST /api/v1/equipamentos`.

---

## 3. Proteção de Rotas com `ROLE_GERENCIAR_EQUIPAMENTO`

- **Descoberta na base**: `AuthGuard` (`src/app/demo/components/auth/auth.guard.ts`) já valida `next.data['roles']` usando `this.auth.temQualquerPermissao(next.data['roles'])`, redirecionando para `/auth/access` em caso de ausência de permissão.
- **Observação**: Em `AuthService.temPermissao(role)`, `this.jwtPayload?.roles?.includes(role)` deve ser protegido caso `roles` seja indefinido, e na rota filha em `EquipamentosRoutingModule` cada rota deve declarar `canActivate: [AuthGuard]` e `data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }` para garantir bloqueio também por acesso direto via URL.

---

## 4. Navegação Mobile por Tabs no Template Sakai

- **Descoberta na base**: `AppLayoutComponent` (`src/app/layout/app.layout.component.html`) atualmente utiliza apenas `AppTopBarComponent` + `AppSidebarComponent` (menu lateral em drawer no mobile), sem barra de tabs mobile.
- **Exigência da Constituição v1.2.0**: Front-end **Mobile First** com **navegação por tabs** na versão mobile.
- **Decisão**:
  - Criar `AppMobileTabsComponent` em `src/app/layout/` exibido exclusivamente em viewports mobile (`display: flex` abaixo de `992px`, `display: none` em `>= 992px`, alinhado ao breakpoint mobile do Sakai).
  - Barra fixa inferior (`position: fixed; bottom: 0; left: 0; right: 0; height: 64px; z-index: 997`) com suporte a `env(safe-area-inset-bottom)`, destacando a tab ativa (`routerLinkActive="mobile-tab--active"`).
  - Incluir tab **Equipamentos** condicionada à role `ROLE_GERENCIAR_EQUIPAMENTO` e tab **Menu** para acionar `layoutService.onMenuToggle()` (garantindo acesso a módulos secundários).
  - Adicionar `padding-bottom: calc(5rem + env(safe-area-inset-bottom))` no `.layout-main-container` em `< 992px` para que o rodapé dos formulários nunca fique encoberto.

---

## 5. Formatação de Datas (`YYYY-MM-DD`) sem Drift de Fuso Horário

- **Risco identificado**: `new Date(value).toISOString().slice(0, 10)` converte a data para UTC e pode recuar/avançar 1 dia dependendo do fuso (`UTC-3`) e da hora da instância `Date` criada pelo `p-calendar`.
- **Decisão**: Adicionar `formatarDataIsoLocal(data: Date | string | null | undefined): string | null` em `DateUtilsService`, extraindo `getFullYear()`, `getMonth() + 1` e `getDate()` localmente para produzir sempre `YYYY-MM-DD` exato.

---

## 6. Componente Reutilizável de Upload de PDF (`UploadPdfComponent`)

- **Alternativa avaliada e descartada**: Usar `<p-fileUpload mode="basic">` diretamente dentro de `CadastrarEquipamentoComponent`.
  - *Motivo da rejeição*: Mistura lógica de validação PDF (extensão, MIME, 0 bytes, limite 5 MB, exibição de nome/tamanho, remoção/substituição) dentro do formulário de cadastro, duplicando código na futura tela de edição de equipamentos e dificultando testes unitários com `<input type="file" accept="application/pdf,.pdf" />`.
- **Decisão**: Criar `UploadPdfComponent` em `src/app/demo/components/shared/upload-pdf/` (exportado por `SharedModule`), reutilizável no cadastro, na futura edição (suportando `@Input() existingFileName`) e em outros módulos do sistema.
