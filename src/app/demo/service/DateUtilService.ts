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

  /**
   * Converte uma string ISO `YYYY-MM-DD` para `Date` no fuso horário local (00:00:00),
   * evitando o recuo de 1 dia causado pelo parse UTC nativo em fusos negativos (ex.: UTC-3).
   *
   * @param dataIso Data no formato `YYYY-MM-DD` ou valor vazio.
   * @returns Instância `Date` local ou `null` quando vazia/inválida.
   */
  parseDataIsoLocal(dataIso: string | null | undefined): Date | null {
    if (!dataIso) {
      return null;
    }

    const trimmed = dataIso.trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
    if (!match) {
      return null;
    }

    const ano = Number(match[1]);
    const mes = Number(match[2]);
    const dia = Number(match[3]);
    const data = new Date(ano, mes - 1, dia);

    if (
      isNaN(data.getTime()) ||
      data.getFullYear() !== ano ||
      data.getMonth() !== mes - 1 ||
      data.getDate() !== dia
    ) {
      return null;
    }

    return data;
  }

  /**
   * Formata uma string ISO `YYYY-MM-DD` para `dd/MM/yyyy` no fuso local sem drift UTC.
   *
   * @param dataIso Data no formato `YYYY-MM-DD` ou valor vazio.
   * @returns Data formatada `dd/MM/yyyy` ou `'-'` quando ausente/inválida.
   */
  formatarDataIsoBr(dataIso: string | null | undefined): string {
    const data = this.parseDataIsoLocal(dataIso);
    if (!data) {
      return '-';
    }

    const dia = data.getDate().toString().padStart(2, '0');
    const mes = (data.getMonth() + 1).toString().padStart(2, '0');
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
  }
}
