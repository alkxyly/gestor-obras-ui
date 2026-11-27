import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ListarEquipamentosComponent } from './listar-equipamentos.component';

describe('ListarEquipamentosComponent', () => {
  let component: ListarEquipamentosComponent;
  let fixture: ComponentFixture<ListarEquipamentosComponent>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [ListarEquipamentosComponent],
      imports: [ButtonModule],
      providers: [{ provide: Router, useValue: routerSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(ListarEquipamentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve renderizar o cabeçalho da tela de equipamentos', () => {
    const heading: HTMLElement | null = fixture.nativeElement.querySelector('h2');
    expect(component).toBeTruthy();
    expect(heading?.textContent).toContain('Equipamentos');
  });

  it('deve navegar para /equipamentos/novo ao acionar irParaCadastro', () => {
    component.irParaCadastro();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/equipamentos/novo']);
  });
});

