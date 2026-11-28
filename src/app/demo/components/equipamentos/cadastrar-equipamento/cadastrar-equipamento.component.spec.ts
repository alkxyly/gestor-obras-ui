import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { of, Subject, throwError } from 'rxjs';
import { DateUtilsService } from 'src/app/demo/service/DateUtilService';
import { EquipamentoService } from 'src/app/demo/service/equipamento.service';
import { UploadService } from 'src/app/demo/service/upload.service';
import { UsuarioService } from 'src/app/demo/service/usuario.service';
import { EquipamentoDTO, UploadResponseDTO, UsuarioDTO } from '../../core/model';
import { SharedModule } from '../../shared/shared.module';
import { CadastrarEquipamentoComponent } from './cadastrar-equipamento.component';

describe('CadastrarEquipamentoComponent', () => {
  let component: CadastrarEquipamentoComponent;
  let fixture: ComponentFixture<CadastrarEquipamentoComponent>;
  let equipamentoServiceSpy: jasmine.SpyObj<EquipamentoService>;
  let uploadServiceSpy: jasmine.SpyObj<UploadService>;
  let usuarioServiceSpy: jasmine.SpyObj<UsuarioService>;
  let messageServiceSpy: jasmine.SpyObj<MessageService>;
  let router: Router;

  const mockEncarregados: UsuarioDTO[] = [
    {
      id: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
      nome: 'Carlos Encarregado',
      cpfCnpj: '12345678900',
      email: 'carlos@obra.com',
      cargo: 'ENCARREGADO',
      telefone: '11999999999',
      ativo: true
    }
  ];

  const mockEquipamentoExistente: EquipamentoDTO = {
    id: 1,
    nome: 'Torquímetro Digital 200Nm',
    numeroSerie: 'TRQ-2026-0001',
    responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
    responsavelNome: 'Carlos Encarregado',
    dataUltimoCertificado: '2026-11-26',
    dataValidade: '2027-11-26',
    certificado: '550e8400-e29b-41d4-a716-446655440000.pdf',
    certificadoUrl: 'http://localhost:4566/bucket/550e8400-e29b-41d4-a716-446655440000.pdf'
  };

  async function configurarModulo(routeId: string | null = null): Promise<void> {
    equipamentoServiceSpy = jasmine.createSpyObj<EquipamentoService>('EquipamentoService', [
      'cadastrar',
      'buscarPorId',
      'atualizar'
    ]);
    uploadServiceSpy = jasmine.createSpyObj<UploadService>('UploadService', ['obterUrlPreAssinada', 'uploadFile']);
    usuarioServiceSpy = jasmine.createSpyObj<UsuarioService>('UsuarioService', ['listarEncarregado']);
    messageServiceSpy = jasmine.createSpyObj<MessageService>('MessageService', ['add']);

    usuarioServiceSpy.listarEncarregado.and.returnValue(of(mockEncarregados));
    equipamentoServiceSpy.buscarPorId.and.returnValue(of(mockEquipamentoExistente));

    await TestBed.configureTestingModule({
      declarations: [CadastrarEquipamentoComponent],
      imports: [
        ReactiveFormsModule,
        NoopAnimationsModule,
        RouterTestingModule,
        SharedModule,
        ButtonModule,
        CalendarModule,
        DividerModule,
        DropdownModule,
        InputTextModule,
        TooltipModule
      ],
      providers: [
        DateUtilsService,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap(routeId !== null ? { id: routeId } : {})
            }
          }
        },
        { provide: EquipamentoService, useValue: equipamentoServiceSpy },
        { provide: UploadService, useValue: uploadServiceSpy },
        { provide: UsuarioService, useValue: usuarioServiceSpy },
        { provide: MessageService, useValue: messageServiceSpy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(CadastrarEquipamentoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('Modo Cadastro (/equipamentos/novo)', () => {
    beforeEach(async () => {
      await configurarModulo(null);
    });

    it('deve criar o componente em modo cadastro e carregar apenas encarregados', () => {
      expect(component).toBeTruthy();
      expect(component.modoEdicao).toBeFalse();
      expect(usuarioServiceSpy.listarEncarregado).toHaveBeenCalledTimes(1);
      expect(equipamentoServiceSpy.buscarPorId).not.toHaveBeenCalled();
      expect(component.form.invalid).toBeTrue();
    });

    it('deve impedir envio quando campos obrigatórios estiverem vazios ou só com espaços', () => {
      component.form.patchValue({
        nome: '   ',
        numeroSerie: '   ',
        responsavelId: null
      });

      component.salvar();

      expect(uploadServiceSpy.obterUrlPreAssinada).not.toHaveBeenCalled();
      expect(equipamentoServiceSpy.cadastrar).not.toHaveBeenCalled();
      expect(messageServiceSpy.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'warn' }));
    });

    it('deve invalidar o formulário quando dataValidade for anterior a dataUltimoCertificado', () => {
      component.form.patchValue({
        nome: 'Torquímetro',
        numeroSerie: 'TRQ-01',
        responsavelId: mockEncarregados[0].id ?? null,
        dataUltimoCertificado: new Date(2026, 10, 26),
        dataValidade: new Date(2026, 10, 20)
      });

      expect(component.form.hasError('dataValidadeAnterior')).toBeTrue();
      component.salvar();
      expect(equipamentoServiceSpy.cadastrar).not.toHaveBeenCalled();
    });

    it('deve cadastrar equipamento diretamente sem PDF (sem chamar UploadService) e redirecionar para /equipamentos', () => {
      const navigateSpy = spyOn(router, 'navigate');
      equipamentoServiceSpy.cadastrar.and.returnValue(of(mockEquipamentoExistente));

      component.form.patchValue({
        nome: '  Torquímetro Digital 200Nm  ',
        numeroSerie: '  TRQ-2026-0001 ',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      });

      component.salvar();

      expect(uploadServiceSpy.obterUrlPreAssinada).not.toHaveBeenCalled();
      expect(uploadServiceSpy.uploadFile).not.toHaveBeenCalled();
      expect(equipamentoServiceSpy.cadastrar).toHaveBeenCalledWith({
        nome: 'Torquímetro Digital 200Nm',
        numeroSerie: 'TRQ-2026-0001',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        dataUltimoCertificado: null,
        dataValidade: null,
        certificado: null
      });
      expect(messageServiceSpy.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'success' }));
      expect(navigateSpy).toHaveBeenCalledWith(['/equipamentos']);
      expect(component.salvando).toBeFalse();
    });

    it('deve executar upload em 2 etapas com PDF e enviar remoteFileName no POST /api/v1/equipamentos', () => {
      const navigateSpy = spyOn(router, 'navigate');
      const arquivo = new File(['%PDF-1.4'], 'certificado-calibracao.pdf', { type: 'application/pdf' });
      const uploadResp: UploadResponseDTO = {
        uploadSignedUrl: 'https://s3.amazonaws.com/bucket/550e8400.pdf?sig=ok',
        remoteFileName: '550e8400-e29b-41d4-a716-446655440000.pdf',
        contentLength: arquivo.size,
        contentType: 'application/pdf',
        expiresAt: new Date('2026-11-26T21:50:00-03:00')
      };

      uploadServiceSpy.obterUrlPreAssinada.and.returnValue(of(uploadResp));
      uploadServiceSpy.uploadFile.and.returnValue(of(new Response(null, { status: 200 })));
      equipamentoServiceSpy.cadastrar.and.returnValue(of(mockEquipamentoExistente));

      component.form.patchValue({
        nome: 'Torquímetro Digital 200Nm',
        numeroSerie: 'TRQ-2026-0001',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        dataUltimoCertificado: new Date(2026, 10, 26),
        dataValidade: new Date(2027, 10, 26)
      });
      component.onArquivoSelecionado(arquivo);

      component.salvar();

      expect(uploadServiceSpy.obterUrlPreAssinada).toHaveBeenCalledWith({
        originalFileName: 'certificado-calibracao.pdf',
        contentLength: arquivo.size
      });
      expect(uploadServiceSpy.uploadFile).toHaveBeenCalledWith(
        uploadResp.uploadSignedUrl,
        arquivo,
        'application/pdf'
      );
      expect(equipamentoServiceSpy.cadastrar).toHaveBeenCalledWith({
        nome: 'Torquímetro Digital 200Nm',
        numeroSerie: 'TRQ-2026-0001',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        dataUltimoCertificado: '2026-11-26',
        dataValidade: '2027-11-26',
        certificado: '550e8400-e29b-41d4-a716-446655440000.pdf'
      });
      expect(navigateSpy).toHaveBeenCalledWith(['/equipamentos']);
    });

    it('deve abortar Etapa B e POST se Etapa A falhar e preservar o formulário', () => {
      const arquivo = new File(['%PDF-1.4'], 'cert.pdf', { type: 'application/pdf' });
      uploadServiceSpy.obterUrlPreAssinada.and.returnValue(throwError(() => new Error('Erro 500')));

      component.form.patchValue({
        nome: 'Multímetro',
        numeroSerie: 'MLT-01',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      });
      component.onArquivoSelecionado(arquivo);

      component.salvar();

      expect(uploadServiceSpy.uploadFile).not.toHaveBeenCalled();
      expect(equipamentoServiceSpy.cadastrar).not.toHaveBeenCalled();
      expect(component.form.controls.nome.value).toBe('Multímetro');
      expect(component.salvando).toBeFalse();
    });

    it('deve abortar POST se upload S3 (Etapa B) falhar, exibir toast de erro e preservar dados', () => {
      const arquivo = new File(['%PDF-1.4'], 'cert.pdf', { type: 'application/pdf' });
      const uploadResp: UploadResponseDTO = {
        uploadSignedUrl: 'https://s3.amazonaws.com/bucket/cert.pdf',
        remoteFileName: 'cert-remoto.pdf',
        contentLength: arquivo.size,
        contentType: 'application/pdf',
        expiresAt: new Date()
      };

      uploadServiceSpy.obterUrlPreAssinada.and.returnValue(of(uploadResp));
      uploadServiceSpy.uploadFile.and.returnValue(throwError(() => new Error('S3 403')));

      component.form.patchValue({
        nome: 'Multímetro',
        numeroSerie: 'MLT-02',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      });
      component.onArquivoSelecionado(arquivo);

      component.salvar();

      expect(equipamentoServiceSpy.cadastrar).not.toHaveBeenCalled();
      expect(messageServiceSpy.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'error' }));
      expect(component.form.controls.numeroSerie.value).toBe('MLT-02');
      expect(component.salvando).toBeFalse();
    });

    it('deve ignorar submissões duplicadas enquanto salvando for true', () => {
      const respostaPendente$ = new Subject<EquipamentoDTO>();
      equipamentoServiceSpy.cadastrar.and.returnValue(respostaPendente$.asObservable());

      component.form.patchValue({
        nome: 'Torquímetro',
        numeroSerie: 'TRQ-99',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
      });

      component.salvar();
      component.salvar();

      expect(equipamentoServiceSpy.cadastrar).toHaveBeenCalledTimes(1);
      expect(component.salvando).toBeTrue();

      respostaPendente$.next(mockEquipamentoExistente);
      respostaPendente$.complete();
      expect(component.salvando).toBeFalse();
    });

    it('deve permitir recarregar encarregados após falha no carregamento', () => {
      usuarioServiceSpy.listarEncarregado.and.returnValue(throwError(() => new Error('Falha')));
      component.recarregarEncarregados();

      expect(component.erroCarregarEncarregados).toBeTrue();

      usuarioServiceSpy.listarEncarregado.and.returnValue(of(mockEncarregados));
      component.recarregarEncarregados();

      expect(component.erroCarregarEncarregados).toBeFalse();
    });
  });

  describe('Modo Edição (/equipamentos/editar/:id)', () => {
    beforeEach(async () => {
      await configurarModulo('1');
    });

    it('deve buscar equipamento por ID e preencher o formulário com datas locais sem drift UTC-3', () => {
      expect(component.modoEdicao).toBeTrue();
      expect(component.equipamentoId).toBe(1);
      expect(equipamentoServiceSpy.buscarPorId).toHaveBeenCalledWith(1);
      expect(component.form.controls.nome.value).toBe('Torquímetro Digital 200Nm');
      expect(component.form.controls.numeroSerie.value).toBe('TRQ-2026-0001');
      expect(component.form.controls.dataUltimoCertificado.value?.getDate()).toBe(26);
      expect(component.form.controls.dataValidade.value?.getFullYear()).toBe(2027);
      expect(component.certificadoAtualNome).toBe('550e8400-e29b-41d4-a716-446655440000.pdf');
      expect(component.certificadoAtualUrl).toBe('http://localhost:4566/bucket/550e8400-e29b-41d4-a716-446655440000.pdf');
    });

    it('Cenário 1 — Manter certificado: deve chamar PUT reenviando remoteFileName (nunca certificadoUrl) e sem upload', () => {
      const navigateSpy = spyOn(router, 'navigate');
      equipamentoServiceSpy.atualizar.and.returnValue(of(mockEquipamentoExistente));

      component.form.controls.nome.setValue('Torquímetro Digital 300Nm');
      component.salvar();

      expect(uploadServiceSpy.obterUrlPreAssinada).not.toHaveBeenCalled();
      expect(uploadServiceSpy.uploadFile).not.toHaveBeenCalled();
      expect(equipamentoServiceSpy.atualizar).toHaveBeenCalledWith(1, {
        nome: 'Torquímetro Digital 300Nm',
        numeroSerie: 'TRQ-2026-0001',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        dataUltimoCertificado: '2026-11-26',
        dataValidade: '2027-11-26',
        certificado: '550e8400-e29b-41d4-a716-446655440000.pdf'
      });
      expect(messageServiceSpy.add).toHaveBeenCalledWith(
        jasmine.objectContaining({ severity: 'success', detail: 'Equipamento atualizado com sucesso!' })
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/equipamentos']);
    });

    it('Cenário 2 — Substituir certificado: deve fazer upload em 2 etapas e chamar PUT com novo remoteFileName', () => {
      const navigateSpy = spyOn(router, 'navigate');
      const novoPdf = new File(['%PDF-1.7'], 'novo-certificado.pdf', { type: 'application/pdf' });
      const uploadResp: UploadResponseDTO = {
        uploadSignedUrl: 'http://localhost:4566/bucket/novo-uuid.pdf?sig=ok',
        remoteFileName: 'novo-uuid.pdf',
        contentLength: novoPdf.size,
        contentType: 'application/pdf',
        expiresAt: new Date()
      };

      uploadServiceSpy.obterUrlPreAssinada.and.returnValue(of(uploadResp));
      uploadServiceSpy.uploadFile.and.returnValue(of(new Response(null, { status: 200 })));
      equipamentoServiceSpy.atualizar.and.returnValue(of({ ...mockEquipamentoExistente, certificado: 'novo-uuid.pdf' }));

      component.onArquivoSelecionado(novoPdf);
      component.salvar();

      expect(uploadServiceSpy.obterUrlPreAssinada).toHaveBeenCalledWith({
        originalFileName: 'novo-certificado.pdf',
        contentLength: novoPdf.size
      });
      expect(uploadServiceSpy.uploadFile).toHaveBeenCalledWith(uploadResp.uploadSignedUrl, novoPdf, 'application/pdf');
      expect(equipamentoServiceSpy.atualizar).toHaveBeenCalledWith(1, jasmine.objectContaining({
        certificado: 'novo-uuid.pdf'
      }));
      expect(navigateSpy).toHaveBeenCalledWith(['/equipamentos']);
    });

    it('Cenário 2 (falha S3) — deve abortar PUT se upload do novo PDF falhar', () => {
      const novoPdf = new File(['%PDF-1.7'], 'novo.pdf', { type: 'application/pdf' });
      uploadServiceSpy.obterUrlPreAssinada.and.returnValue(of({
        uploadSignedUrl: 'http://localhost:4566/bucket/novo.pdf',
        remoteFileName: 'novo.pdf',
        contentLength: novoPdf.size,
        contentType: 'application/pdf',
        expiresAt: new Date()
      }));
      uploadServiceSpy.uploadFile.and.returnValue(throwError(() => new Error('S3 error')));

      component.onArquivoSelecionado(novoPdf);
      component.salvar();

      expect(equipamentoServiceSpy.atualizar).not.toHaveBeenCalled();
      expect(messageServiceSpy.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'error' }));
    });

    it('Cenário 3 — Remover certificado: deve enviar certificado=null sem upload e manter datas editáveis', () => {
      const navigateSpy = spyOn(router, 'navigate');
      equipamentoServiceSpy.atualizar.and.returnValue(of({ ...mockEquipamentoExistente, certificado: null }));

      component.onCertificadoExistenteRemovido();

      expect(component.certificadoRemovido).toBeTrue();
      expect(component.certificadoExibicaoNome).toBeNull();
      expect(component.form.controls.dataUltimoCertificado.value).not.toBeNull();
      expect(component.form.controls.dataValidade.value).not.toBeNull();

      component.salvar();

      expect(uploadServiceSpy.obterUrlPreAssinada).not.toHaveBeenCalled();
      expect(equipamentoServiceSpy.atualizar).toHaveBeenCalledWith(1, {
        nome: 'Torquímetro Digital 200Nm',
        numeroSerie: 'TRQ-2026-0001',
        responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
        dataUltimoCertificado: '2026-11-26',
        dataValidade: '2027-11-26',
        certificado: null
      });
      expect(navigateSpy).toHaveBeenCalledWith(['/equipamentos']);
    });

    it('deve permitir remover certificado e depois selecionar novo PDF antes de salvar', () => {
      const novoPdf = new File(['%PDF-1.7'], 'substituto.pdf', { type: 'application/pdf' });
      uploadServiceSpy.obterUrlPreAssinada.and.returnValue(of({
        uploadSignedUrl: 'http://localhost:4566/bucket/substituto.pdf',
        remoteFileName: 'substituto-uuid.pdf',
        contentLength: novoPdf.size,
        contentType: 'application/pdf',
        expiresAt: new Date()
      }));
      uploadServiceSpy.uploadFile.and.returnValue(of(new Response(null, { status: 200 })));
      equipamentoServiceSpy.atualizar.and.returnValue(of(mockEquipamentoExistente));

      component.onCertificadoExistenteRemovido();
      expect(component.certificadoRemovido).toBeTrue();

      component.onArquivoSelecionado(novoPdf);
      expect(component.certificadoRemovido).toBeFalse();

      component.salvar();

      expect(equipamentoServiceSpy.atualizar).toHaveBeenCalledWith(1, jasmine.objectContaining({
        certificado: 'substituto-uuid.pdf'
      }));
    });

    it('deve exibir erro e permitir recarregar quando buscarPorId falhar', () => {
      equipamentoServiceSpy.buscarPorId.and.returnValue(throwError(() => new Error('404')));
      component.recarregarEquipamento();

      expect(component.erroCarregarEquipamento).toBeTrue();

      equipamentoServiceSpy.buscarPorId.and.returnValue(of(mockEquipamentoExistente));
      component.recarregarEquipamento();

      expect(component.erroCarregarEquipamento).toBeFalse();
    });
  });
});
