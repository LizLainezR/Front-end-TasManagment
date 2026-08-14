import { Component, HostListener, inject, signal, ViewChild } from '@angular/core';
import { CommonModule, UpperCasePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { BadgeModule } from 'primeng/badge';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { Popover, PopoverModule } from 'primeng/popover';
import { Router } from '@angular/router';
import { DividerModule } from 'primeng/divider';
import { AuthService } from '../../../core/services/auth.service';
import { MenusService } from '../../../core/services/menus.service';
@Component({
  selector: 'app-navbar',
  imports: [CommonModule, ButtonModule, PopoverModule, DividerModule, BadgeModule, TooltipModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  @ViewChild('userPopover') userPopover!: Popover;

  username: string | undefined;

  constructor(
    private readonly authService: AuthService,
    readonly menuService: MenusService, // ✅ Cambiado a readonly para usar en template
    private readonly router: Router,
  ) {
    this.username = this.authService.userProfile()?.username;
  }

  // ✅ NUEVO: Toggle principal del sidebar (desktop)
  toggleSidebar(): void {
    this.menuService.toggleSidebar();
  }

  // Toggle móvil (overlay/drawer)
  toggleMobileSidebar(): void {
    this.menuService.toggleSidebar();
  }

  @HostListener('window:keydown.control.b', ['$event'])
  handleSidebarShortcut(event: Event): void {
    event.preventDefault();
    this.toggleSidebar();
  }

  // ========== SEARCH ==========
  @HostListener('window:keydown.control.k', ['$event'])
  handleSearchShortcut(event: Event): void {
    event.preventDefault();
    this.openSearch();
  }

  openSearch(): void {
    console.log('Abrir búsqueda global...');
  }

  // ========== USER DROPDOWN ==========
  @HostListener('window:keydown.escape')
  closeDropdown(): void {
    this.userPopover?.hide();
  }

  toggleUserDropdown(event: Event): void {
    this.userPopover?.toggle(event);
  }

  // ========== AUTH ==========
  logout(): void {
    this.userPopover?.hide();
    this.authService.logout();
  }
}
