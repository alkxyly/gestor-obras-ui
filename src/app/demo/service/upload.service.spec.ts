import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { UploadRequestDTO, UploadResponseDTO } from '../components/core/model';
import { UploadService } from './upload.service';

describe('UploadService', () => {
  let service: UploadService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UploadService]
    });

    service = TestBed.inject(UploadService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve solicitar URL pré-assinada via POST /api/v1/upload', () => {
    const payload: UploadRequestDTO = {
      originalFileName: 'certificado-calibracao.pdf',
      contentLength: 1048576
    };
    const mockResponse: UploadResponseDTO = {
      uploadSignedUrl: 'https://s3.amazonaws.com/bucket/550e8400.pdf?sig=123',
      remoteFileName: '550e8400.pdf',
      contentLength: 1048576,
      contentType: 'application/pdf',
      expiresAt: new Date('2026-11-26T21:50:00-03:00')
    };

    let resultado: UploadResponseDTO | undefined;
    service.obterUrlPreAssinada(payload).subscribe(res => {
      resultado = res;
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/upload`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockResponse);

    expect(resultado).toEqual(mockResponse);
  });

  it('deve propagar erro HTTP ao falhar na solicitação de URL pré-assinada', () => {
    const payload: UploadRequestDTO = {
      originalFileName: 'certificado.pdf',
      contentLength: 1024
    };

    let statusErro = 0;
    service.obterUrlPreAssinada(payload).subscribe({
      next: () => fail('Deveria falhar'),
      error: err => {
        statusErro = err.status;
      }
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/api/v1/upload`);
    req.flush({ detail: 'Erro ao gerar URL' }, { status: 500, statusText: 'Server Error' });

    expect(statusErro).toBe(500);
  });

  it('deve enviar arquivo via PUT para S3 com Content-Type application/pdf e sem Authorization', (done) => {
    const file = new File(['%PDF-1.4'], 'certificado.pdf', { type: '' });
    const signedUrl = 'https://s3.amazonaws.com/bucket/certificado.pdf?X-Amz-Signature=abc';
    const fakeResponse = new Response(null, { status: 200 });

    const fetchSpy = spyOn(window, 'fetch').and.returnValue(Promise.resolve(fakeResponse));

    service.uploadFile(signedUrl, file, 'application/pdf').subscribe({
      next: response => {
        expect(response.ok).toBeTrue();
        expect(fetchSpy).toHaveBeenCalledTimes(1);

        const [calledUrl, init] = fetchSpy.calls.mostRecent().args;
        const headers = init?.headers as Record<string, string>;

        expect(calledUrl).toBe(signedUrl);
        expect(init?.method).toBe('PUT');
        expect(init?.body).toBe(file);
        expect(headers['Content-Type']).toBe('application/pdf');
        expect(headers['Authorization']).toBeUndefined();
        done();
      },
      error: err => fail(`Não deveria falhar: ${err}`)
    });
  });

  it('deve emitir erro quando S3 retornar resposta não-OK no PUT', (done) => {
    const file = new File(['%PDF-1.4'], 'certificado.pdf', { type: 'application/pdf' });
    const fakeResponse = new Response(null, { status: 403 });

    spyOn(window, 'fetch').and.returnValue(Promise.resolve(fakeResponse));

    service.uploadFile('https://s3.amazonaws.com/bucket/expirado.pdf', file, 'application/pdf').subscribe({
      next: () => fail('Deveria falhar'),
      error: (err: Error) => {
        expect(err.message).toContain('403');
        done();
      }
    });
  });
});

