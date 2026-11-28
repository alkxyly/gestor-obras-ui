# Plano de Implementação Técnica: Atualização de Equipamento

**Branch**: `003-editar-equipamentos` | **Data**: `2026-11-27` | **Spec**: [spec.md](./spec.md)  
**Entrada**: Especificação funcional esclarecida em [spec.md](./spec.md) e contratos em [contracts/equipamentos-editar-api.md](./contracts/equipamentos-editar-api.md)

---

## 1. Resumo Técnico

Evolução do formulário existente `CadastrarEquipamentoComponent` (rota `/equipamentos/editar/:id` já protegida por `AuthGuard` + `ROLE_GERENCIAR_EQUIPAMENTO`) e do componente reutilizável `UploadPdfComponent` em `shared/` para suportar o fluxo completo de **Atualização de Equipamento** (`GET /api/v1/equipamentos/{id}` + `PUT /api/v1/equipamentos/{id}`) sem duplicação de código nem regressão do cadastro.

Os 3 comportamentos do campo `certificado` na edição são tratados de forma explícita e determinística:
1. **Manter certificado atual**: reenvia o mesmo `certificado` (`remoteFileName`, jamais `certificadoUrl`) sem chamar `/api/v1/upload`.
2. **Substituir certificado**: executa upload em 2 etapas (`POST /api/v1/upload` + `PUT <uploadSignedUrl>` sem `Authorization`, `Content-Type: application/pdf`) e envia o novo `remoteFileName`.
3. **Remover certificado**: envia `"certificado": null` sem chamar `/api/v1/upload`, mantendo `dataUltimoCertificado` e `dataValidade` editáveis pelo usuário.

---

## 2. Contexto Técnico

- **Framework / Linguagem**: Angular `^17.0.5` / TypeScript `~5.2.2` / RxJS `~7.8.1`
- **UI / Estilização**: PrimeNG `17.2.0`, PrimeFlex `^3.3.1`, PrimeIcons `6.0.1`, Template Sakai, SCSS
- **Módulos / Serviços Impactados**:
  - `EquipamentoService` (`buscarPorId(id: number)` e `atualizar(id: number, dto: CadastrarEquipamentoDTO)` com `catchError`)
  - `UploadPdfComponent` em `shared/upload-pdf/` (`@Input() existingFileUrl`, `@Output() existingFileRemoved`, botão **Visualizar PDF** em nova aba e **Remover certificado atual**)
  - `CadastrarEquipamentoComponent` (detecção de `:id` via `ActivatedRoute`, carregamento via `GET /api/v1/equipamentos/{id}`, pré-preenchimento com `DateUtilsService.parseDataIsoLocal`, resolução dos 3 cenários de certificado e submissão via `PUT /api/v1/equipamentos/{id}`)
- **Integração Backend (API)**:
  - `GET ${environment.apiUrl}/api/v1/equipamentos/{id}` → `200 OK` (`EquipamentoDTO`)
  - `POST ${environment.apiUrl}/api/v1/upload` + `PUT <uploadSignedUrl>` (somente ao substituir/anexar novo PDF)
  - `PUT ${environment.apiUrl}/api/v1/equipamentos/{id}` → `200 OK` (`EquipamentoDTO`)
- **Singletons & Segurança**: Reutilizar `MessageService` do `AppModule` e rota `/equipamentos/editar/:id` já protegida por `AuthGuard` + `Role.GERENCIAR_EQUIPAMENTO`.

---

## 3. Constitution Check *(obrigatório antes de codificar)*

Validação contra `.specify/memory/constitution.md` (`v1.2.0`):

- [x] **Componentização & Reuso**: Reaproveitamento do próprio `CadastrarEquipamentoComponent` (sem duplicar formulário) e evolução do componente reutilizável `UploadPdfComponent` em `shared/` (suportando visualizar, substituir e remover PDF existente).
- [x] **Sem `any`**: Todos os métodos, parâmetros de rota, inputs/outputs e DTOs fortemente tipados.
- [x] **RxJS seguro**: `encarregados$` via `| async`; carregamento por ID (`buscarPorId`) e submissão (`resolverCertificadoParaEnvio` → `switchMap`) gerenciados com `takeUntilDestroyed(this.destroyRef)` e `finalize`.
- [x] **ReactiveFormsModule**: Mesmo `FormGroup<EquipamentoFormControls>` tipado, mantendo validações (`required`, `pattern(/\S/)`, `validarIntervaloDatasCertificado`).
- [x] **Tratamento de Erros**: `catchError` em `EquipamentoService.buscarPorId` e `atualizar`; estado de erro na carga por ID com `"Tentar novamente"` e `"Voltar"`; falha no upload S3 aborta o `PUT` e preserva o formulário editado.
- [x] **Padrão Visual Sakai/PrimeNG**: Page Header unificado adaptado ao modo edição, Form Footer responsivo, botões de ação no `<app-upload-pdf>` com severidades padronizadas (`help`, `secondary`, `danger`) e `pTooltip`.
- [x] **Mobile First & Navegação por Tabs**: Layout `col-12` → `md:col-6`, botões responsivos no bloco de certificado e compatibilidade integral com `AppMobileTabsComponent`.
- [x] **Testes Unitários**: Cobertura para `EquipamentoService` (`buscarPorId`/`atualizar`), `UploadPdfComponent` (visualizar/remover/substituir existente) e `CadastrarEquipamentoComponent` (carregamento por ID, erro/retry, 3 cenários de certificado e não-regressão do modo cadastro).

---

## 4. Estrutura de Arquivos Impactados

```text
src/app/demo/
├── service/
│   ├── equipamento.service.ts                                      # [alterar] adicionar buscarPorId(id) e atualizar(id, dto)
│   └── equipamento.service.spec.ts                                 # [alterar] testes GET /{id} e PUT /{id} (sucesso e erro)
└── components/
    ├── shared/
    │   └── upload-pdf/
    │       ├── upload-pdf.component.ts                             # [alterar] @Input() existingFileUrl, @Output() existingFileRemoved, visualizarExistente(), removerExistente()
    │       ├── upload-pdf.component.html                           # [alterar] estado dedicado para certificado existente (Visualizar / Substituir / Remover)
    │       └── upload-pdf.component.spec.ts                        # [alterar] testes abrir PDF existente em nova aba e emitir existingFileRemoved
    └── equipamentos/
        └── cadastrar-equipamento/
            ├── cadastrar-equipamento.component.ts                  # [alterar] modo edição via ActivatedRoute, GET por ID, 3 estados de certificado, PUT /{id}
            ├── cadastrar-equipamento.component.html                # [alterar] cabeçalho/botão dinâmicos, estado loading/erro por ID, aviso de remoção de certificado
            └── cadastrar-equipamento.component.spec.ts             # [alterar] manter testes de cadastro + adicionar suíte completa de edição
```

---

## 5. Máquina de Estados do Certificado na Edição

```text
Estado inicial após GET /api/v1/equipamentos/{id}:
  certificadoAtualNome = equipamento.certificado ?? null   // SEMPRE remoteFileName (nunca certificadoUrl!)
  certificadoAtualUrl  = equipamento.certificadoUrl ?? null
  arquivoCertificado   = null
  certificadoRemovido  = false

Ações do usuário no <app-upload-pdf>:
  ├─► Nenhuma ação:
  │     → Ao salvar: SEM upload → PUT com certificado = certificadoAtualNome
  │
  ├─► Clica "Visualizar PDF":
  │     → window.open(certificadoAtualUrl, '_blank', 'noopener,noreferrer') (não altera estado)
  │
  ├─► Clica "Remover certificado" (existingFileRemoved):
  │     → certificadoRemovido = true, arquivoCertificado = null
  │     → Datas (dataUltimoCertificado / dataValidade) permanecem intactas e editáveis
  │     → Ao salvar: SEM upload → PUT com certificado = null
  │
  └─► Seleciona novo PDF (fileSelected = File):
        → arquivoCertificado = File, certificadoRemovido = false
        → Ao salvar: POST /api/v1/upload → PUT S3 (sem Authorization) → PUT com certificado = novo remoteFileName
```

---

## 6. Estratégia de Testes e Validação

- `equipamento.service.spec.ts`: `buscarPorId(1)` (`GET /api/v1/equipamentos/1`), `atualizar(1, dto)` (`PUT /api/v1/equipamentos/1`) e propagação de erro HTTP (`404`/`409`/`500`).
- `upload-pdf.component.spec.ts`: exibição de `existingFileName`, abertura de `existingFileUrl` em nova aba (`noopener,noreferrer`), emissão de `existingFileRemoved` ao clicar em remover existente.
- `cadastrar-equipamento.component.spec.ts`:
  - Preservação de todos os testes existentes do modo **cadastro** (`/equipamentos/novo`).
  - Novos testes do modo **edição** (`/equipamentos/editar/1`):
    - Carregamento via `GET /api/v1/equipamentos/1` e pré-preenchimento com datas locais sem drift `UTC-3`;
    - Tratamento de erro na busca por ID (`404`/500) + `recarregarEquipamento()`;
    - Salvar **mantendo** certificado atual (0 chamadas a `UploadService`, `PUT` recebe `remoteFileName` e nunca `certificadoUrl`);
    - Salvar **substituindo** certificado (Etapa A → Etapa B → `PUT` recebe novo `remoteFileName`; falha no S3 aborta `PUT`);
    - Salvar **removendo** certificado (0 chamadas a `UploadService`, `PUT` recebe `certificado: null`, datas mantidas editáveis);
    - Remover certificado e depois anexar novo PDF antes de salvar (faz upload e envia novo `remoteFileName`);
    - Toast `"Equipamento atualizado com sucesso!"` e redirecionamento para `['/equipamentos']`.
- Validação técnica: `tsc --noEmit` (`tsconfig.app.json` + `tsconfig.spec.json`) e `ngc --noEmit` (Angular AOT).

---

## 7. Registro de Desvios da Constituição

| Regra da Constituição | Motivo do Desvio | Alternativa mais simples rejeitada |
| :--- | :--- | :--- |
| *Nenhum desvio necessário* | Todos os requisitos e padrões da Constituição `v1.2.0` são atendidos integralmente. | — |
