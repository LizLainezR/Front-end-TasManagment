import { computed, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MenuItemEntity } from '../../shared/models/menu.model';
@Injectable({
  providedIn: 'root',
})
export class MenusService {
    private readonly apiUrl = `${environment.apiUrl}/menus`;

    // Signal reactivo para el estado colapsado
    private readonly _collapsed = signal<boolean>(false);

    // Signal público de solo lectura
    readonly collapsed = computed(() => this._collapsed());

    constructor(private readonly http: HttpClient) {
      // Cargar estado guardado
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('sidebar-collapsed');
        if (saved) {
          this._collapsed.set(JSON.parse(saved));
        }
      }
    }

  toggleSidebar(): void {
    this._collapsed.update((prev) => !prev);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebar-collapsed', JSON.stringify(this._collapsed()));
    }
  }

  getNavigationMenuTree(): Observable<MenuItemEntity[]> {
    return this.http.get<MenuItemEntity[]>(this.apiUrl);
  }

}
