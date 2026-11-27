import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from '../demo/components/auth/auth.service';
import { Role } from '../demo/components/core/model';
import { AppMobileTabsComponent } from './app.mobile-tabs.component';
import { LayoutService } from './service/app.layout.service';

describe('AppMobileTabsComponent', () => {
  let component: AppMobileTabsComponent;
  let fixture: ComponentFixture<AppMobileTabsComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let layoutServiceSpy: jasmine.SpyObj<LayoutService>;

  function criarComponente(permissoes: string[]): void {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['temPermissao']);
    authServiceSpy.temPermissao.and.callFake((role: string) => permissoes.includes(role));
    layoutServiceSpy = jasmine.createSpyObj<LayoutService>('LayoutService', ['onMenuToggle']);

    TestBed.configureTestingModule({
      declarations: [AppMobileTabsComponent],
      imports: [RouterTestingModule],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: LayoutService, useValue: layoutServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AppMobileTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('deve exibir a tab Equipamentos quando o usuário possui ROLE_GERENCIAR_EQUIPAMENTO', () => {
    criarComponente([Role.GERENCIAR_EQUIPAMENTO]);

    const ids = component.tabs.map(t => t.id);
    expect(ids).toContain('equipamentos');
    expect(ids).toContain('rdo');
    expect(ids).toContain('menu');
  });

  it('não deve exibir a tab Equipamentos quando o usuário não possui ROLE_GERENCIAR_EQUIPAMENTO', () => {
    criarComponente([Role.CONSULTAR_DASHBOARD]);

    const ids = component.tabs.map(t => t.id);
    expect(ids).not.toContain('equipamentos');
    expect(ids).toContain('inicio');
    expect(ids).toContain('menu');
  });

  it('deve chamar stopPropagation e onMenuToggle ao clicar na tab Menu', () => {
    criarComponente([Role.GERENCIAR_EQUIPAMENTO]);
    const event = new MouseEvent('click');
    const stopSpy = spyOn(event, 'stopPropagation');

    component.abrirMenu(event);

    expect(stopSpy).toHaveBeenCalledTimes(1);
    expect(layoutServiceSpy.onMenuToggle).toHaveBeenCalledTimes(1);
  });
});

