import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { CadastrarEquipamentoDTO, EquipamentoDTO } from '../components/core/model';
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
      id: 'eq-001',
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
      id: 'eq-002',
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

