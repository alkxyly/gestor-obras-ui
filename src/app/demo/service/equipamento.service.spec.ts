import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import {
  CadastrarEquipamentoDTO,
  EquipamentoDTO,
  Pagination
} from '../components/core/model';
import { EquipamentoService } from './equipamento.service';

describe('EquipamentoService', () => {
  let service: EquipamentoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EquipamentoService]
    });

    service = TestBed.inject(EquipamentoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('listar', () => {
    it('deve listar equipamentos com pagina=0 e porPagina=10 sem enviar ordenacao ou direcao por padrão', () => {
      const mockPage: Pagination<EquipamentoDTO> = {
        currentPage: 0,
        perPage: 10,
        total: 1,
        itens: [
          {
            id: 1,
            nome: 'Torquímetro Digital 200Nm',
            numeroSerie: 'TRQ-2026-0001',
            dataValidade: '2027-11-26',
            dataUltimoCertificado: '2026-11-26',
            certificado: '550e8400-e29b-41d4-a716-446655440000.pdf',
            certificadoUrl: 'http://gestor-obras-localstack:4566/bucket/550e8400.pdf',
            responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
            responsavelNome: 'João da Silva'
          }
        ]
      };

      let resultado: Pagination<EquipamentoDTO> | undefined;
      service.listar({ pagina: 0, porPagina: 10, search: '   ', responsavelId: '' }).subscribe(res => {
        resultado = res;
      });

      const req = httpMock.expectOne(r => r.url === `${environment.apiUrl}/api/v1/equipamentos`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('pagina')).toBe('0');
      expect(req.request.params.get('porPagina')).toBe('10');
      expect(req.request.params.has('search')).toBeFalse();
      expect(req.request.params.has('responsavelId')).toBeFalse();
      expect(req.request.params.has('ordenacao')).toBeFalse();
      expect(req.request.params.has('direcao')).toBeFalse();

      req.flush(mockPage);
      expect(resultado).toEqual(mockPage);
    });

    it('deve enviar search trimado e responsavelId quando preenchidos', () => {
      service.listar({
        pagina: 1,
        porPagina: 25,
        search: '  torquimetro  ',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      }).subscribe();

      const req = httpMock.expectOne(r => r.url === `${environment.apiUrl}/api/v1/equipamentos`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('pagina')).toBe('1');
      expect(req.request.params.get('porPagina')).toBe('25');
      expect(req.request.params.get('search')).toBe('torquimetro');
      expect(req.request.params.get('responsavelId')).toBe('c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f');
      req.flush({ currentPage: 1, perPage: 25, total: 0, itens: [] });
    });

    it('deve propagar erro HTTP em listar()', () => {
      let statusErro = 0;
      service.listar({ pagina: 0, porPagina: 10 }).subscribe({
        next: () => fail('Deveria falhar'),
        error: err => {
          statusErro = err.status;
        }
      });

      const req = httpMock.expectOne(r => r.url === `${environment.apiUrl}/api/v1/equipamentos`);
      req.flush({ detail: 'Erro interno' }, { status: 500, statusText: 'Server Error' });
      expect(statusErro).toBe(500);
    });
  });

  describe('cadastrar', () => {
    it('deve cadastrar equipamento completo via POST /api/v1/equipamentos', () => {
      const payload: CadastrarEquipamentoDTO = {
        nome: 'Torquímetro Digital 200Nm',
        numeroSerie: 'TRQ-2026-0001',
        dataValidade: '2027-11-26',
        dataUltimoCertificado: '2026-11-26',
        certificado: '550e8400-e29b-41d4-a716-446655440000.pdf',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      };
      const mockResponse: EquipamentoDTO = {
        id: 1,
        ...payload
      };

      let resultado: EquipamentoDTO | undefined;
      service.cadastrar(payload).subscribe(res => {
        resultado = res;
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush(mockResponse, { status: 201, statusText: 'Created' });

      expect(resultado).toEqual(mockResponse);
    });

    it('deve cadastrar equipamento mínimo sem certificado nem datas', () => {
      const payload: CadastrarEquipamentoDTO = {
        nome: 'Nível a Laser',
        numeroSerie: 'NVL-2026-0002',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        dataValidade: null,
        dataUltimoCertificado: null,
        certificado: null
      };
      const mockResponse: EquipamentoDTO = {
        id: 2,
        ...payload
      };

      let resultado: EquipamentoDTO | undefined;
      service.cadastrar(payload).subscribe(res => {
        resultado = res;
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);
      req.flush(mockResponse, { status: 201, statusText: 'Created' });

      expect(resultado).toEqual(mockResponse);
    });

    it('deve propagar erro HTTP quando o backend retornar conflito ou erro', () => {
      const payload: CadastrarEquipamentoDTO = {
        nome: 'Torquímetro',
        numeroSerie: 'DUPLICADO-01',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      };

      let statusErro = 0;
      service.cadastrar(payload).subscribe({
        next: () => fail('Deveria falhar'),
        error: err => {
          statusErro = err.status;
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos`);
      req.flush({ detail: 'Número de série já cadastrado' }, { status: 409, statusText: 'Conflict' });

      expect(statusErro).toBe(409);
    });
  });

  describe('buscarPorId', () => {
    it('deve buscar equipamento por id via GET /api/v1/equipamentos/{id}', () => {
      const mockEquipamento: EquipamentoDTO = {
        id: 1,
        nome: 'Torquímetro Digital 200Nm',
        numeroSerie: 'TRQ-2026-0001',
        dataValidade: '2027-11-26',
        dataUltimoCertificado: '2026-11-26',
        certificado: '550e8400-e29b-41d4-a716-446655440000.pdf',
        certificadoUrl: 'http://localhost:4566/bucket/550e8400-e29b-41d4-a716-446655440000.pdf',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        responsavelNome: 'João da Silva'
      };

      let resultado: EquipamentoDTO | undefined;
      service.buscarPorId(1).subscribe(res => {
        resultado = res;
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockEquipamento);
      expect(resultado).toEqual(mockEquipamento);
    });

    it('deve propagar erro 404 em buscarPorId()', () => {
      let statusErro = 0;
      service.buscarPorId(999).subscribe({
        next: () => fail('Deveria falhar'),
        error: err => {
          statusErro = err.status;
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos/999`);
      req.flush({ detail: 'Equipamento não encontrado' }, { status: 404, statusText: 'Not Found' });
      expect(statusErro).toBe(404);
    });
  });

  describe('atualizar', () => {
    it('deve atualizar equipamento via PUT /api/v1/equipamentos/{id}', () => {
      const payload: CadastrarEquipamentoDTO = {
        nome: 'Torquímetro Atualizado',
        numeroSerie: 'TRQ-2026-0001',
        dataValidade: '2028-11-26',
        dataUltimoCertificado: '2027-11-26',
        certificado: 'novo-uuid.pdf',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      };
      const mockResponse: EquipamentoDTO = {
        id: 1,
        ...payload
      };

      let resultado: EquipamentoDTO | undefined;
      service.atualizar(1, payload).subscribe(res => {
        resultado = res;
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(payload);
      req.flush(mockResponse);
      expect(resultado).toEqual(mockResponse);
    });

    it('deve propagar erro HTTP em atualizar()', () => {
      const payload: CadastrarEquipamentoDTO = {
        nome: 'Torquímetro',
        numeroSerie: 'DUP-01',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        certificado: null
      };

      let statusErro = 0;
      service.atualizar(1, payload).subscribe({
        next: () => fail('Deveria falhar'),
        error: err => {
          statusErro = err.status;
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos/1`);
      req.flush({ detail: 'Conflito' }, { status: 409, statusText: 'Conflict' });
      expect(statusErro).toBe(409);
    });
  });

  describe('excluir', () => {
    it('deve excluir equipamento via DELETE /api/v1/equipamentos/{id}', () => {
      let concluiu = false;
      service.excluir(42).subscribe(() => {
        concluiu = true;
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos/42`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null, { status: 204, statusText: 'No Content' });
      expect(concluiu).toBeTrue();
    });

    it('deve propagar erro HTTP em excluir()', () => {
      let statusErro = 0;
      service.excluir(42).subscribe({
        next: () => fail('Deveria falhar'),
        error: err => {
          statusErro = err.status;
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/equipamentos/42`);
      req.flush({ detail: 'Não encontrado' }, { status: 404, statusText: 'Not Found' });
      expect(statusErro).toBe(404);
    });
  });
});
