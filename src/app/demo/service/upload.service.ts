import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UploadRequestDTO, UploadResponseDTO } from '../components/core/model';

@Injectable({
  providedIn: 'root'
})
export class UploadService {

  private readonly url: string;

  constructor(private readonly http: HttpClient) {
    this.url = `${environment.apiUrl}/api/v1/upload`;
  }

  /**
   * Solicita uma URL pré-assinada no backend para upload direto ao S3 (Etapa A).
   *
   * @param uploadRequestDTO Metadados do arquivo (nome original e tamanho em bytes).
   * @returns Observable com `UploadResponseDTO` contendo `uploadSignedUrl` e `remoteFileName`.
   */
  obterUrlPreAssinada(uploadRequestDTO: UploadRequestDTO): Observable<UploadResponseDTO> {
    return this.http.post<UploadResponseDTO>(this.url, uploadRequestDTO).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

  /**
   * Envia o arquivo binário diretamente para a URL pré-assinada do S3 (Etapa B)
   * utilizando `fetch` nativo para não enviar o header `Authorization` do interceptor JWT.
   *
   * @param url URL pré-assinada retornada pela Etapa A.
   * @param file Arquivo selecionado pelo usuário.
   * @param contentType MIME type explícito (ex.: `'application/pdf'`).
   * @returns Observable com a `Response` do S3.
   */
  uploadFile(url: string, file: File, contentType?: string): Observable<Response> {
    const resolvedContentType = contentType || file.type || 'application/octet-stream';

    return new Observable<Response>(observer => {
      fetch(url, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': resolvedContentType
        }
      })
        .then((response: Response) => {
          if (response.ok) {
            observer.next(response);
            observer.complete();
          } else {
            observer.error(new Error(`Falha no upload para o armazenamento (${response.status}).`));
          }
        })
        .catch((err: unknown) => {
          observer.error(err instanceof Error ? err : new Error('Erro de rede ao enviar arquivo.'));
        });
    }).pipe(
      catchError((error: Error) => throwError(() => error))
    );
  }
}
