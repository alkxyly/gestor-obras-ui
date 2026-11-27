import { Component, Input, OnChanges } from '@angular/core';
import { DateUtilsService } from 'src/app/demo/service/DateUtilService';

export type StatusValidadeCertificado = 'VALIDO' | 'A_VENCER' | 'VENCIDO' | 'SEM_VALIDADE';

export interface StatusValidadeViewModel {
  status: StatusValidadeCertificado;
  label: string;
  severity: 'success' | 'info' | 'warning' | 'danger';
  styleClass: string;
  icon: string;
  tooltip: string;
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-status-validade',
  templateUrl: './status-validade.component.html',
  styleUrls: ['./status-validade.component.scss']
})
export class StatusValidadeComponent implements OnChanges {

  @Input() dataValidade: string | null | undefined = null;
  @Input() diasAlerta: number = 30;
  @Input() referenciaHoje?: Date;

  viewModel: StatusValidadeViewModel = this.criarViewModelSemValidade();

  constructor(private readonly dateUtils: DateUtilsService) {}

  ngOnChanges(): void {
    this.viewModel = this.calcularStatus();
  }

  /**
   * Calcula o status visual da validade comparando `dataValidade` (YYYY-MM-DD)
   * com a data local de referência (sem horário).
   */
  private calcularStatus(): StatusValidadeViewModel {
    const validade = this.dateUtils.parseDataIsoLocal(this.dataValidade);
    if (!validade) {
      return this.criarViewModelSemValidade();
    }

    const base = this.referenciaHoje ?? new Date();
    const hoje = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    const diffDias = Math.round((validade.getTime() - hoje.getTime()) / MS_POR_DIA);

    if (diffDias < 0) {
      const diasVencidos = Math.abs(diffDias);
      return {
        status: 'VENCIDO',
        label: 'Vencido',
        severity: 'danger',
        styleClass: 'status-validade-tag',
        icon: 'pi pi-times-circle',
        tooltip: diasVencidos === 1 ? 'Certificado vencido há 1 dia' : `Certificado vencido há ${diasVencidos} dias`
      };
    }

    if (diffDias <= this.diasAlerta) {
      const labelVencimento =
        diffDias === 0
          ? 'Vence hoje'
          : diffDias === 1
            ? 'Vence em 1 dia'
            : `Vence em ${diffDias} dias`;

      return {
        status: 'A_VENCER',
        label: labelVencimento,
        severity: 'warning',
        styleClass: 'status-validade-tag',
        icon: 'pi pi-exclamation-triangle',
        tooltip: labelVencimento
      };
    }

    return {
      status: 'VALIDO',
      label: 'Válido',
      severity: 'success',
      styleClass: 'status-validade-tag',
      icon: 'pi pi-check-circle',
      tooltip: `Certificado válido (${diffDias} dias restantes)`
    };
  }

  private criarViewModelSemValidade(): StatusValidadeViewModel {
    return {
      status: 'SEM_VALIDADE',
      label: 'Sem validade',
      severity: 'info',
      styleClass: 'status-validade-tag status-validade-tag--neutro',
      icon: 'pi pi-minus-circle',
      tooltip: 'Sem data de validade informada'
    };
  }
}

