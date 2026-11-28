import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DEFAULT_MAX_PDF_SIZE_BYTES, UploadPdfComponent } from './upload-pdf.component';

describe('UploadPdfComponent', () => {
  let component: UploadPdfComponent;
  let fixture: ComponentFixture<UploadPdfComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UploadPdfComponent],
      imports: [ButtonModule, TooltipModule]
    }).compileComponents();

    fixture = TestBed.createComponent(UploadPdfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function simularSelecaoArquivo(file: File): void {
    const evento = {
      target: {
        files: [file]
      }
    } as unknown as Event;
    component.onFileChange(evento);
  }

  it('deve criar o componente com limite padrão de 5 MB', () => {
    expect(component).toBeTruthy();
    expect(component.maxSizeBytes).toBe(DEFAULT_MAX_PDF_SIZE_BYTES);
  });

  it('deve aceitar arquivo PDF válido até 5 MB e emitir fileSelected', () => {
    const emitSpy = spyOn(component.fileSelected, 'emit');
    const arquivo = new File(['conteudo-pdf'], 'certificado.pdf', { type: 'application/pdf' });

    simularSelecaoArquivo(arquivo);

    expect(component.selectedFile).toBe(arquivo);
    expect(component.errorMessage).toBeNull();
    expect(emitSpy).toHaveBeenCalledWith(arquivo);
  });

  it('deve rejeitar arquivo com extensão ou MIME inválido', () => {
    const errorSpy = spyOn(component.validationError, 'emit');
    const selectSpy = spyOn(component.fileSelected, 'emit');
    const arquivoInvalido = new File(['imagem'], 'foto.png', { type: 'image/png' });

    simularSelecaoArquivo(arquivoInvalido);

    expect(component.selectedFile).toBeNull();
    expect(component.errorMessage).toBe('Selecione apenas arquivos no formato PDF.');
    expect(errorSpy).toHaveBeenCalledWith('Selecione apenas arquivos no formato PDF.');
    expect(selectSpy).not.toHaveBeenCalled();
  });

  it('deve rejeitar arquivo PDF vazio (0 bytes)', () => {
    const errorSpy = spyOn(component.validationError, 'emit');
    const arquivoVazio = new File([], 'vazio.pdf', { type: 'application/pdf' });

    simularSelecaoArquivo(arquivoVazio);

    expect(component.selectedFile).toBeNull();
    expect(component.errorMessage).toBe('O arquivo selecionado está vazio.');
    expect(errorSpy).toHaveBeenCalledWith('O arquivo selecionado está vazio.');
  });

  it('deve rejeitar arquivo PDF maior que 5 MB', () => {
    const errorSpy = spyOn(component.validationError, 'emit');
    const conteudoGrande = new Uint8Array(DEFAULT_MAX_PDF_SIZE_BYTES + 1);
    const arquivoGrande = new File([conteudoGrande], 'grande.pdf', { type: 'application/pdf' });

    simularSelecaoArquivo(arquivoGrande);

    expect(component.selectedFile).toBeNull();
    expect(component.errorMessage).toBe('O arquivo excede o tamanho máximo permitido de 5 MB.');
    expect(errorSpy).toHaveBeenCalledWith('O arquivo excede o tamanho máximo permitido de 5 MB.');
  });

  it('deve remover o arquivo selecionado e emitir null', () => {
    const emitSpy = spyOn(component.fileSelected, 'emit');
    const arquivo = new File(['conteudo-pdf'], 'certificado.pdf', { type: 'application/pdf' });

    simularSelecaoArquivo(arquivo);
    component.removerArquivo();

    expect(component.selectedFile).toBeNull();
    expect(component.errorMessage).toBeNull();
    expect(emitSpy).toHaveBeenCalledWith(null);
  });

  it('deve substituir o arquivo selecionado por um novo PDF válido', () => {
    const emitSpy = spyOn(component.fileSelected, 'emit');
    const primeiro = new File(['pdf-1'], 'cert-1.pdf', { type: 'application/pdf' });
    const segundo = new File(['pdf-2'], 'cert-2.pdf', { type: 'application/pdf' });

    simularSelecaoArquivo(primeiro);
    simularSelecaoArquivo(segundo);

    expect(component.selectedFile).toBe(segundo);
    expect(emitSpy).toHaveBeenCalledWith(segundo);
  });

  it('deve abrir existingFileUrl em nova aba com noopener,noreferrer ao visualizar certificado existente', () => {
    const openSpy = spyOn(window, 'open');
    component.existingFileName = '550e8400.pdf';
    component.existingFileUrl = 'http://localhost:4566/bucket/550e8400.pdf';

    component.visualizarArquivoExistente();

    expect(openSpy).toHaveBeenCalledWith(
      'http://localhost:4566/bucket/550e8400.pdf',
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('deve emitir existingFileRemoved ao remover certificado existente quando habilitado', () => {
    const removedSpy = spyOn(component.existingFileRemoved, 'emit');
    component.existingFileName = '550e8400.pdf';

    component.disabled = true;
    component.removerArquivoExistente();
    expect(removedSpy).not.toHaveBeenCalled();

    component.disabled = false;
    component.removerArquivoExistente();
    expect(removedSpy).toHaveBeenCalledTimes(1);
  });
});

