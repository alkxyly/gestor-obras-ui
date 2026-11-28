import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  CadastrarEquipamentoDTO,
  EquipamentoDTO,
  EquipamentoFiltroDTO,
  Pagination
} from '../components/core/model';

@Injectable({
  providedIn: 'root'
})
export class EquipamentoService {

  private readonly url: string;

  constructor(private readonly http: HttpClient) {
    this.url = `${environment.apiUrl}/api/v1/equipamentos`;
  }

  /**
   * Lista equipamentos de forma paginada no servidor (`GET /api/v1/equipamentos`).
   * Envia `pagina` e `porPagina` sempre, e apenas os filtros opcionais preenchidos.
   *
   * @param filtro Parâmetros de paginação e filtros de consulta.
   * @returns Observable com `Pagination<EquipamentoDTO>`.
   */
  listar(filtro: EquipamentoFiltroDTO): Observable<Pagination<EquipamentoDTO>> {
    let params = new HttpParams()
      .set('pagina', String(filtro.pagina))
      .set('porPagina', String(filtro.porPagina));

    const searchTrimmed = filtro.search?.trim();
    if (searchTrimmed) {
      params = params.set('search', searchTrimmed);
    }

    if (filtro.responsavelId) {
      params = params.set('responsavelId', filtro.responsavelId);
    }

    if (filtro.ordenacao) {
      params = params.set('ordenacao', filtro.ordenacao);
    }

    if (filtro.direcao) {
      params = params.set('direcao', filtro.direcao);
    }

    return this.http.get<Pagination<EquipamentoDTO>>(this.url, { params }).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

  /**
   * Busca os dados completos de um equipamento pelo identificador (`GET /api/v1/equipamentos/{id}`).
   *
   * @param id Identificador numérico do equipamento.
   * @returns Observable com `EquipamentoDTO`.
   */
  buscarPorId(id: number): Observable<EquipamentoDTO> {
    return this.http.get<EquipamentoDTO>(`${this.url}/${id}`).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

  /**
   * Cadastra um novo equipamento na API (`POST /api/v1/equipamentos`).
   *
   * @param dto Payload de cadastro do equipamento (certificado e datas opcionais).
   * @returns Observable com o `EquipamentoDTO` criado (`201 Created`).
   */
  cadastrar(dto: CadastrarEquipamentoDTO): Observable<EquipamentoDTO> {
    return this.http.post<EquipamentoDTO>(this.url, dto).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

  /**
   * Atualiza um equipamento existente (`PUT /api/v1/equipamentos/{id}`).
   *
   * @param id Identificador numérico do equipamento.
   * @param dto Payload atualizado (certificado: `remoteFileName` mantido, novo `remoteFileName` ou `null`).
   * @returns Observable com o `EquipamentoDTO` atualizado (`200 OK`).
   */
  atualizar(id: number, dto: CadastrarEquipamentoDTO): Observable<EquipamentoDTO> {
    return this.http.put<EquipamentoDTO>(`${this.url}/${id}`, dto).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

  /**
   * Exclui um equipamento pelo identificador (`DELETE /api/v1/equipamentos/{id}`).
   *
   * @param id Identificador numérico do equipamento.
   */
  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }
}
