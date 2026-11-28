# Modelo de Dados — Atualização de Equipamento (`003-editar-equipamentos`)

## 1. Contratos Reutilizados (`src/app/demo/components/core/model.ts`)

Nenhuma alteração destrutiva necessária em `core/model.ts` — os contratos existentes já cobrem integralmente `GET /api/v1/equipamentos/{id}` e `PUT /api/v1/equipamentos/{id}`:

- **`EquipamentoDTO`** (retorno de `GET /api/v1/equipamentos/{id}` e `PUT /api/v1/equipamentos/{id}`):
  - `id: number`
  - `nome: string`
  - `numeroSerie: string`
  - `dataValidade?: string | null`
  - `dataUltimoCertificado?: string | null`
  - `certificado?: string | null` (`remoteFileName`)
  - `certificadoUrl?: string | null` (usada exclusivamente para visualização em nova aba — **nunca enviada no PUT**)
  - `responsavelId: string`
  - `responsavelNome?: string`
- **`CadastrarEquipamentoDTO`** (request body de `POST` e `PUT /api/v1/equipamentos/{id}`):
  - `nome: string`
  - `numeroSerie: string`
  - `responsavelId: string`
  - `dataValidade?: string | null`
  - `dataUltimoCertificado?: string | null`
  - `certificado?: string | null`

---

## 2. Contrato Evoluído do `<app-upload-pdf>` (`shared/upload-pdf/`)

### Inputs
| Input | Tipo | Padrão | Uso |
| :--- | :--- | :--- | :--- |
| `inputId` | `string` | `'upload-pdf-input'` | Associação `for`/`id` |
| `label` | `string` | `'Certificado em PDF (Opcional)'` | Rótulo do bloco |
| `hint` | `string` | `'Apenas arquivo PDF com tamanho máximo de 5 MB.'` | Texto auxiliar |
| `maxSizeBytes` | `number` | `5 * 1024 * 1024` | Limite de 5 MB |
| `disabled` | `boolean` | `false` | Bloqueia ações durante envio |
| `existingFileName` | `string \| null` | `null` | Nome remoto do certificado já salvo |
| `existingFileUrl` | `string \| null` | `null` | URL para abrir o PDF atual em nova aba |

### Outputs
| Output | Tipo | Quando dispara |
| :--- | :--- | :--- |
| `fileSelected` | `EventEmitter<File \| null>` | Novo PDF validado selecionado ou novo PDF removido |
| `validationError` | `EventEmitter<string>` | Arquivo inválido (tipo/vazio/> 5 MB) |
| `existingFileRemoved` | `EventEmitter<void>` | Usuário aciona **Remover certificado** sobre um certificado existente |

---

## 3. Tabela de Decisão do Campo `certificado` no `PUT /api/v1/equipamentos/{id}`

| `arquivoCertificado` (novo `File`) | `certificadoRemovido` | `certificadoAtualNome` | Executa Upload? | Valor enviado em `certificado` |
| :---: | :---: | :---: | :---: | :--- |
| `File` selecionado | `false` | qualquer | **Sim** (Etapa A + B) | Novo `remoteFileName` |
| `null` | `false` | `'abc.pdf'` | Não | `'abc.pdf'` *(mantido)* |
| `null` | `false` | `null` | Não | `null` |
| `null` | `true` | `'abc.pdf'` | Não | `null` *(removido)* |
