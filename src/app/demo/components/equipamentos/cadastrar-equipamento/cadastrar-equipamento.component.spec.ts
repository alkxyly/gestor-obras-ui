import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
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

  const mockEquipamentoCriado: EquipamentoDTO = {
    id: 'eq-100',
    nome: 'Torquímetro Digital 200Nm',
    numeroSerie: 'TRQ-2026-0001',
    responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
    dataUltimoCertificado: '2026-11-26',
    dataValidade: '2027-11-26',
    certificado: '550e8400-e29b-41d4-a716-446655440000.pdf'
  };

  beforeEach(async () => {
    equipamentoServiceSpy = jasmine.createSpyObj<EquipamentoService>('EquipamentoService', ['cadastrar']);
    uploadServiceSpy = jasmine.createSpyObj<UploadService>('UploadService', ['obterUrlPreAssinada', 'uploadFile']);
    usuarioServiceSpy = jasmine.createSpyObj<UsuarioService>('UsuarioService', ['listarEncarregado']);
    messageServiceSpy = jasmine.createSpyObj<MessageService>('MessageService', ['add']);

    usuarioServiceSpy.listarEncarregado.and.returnValue(of(mockEncarregados));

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
  });

  it('deve criar o componente e carregar apenas encarregados', () => {
    expect(component).toBeTruthy();
    expect(usuarioServiceSpy.listarEncarregado).toHaveBeenCalledTimes(1);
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
    equipamentoServiceSpy.cadastrar.and.returnValue(of(mockEquipamentoCriado));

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
    equipamentoServiceSpy.cadastrar.and.returnValue(of(mockEquipamentoCriado));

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

  it('deve abortar Etapa B e POST /api/v1/equipamentos se Etapa A falhar e preservar o formulário', () => {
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

  it('deve abortar POST /api/v1/equipamentos se upload S3 (Etapa B) falhar, exibir toast de erro e preservar dados', () => {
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

    respostaPendente$.next(mockEquipamentoCriado);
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

