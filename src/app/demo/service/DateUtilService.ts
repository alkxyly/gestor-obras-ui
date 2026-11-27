import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DateUtilsService {
  
   getPrimeiroEUltimoDiaDoMesAtual(): { primeiroDia: Date; ultimoDia: Date } {
    const dataAtual = new Date();
    const ano = dataAtual.getFullYear();
    const mes = dataAtual.getMonth();

    const primeiroDia = new Date(ano, mes, 1);
    const ultimoDia = new Date(ano, mes + 1, 0);

    return { primeiroDia, ultimoDia };
  }

  getPrimeiroEUltimoDiaDaDataInformada(mesAno: string): { primeiroDia: Date; ultimoDia: Date } {
    const mes = parseInt(mesAno.substring(0, 2));
    const ano = parseInt(mesAno.substring(2));

    const primeiroDia = new Date(ano, mes - 1, 1);
    const ultimoDia = new Date(ano, mes, 0);

    return { primeiroDia, ultimoDia };
  }

  getMesEAnoApartirDeData(data: Date): string {
    const mes = (data.getMonth() + 1).toString().padStart(2, '0');
    const ano = data.getFullYear();

    return `${mes}${ano}`;
  }

  getAnoApartirDeData(data: Date): number {
    const ano = data.getFullYear();
    return data.getFullYear();
  }

  /**
   * Formata uma data local para o padrão ISO `YYYY-MM-DD` sem conversão para UTC,
   * evitando deslocamentos de dia causados pelo fuso horário local.
   *
   * @param data Instância `Date`, string `YYYY-MM-DD` ou valor vazio.
   * @returns String no formato `YYYY-MM-DD` ou `null` quando vazia/inválida.
   */
  formatarDataIsoLocal(data: Date | string | null | undefined): string | null {
    if (!data) {
      return null;
    }

    if (typeof data === 'string') {
      const trimmed = data.trim();
      if (!trimmed) {
        return null;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return trimmed;
      }
      const parsed = new Date(trimmed);
      if (isNaN(parsed.getTime())) {
        return null;
      }
      return this.formatarDataIsoLocal(parsed);
    }

    if (isNaN(data.getTime())) {
      return null;
    }

    const ano = data.getFullYear();
    const mes = (data.getMonth() + 1).toString().padStart(2, '0');
    const dia = data.getDate().toString().padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
