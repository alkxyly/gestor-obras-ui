import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../auth/auth.guard';
import { Role } from '../core/model';
import { CadastrarEquipamentoComponent } from './cadastrar-equipamento/cadastrar-equipamento.component';
import { ListarEquipamentosComponent } from './listar-equipamentos/listar-equipamentos.component';

const routes: Routes = [
  {
    path: '',
    component: ListarEquipamentosComponent,
    canActivate: [AuthGuard],
    data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }
  },
  {
    path: 'novo',
    component: CadastrarEquipamentoComponent,
    canActivate: [AuthGuard],
    data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }
  },
  {
    path: 'editar/:id',
    component: CadastrarEquipamentoComponent,
    canActivate: [AuthGuard],
    data: { roles: [Role.GERENCIAR_EQUIPAMENTO] }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EquipamentosRoutingModule { }
