# Quickstart & Validação Local — `001-cadastro-equipamentos`

## 1. Pré-requisitos
- Node.js 20 e dependências instaladas (`npm install`).
- Backend rodando em `http://localhost:8080` (ou configurado em `src/environments/environment.ts`) com:
  - Usuário autenticado possuindo a role `ROLE_GERENCIAR_EQUIPAMENTO`;
  - Endpoints disponíveis: `GET /api/v1/usuarios/encarregado`, `POST /api/v1/upload`, `POST /api/v1/equipamentos`.

## 2. Subir aplicação localmente
```powershell
npm start
```
Acessar `http://localhost:4200`.

## 3. Roteiro de Validação Manual

### A. Permissão e Navegação (Desktop & Mobile)
1. **Desktop (`>= 992px`)**: confirmar que a seção **Equipamentos** aparece separada no menu lateral apenas quando o JWT contém `ROLE_GERENCIAR_EQUIPAMENTO`, com os itens **Cadastrar Equipamento** (`/equipamentos/novo`) e **Listar Equipamentos** (`/equipamentos`).
2. **Mobile (`375px` no DevTools)**: confirmar que a **barra inferior de tabs** aparece fixa no rodapé com o item **Equipamentos**, sem scroll horizontal e sem sobrepor o botão **Salvar Equipamento** no rodapé do formulário.
3. **Sem permissão**: acessar `/equipamentos/novo` com usuário sem `ROLE_GERENCIAR_EQUIPAMENTO` e confirmar redirecionamento para `/auth/access`.

### B. Cadastro sem Certificado PDF
1. Preencher apenas **Nome**, **Número de Série** e selecionar um **Encarregado Responsável**.
2. Clicar em **Salvar Equipamento**.
3. Na aba Network, verificar:
   - **Nenhuma** chamada para `/api/v1/upload`;
   - `POST /api/v1/equipamentos` retorna `201 Created`;
   - Toast de sucesso em pt-BR e redirecionamento automático para `/equipamentos`.

### C. Cadastro com Certificado PDF (Fluxo em 2 Etapas)
1. Testar rejeição local ao selecionar um arquivo `.png`/`.txt` ou `.pdf` > 5 MB.
2. Selecionar um arquivo `.pdf` válido (≤ 5 MB), preencher datas válidas (`dataValidade >= dataUltimoCertificado`) e clicar em **Salvar Equipamento**.
3. Na aba Network, validar a sequência exata:
   - `POST /api/v1/upload` (`200 OK`) retornando `uploadSignedUrl` e `remoteFileName`;
   - `PUT <uploadSignedUrl>` (`200 OK`) com header `Content-Type: application/pdf` e **sem** header `Authorization`;
   - `POST /api/v1/equipamentos` (`201 Created`) enviando `certificado: remoteFileName` e datas em `YYYY-MM-DD`.
4. Confirmar toast de sucesso e redirecionamento para `/equipamentos`.

## 4. Comandos Automatizados de Validação
```powershell
npm run build
npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage
```
