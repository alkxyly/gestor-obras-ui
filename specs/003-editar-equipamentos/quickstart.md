# Quickstart & Validação Local — `003-editar-equipamentos`

## 1. Pré-requisitos
- Backend ativo em `http://localhost:8080` + LocalStack S3 com bucket `gestorobras-relatorios-image` e CORS liberado.
- Endpoints ativos: `GET /api/v1/equipamentos/{id}`, `PUT /api/v1/equipamentos/{id}`, `POST /api/v1/upload`, `GET /api/v1/usuarios/encarregado`.

## 2. Roteiro de Validação Manual

### A. Carga por ID e F5
1. Na listagem `/equipamentos`, clicar no botão **Atualizar** (`pi-pencil`) de um equipamento com certificado.
2. Confirmar `GET /api/v1/equipamentos/{id}` (`200 OK`) e todos os campos preenchidos corretamente (datas em `dd/MM/yyyy` sem recuo de 1 dia).
3. Pressionar `F5` na URL `/equipamentos/editar/{id}` e confirmar que recarrega normalmente.
4. Clicar em **Visualizar PDF** dentro do formulário e confirmar abertura do PDF atual em nova aba.

### B. Cenário 1 — Manter Certificado Atual
1. Alterar apenas o `nome` e clicar em **Atualizar Equipamento**.
2. Na aba Network, confirmar **nenhuma** chamada para `/api/v1/upload` e `PUT /api/v1/equipamentos/{id}` reenviando o mesmo `certificado` (`remoteFileName`, sem `http://...`).
3. Confirmar toast `"Equipamento atualizado com sucesso!"` e redirecionamento para `/equipamentos`.

### C. Cenário 2 — Substituir Certificado
1. Reabrir a edição, clicar em **Substituir PDF**, escolher um novo PDF (≤ 5 MB) e clicar em **Atualizar Equipamento**.
2. Confirmar sequência: `POST /api/v1/upload` → `PUT <uploadSignedUrl>` (sem `Authorization`) → `PUT /api/v1/equipamentos/{id}` com o **novo** `remoteFileName`.

### D. Cenário 3 — Remover Certificado
1. Reabrir a edição, clicar no ícone **Remover certificado**, confirmar que as datas continuam editáveis e clicar em **Atualizar Equipamento**.
2. Confirmar **nenhuma** chamada para `/api/v1/upload` e `PUT /api/v1/equipamentos/{id}` com `"certificado": null`.

## 3. Validação Automatizada
```powershell
npx.cmd tsc --noEmit -p tsconfig.app.json
npx.cmd tsc --noEmit -p tsconfig.spec.json
.\node_modules\.bin\ngc.cmd --noEmit -p tsconfig.app.json
```
