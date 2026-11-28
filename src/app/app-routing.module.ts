import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { NotfoundComponent } from './demo/components/notfound/notfound.component';
import { AppLayoutComponent } from "./layout/app.layout.component";
import { AuthGuard } from './demo/components/auth/auth.guard';

@NgModule({
    imports: [
        RouterModule.forRoot([
            {
                path: '', component: AppLayoutComponent, canActivate: [AuthGuard],
                children: [
                    { path: '', loadChildren: () => import('./demo/components/dashboard/dashboard.module').then(m => m.DashboardModule) },
                    { path: 'contratos', loadChildren: () => import('./demo/components/contratos/contratos.module').then(m => m.ContratosModule) },
                    { path: 'relatorio-diario', loadChildren: () => import('./demo/components/relatorio-diario/relatorio-diario.module').then(m => m.RelatorioDiarioModule) },
                    { path: 'ocorrencias', loadChildren: () => import('./demo/components/ocorrencias/ocorrencias.module').then(m => m.OcorrenciasModule) },
                    { path: 'usuarios', loadChildren: () => import('./demo/components/usuario/usuario.module').then(m => m.UsuarioModule) },
                    { path: 'relatorios', loadChildren: () => import('./demo/components/relatorios/relatorios.module').then(m => m.RelatoriosModule) },
                    { path: 'uikit', loadChildren: () => import('./demo/components/uikit/uikit.module').then(m => m.UIkitModule) },
                    { path: 'utilities', loadChildren: () => import('./demo/components/utilities/utilities.module').then(m => m.UtilitiesModule) },
                    { path: 'documentation', loadChildren: () => import('./demo/components/documentation/documentation.module').then(m => m.DocumentationModule) },
                    { path: 'blocks', loadChildren: () => import('./demo/components/primeblocks/primeblocks.module').then(m => m.PrimeBlocksModule) },
                    { path: 'pages', loadChildren: () => import('./demo/components/pages/pages.module').then(m => m.PagesModule) },
                    { path: 'solicitacao-compra', loadChildren: () => import('./demo/components/solicitacao-compra/solicitacao-compra.module').then(m => m.SolicitacaoCompraModule) },
                    { path: 'equipes', loadChildren: () => import('./demo/components/equipes/equipes.module').then(m => m.EquipesModule) },
                    { path: 'equipamentos', loadChildren: () => import('./demo/components/equipamentos/equipamentos.module').then(m => m.EquipamentosModule) }
                ]
            },
            { path: 'auth', loadChildren: () => import('./demo/components/auth/auth.module').then(m => m.AuthModule) },
            { path: 'landing', loadChildren: () => import('./demo/components/landing/landing.module').then(m => m.LandingModule) },
            { path: 'notfound', component: NotfoundComponent },
            { path: '**', redirectTo: '/notfound' },
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
