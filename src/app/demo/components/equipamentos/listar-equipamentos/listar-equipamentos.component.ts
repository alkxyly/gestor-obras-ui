import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-listar-equipamentos',
  templateUrl: './listar-equipamentos.component.html',
  styleUrls: ['./listar-equipamentos.component.scss']
})
export class ListarEquipamentosComponent {

  constructor(private readonly router: Router) {}

  /**
   * Navega para o formulário de cadastro de um novo equipamento.
   */
  irParaCadastro(): void {
    this.router.navigate(['/equipamentos/novo']);
  }
}

