import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

/** Limite padrão de 5 MB para arquivos PDF (5 * 1024 * 1024 bytes). */
export const DEFAULT_MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-upload-pdf',
  templateUrl: './upload-pdf.component.html',
  styleUrls: ['./upload-pdf.component.scss']
})
export class UploadPdfComponent {

  @Input() inputId: string = 'upload-pdf-input';
  @Input() label: string = 'Certificado em PDF (Opcional)';
  @Input() hint: string = 'Apenas arquivo PDF com tamanho máximo de 5 MB.';
  @Input() maxSizeBytes: number = DEFAULT_MAX_PDF_SIZE_BYTES;
  @Input() disabled: boolean = false;
  @Input() existingFileName: string | null = null;
  @Input() existingFileUrl: string | null = null;

  @Output() fileSelected = new EventEmitter<File | null>();
  @Output() validationError = new EventEmitter<string>();
  @Output() existingFileRemoved = new EventEmitter<void>();

  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  selectedFile: File | null = null;
  errorMessage: string | null = null;

  /**
   * Aciona o seletor nativo de arquivos quando o componente não está desabilitado.
   */
  abrirSeletor(): void {
    if (this.disabled) {
      return;
    }
    this.fileInput?.nativeElement.click();
  }

  /**
   * Valida o arquivo escolhido (extensão/MIME PDF, arquivo não vazio e limite em bytes)
   * e emite `fileSelected` ou `validationError`.
   *
   * @param event Evento `change` do `<input type="file">`.
   */
  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files && input.files.length > 0 ? input.files[0] : null;

    if (!file) {
      return;
    }

    const erro = this.validarArquivoPdf(file);
    if (erro) {
      this.errorMessage = erro;
      this.limparInputNativo();
      this.validationError.emit(erro);
      return;
    }

    this.errorMessage = null;
    this.selectedFile = file;
    this.fileSelected.emit(file);
  }

  /**
   * Remove o novo arquivo PDF selecionado localmente e notifica o componente pai.
   */
  removerArquivo(): void {
    if (this.disabled) {
      return;
    }
    this.selectedFile = null;
    this.errorMessage = null;
    this.limparInputNativo();
    this.fileSelected.emit(null);
  }

  /**
   * Abre o certificado PDF atualmente salvo no servidor em uma nova aba segura (`noopener,noreferrer`).
   */
  visualizarArquivoExistente(): void {
    if (!this.existingFileUrl) {
      return;
    }
    window.open(this.existingFileUrl, '_blank', 'noopener,noreferrer');
  }

  /**
   * Solicita a remoção do certificado atualmente salvo no servidor.
   */
  removerArquivoExistente(): void {
    if (this.disabled) {
      return;
    }
    this.errorMessage = null;
    this.limparInputNativo();
    this.existingFileRemoved.emit();
  }

  /**
   * Formata o tamanho em bytes para exibição amigável em pt-BR (KB ou MB).
   *
   * @param bytes Tamanho do arquivo em bytes.
   */
  formatarTamanho(bytes: number): string {
    if (bytes < 1024 * 1024) {
      const kb = Math.max(1, Math.round(bytes / 1024));
      return `${kb} KB`;
    }
    const mb = (bytes / (1024 * 1024)).toFixed(2).replace('.', ',');
    return `${mb} MB`;
  }

  private validarArquivoPdf(file: File): string | null {
    const nomeMinusculo = file.name.toLowerCase();
    const extensaoValida = nomeMinusculo.endsWith('.pdf');
    const mimeValido = !file.type || file.type === 'application/pdf';

    if (!extensaoValida || !mimeValido) {
      return 'Selecione apenas arquivos no formato PDF.';
    }

    if (file.size <= 0) {
      return 'O arquivo selecionado está vazio.';
    }

    if (file.size > this.maxSizeBytes) {
      const maxMb = Math.round(this.maxSizeBytes / (1024 * 1024));
      return `O arquivo excede o tamanho máximo permitido de ${maxMb} MB.`;
    }

    return null;
  }

  private limparInputNativo(): void {
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
  }
}
