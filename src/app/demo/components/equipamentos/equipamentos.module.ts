import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { SharedModule } from '../shared/shared.module';
import { CadastrarEquipamentoComponent } from './cadastrar-equipamento/cadastrar-equipamento.component';
import { EquipamentosRoutingModule } from './equipamentos-routing.module';
import { ListarEquipamentosComponent } from './listar-equipamentos/listar-equipamentos.component';

@NgModule({
  declarations: [
    CadastrarEquipamentoComponent,
    ListarEquipamentosComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    EquipamentosRoutingModule,
    SharedModule,
    ButtonModule,
    CalendarModule,
    ConfirmDialogModule,
    DividerModule,
    DropdownModule,
    InputTextModule,
    TableModule,
    TooltipModule
  ]
})
export class EquipamentosModule {}

