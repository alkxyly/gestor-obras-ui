# Pesquisa Técnica e Decisões Arquiteturais (Phase 0) — `002-listar-equipamentos`

## 1. Alinhamento do `EquipamentoDTO` com a API Real
- **Descoberta**: Na feature `001-cadastro-equipamentos`, `EquipamentoDTO` foi inicialmente tipado com `id: string` e `nomeResponsavel?: string`. O contrato real de `GET /api/v1/equipamentos` retorna `id: number`, `responsavelNome: string` e `certificadoUrl: string`.
- **Decisão**: Atualizar `EquipamentoDTO` em `src/app/demo/components/core/model.ts` para refletir o contrato exato da API e ajustar os mocks nos testes unitários existentes (`equipamento.service.spec.ts` e `cadastrar-equipamento.component.spec.ts`) para `id: number`.

---

## 2. Formatação de Datas `YYYY-MM-DD` sem Bug de Fuso Horário (`UTC-3`)
- **Risco identificado**: Aplicar `{{ equipamento.dataValidade | date: 'dd/MM/yyyy' }}` diretamente sobre `"2027-11-26"` faz o JavaScript interpretar a string como UTC meia-noite (`2027-11-26T00:00:00Z`), que no fuso de Brasília (`UTC-3`) recua para **`25/11/2027`** — erro clássico de 1 dia!
- **Decisão**: Adicionar `parseDataIsoLocal(dataIso)` e `formatarDataIsoBr(dataIso)` em `DateUtilsService` dividindo `YYYY-MM-DD` em ano/mês/dia locais (`new Date(ano, mes - 1, dia)`), garantindo tanto exibição exata (`26/11/2027`) quanto cálculo preciso de dias restantes no `StatusValidadeComponent`.

---

## 3. Componente Reutilizável `StatusValidadeComponent` (`shared/`)
- **Motivação**: A Constituição (`v1.2.0`) prioriza extrair lógicas/visuais reutilizáveis para `shared/`. O status de validade de documentos/certificados será útil na listagem, na futura visualização/edição e em relatórios/dashboards.
- **Decisão**: Criar `StatusValidadeComponent` em `src/app/demo/components/shared/status-validade/` usando PrimeNG `<p-tag>` (`TagModule`) com `@Input() dataValidade`, `@Input() diasAlerta = 30` e `@Input() referenciaHoje` opcional para testes unitários 100% determinísticos.

---

## 4. Tabela Paginada Lazy + Mobile First (`responsiveLayout="stack"`)
- **Descoberta na base**: `ListarSolicitacaoCompraComponent` usa `responsiveLayout="scroll"` (que gera barra de rolagem horizontal no mobile) e tipa `event: any`.
- **Decisão**:
  - Usar `TableLazyLoadEvent` de `primeng/table` (zero `any`).
  - Usar `responsiveLayout="stack" breakpoint="960px"` com `<span class="p-column-title">` em cada célula `<td>` para que no mobile cada equipamento apareça como um bloco empilhado legível **sem scroll horizontal**, mantendo o visual tabular clássico do PrimeNG no desktop (`>= 960px`).
  - Usar `switchMap` para cancelar requisições `GET /api/v1/equipamentos` anteriores caso o usuário digite rapidamente na busca ou troque de página consecutivamente.

---

## 5. Ações por Item e Diálogo de Confirmação
- **Descoberta na base**: `ConfirmationService` já está provido como singleton em `AppModule`.
- **Decisão**:
  - Importar `ConfirmDialogModule` em `EquipamentosModule` e renderizar `<p-confirmDialog>` no template da listagem (**sem** re-prover `ConfirmationService` nem `MessageService`).
  - Em `.action-buttons-group`:
    - **Abrir Certificado PDF** (`pi pi-file-pdf`, `severity="help"`, `pTooltip="Abrir certificado PDF"`): `window.open(url, '_blank', 'noopener,noreferrer')`.
    - **Baixar Certificado PDF** (`pi pi-download`, `severity="help"`, `pTooltip="Baixar certificado PDF"`): cria download direto da `certificadoUrl` (ou abre em nova aba com `download` attribute) quando `certificadoUrl` existe.
    - **Atualizar** (`pi pi-pencil`, `severity="info"`, `pTooltip="Atualizar equipamento"`): navega para `/equipamentos/editar/:id` (registrando a rota `'editar/:id'` em `EquipamentosRoutingModule` com `AuthGuard` + `ROLE_GERENCIAR_EQUIPAMENTO` para não cair em `/notfound`).
    - **Excluir** (`pi pi-trash`, `severity="danger"`, `pTooltip="Excluir equipamento"`): abre confirmação pt-BR e chama `DELETE /api/v1/equipamentos/{id}`.
- **PrimeNG 17.2.0**: Evitar propriedades inexistentes nessa versão (como `[loading]` no `<p-dropdown>`, já verificado na feature `001`).
