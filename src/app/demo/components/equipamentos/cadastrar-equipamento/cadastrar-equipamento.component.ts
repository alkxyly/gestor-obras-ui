import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import {
  BehaviorSubject,
  catchError,
  finalize,
  map,
  Observable,
  of,
  switchMap,
  tap,
  throwError
} from 'rxjs';
import { DateUtilsService } from 'src/app/demo/service/DateUtilService';
import { EquipamentoService } from 'src/app/demo/service/equipamento.service';
import { UploadService } from 'src/app/demo/service/upload.service';
import { UsuarioService } from 'src/app/demo/service/usuario.service';
import {
  CadastrarEquipamentoDTO,
  EquipamentoDTO,
  UploadRequestDTO,
  UploadResponseDTO,
  UsuarioDTO
} from '../../core/model';

export interface EquipamentoFormControls {
  nome: FormControl<string>;
  numeroSerie: FormControl<string>;
  responsavelId: FormControl<string | null>;
  dataUltimoCertificado: FormControl<Date | null>;
  dataValidade: FormControl<Date | null>;
}

/**
 * Validador cross-field que garante `dataValidade >= dataUltimoCertificado`
 * quando ambas as datas opcionais são informadas.
 */
export function validarIntervaloDatasCertificado(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const dataUltimo = group.get('dataUltimoCertificado')?.value as Date | null;
    const dataValidade = group.get('dataValidade')?.value as Date | null;

    if (!dataUltimo || !dataValidade) {
      return null;
    }

    const inicio = new Date(dataUltimo.getFullYear(), dataUltimo.getMonth(), dataUltimo.getDate()).getTime();
    const fim = new Date(dataValidade.getFullYear(), dataValidade.getMonth(), dataValidade.getDate()).getTime();

    return fim < inicio ? { dataValidadeAnterior: true } : null;
  };
}

@Component({
  selector: 'app-cadastrar-equipamento',
  templateUrl: './cadastrar-equipamento.component.html',
  styleUrls: ['./cadastrar-equipamento.component.scss']
})
export class CadastrarEquipamentoComponent implements OnInit {

  private readonly destroyRef = inject(DestroyRef);
  private readonly recarregarEncarregados$ = new BehaviorSubject<void>(undefined);

  readonly form: FormGroup<EquipamentoFormControls>;

  equipamentoId: number | null = null;
  carregandoEquipamento: boolean = false;
  erroCarregarEquipamento: boolean = false;

  /** Nome remoto (`remoteFileName`) do certificado já salvo no servidor (nunca URL). */
  certificadoAtualNome: string | null = null;
  /** URL completa usada apenas para visualização em nova aba na edição. */
  certificadoAtualUrl: string | null = null;
  /** Marca intenção explícita do usuário de remover o certificado atual ao salvar. */
  certificadoRemovido: boolean = false;

  arquivoCertificado: File | null = null;
  salvando: boolean = false;
  etapaEnvio: 'ocioso' | 'upload' | 'salvando' = 'ocioso';
  carregandoEncarregados: boolean = false;
  erroCarregarEncarregados: boolean = false;

  readonly encarregados$: Observable<UsuarioDTO[]> = this.recarregarEncarregados$.pipe(
    tap(() => {
      this.carregandoEncarregados = true;
      this.erroCarregarEncarregados = false;
    }),
    switchMap(() =>
      this.usuarioService.listarEncarregado().pipe(
        catchError(() => {
          this.erroCarregarEncarregados = true;
          return of<UsuarioDTO[]>([]);
        }),
        finalize(() => {
          this.carregandoEncarregados = false;
        })
      )
    )
  );

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly route: ActivatedRoute,
    private readonly equipamentoService: EquipamentoService,
    private readonly uploadService: UploadService,
    private readonly usuarioService: UsuarioService,
    private readonly dateUtils: DateUtilsService,
    private readonly messageService: MessageService,
    private readonly router: Router
  ) {
    this.form = this.fb.group<EquipamentoFormControls>(
      {
        nome: this.fb.control('', [Validators.required, Validators.pattern(/\S/)]),
        numeroSerie: this.fb.control('', [Validators.required, Validators.pattern(/\S/)]),
        responsavelId: new FormControl<string | null>(null, [Validators.required]),
        dataUltimoCertificado: new FormControl<Date | null>(null),
        dataValidade: new FormControl<Date | null>(null)
      },
      { validators: validarIntervaloDatasCertificado() }
    );
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const idNumerico = Number(idParam);
      if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
        this.erroCarregarEquipamento = true;
        return;
      }

      this.equipamentoId = idNumerico;
      this.carregarEquipamento(idNumerico);
    }
  }

  /**
   * Indica se a tela está operando em modo de atualização (`/equipamentos/editar/:id`).
   */
  get modoEdicao(): boolean {
    return this.equipamentoId !== null;
  }

  /**
   * Nome do certificado existente exibido no `<app-upload-pdf>` (ocultado se marcado para remoção).
   */
  get certificadoExibicaoNome(): string | null {
    return this.certificadoRemovido ? null : this.certificadoAtualNome;
  }

  /**
   * URL do certificado existente exibida no `<app-upload-pdf>` (ocultada se marcado para remoção).
   */
  get certificadoExibicaoUrl(): string | null {
    return this.certificadoRemovido ? null : this.certificadoAtualUrl;
  }

  /**
   * Texto contextual exibido no botão principal durante o envio.
   */
  get labelBotaoSalvar(): string {
    if (this.etapaEnvio === 'upload') {
      return 'Enviando certificado...';
    }
    if (this.etapaEnvio === 'salvando') {
      return this.modoEdicao ? 'Atualizando equipamento...' : 'Salvando equipamento...';
    }
    return this.modoEdicao ? 'Atualizar Equipamento' : 'Salvar Equipamento';
  }

  /**
   * Dispara nova tentativa de carregamento da lista de encarregados.
   */
  recarregarEncarregados(): void {
    this.recarregarEncarregados$.next();
  }

  /**
   * Dispara nova tentativa de busca do equipamento por ID em caso de erro na carga inicial.
   */
  recarregarEquipamento(): void {
    if (this.equipamentoId !== null) {
      this.carregarEquipamento(this.equipamentoId);
    }
  }

  /**
   * Atualiza o arquivo PDF selecionado pelo componente reutilizável `UploadPdfComponent`.
   * Selecionar um novo PDF sobrepõe eventual marcação anterior de remoção.
   */
  onArquivoSelecionado(file: File | null): void {
    this.arquivoCertificado = file;
    if (file) {
      this.certificadoRemovido = false;
    }
  }

  /**
   * Marca o certificado salvo no servidor para remoção (`certificado: null` ao salvar),
   * mantendo `dataUltimoCertificado` e `dataValidade` editáveis pelo usuário.
   */
  onCertificadoExistenteRemovido(): void {
    this.certificadoRemovido = true;
    this.arquivoCertificado = null;
  }

  /**
   * Desfaz a marcação de remoção do certificado atual antes de salvar.
   */
  desfazerRemocaoCertificado(): void {
    this.certificadoRemovido = false;
  }

  /**
   * Exibe feedback de validação caso o usuário selecione um arquivo inválido no `UploadPdfComponent`.
   */
  onErroValidacaoArquivo(mensagem: string): void {
    this.messageService.add({
      severity: 'warn',
      summary: 'Arquivo inválido',
      detail: mensagem
    });
  }

  /**
   * Executa a validação do formulário e persiste o equipamento:
   * - Em modo cadastro: opcionalmente realiza upload em 2 etapas e envia `POST /api/v1/equipamentos`;
   * - Em modo edição: mantém o `remoteFileName` atual, substitui via upload em 2 etapas ou envia `null`
   *   ao remover, chamando `PUT /api/v1/equipamentos/{id}`.
   */
  salvar(): void {
    if (this.salvando || this.carregandoEquipamento || this.erroCarregarEquipamento) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Campos obrigatórios',
        detail: 'Verifique os campos destacados antes de salvar o equipamento.'
      });
      return;
    }

    this.salvando = true;
    this.etapaEnvio = this.arquivoCertificado ? 'upload' : 'salvando';

    this.resolverCertificadoParaEnvio()
      .pipe(
        switchMap((certificado: string | null) => {
          this.etapaEnvio = 'salvando';
          const payload = this.montarPayload(certificado);
          return this.modoEdicao && this.equipamentoId !== null
            ? this.equipamentoService.atualizar(this.equipamentoId, payload)
            : this.equipamentoService.cadastrar(payload);
        }),
        finalize(() => {
          this.salvando = false;
          this.etapaEnvio = 'ocioso';
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: this.modoEdicao
              ? 'Equipamento atualizado com sucesso!'
              : 'Equipamento cadastrado com sucesso!'
          });
          this.router.navigate(['/equipamentos']);
        },
        error: () => {
          // Erros HTTP da API já são notificados pelo errorInterceptor;
          // erros do S3 são notificados explicitamente em executarUploadPdf().
        }
      });
  }

  /**
   * Retorna para a tela de listagem de equipamentos.
   */
  voltar(): void {
    this.router.navigate(['/equipamentos']);
  }

  /**
   * Verifica se um controle está inválido e já foi tocado/alterado.
   */
  campoInvalido(campo: keyof EquipamentoFormControls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  private carregarEquipamento(id: number): void {
    this.carregandoEquipamento = true;
    this.erroCarregarEquipamento = false;

    this.equipamentoService
      .buscarPorId(id)
      .pipe(
        finalize(() => {
          this.carregandoEquipamento = false;
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (equipamento: EquipamentoDTO) => {
          this.preencherFormulario(equipamento);
        },
        error: () => {
          this.erroCarregarEquipamento = true;
        }
      });
  }

  private preencherFormulario(equipamento: EquipamentoDTO): void {
    this.form.patchValue({
      nome: equipamento.nome ?? '',
      numeroSerie: equipamento.numeroSerie ?? '',
      responsavelId: equipamento.responsavelId ?? null,
      dataUltimoCertificado: this.dateUtils.parseDataIsoLocal(equipamento.dataUltimoCertificado),
      dataValidade: this.dateUtils.parseDataIsoLocal(equipamento.dataValidade)
    });

    this.certificadoAtualNome = equipamento.certificado ?? null;
    this.certificadoAtualUrl = equipamento.certificadoUrl ?? null;
    this.certificadoRemovido = false;
    this.arquivoCertificado = null;
  }

  /**
   * Resolve o valor final do campo `certificado` (`remoteFileName` ou `null`) antes do POST/PUT:
   * 1. Novo PDF selecionado → executa upload em 2 etapas e retorna o novo `remoteFileName`.
   * 2. Edição sem novo PDF e sem remoção → mantém `certificadoAtualNome` (nunca `certificadoUrl`).
   * 3. Cadastro sem PDF ou edição com remoção → retorna `null` sem chamar `/api/v1/upload`.
   */
  private resolverCertificadoParaEnvio(): Observable<string | null> {
    if (this.arquivoCertificado) {
      return this.executarUploadPdf(this.arquivoCertificado);
    }

    if (this.modoEdicao && !this.certificadoRemovido) {
      return of(this.certificadoAtualNome);
    }

    return of(null);
  }

  private executarUploadPdf(arquivo: File): Observable<string> {
    const uploadRequest: UploadRequestDTO = {
      originalFileName: arquivo.name,
      contentLength: arquivo.size
    };

    return this.uploadService.obterUrlPreAssinada(uploadRequest).pipe(
      switchMap((uploadResponse: UploadResponseDTO) =>
        this.uploadService.uploadFile(uploadResponse.uploadSignedUrl, arquivo, 'application/pdf').pipe(
          map(() => uploadResponse.remoteFileName),
          catchError((s3Error: unknown) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro no upload do certificado',
              detail: 'Não foi possível enviar o certificado PDF. Seus dados foram mantidos; tente novamente.'
            });
            return throwError(() => s3Error);
          })
        )
      )
    );
  }

  private montarPayload(remoteFileName: string | null): CadastrarEquipamentoDTO {
    const valores = this.form.getRawValue();
    return {
      nome: valores.nome.trim(),
      numeroSerie: valores.numeroSerie.trim(),
      responsavelId: valores.responsavelId ?? '',
      dataUltimoCertificado: this.dateUtils.formatarDataIsoLocal(valores.dataUltimoCertificado),
      dataValidade: this.dateUtils.formatarDataIsoLocal(valores.dataValidade),
      certificado: remoteFileName
    };
  }
}
