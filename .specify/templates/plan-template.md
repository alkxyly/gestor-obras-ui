# Plano de Implementação Técnica: [NOME DA FEATURE]

**Branch**: `[###-nome-da-feature]` | **Data**: `[AAAA-MM-DD]` | **Spec**: [spec.md](./spec.md)  
**Entrada**: Especificação funcional em `specs/[###-nome-da-feature]/spec.md`

---

## 1. Resumo Técnico

[Resumo objetivo da abordagem técnica em Angular 17 + PrimeNG 17 para atender aos requisitos da especificação.]

---

## 2. Contexto Técnico

- **Framework / Linguagem**: Angular 17.0.5 / TypeScript ~5.2.2
- **UI / Estilização**: PrimeNG 17.2.0, PrimeFlex 3.3.1, PrimeIcons 6.0.1, SCSS
- **Módulos / Serviços Impactados**: [Ex.: `ContratosModule`, `ContratoService`, `core/model.ts`, `shared/`]
- **Integração Backend (API)**: [Endpoints REST em `environment.apiUrl`, payload de request/response, paginação/filtros]
- **Autenticação / Autorização**: [`AuthGuard`, roles de `Role` em `core/model.ts`]
- **Testes**: Jasmine + Karma (`npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`)
- **Restrições**: [Budgets de bundle do `angular.json`, compatibilidade com `pt-BR`, responsividade]

---

## 3. Constitution Check *(obrigatório antes de codificar)*

Valide cada item contra `.specify/memory/constitution.md`:

- [ ] **Componentização & Reuso**: Trechos/padrões repetitivos extraídos para componentes reutilizáveis em `shared/` (ou reaproveitando existentes), com `@Input()`/`@Output()` tipados.
- [ ] **Sem `any`**: Todos os DTOs, filtros e respostas possuem interfaces/classes tipadas.
- [ ] **RxJS seguro**: Uso de `| async` ou limpeza de inscrições (`takeUntilDestroyed()` / `ngOnDestroy`).
- [ ] **ReactiveFormsModule**: Formulários construídos com `FormGroup`/`FormArray` e validações.
- [ ] **Tratamento de Erros**: `catchError` nos serviços + integração com `ErrorHandlerService`/toast.
- [ ] **Padrão Visual Sakai/PrimeNG**: Page Header, Form Footer, `<p-table>`, `.action-buttons-group` com `pTooltip`, cards para `FormArray`.
- [ ] **Mobile First & Navegação por Tabs**: Layout projetado Mobile First (PrimeFlex) e integrado à navegação por tabs na versão mobile.
- [ ] **Lazy Loading & Guard**: Rotas registradas com `loadChildren` e protegidas por `AuthGuard`/roles quando aplicável.
- [ ] **Testes Unitários (Criação e Verificação Obrigatória)**: Criação/atualização de `*.spec.ts` para todos os novos serviços/componentes e verificação obrigatória da suíte completa ao concluir a feature.

---

## 4. Estrutura de Arquivos Impactados

```text
src/app/
├── app-routing.module.ts                         # [se houver nova rota]
└── demo/
    ├── service/
    │   └── [feature].service.ts                  # [novo ou alterado]
    └── components/
        ├── core/
        │   └── model.ts                          # [novos DTOs/interfaces]
        ├── shared/
        │   └── [componente-compartilhado]/       # [se aplicável]
        └── [modulo-feature]/
            ├── [modulo-feature].module.ts
            ├── [modulo-feature]-routing.module.ts
            ├── listar-[feature]/
            │   ├── listar-[feature].component.ts
            │   ├── listar-[feature].component.html
            │   ├── listar-[feature].component.scss
            │   └── listar-[feature].component.spec.ts
            └── cadastrar-[feature]/
                ├── cadastrar-[feature].component.ts
                ├── cadastrar-[feature].component.html
                ├── cadastrar-[feature].component.scss
                └── cadastrar-[feature].component.spec.ts
```

---

## 5. Modelo de Dados e Contratos de API

> Para features mais complexas, detalhe em `data-model.md` e `contracts/`.

### Modelos / DTOs (`src/app/demo/components/core/model.ts`)
- `[NomeDTO]`: campos e tipos.

### Endpoints Consumidos
| Método | Endpoint | Request | Response | Observações |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/...` | Query params | `DTO[]` | Paginado / filtrado |
| `POST` | `/api/...` | `CadastrarDTO` | `DTO` | Retorna 201 |

---

## 6. Decisões Arquiteturais e Pesquisa (Phase 0)

> Registre decisões técnicas relevantes, alternativas descartadas e riscos identificados (ou referencie `research.md`).

- **Decisão 1**: [Descrição e justificativa]
- **Riscos / Mitigações**: [Ex.: contrato de API pendente, volume de dados em tabela, upload de arquivos]

---

## 7. Estratégia de Testes e Validação

- **Unitários (Karma/Jasmine)**:
  - Serviços (`HttpTestingController` para sucesso e erro com `catchError`).
  - Componentes (inicialização de `FormGroup`, validações, ações da tabela, estados vazios/erro).
- **Verificação Local**:
  - `npm run build`
  - `npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`

---

## 8. Registro de Desvios da Constituição (se houver)

| Regra da Constituição | Motivo do Desvio | Alternativa mais simples rejeitada |
| :--- | :--- | :--- |
| *Nenhum desvio previsto* | — | — |
