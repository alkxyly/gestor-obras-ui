import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NonNullableFormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  Observable,
  of,
  Subject,
  switchMap,
  tap
} from 'rxjs';
import { DateUtilsService } from 'src/app/demo/service/DateUtilService';
import { EquipamentoService } from 'src/app/demo/service/equipamento.service';
import { UsuarioService } from 'src/app/demo/service/usuario.service';
import {
  EquipamentoDTO,
  EquipamentoFiltroDTO,
  Pagination,
  UsuarioDTO
} from '../../core/model';

export interface EquipamentoFiltroFormControls {
  search: FormControl<string>;
  responsavelId: FormControl<string | null>;
}

const DEFAULT_POR_PAGINA = 10;

@Component({
  selector: 'app-listar-equipamentos',
  templateUrl: './listar-equipamentos.component.html',
  styleUrls: ['./listar-equipamentos.component.scss']
})
export class ListarEquipamentosComponent implements OnInit {

  private readonly destroyRef = inject(DestroyRef);
  private readonly consultaTrigger$ = new Subject<void>();

  readonly filtroForm: FormGroup<EquipamentoFiltroFormControls>;
  readonly opcoesPorPagina: number[] = [10, 25, 50];

  equipamentos: EquipamentoDTO[] = [];
  totalRegistros: number = 0;
  pagina: number = 0;
  porPagina: number = DEFAULT_POR_PAGINA;
  first: number = 0;

  carregando: boolean = false;
  excluindoId: number | null = null;
  erroCarregar: boolean = false;

  readonly encarregados$: Observable<UsuarioDTO[]> = this.usuarioService.listarEncarregado().pipe(
    catchError(() => of<UsuarioDTO[]>([]))
  );

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly equipamentoService: EquipamentoService,
    private readonly usuarioService: UsuarioService,
    private readonly dateUtils: DateUtilsService,
    private readonly confirmationService: ConfirmationService,
    private readonly messageService: MessageService,
    private readonly router: Router
  ) {
    this.filtroForm = this.fb.group<EquipamentoFiltroFormControls>({
      search: this.fb.control(''),
      responsavelId: new FormControl<string | null>(null)
    });
  }

  ngOnInit(): void {
    this.configurarPipelineConsulta();
    this.configurarReacaoFiltros();
  }

  /**
   * Indica se existe ao menos um filtro ativo na barra de consulta.
   */
  get possuiFiltrosAtivos(): boolean {
    const valores = this.filtroForm.getRawValue();
    return Boolean(valores.search.trim() || valores.responsavelId);
  }

  /**
   * Callback acionado pelo `<p-table [lazy]="true">` na carga inicial e em mudanças de página/quantidade.
   * Não envia `ordenacao` nem `direcao`, delegando a ordenação padrão ao backend.
   */
  carregarEquipamentos(event: TableLazyLoadEvent): void {
    const rows = event.rows ?? this.porPagina;
    const first = event.first ?? 0;

    this.porPagina = rows > 0 ? rows : DEFAULT_POR_PAGINA;
    this.first = first;
    this.pagina = Math.floor(first / this.porPagina);

    this.dispararConsulta();
  }

  /**
   * Aciona consulta imediata a partir do formulário de filtros reiniciando para a página 0.
   */
  aplicarFiltros(): void {
    this.resetarPaginacaoEDisparar();
  }

  /**
   * Limpa os filtros de busca e responsável e recarrega a página 0.
   */
  limparFiltros(): void {
    this.filtroForm.reset(
      { search: '', responsavelId: null },
      { emitEvent: false }
    );
    this.resetarPaginacaoEDisparar();
  }

  /**
   * Dispara nova tentativa de carregamento após falha da API.
   */
  tentarNovamente(): void {
    this.dispararConsulta();
  }

  /**
   * Formata datas ISO `YYYY-MM-DD` para `dd/MM/yyyy` no fuso local sem recuo de dia.
   */
  formatarData(dataIso: string | null | undefined): string {
    return this.dateUtils.formatarDataIsoBr(dataIso);
  }

  /**
   * Navega para o formulário de cadastro de um novo equipamento.
   */
  irParaCadastro(): void {
    this.router.navigate(['/equipamentos/novo']);
  }

  /**
   * Navega para a tela de atualização do equipamento selecionado.
   */
  atualizarEquipamento(equipamento: EquipamentoDTO): void {
    this.router.navigate(['/equipamentos/editar', equipamento.id]);
  }

  /**
   * Abre o certificado PDF em uma nova aba segura (`noopener,noreferrer`) para visualização e download.
   */
  abrirCertificado(equipamento: EquipamentoDTO): void {
    if (!equipamento.certificadoUrl) {
      return;
    }
    window.open(equipamento.certificadoUrl, '_blank', 'noopener,noreferrer');
  }

  /**
   * Inicia o download direto do certificado PDF em anexo.
   */
  baixarCertificado(equipamento: EquipamentoDTO): void {
    if (!equipamento.certificadoUrl) {
      return;
    }

    const link = document.createElement('a');
    link.href = equipamento.certificadoUrl;
    link.download = equipamento.certificado || `certificado-${equipamento.numeroSerie}.pdf`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  }

  /**
   * Abre diálogo de confirmação em pt-BR e, se aceito, exclui o equipamento na API.
   */
  confirmarExclusao(equipamento: EquipamentoDTO): void {
    this.confirmationService.confirm({
      header: 'Confirmar Exclusão',
      icon: 'pi pi-exclamation-triangle',
      message: `Deseja realmente excluir o equipamento "${equipamento.nome}" (Série: ${equipamento.numeroSerie})?`,
      acceptLabel: 'Excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger border-round-lg font-bold',
      rejectButtonStyleClass: 'p-button-secondary p-button-outlined border-round-lg',
      accept: () => this.executarExclusao(equipamento)
    });
  }

  private executarExclusao(equipamento: EquipamentoDTO): void {
    if (this.excluindoId !== null) {
      return;
    }

    this.excluindoId = equipamento.id;
    this.equipamentoService
      .excluir(equipamento.id)
      .pipe(
        finalize(() => {
          this.excluindoId = null;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Equipamento excluído com sucesso!'
          });

          // Se excluiu o único item exibido em uma página > 0, recua para a página anterior
          if (this.equipamentos.length === 1 && this.pagina > 0) {
            this.pagina -= 1;
            this.first = this.pagina * this.porPagina;
          }

          this.dispararConsulta();
        },
        error: () => {
          // Erro HTTP já exibido pelo errorInterceptor global.
        }
      });
  }

  private configurarPipelineConsulta(): void {
    this.consultaTrigger$
      .pipe(
        tap(() => {
          this.carregando = true;
          this.erroCarregar = false;
        }),
        switchMap(() =>
          this.equipamentoService.listar(this.montarFiltro()).pipe(
            catchError(() => {
              this.erroCarregar = true;
              return of<Pagination<EquipamentoDTO> | null>(null);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((resposta: Pagination<EquipamentoDTO> | null) => {
        this.carregando = false;
        if (resposta) {
          this.equipamentos = resposta.itens ?? [];
          this.totalRegistros = resposta.total ?? 0;
        } else {
          this.equipamentos = [];
          this.totalRegistros = 0;
        }
      });
  }

  private configurarReacaoFiltros(): void {
    this.filtroForm.controls.search.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.resetarPaginacaoEDisparar();
      });

    this.filtroForm.controls.responsavelId.valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.resetarPaginacaoEDisparar();
      });
  }

  private resetarPaginacaoEDisparar(): void {
    this.pagina = 0;
    this.first = 0;
    this.dispararConsulta();
  }

  private dispararConsulta(): void {
    this.consultaTrigger$.next();
  }

  private montarFiltro(): EquipamentoFiltroDTO {
    const valores = this.filtroForm.getRawValue();
    const filtro: EquipamentoFiltroDTO = {
      pagina: this.pagina,
      porPagina: this.porPagina
    };

    const termo = valores.search.trim();
    if (termo) {
      filtro.search = termo;
    }

    if (valores.responsavelId) {
      filtro.responsavelId = valores.responsavelId;
    }

    return filtro;
  }
}
