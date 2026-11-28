# Modelo de Dados — Cadastro de Equipamentos (`001-cadastro-equipamentos`)

## 1. Enum de Permissões (`src/app/demo/components/core/model.ts`)

Adicionar ao enum existente `Role`:

```ts
export enum Role {
    CONSULTAR_DASHBOARD = 'ROLE_CONSULTAR_DASHBOARD',
    EDITAR_CONTRATO = 'ROLE_EDITAR_CONTRATO',
    CONSULTAR_CONTRATO = 'ROLE_CONSULTAR_CONTRATO',
    EDITAR_OCORRENCIA = 'ROLE_EDITAR_OCORRENCIA',
    EDITAR_USUARIO = 'ROLE_EDITAR_USUARIO',
    GERENCIAR_EQUIPAMENTO = 'ROLE_GERENCIAR_EQUIPAMENTO',
}
```

---

## 2. Interfaces e DTOs (`src/app/demo/components/core/model.ts`)

### Payload de Cadastro (`CadastrarEquipamentoDTO`)

```ts
export interface CadastrarEquipamentoDTO {
    nome: string;
    numeroSerie: string;
    dataValidade?: string | null;
    dataUltimoCertificado?: string | null;
    certificado?: string | null;
    responsavelId: string;
}
```

### Resposta de Cadastro / Domínio (`EquipamentoDTO`)

```ts
export interface EquipamentoDTO {
    id: string;
    nome: string;
    numeroSerie: string;
    dataValidade?: string | null;
    dataUltimoCertificado?: string | null;
    certificado?: string | null;
    responsavelId: string;
    nomeResponsavel?: string;
}
```

### Upload (já existentes em `core/model.ts` — reutilizados)

- `UploadRequestDTO`: `{ originalFileName: string; contentLength: number }`
- `UploadResponseDTO`: `{ uploadSignedUrl: string; remoteFileName: string; contentLength: number; contentType: string; expiresAt: Date }`

### Responsável (já existente em `core/model.ts` — reutilizado)

- `UsuarioDTO`: filtrado via `GET /api/v1/usuarios/encarregado` (`optionLabel="nome"`, `optionValue="id"`).

---

## 3. Modelo de Formulário Reativo Tipado (`CadastrarEquipamentoComponent`)

```ts
export interface EquipamentoFormControls {
    nome: FormControl<string>;
    numeroSerie: FormControl<string>;
    responsavelId: FormControl<string | null>;
    dataUltimoCertificado: FormControl<Date | null>;
    dataValidade: FormControl<Date | null>;
}
```

> O arquivo PDF selecionado (`arquivoCertificado: File | null`) é gerenciado via evento tipado do componente reutilizável `UploadPdfComponent` e validado em conjunto com o estado do formulário.

### Regras de Validação

| Campo | Validação | Mensagem (pt-BR) |
| :--- | :--- | :--- |
| `nome` | Obrigatório (`required`, não apenas espaços) | `"Informe o nome do equipamento."` |
| `numeroSerie` | Obrigatório (`required`, não apenas espaços) | `"Informe o número de série."` |
| `responsavelId` | Obrigatório (`required`) | `"Selecione o encarregado responsável."` |
| `dataUltimoCertificado` | Opcional (`Date \| null`) | — |
| `dataValidade` | Opcional (`Date \| null`); se ambas preenchidas, `dataValidade >= dataUltimoCertificado` | `"A data de validade deve ser igual ou posterior à data do último certificado."` |
| `arquivoCertificado` (`UploadPdfComponent`) | Opcional; se informado: `.pdf` / `application/pdf`, `size > 0` e `size <= 5.242.880` bytes (5 MB) | `"Selecione apenas arquivos no formato PDF."` / `"O arquivo selecionado está vazio."` / `"O arquivo excede o tamanho máximo permitido de 5 MB."` |

---

## 4. Modelo da Navegação Mobile por Tabs (`AppMobileTabsComponent`)

```ts
export interface MobileTabItem {
    id: string;
    label: string;
    icon: string;
    routerLink?: string[];
    exact?: boolean;
    visible: boolean;
    action?: 'menu';
}
```

| Tab | Ícone (`primeicons`) | Rota / Ação | Condição de Visibilidade |
| :--- | :--- | :--- | :--- |
| Início | `pi pi-home` | `['/']` (`exact: true`) | `Role.CONSULTAR_DASHBOARD` |
| RDO | `pi pi-file-edit` | `['/relatorio-diario']` | Sempre autenticado |
| Equipamentos | `pi pi-wrench` | `['/equipamentos']` | `Role.GERENCIAR_EQUIPAMENTO` |
| Contratos | `pi pi-briefcase` | `['/contratos/meus-contratos']` | `Role.CONSULTAR_CONTRATO` ou `Role.EDITAR_CONTRATO` |
| Menu | `pi pi-bars` | Abre sidebar Sakai (`layoutService.onMenuToggle()`) | Sempre autenticado |
