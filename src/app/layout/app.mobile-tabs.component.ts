import { Component, OnInit } from '@angular/core';
import { AuthService } from '../demo/components/auth/auth.service';
import { Role } from '../demo/components/core/model';
import { LayoutService } from './service/app.layout.service';

export interface MobileTabItem {
  id: string;
  label: string;
  icon: string;
  routerLink?: string[];
  exact?: boolean;
  visible: boolean;
  action?: 'menu';
}

@Component({
  selector: 'app-mobile-tabs',
  templateUrl: './app.mobile-tabs.component.html',
  styleUrls: ['./app.mobile-tabs.component.scss']
})
export class AppMobileTabsComponent implements OnInit {

  tabs: MobileTabItem[] = [];

  constructor(
    private readonly authService: AuthService,
    private readonly layoutService: LayoutService
  ) {}

  ngOnInit(): void {
    this.carregarTabs();
  }

  /**
   * Monta as abas visíveis na barra inferior mobile de acordo com as permissões do usuário.
   */
  carregarTabs(): void {
    const todasTabs: MobileTabItem[] = [
      {
        id: 'inicio',
        label: 'Início',
        icon: 'pi pi-home',
        routerLink: ['/'],
        exact: true,
        visible: this.authService.temPermissao(Role.CONSULTAR_DASHBOARD)
      },
      {
        id: 'rdo',
        label: 'RDO',
        icon: 'pi pi-file-edit',
        routerLink: ['/relatorio-diario'],
        exact: false,
        visible: true
      },
      {
        id: 'equipamentos',
        label: 'Equipamentos',
        icon: 'pi pi-wrench',
        routerLink: ['/equipamentos'],
        exact: false,
        visible: this.authService.temPermissao(Role.GERENCIAR_EQUIPAMENTO)
      },
      {
        id: 'contratos',
        label: 'Contratos',
        icon: 'pi pi-briefcase',
        routerLink: ['/contratos/meus-contratos'],
        exact: false,
        visible:
          this.authService.temPermissao(Role.CONSULTAR_CONTRATO) ||
          this.authService.temPermissao(Role.EDITAR_CONTRATO)
      },
      {
        id: 'menu',
        label: 'Menu',
        icon: 'pi pi-bars',
        action: 'menu',
        visible: true
      }
    ];

    this.tabs = todasTabs.filter(tab => tab.visible);
  }

  /**
   * Abre ou fecha a sidebar lateral no mobile impedindo a propagação do clique
   * para o listener global de clique externo do `AppLayoutComponent`.
   */
  abrirMenu(event: Event): void {
    event.stopPropagation();
    this.layoutService.onMenuToggle();
  }

  trackByTabId(_index: number, tab: MobileTabItem): string {
    return tab.id;
  }
}

