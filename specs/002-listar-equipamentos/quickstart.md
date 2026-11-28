# Quickstart & Validação Local — `002-listar-equipamentos`

## 1. Pré-requisitos
- Backend ativo em `http://localhost:8080` com usuário autenticado contendo `ROLE_GERENCIAR_EQUIPAMENTO`.
- Endpoints ativos:
  - `GET /api/v1/equipamentos`
  - `DELETE /api/v1/equipamentos/{id}`
  - `GET /api/v1/usuarios/encarregado`

## 2. Roteiro de Validação Manual

### A. Listagem Paginada e Status de Validade
1. Acessar `/equipamentos` pelo menu lateral (**Equipamentos → Listar Equipamentos**) ou pela tab **Equipamentos** no mobile.
2. Na aba Network, confirmar requisição `GET /api/v1/equipamentos?pagina=0&porPagina=10` (sem `ordenacao` nem `direcao`).
3. Conferir colunas: Nome, Número de Série, Responsável (`responsavelNome`), Último Certificado (`dd/MM/yyyy`), Validade (`dd/MM/yyyy`), Status Visual (`Válido`, `A vencer`, `Vencido`, `Sem validade`) e Ações.
4. Avançar página e alterar `porPagina` para `25` ou `50`, validando atualização server-side.

### B. Filtros (`search` e `responsavelId`)
1. Digitar `"torquimetro"` na busca e confirmar `GET /api/v1/equipamentos?pagina=0&porPagina=10&search=torquimetro`.
2. Selecionar um encarregado no dropdown e confirmar envio de `responsavelId=<uuid>` com `pagina=0`.
3. Clicar em **Limpar** e confirmar remoção dos filtros na query string.

### C. Ações (Certificado, Atualizar, Excluir) e Mobile First
1. Clicar no botão **Abrir certificado PDF** em equipamento com `certificadoUrl` e confirmar abertura em nova aba; testar também o botão **Baixar certificado PDF**.
2. Clicar em **Excluir**, testar **Cancelar** (sem requisição) e depois **Confirmar** (`DELETE /api/v1/equipamentos/{id}` + toast de sucesso + recarga da lista).
3. Testar em viewport mobile (`375px`): confirmar ausência de scroll horizontal, visualização empilhada dos campos da tabela e rodapé/paginador acima da barra inferior de tabs.

## 3. Validação Automatizada
```powershell
npx.cmd tsc --noEmit -p tsconfig.app.json
.\node_modules\.bin\ngc.cmd --noEmit -p tsconfig.app.json
npm.cmd run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --include='src/app/demo/service/DateUtilService.spec.ts' --include='src/app/demo/service/equipamento.service.spec.ts' --include='src/app/demo/components/shared/status-validade/status-validade.component.spec.ts' --include='src/app/demo/components/equipamentos/**/*.spec.ts'
```
