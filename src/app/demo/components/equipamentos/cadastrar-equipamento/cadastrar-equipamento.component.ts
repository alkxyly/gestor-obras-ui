import { Component, DestroyRef, inject } from '@angular/core';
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
import { Router } from '@angular/router';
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
export class CadastrarEquipamentoComponent {

  private readonly destroyRef = inject(DestroyRef);
  private readonly recarregarEncarregados$ = new BehaviorSubject<void>(undefined);

  readonly form: FormGroup<EquipamentoFormControls>;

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

  /**
   * Texto contextual exibido no botão principal durante o envio.
   */
  get labelBotaoSalvar(): string {
    if (this.etapaEnvio === 'upload') {
      return 'Enviando certificado...';
    }
    if (this.etapaEnvio === 'salvando') {
      return 'Salvando equipamento...';
    }
    return 'Salvar Equipamento';
  }

  /**
   * Dispara nova tentativa de carregamento da lista de encarregados.
   */
  recarregarEncarregados(): void {
    this.recarregarEncarregados$.next();
  }

  /**
   * Atualiza o arquivo PDF selecionado pelo componente reutilizável `UploadPdfComponent`.
   */
  onArquivoSelecionado(file: File | null): void {
    this.arquivoCertificado = file;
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
   * Executa a validação do formulário e, se válido, realiza opcionalmente o upload do PDF
   * em 2 etapas (POST /api/v1/upload + PUT S3 sem Authorization) seguido pelo cadastro
   * em POST /api/v1/equipamentos, redirecionando para `/equipamentos` em caso de sucesso.
   */
  salvar(): void {
    if (this.salvando) {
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

    this.executarUploadOpcional()
      .pipe(
        switchMap((remoteFileName: string | null) => {
          this.etapaEnvio = 'salvando';
          const payload = this.montarPayload(remoteFileName);
          return this.equipamentoService.cadastrar(payload);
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
            detail: 'Equipamento cadastrado com sucesso!'
          });
          this.router.navigate(['/equipamentos']);
        },
        error: () => {
          // Erros HTTP da API já são notificados pelo errorInterceptor;
          // erros do S3 são notificados explicitamente em executarUploadOpcional().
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

  private executarUploadOpcional(): Observable<string | null> {
    if (!this.arquivoCertificado) {
      return of(null);
    }

    const arquivo = this.arquivoCertificado;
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

