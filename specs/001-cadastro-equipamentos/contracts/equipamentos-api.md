# Contratos de API — Cadastro de Equipamentos

> Referência de contratos para a feature `001-cadastro-equipamentos` (atualizado após `/speckit.clarify`).

---

## 0. Pré-requisitos de Acesso e Dados Auxiliares

- **Permissão necessária**: `ROLE_GERENCIAR_EQUIPAMENTO`
- **Lista de Encarregados (Responsáveis)**:
  - **Método / Endpoint**: `GET /api/v1/usuarios/encarregado`
  - **Autenticação**: Bearer JWT
  - **Response**: `UsuarioDTO[]` (utilizar `id` como `responsavelId` e `nome` para exibição/filtro)

---

## 1. Etapa A — Solicitar URL pré-assinada de upload *(opcional — somente quando houver PDF)*

- **Método / Endpoint**: `POST /api/v1/upload`
- **Autenticação**: Bearer JWT (padrão da API)
- **Content-Type**: `application/json`
- **Validação local prévia**: apenas `.pdf` (`application/pdf`), tamanho `> 0` e `<= 5.242.880` bytes (**5 MB**).

### Request Body (`UploadRequestDTO`)
```json
{
  "originalFileName": "certificado-calibracao.pdf",
  "contentLength": 1048576
}
```

### Response `200 OK` (`UploadResponseDTO`)
```json
{
  "uploadSignedUrl": "https://s3.../550e8400-e29b-41d4-a716-446655440000.pdf?...",
  "remoteFileName": "550e8400-e29b-41d4-a716-446655440000.pdf",
  "contentLength": 1048576,
  "contentType": "application/pdf",
  "expiresAt": "2026-11-26T21:50:00-03:00"
}
```

---

## 2. Etapa B — Enviar binário PDF para o S3 *(opcional — somente quando houver PDF)*

- **Método / Endpoint**: `PUT <uploadSignedUrl>`
- **Autenticação**: **NÃO enviar header `Authorization`** (assinatura já embutida na URL pré-assinada)
- **Headers obrigatórios**:
  - `Content-Type: application/pdf`
- **Body**: objeto `File` selecionado no input (`<input type="file" accept="application/pdf,.pdf" />`)
- **Response esperado**: `200 OK` do S3

---

## 3. Cadastrar Equipamento

- **Método / Endpoint**: `POST /api/v1/equipamentos`
- **Autenticação**: Bearer JWT (padrão da API)
- **Content-Type**: `application/json`
- **Pré-condição**:
  - Quando houver certificado PDF selecionado, chamar somente após sucesso (`200 OK`) da Etapa B, enviando o `remoteFileName` no campo `certificado`.
  - Quando não houver certificado PDF selecionado, chamar diretamente sem executar Etapas A e B.

### Campos do Request Body (`CadastrarEquipamentoDTO`)

| Campo | Tipo | Obrigatório | Exemplo / Formato |
| :--- | :--- | :---: | :--- |
| `nome` | `string` | **Sim** | `"Torquímetro Digital 200Nm"` |
| `numeroSerie` | `string` | **Sim** | `"TRQ-2026-0001"` |
| `responsavelId` | `string` (UUID) | **Sim** | `"c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f"` |
| `dataValidade` | `string \| null` | Não | `"2027-11-26"` (`YYYY-MM-DD`) |
| `dataUltimoCertificado` | `string \| null` | Não | `"2026-11-26"` (`YYYY-MM-DD`) |
| `certificado` | `string \| null` | Não | `"550e8400-e29b-41d4-a716-446655440000.pdf"` |

### Exemplo de Request Body Completo
```json
{
  "nome": "Torquímetro Digital 200Nm",
  "numeroSerie": "TRQ-2026-0001",
  "dataValidade": "2027-11-26",
  "dataUltimoCertificado": "2026-11-26",
  "certificado": "550e8400-e29b-41d4-a716-446655440000.pdf",
  "responsavelId": "c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f"
}
```

### Response `201 Created` (`EquipamentoDTO`)
- Retorna o objeto `EquipamentoDTO` criado pelo backend.
- Após `201 Created`, o front-end exibe confirmação em pt-BR e redireciona para a tela de listagem de equipamentos.
