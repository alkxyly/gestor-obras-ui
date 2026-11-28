# Contratos de API — Atualização de Equipamento

> Referência de contratos para a feature `003-editar-equipamentos` (atualizado após `/speckit.clarify`).

---

## 1. Buscar Equipamento por ID

- **Método / Endpoint**: `GET /api/v1/equipamentos/{id}`
- **Path Param**: `id` (`number` — identificador do equipamento)
- **Autenticação**: Bearer JWT (`ROLE_GERENCIAR_EQUIPAMENTO`)

### Response `200 OK` (`EquipamentoDTO`)
```json
{
  "id": 1,
  "nome": "Torquímetro Digital 200Nm",
  "numeroSerie": "TRQ-2026-0001",
  "dataValidade": "2027-11-26",
  "dataUltimoCertificado": "2026-11-26",
  "certificado": "550e8400-e29b-41d4-a716-446655440000.pdf",
  "certificadoUrl": "http://gestor-obras-localstack:4566/gestorobras-relatorios-image/550e8400-e29b-41d4-a716-446655440000.pdf",
  "responsavelId": "c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f",
  "responsavelNome": "João da Silva"
}
```

---

## 2. Atualizar Equipamento

- **Método / Endpoint**: `PUT /api/v1/equipamentos/{id}`
- **Path Param**: `id` (`number` — identificador do equipamento)
- **Autenticação**: Bearer JWT (`ROLE_GERENCIAR_EQUIPAMENTO`)
- **Content-Type**: `application/json`

### Request Body (`CadastrarEquipamentoDTO` / `EquipamentoPayload`)

| Campo | Tipo | Obrigatório | Comportamento na Edição |
| :--- | :--- | :---: | :--- |
| `nome` | `string` | **Sim** | Nome atualizado do equipamento |
| `numeroSerie` | `string` | **Sim** | Número de série atualizado |
| `responsavelId` | `string` (UUID) | **Sim** | UUID do encarregado responsável |
| `dataUltimoCertificado` | `string \| null` | Não | `YYYY-MM-DD` ou `null` (permanece editável mesmo se PDF for removido) |
| `dataValidade` | `string \| null` | Não | `YYYY-MM-DD` ou `null` (permanece editável mesmo se PDF for removido) |
| `certificado` | `string \| null` | Não | **Manter**: reenviar `remoteFileName` atual (nunca `certificadoUrl`); **Substituir**: enviar novo `remoteFileName` após upload em 2 etapas; **Remover**: enviar `null` |

### Exemplos dos 3 Cenários de Certificado

#### A. Manter certificado atual (sem upload)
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

#### B. Substituir certificado (após `POST /api/v1/upload` + `PUT <uploadSignedUrl>`)
```json
{
  "nome": "Torquímetro Digital 200Nm",
  "numeroSerie": "TRQ-2026-0001",
  "dataValidade": "2028-11-26",
  "dataUltimoCertificado": "2027-11-26",
  "certificado": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d.pdf",
  "responsavelId": "c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f"
}
```
> O backend remove automaticamente o PDF anterior do S3.

#### C. Remover certificado (sem upload)
```json
{
  "nome": "Torquímetro Digital 200Nm",
  "numeroSerie": "TRQ-2026-0001",
  "dataValidade": "2027-11-26",
  "dataUltimoCertificado": "2026-11-26",
  "certificado": null,
  "responsavelId": "c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f"
}
```
> O backend desvincula e remove automaticamente o PDF anterior do S3.

### Response `200 OK` (`EquipamentoDTO`)
- Retorna o `EquipamentoDTO` atualizado.
