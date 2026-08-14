import { Component, computed } from '@angular/core';
import { Sidebar } from '../sidebar/sidebar';
import { Navbar } from '../navbar/navbar';
import { RouterOutlet } from '@angular/router';
import { MenusService } from '../../../core/services/menus.service';

@Component({
  selector: 'app-main-layout',
  imports: [Sidebar, Navbar, RouterOutlet],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  // Computed reactivo que se actualiza automáticamente
  readonly sidebarWidth = computed(() => (this.menuService.collapsed() ? '70px' : '260px'));

  constructor(private readonly menuService: MenusService) {}
}
