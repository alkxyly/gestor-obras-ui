import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DateUtilsService } from 'src/app/demo/service/DateUtilService';
import { StatusValidadeComponent } from './status-validade.component';

describe('StatusValidadeComponent', () => {
  let component: StatusValidadeComponent;
  let fixture: ComponentFixture<StatusValidadeComponent>;

  const dataReferencia = new Date(2026, 10, 27); // 27/11/2026

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StatusValidadeComponent],
      imports: [TagModule, TooltipModule],
      providers: [DateUtilsService]
    }).compileComponents();

    fixture = TestBed.createComponent(StatusValidadeComponent);
    component = fixture.componentInstance;
    component.referenciaHoje = dataReferencia;
  });

  it('deve exibir "Sem validade" quando dataValidade for nula ou vazia', () => {
    component.dataValidade = null;
    component.ngOnChanges();
    fixture.detectChanges();

    expect(component.viewModel.status).toBe('SEM_VALIDADE');
    expect(component.viewModel.label).toBe('Sem validade');
    expect(component.viewModel.tooltip).toContain('Sem data de validade');
  });

  it('deve exibir "Vencido" (danger) quando dataValidade for anterior a hoje', () => {
    component.dataValidade = '2026-11-22';
    component.ngOnChanges();
    fixture.detectChanges();

    expect(component.viewModel.status).toBe('VENCIDO');
    expect(component.viewModel.label).toBe('Vencido');
    expect(component.viewModel.severity).toBe('danger');
    expect(component.viewModel.tooltip).toContain('5 dias');
  });

  it('deve exibir "Vence hoje", "Vence em 1 dia" ou "Vence em X dias" (warning) quando vencer em até 30 dias', () => {
    component.dataValidade = '2026-11-27';
    component.ngOnChanges();
    expect(component.viewModel.status).toBe('A_VENCER');
    expect(component.viewModel.severity).toBe('warning');
    expect(component.viewModel.label).toBe('Vence hoje');
    expect(component.viewModel.tooltip).toBe('Vence hoje');

    component.dataValidade = '2026-11-28'; // +1 dia
    component.ngOnChanges();
    expect(component.viewModel.label).toBe('Vence em 1 dia');

    component.dataValidade = '2026-11-29'; // +2 dias
    component.ngOnChanges();
    expect(component.viewModel.label).toBe('Vence em 2 dias');

    component.dataValidade = '2026-12-27'; // +30 dias
    component.ngOnChanges();
    expect(component.viewModel.status).toBe('A_VENCER');
    expect(component.viewModel.label).toBe('Vence em 30 dias');
  });

  it('deve exibir "Válido" (success) quando vencer em mais de 30 dias', () => {
    component.dataValidade = '2027-11-26';
    component.ngOnChanges();
    fixture.detectChanges();

    expect(component.viewModel.status).toBe('VALIDO');
    expect(component.viewModel.label).toBe('Válido');
    expect(component.viewModel.severity).toBe('success');
  });
});

