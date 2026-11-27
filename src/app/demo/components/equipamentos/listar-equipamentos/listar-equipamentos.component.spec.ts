import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { Confirmation, ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { of, throwError } from 'rxjs';
import { DateUtilsService } from 'src/app/demo/service/DateUtilService';
import { EquipamentoService } from 'src/app/demo/service/equipamento.service';
import { UsuarioService } from 'src/app/demo/service/usuario.service';
import { EquipamentoDTO, Pagination, UsuarioDTO } from '../../core/model';
import { SharedModule } from '../../shared/shared.module';
import { ListarEquipamentosComponent } from './listar-equipamentos.component';

describe('ListarEquipamentosComponent', () => {
  let component: ListarEquipamentosComponent;
  let fixture: ComponentFixture<ListarEquipamentosComponent>;
  let equipamentoServiceSpy: jasmine.SpyObj<EquipamentoService>;
  let usuarioServiceSpy: jasmine.SpyObj<UsuarioService>;
  let confirmationServiceSpy: jasmine.SpyObj<ConfirmationService>;
  let messageServiceSpy: jasmine.SpyObj<MessageService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const mockEncarregados: UsuarioDTO[] = [
    {
      id: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
      nome: 'João da Silva',
      cpfCnpj: '12345678900',
      email: 'joao@obra.com',
      cargo: 'ENCARREGADO',
      telefone: '11999999999',
      ativo: true
    }
  ];

  const mockEquipamento: EquipamentoDTO = {
    id: 1,
    nome: 'Torquímetro Digital 200Nm',
    numeroSerie: 'TRQ-2026-0001',
    dataValidade: '2027-11-26',
    dataUltimoCertificado: '2026-11-26',
    certificado: '550e8400-e29b-41d4-a716-446655440000.pdf',
    certificadoUrl: 'http://gestor-obras-localstack:4566/bucket/550e8400.pdf',
    responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f',
    responsavelNome: 'João da Silva'
  };

  const mockPagina: Pagination<EquipamentoDTO> = {
    currentPage: 0,
    perPage: 10,
    total: 1,
    itens: [mockEquipamento]
  };

  beforeEach(async () => {
    equipamentoServiceSpy = jasmine.createSpyObj<EquipamentoService>('EquipamentoService', ['listar', 'excluir']);
    usuarioServiceSpy = jasmine.createSpyObj<UsuarioService>('UsuarioService', ['listarEncarregado']);
    confirmationServiceSpy = jasmine.createSpyObj<ConfirmationService>('ConfirmationService', ['confirm']);
    messageServiceSpy = jasmine.createSpyObj<MessageService>('MessageService', ['add']);
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    equipamentoServiceSpy.listar.and.returnValue(of(mockPagina));
    usuarioServiceSpy.listarEncarregado.and.returnValue(of(mockEncarregados));

    await TestBed.configureTestingModule({
      declarations: [ListarEquipamentosComponent],
      imports: [
        ReactiveFormsModule,
        NoopAnimationsModule,
        SharedModule,
        ButtonModule,
        ConfirmDialogModule,
        DropdownModule,
        InputTextModule,
        TableModule,
        TooltipModule
      ],
      providers: [
        DateUtilsService,
        { provide: EquipamentoService, useValue: equipamentoServiceSpy },
        { provide: UsuarioService, useValue: usuarioServiceSpy },
        { provide: ConfirmationService, useValue: confirmationServiceSpy },
        { provide: MessageService, useValue: messageServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListarEquipamentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve carregar a listagem inicial com pagina=0 e porPagina=10 sem ordenacao/direcao', () => {
    expect(component).toBeTruthy();
    expect(equipamentoServiceSpy.listar).toHaveBeenCalledWith({
      pagina: 0,
      porPagina: 10
    });
    expect(component.equipamentos.length).toBe(1);
    expect(component.totalRegistros).toBe(1);
  });

  it('deve atualizar pagina e porPagina ao paginar no servidor', () => {
    equipamentoServiceSpy.listar.calls.reset();

    component.carregarEquipamentos({ first: 25, rows: 25 });

    expect(equipamentoServiceSpy.listar).toHaveBeenCalledWith({
      pagina: 1,
      porPagina: 25
    });
  });

  it('deve filtrar por search com debounce de 400ms resetando para pagina=0', fakeAsync(() => {
    component.pagina = 2;
    component.first = 20;
    equipamentoServiceSpy.listar.calls.reset();

    component.filtroForm.controls.search.setValue('torquimetro');
    tick(399);
    expect(equipamentoServiceSpy.listar).not.toHaveBeenCalled();

    tick(1);
    expect(component.pagina).toBe(0);
    expect(component.first).toBe(0);
    expect(equipamentoServiceSpy.listar).toHaveBeenCalledWith({
      pagina: 0,
      porPagina: 10,
      search: 'torquimetro'
    });
  }));

  it('deve filtrar por responsavelId resetando pagina=0 e limpar filtros corretamente', () => {
    component.pagina = 3;
    component.first = 30;
    equipamentoServiceSpy.listar.calls.reset();

    component.filtroForm.controls.responsavelId.setValue('c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f');

    expect(component.pagina).toBe(0);
    expect(equipamentoServiceSpy.listar).toHaveBeenCalledWith({
      pagina: 0,
      porPagina: 10,
      responsavelId: 'c2a8f7b0-6f7a-4b6b-9f1a-0d3c2e1b4a5f'
    });

    equipamentoServiceSpy.listar.calls.reset();
    component.limparFiltros();

    expect(component.possuiFiltrosAtivos).toBeFalse();
    expect(equipamentoServiceSpy.listar).toHaveBeenCalledWith({
      pagina: 0,
      porPagina: 10
    });
  });

  it('deve exibir estado de erro e permitir tentar novamente quando listar falhar', () => {
    equipamentoServiceSpy.listar.and.returnValue(throwError(() => new Error('Erro 500')));
    component.tentarNovamente();

    expect(component.erroCarregar).toBeTrue();
    expect(component.equipamentos).toEqual([]);

    equipamentoServiceSpy.listar.and.returnValue(of(mockPagina));
    component.tentarNovamente();

    expect(component.erroCarregar).toBeFalse();
    expect(component.equipamentos.length).toBe(1);
  });

  it('deve abrir o certificado PDF em nova aba com noopener,noreferrer', () => {
    const openSpy = spyOn(window, 'open');

    component.abrirCertificado(mockEquipamento);

    expect(openSpy).toHaveBeenCalledWith(
      mockEquipamento.certificadoUrl,
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('deve acionar download do certificado PDF quando certificadoUrl existir', () => {
    const fakeLink = document.createElement('a');
    const clickSpy = spyOn(fakeLink, 'click');
    spyOn(document, 'createElement').and.returnValue(fakeLink);

    component.baixarCertificado(mockEquipamento);

    expect(fakeLink.href).toBe(mockEquipamento.certificadoUrl ?? '');
    expect(fakeLink.download).toBe('550e8400-e29b-41d4-a716-446655440000.pdf');
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('deve navegar para cadastro e para atualização', () => {
    component.irParaCadastro();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/equipamentos/novo']);

    component.atualizarEquipamento(mockEquipamento);
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/equipamentos/editar', 1]);
  });

  it('deve excluir equipamento após confirmação, recuar página se for o último item da página > 0 e recarregar', () => {
    equipamentoServiceSpy.excluir.and.returnValue(of(undefined));
    component.pagina = 1;
    component.first = 10;
    component.equipamentos = [mockEquipamento];
    equipamentoServiceSpy.listar.calls.reset();

    confirmationServiceSpy.confirm.and.callFake((config: Confirmation) => {
      config.accept?.();
      return confirmationServiceSpy;
    });

    component.confirmarExclusao(mockEquipamento);

    expect(equipamentoServiceSpy.excluir).toHaveBeenCalledWith(1);
    expect(messageServiceSpy.add).toHaveBeenCalledWith(jasmine.objectContaining({ severity: 'success' }));
    expect(component.pagina).toBe(0);
    expect(component.first).toBe(0);
    expect(equipamentoServiceSpy.listar).toHaveBeenCalledWith({
      pagina: 0,
      porPagina: 10
    });
  });

  it('não deve chamar excluir se usuário cancelar o diálogo de confirmação', () => {
    confirmationServiceSpy.confirm.and.callFake(() => confirmationServiceSpy);

    component.confirmarExclusao(mockEquipamento);

    expect(confirmationServiceSpy.confirm).toHaveBeenCalledTimes(1);
    expect(equipamentoServiceSpy.excluir).not.toHaveBeenCalled();
  });
});
