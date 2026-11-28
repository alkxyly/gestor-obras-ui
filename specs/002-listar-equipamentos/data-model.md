# Modelo de Dados — Listagem Paginada de Equipamentos (`002-listar-equipamentos`)

## 1. Interfaces e Tipos (`src/app/demo/components/core/model.ts`)

### Paginação Genérica (`Pagination<T>`)

```ts
export interface Pagination<T> {
    currentPage: number;
    perPage: number;
    total: number;
    itens: T[];
}
```

### Filtro de Equipamentos (`EquipamentoFiltroDTO`)

```ts
export type DirecaoOrdenacao = 'ASC' | 'DESC';

export interface EquipamentoFiltroDTO {
    pagina: number;
    porPagina: number;
    search?: string;
    responsavelId?: string;
    ordenacao?: string;
    direcao?: DirecaoOrdenacao;
}
```

### Equipamento (`EquipamentoDTO` — alinhado ao retorno real da API)

```ts
export interface EquipamentoDTO {
    id: number;
    nome: string;
    numeroSerie: string;
    dataValidade?: string | null;
    dataUltimoCertificado?: string | null;
    certificado?: string | null;
    certificadoUrl?: string | null;
    responsavelId: string;
    responsavelNome?: string;
}
```

---

## 2. Modelo do Componente Reutilizável de Validade (`shared/status-validade/`)

```ts
export type StatusValidadeCertificado = 'VALIDO' | 'A_VENCER' | 'VENCIDO' | 'SEM_VALIDADE';

export type TagSeverity = 'success' | 'info' | 'warning' | 'danger' | 'secondary' | 'contrast';

export interface StatusValidadeViewModel {
    status: StatusValidadeCertificado;
    label: string;
    severity: TagSeverity;
    icon: string;
    tooltip: string;
}
```

### Regras de Cálculo (`diasAlerta = 30`)

| Condição (`dataValidade` comparada à data local de hoje sem horário) | `status` | `label` | `severity` | `icon` |
| :--- | :--- | :--- | :--- | :--- |
| Ausente / nula / inválida | `SEM_VALIDADE` | `Sem validade` | `secondary` | `pi pi-minus-circle` |
| `dataValidade < hoje` | `VENCIDO` | `Vencido` | `danger` | `pi pi-times-circle` |
| `hoje <= dataValidade <= hoje + 30 dias` | `A_VENCER` | `A vencer` | `warning` | `pi pi-exclamation-triangle` |
| `dataValidade > hoje + 30 dias` | `VALIDO` | `Válido` | `success` | `pi pi-check-circle` |

---

## 3. Modelo do Formulário Reativo de Filtros (`ListarEquipamentosComponent`)

```ts
export interface EquipamentoFiltroFormControls {
    search: FormControl<string>;
    responsavelId: FormControl<string | null>;
}
```
