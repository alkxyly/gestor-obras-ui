import { TestBed } from '@angular/core/testing';
import { DateUtilsService } from './DateUtilService';

describe('DateUtilsService', () => {
  let service: DateUtilsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DateUtilsService);
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  describe('formatarDataIsoLocal', () => {
    it('deve formatar Date local para YYYY-MM-DD sem deslocamento de fuso', () => {
      const data = new Date(2026, 10, 26, 23, 30, 0); // 26/11/2026 23:30 local
      expect(service.formatarDataIsoLocal(data)).toBe('2026-11-26');
    });

    it('deve aplicar zero à esquerda em meses e dias menores que 10', () => {
      const data = new Date(2027, 0, 5, 0, 15, 0); // 05/01/2027 00:15 local
      expect(service.formatarDataIsoLocal(data)).toBe('2027-01-05');
    });

    it('deve preservar string já no formato YYYY-MM-DD', () => {
      expect(service.formatarDataIsoLocal('2027-11-26')).toBe('2027-11-26');
    });

    it('deve retornar null para valores nulos, indefinidos, vazios ou inválidos', () => {
      expect(service.formatarDataIsoLocal(null)).toBeNull();
      expect(service.formatarDataIsoLocal(undefined)).toBeNull();
      expect(service.formatarDataIsoLocal('   ')).toBeNull();
      expect(service.formatarDataIsoLocal('data-invalida')).toBeNull();
      expect(service.formatarDataIsoLocal(new Date('invalid'))).toBeNull();
    });
  });

  describe('parseDataIsoLocal e formatarDataIsoBr', () => {
    it('deve converter YYYY-MM-DD para Date local sem recuo de fuso UTC-3', () => {
      const data = service.parseDataIsoLocal('2027-11-26');
      expect(data).not.toBeNull();
      expect(data?.getFullYear()).toBe(2027);
      expect(data?.getMonth()).toBe(10);
      expect(data?.getDate()).toBe(26);
    });

    it('deve formatar YYYY-MM-DD para dd/MM/yyyy corretamente', () => {
      expect(service.formatarDataIsoBr('2027-11-26')).toBe('26/11/2027');
      expect(service.formatarDataIsoBr('2026-01-05')).toBe('05/01/2026');
    });

    it('deve retornar "-" para datas nulas, vazias ou inválidas', () => {
      expect(service.formatarDataIsoBr(null)).toBe('-');
      expect(service.formatarDataIsoBr(undefined)).toBe('-');
      expect(service.formatarDataIsoBr('')).toBe('-');
      expect(service.formatarDataIsoBr('2026-02-31')).toBe('-');
    });
  });
});

