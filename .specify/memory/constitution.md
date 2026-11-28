# Constituição do Projeto — Gestor de Obras UI (`gestor-obras-ui`)

> **Versão**: 1.3.0  
> **Última atualização**: 2026-11-28  
> **Escopo**: Princípios arquiteturais, padrões visuais, convenções de código e critérios de qualidade não negociáveis para todas as especificações, planos e implementações neste repositório.

---

## 1. Visão Geral e Stack Tecnológica

- **Aplicação**: `gestor-obras-ui` (projeto Angular `sakai-ng` baseado no template Sakai).
- **Framework**: Angular `^17.0.5` (NgModules com lazy loading em `AppRoutingModule`).
- **Linguagem**: TypeScript `~5.2.2` (compatível com regras em `.cursorrules`).
- **Biblioteca de UI**: PrimeNG `17.2.0` + PrimeIcons `6.0.1` + PrimeFlex `^3.3.1` + SCSS.
- **Reatividade & HTTP**: RxJS `~7.8.1`, `HttpClient` com `@auth0/angular-jwt` (`^5.2.0`), `LoadingInterceptor` e `errorInterceptor`.
- **Gráficos, Relatórios e Utilitários**: Chart.js `^3.3.2`, FullCalendar `^6.0.3`, jsPDF `^4.2.1` + `jspdf-autotable` `^5.0.8`, Quill `^1.3.7`.
- **Locale**: `pt-BR` registrado globalmente em `CoreModule` (`LOCALE_ID`).
- **Testes e Qualidade**: Jasmine `~4.6.0` + Karma `~6.4.2` (`ChromeHeadlessCI` no CI), cobertura LCOV/JUnit (`coverage/sakai-ng/lcov.info`, `coverage/junit.xml`), ESLint e SonarQube (`alkxyly-group_gestor-obras-ui`).
- **CI/CD & Container**: GitLab CI (`.gitlab-ci.yml` com Node 20) + Docker/Nginx (`Dockerfile`, `nginx.conf`).

---

## 2. Arquitetura e Organização de Pastas

### Estrutura Atual do Projeto
Os módulos de domínio e infraestrutura atualmente residem em `src/app/demo/` e `src/app/layout/`:

- **Layout**: `src/app/layout/` (`AppLayoutComponent`, menu, topbar, configuração do tema Sakai).
- **Core**: `src/app/demo/components/core/`
  - `model.ts`: modelos e DTOs centralizados.
  - `core.module.ts`: providers globais (`LOCALE_ID`, interceptors).
  - `interceptor/`: `LoadingInterceptor`, `global-error.interceptor.ts`.
  - `loading/`: componente global de carregamento.
  - `mappers/`: conversores/mapeadores de dados.
  - `error-handler.service.ts`: tratamento centralizado de erros.
- **Shared**: `src/app/demo/components/shared/`
  - Componentes reutilizáveis (`header-pagina`, `card-valor`, `cidade-estado`, `endereco`, `error-message`, `confirmar-pagamento-dialog`) e `pipe/`.
- **Services**: `src/app/demo/service/` (`contrato.service.ts`, `equipe.service.ts`, `ocorrencia.service.ts`, `relatorio-diario.service.ts`, `contrato-relatorio.service.ts`, `solicitacao-compra.service.ts`, `usuario.service.ts`, `dashboard.service.ts`, `upload.service.ts`, etc.).
- **Módulos de Domínio (Features)**: `src/app/demo/components/`
  - `auth` (login, cadastro, `AuthGuard`), `dashboard`, `contratos`, `equipes`, `ocorrencias`, `relatorio-diario`, `relatorios`, `solicitacao-compra`, `usuario`.

### Diretriz de Evolução
- Respeitar a separação lógica em **Core**, **Shared** e **Features** (conforme `.cursorrules`), alinhando novos recursos à estrutura existente em `src/app/demo/components/` (ou documentando explicitamente no `plan.md` caso haja migração estrutural planejada).
- Toda nova feature de rota deve ser carregada via **lazy loading** no `AppRoutingModule` protegida por `AuthGuard` (salvo rotas públicas explícitas como `auth`).
- Reutilizar componentes existentes em `shared/` (especialmente `header-pagina`, `error-message`, `endereco`, `cidade-estado`) antes de criar duplicatas.

---

## 3. Princípios de Desenvolvimento (Não Negociáveis)

1. **Componentização e Reutilização de Código**:
   - Sempre que um trecho de código, padrão visual, bloco de formulário ou comportamento de front-end for muito reutilizado (ou se repetir entre telas/módulos), **priorizar a criação de componentes reutilizáveis** em `src/app/demo/components/shared/` (ou no escopo compartilhado da feature quando específico de um domínio).
   - Antes de criar um novo componente reutilizável, verificar se já existe algum equivalente em `shared/` (como `header-pagina`, `card-valor`, `cidade-estado`, `endereco`, `error-message`, `confirmar-pagamento-dialog`) que possa ser usado ou evoluído.
   - Componentes reutilizáveis devem ter responsabilidade bem definida, contratos tipados (`@Input()` / `@Output()` sem `any`), baixo acoplamento a serviços de negócio específicos e testes unitários próprios.
2. **Tipagem Estrita de Domínio**:
   - **Proibido usar `any`**. Sempre definir interfaces ou DTOs tipados para modelos de entrada, saída, filtros e respostas HTTP.
   - Centralizar ou organizar modelos seguindo a convenção de `core/model.ts` (ou arquivos de modelo dedicados documentados no `plan.md`).
3. **Reatividade com RxJS**:
   - Evitar `.subscribe()` manual em componentes sempre que possível; preferir o pipe `| async` no template.
   - Quando `.subscribe()` for necessário (ex.: submissão de formulário, ações de diálogo), gerenciar o ciclo de vida com `takeUntilDestroyed()` ou limpeza explícita no `ngOnDestroy`.
4. **Formulários Reativos**:
   - Todos os formulários devem utilizar `ReactiveFormsModule` (`FormBuilder` / `FormGroup` / `FormArray`) com validações explícitas e mensagens de erro claras.
5. **Tratamento de Erros e Separação de Responsabilidades**:
   - Tratar erros HTTP nos Services usando `catchError` (em harmonia com `errorInterceptor` e `ErrorHandlerService`) antes de chegarem ao Componente.
   - Evitar lógica de negócios complexa no template HTML; manter regras em métodos/serviços/mappers testáveis.
6. **Segurança e Autorização**:
   - Respeitar roles definidas em `Role` (`core/model.ts`) e autenticação JWT (`@auth0/angular-jwt`).
   - Nunca expor credenciais, tokens ou URLs fixas de produção no código-fonte; utilizar `src/environments/`.
7. **Convenções de Nomenclatura**:
   - Componentes: `nome-componente.component.ts` (prefixo `app`, estilos `.scss`).
   - Serviços: `nome-servico.service.ts`.
   - Módulos/Rotas: `nome-modulo.module.ts` / `nome-modulo-routing.module.ts`.
   - Comentar funções complexas utilizando **JSDoc**.

---

## 4. Padrão Visual e UI/UX (PrimeNG 17 + PrimeFlex + Sakai)

Toda tela nova ou refatorada deve manter consistência absoluta com o template Sakai e `.cursorrules`:

1. **Abordagem Mobile First e Navegação Mobile por Tabs**:
   - Todo o front-end deve ser projetado e implementado seguindo o princípio **Mobile First**: construir primeiro o layout, espaçamentos, formulários e tabelas pensando em telas móveis e evoluir progressivamente para breakpoints maiores (`sm:`, `md:`, `lg:`, `xl:`) via PrimeFlex.
   - Na **versão mobile**, a navegação deve utilizar **navegação por tabs** (barra de abas / tab navigation) para acesso rápido às seções principais da aplicação, utilizando ícones `primeicons` 6.0.1, rótulos objetivos, destaque claro da aba ativa e espaçamento seguro no conteúdo para evitar sobreposição.
   - Garantir alvos de toque confortáveis, ausência de scroll horizontal indesejado e adaptação responsiva de tabelas (`<p-table>`), filtros e formulários em telas pequenas.
2. **Cabeçalhos de Página (Page Headers)**:
   - Usar o padrão unificado (ou componente compartilhado `header-pagina`):
     - Container: `flex flex-column sm:flex-row justify-content-between align-items-start sm:align-items-center gap-3 mb-4 pb-3 border-bottom-1 surface-border`
     - Título com ícone PrimeIcons (`primeicons 6.0.1`): `<h2 class="text-900 font-bold text-2xl m-0 flex align-items-center gap-2">`
     - Subtítulo explicativo: `<p class="text-500 m-0 mt-1">`
     - Ação primária/navegação no topo direito: `border-round-lg font-bold shadow-2 w-full sm:w-auto`
3. **Rodapés de Ação em Formulários (Form Footers)**:
   - Container: `col-12 mt-5 pt-4 border-top-1 surface-border flex flex-column-reverse sm:flex-row justify-content-between align-items-center gap-3`
   - Esquerda: botão secundário de retorno (`severity="secondary" [outlined]="true" label="Voltar" icon="pi pi-arrow-left"`).
   - Direita: botão primário de ação (`styleClass="p-button-primary border-round-lg font-bold shadow-2"`).
4. **Tabelas e Ações (`.action-buttons-group`)**:
   - Sempre utilizar `<p-table>` para listagens tabulares.
   - Agrupar botões de ação em `<div class="flex gap-1 action-buttons-group">`.
   - Botões circulares discretos (`[rounded]="true" [text]="true"`), **obrigatoriamente** com `pTooltip="..." tooltipPosition="top"`.
   - Severidades padronizadas: `info` (Editar), `danger` (Excluir/Inativar), `success` (Ativar/WhatsApp/Novo), `help` (Download).
5. **Cards Dinâmicos e FormArrays**:
   - Itens dinâmicos (ocorrências, membros de equipe, itens de compra) devem usar cards:
     `p-3 surface-50 border-1 surface-border border-round-lg shadow-1 transition-all hover:border-primary-400`
   - Incluir badges numéricos e botão circular de remoção (`severity="danger" [outlined]="true" [rounded]="true"`).

---

## 5. Qualidade, Testes e Critérios de Aceite (Quality Gates)

Antes de considerar qualquer tarefa ou feature concluída:

1. **Build de Produção**: `npm run build` deve concluir sem erros e respeitando os budgets definidos em `angular.json` (`initial` <= 5mb, `anyComponentStyle` <= 8kb).
2. **Criação e Verificação Obrigatória de Testes Unitários a Cada Feature (Não Negociável)**:
   - **Toda implementação de feature DEVE criar ou atualizar testes unitários (`*.spec.ts`)** cobrindo novos serviços, componentes, pipes, mappers, validadores e fluxos críticos (sucesso, validações e erros).
   - **Sempre executar e verificar os testes ao final de cada implementação de feature** antes de considerá-la concluída, garantindo **100% de aprovação**, ausência de regressões nos testes existentes e ausência de erros de console/runtime (ex.: `NG0303`, `NG04002`, mocks incompletos de serviços PrimeNG como `ConfirmationService`).
   - Comando oficial de validação (idêntico ao CI em `.gitlab-ci.yml`): `npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`.
3. **Padronização e Manutenibilidade**:
   - Sem uso de `any`, sem assinaturas RxJS vazadas, sem código morto ou `console.log` de depuração.
   - Compatível com análise do SonarQube (`sonar-project.properties`).
4. **Idioma e Domínio**:
   - Interface de usuário, mensagens de validação, tooltips e toasts em **Português (pt-BR)**, utilizando formatação local de moeda (BRL), datas e números.

---

## 6. Governança desta Constituição

- Toda fase de planejamento (`/speckit.plan`) **deve** incluir um **Constitution Check** validando aderência às seções 2 a 5.
- Exceções a qualquer regra acima exigem justificativa explícita na seção de desvios/complexidade do `plan.md`.
- Alterações nesta constituição devem incrementar a versão no cabeçalho e registrar o motivo da mudança.

### Histórico de Versões
- **1.3.0 (2026-11-28)**: Reforçada a obrigatoriedade de **criar testes unitários e sempre verificá-los a cada implementação de feature** (100% de aprovação e zero erros de runtime/console).
- **1.2.0 (2026-11-26)**: Adicionada diretriz priorizando a criação de **componentes reutilizáveis** para código/padrões muito reutilizados no front-end.
- **1.1.0 (2026-11-26)**: Adicionada diretriz de front-end **Mobile First** e **navegação por tabs** na versão mobile.
- **1.0.0 (2026-11-26)**: Versão inicial baseada na arquitetura e padrões do `gestor-obras-ui`.
