import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { DrawerModule } from 'primeng/drawer';
import { PanelMenuModule } from 'primeng/panelmenu';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { BadgeModule } from 'primeng/badge';
import { MenusService } from '../../../core/services/menus.service';
import { MenuItemEntity } from '../../models/menu.model';
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    CommonModule,
    DrawerModule,
    PanelMenuModule,
    ButtonModule,
    TooltipModule,
    BadgeModule,
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar implements OnInit {
  menuItems: MenuItemEntity[] = [];
  loading = true;
  activeMenuId: string | null = null;

  get isCollapsed(): boolean {
    return this.menuService.collapsed();
  }

  constructor(
    private readonly menuService: MenusService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.loadMenu();
    this.syncRouteWithMenu();
  }

  toggleMenu(menuId: string): void {
    if (this.isCollapsed) {
      this.menuService.toggleSidebar();
    }
    this.activeMenuId = this.activeMenuId === menuId ? null : menuId;
  }

  private loadMenu(): void {
    this.loading = true;
    this.menuService.getNavigationMenuTree().subscribe({
      next: (data) => {
        this.menuItems = data;
        this.loading = false;
        this.setActiveFromRoute();
      },
      error: (err) => {
        console.error('Menu error:', err);
        this.loading = false;
      },
    });
  }

  private syncRouteWithMenu(): void {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.setActiveFromRoute());
  }

  private setActiveFromRoute(): void {
    const currentUrl = this.router.url;
    const found = this.menuItems.find((menu) =>
      menu.submenus?.some((sub) => currentUrl.includes(sub.route || '')),
    );
    if (found) {
      this.activeMenuId = found.id;
    }
  }
}
