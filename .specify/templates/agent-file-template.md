# Contexto do Agente — Gestor de Obras UI

Atualizado automaticamente a partir dos planos de feature em `specs/`.

## Tecnologias Ativas
- Angular `^17.0.5`, TypeScript `~5.2.2`, RxJS `~7.8.1`
- PrimeNG `17.2.0`, PrimeFlex `^3.3.1`, PrimeIcons `6.0.1`, Template Sakai
- `@auth0/angular-jwt`, Chart.js, FullCalendar, jsPDF + jspdf-autotable, Quill
- Karma + Jasmine (`ChromeHeadlessCI`)

## Estrutura do Projeto
```text
src/app/
├── app-routing.module.ts
├── layout/                      # Shell Sakai (menu, topbar, footer, config)
└── demo/
    ├── service/                 # Serviços HTTP de domínio
    └── components/
        ├── core/                # model.ts, interceptors, error-handler, loading, mappers
        ├── shared/              # Componentes e pipes reutilizáveis
        ├── auth/                # Login, cadastro, AuthGuard
        ├── dashboard/           # Indicadores gerais
        ├── contratos/           # Gestão de contratos
        ├── equipes/             # Gestão de equipes
        ├── ocorrencias/         # Tipos e valores de ocorrências
        ├── relatorio-diario/    # Diário de obras e meus relatórios
        ├── relatorios/          # Relatórios consolidados por contrato
        ├── solicitacao-compra/  # Solicitações de compra
        └── usuario/             # Gestão de usuários e cargos
```

## Comandos Principais
- Desenvolvimento: `npm start` (`ng serve`)
- Build: `npm run build` (`ng build`)
- Testes (CI): `npm run test -- --no-watch --no-progress --browsers=ChromeHeadlessCI --code-coverage`
- Lint: `npm run lint`

## Regras de Referência
- Constituição completa: `.specify/memory/constitution.md`
- Regras do editor: `.cursorrules`

## Mudanças Recentes de Features
<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
