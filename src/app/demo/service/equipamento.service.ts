import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CadastrarEquipamentoDTO, EquipamentoDTO } from '../components/core/model';

@Injectable({
  providedIn: 'root'
})
export class EquipamentoService {

  private readonly url: string;

  constructor(private readonly http: HttpClient) {
    this.url = `${environment.apiUrl}/api/v1/equipamentos`;
  }

  /**
   * Cadastra um novo equipamento na API.
   *
   * @param dto Payload de cadastro do equipamento (certificado e datas opcionais).
   * @returns Observable com o `EquipamentoDTO` criado (`201 Created`).
   */
  cadastrar(dto: CadastrarEquipamentoDTO): Observable<EquipamentoDTO> {
    return this.http.post<EquipamentoDTO>(this.url, dto).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }
}

