# Contratos de API — Listagem Paginada de Equipamentos

> Referência de contratos para a feature `002-listar-equipamentos` (atualizado após `/speckit.clarify`).

---

## 1. Listar Equipamentos (Paginado)

- **Método / Endpoint**: `GET /api/v1/equipamentos`
- **Autenticação**: Bearer JWT (`ROLE_GERENCIAR_EQUIPAMENTO`)

### Query Parameters

| Parâmetro | Tipo | Obrigatório | Comportamento no Front-end |
| :--- | :--- | :---: | :--- |
| `pagina` | `number` | Sim | Base `0`, padrão `0` |
| `porPagina` | `number` | Sim | Padrão `10` (opções `10`, `25`, `50`) |
| `search` | `string` | Não | Enviado apenas quando preenchido (após `.trim()`) |
| `responsavelId` | `string` (UUID) | Não | Enviado apenas quando selecionado |
| `ordenacao` | `string` | Não | **Não enviado por padrão** (backend define a ordenação) |
| `direcao` | `'ASC' \| 'DESC'` | Não | **Não enviado por padrão** (backend define a ordenação) |

### Exemplo de Requisição Padrão
```http
GET /api/v1/equipamentos?pagina=0&porPagina=10
```

### Exemplo com Filtros
```http
GET /api/v1/equipamentos?pagina=0&porPagina=10&search=torquimetro&responsavelId=c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f
```

### Response `200 OK` (`Pagination<EquipamentoDTO>`)
```json
{
  "currentPage": 0,
  "perPage": 1,
  "total": 1,
  "itens": [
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
  ]
}
```

---

## 2. Excluir Equipamento

- **Método / Endpoint**: `DELETE /api/v1/equipamentos/{id}` *(convenção REST padrão; confirmar caso o backend utilize rota diferente)*
- **Autenticação**: Bearer JWT (`ROLE_GERENCIAR_EQUIPAMENTO`)
- **Response esperado**: `204 No Content` ou `200 OK`
- **Comportamento**: Acionado somente após confirmação explícita do usuário em diálogo pt-BR; em seguida exibe toast de sucesso e recarrega a listagem.

---

## 3. Certificado em Anexo (`certificadoUrl`)

- Quando `certificadoUrl` estiver presente, a ação abre a URL em **nova aba** (`window.open(url, '_blank', 'noopener,noreferrer')`), exibindo o PDF com opção nativa de download do navegador (e suporte a download direto quando acionado).

---

## 4. Dados Auxiliares — Filtro de Responsável

- **Método / Endpoint**: `GET /api/v1/usuarios/encarregado`
- **Response**: `UsuarioDTO[]`
