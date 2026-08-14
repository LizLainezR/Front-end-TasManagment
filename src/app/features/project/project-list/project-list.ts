import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Project, ProjectCreateRequestDTO, ProjectStatus, ProjectUpdateRequestDTO } from '../../../shared/models/project.model';
import { DEFAULT_PROJECT_FILTER, ProjectFilter, SortField } from '../../../shared/models/project-filter.model';
import { PagedResponse } from '../../../shared/models/paged-response.model';
import { ProjectService } from '../data/project.service';
import { catchError, finalize, of, Subject, takeUntil } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ProjectForm } from '../project-form/project-form';
import { ProjectFilters } from '../project-filters/project-filters';
import { Router } from '@angular/router';

@Component({
  selector: 'app-project-list',
  imports: [CommonModule,
    ReactiveFormsModule,
    ConfirmDialogModule,
    ProgressSpinnerModule,
    ToastModule,
    TagModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    ButtonModule,
    ToggleSwitchModule,
    TableModule,
    ProjectFilters, 
    TooltipModule],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
  host: {
    ngSkipHydration: 'true'
  },
  providers: [ConfirmationService, DialogService, MessageService]
})
export class ProjectList implements OnInit, OnDestroy {
 projects: ReadonlyArray<Project> = [];
  status: ReadonlyArray<ProjectStatus> = [];
  sortFields: ReadonlyArray<SortField> = [];
  pagedResponse: PagedResponse<Project> | null = null;

  loading = false;
  currentFilter: ProjectFilter = { ...DEFAULT_PROJECT_FILTER };

  private readonly destroy$ = new Subject<void>();
  private dialogRef: DynamicDialogRef | null = null;

  constructor(
    private readonly projectService: ProjectService,
    private readonly dialogService: DialogService,
    private readonly confirmationService: ConfirmationService,
    private readonly messageService: MessageService,
    private readonly router: Router,
     private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCatalogs();
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.dialogRef?.close();
  }

  private loadCatalogs(): void {
    this.projectService
      .getActiveStatuses()
      .pipe(
        takeUntil(this.destroy$),
        catchError(() => {
          this.showError('No se pudieron cargar los estados');
          return of([]);
        }),
      )
      .subscribe((status) => {
        this.status = status;
        this.cdr.detectChanges();
      });

    this.projectService
      .getSortTableFields()
      .pipe(
        takeUntil(this.destroy$),
        catchError(() => {
          this.showError('No se pudieron cargar los campos de ordenamiento');
          return of([]);
        }),
      )
      .subscribe((fields) => {
        this.sortFields = fields;
        this.cdr.detectChanges();
      });
  }

  private loadProjects(): void {
    this.loading = true;
     this.cdr.detectChanges();
    this.projectService
      .getProjectsByFilter(this.currentFilter)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (
          this.loading = false,
          this.cdr.detectChanges()
        )),
        catchError((error) => {
          this.showError(error.message || 'Error al cargar proyectos');
          return of(null);
        }),
      )
      .subscribe((response) => {
         this.loading = false;  // ← SIEMPRE APAGAR AQUÍ
        this.cdr.detectChanges();
        if (response) {
          this.pagedResponse = response;
          this.projects = response.content;
        }
      });
  }

  onFilterChange(filter: ProjectFilter): void {
    this.currentFilter = filter;
    this.loadProjects();
  }

  onResetFilters(): void {
    this.currentFilter = { ...DEFAULT_PROJECT_FILTER };
    this.loadProjects();
  }

  onPageChange(event: { first: number; rows: number }): void {
    this.currentFilter = {
      ...this.currentFilter,
      page: event.first / event.rows,
      size: event.rows,
    };
    this.loadProjects();
  }

  /** Creación va a página dedicada */
  onCreate(): void {
    this.router.navigate(['/projects', 'create']);
  }

  /** Edición rápida sigue en modal */
  onEdit(project: Project): void {
    const ref = this.dialogService.open(ProjectForm, {
      header: 'Editar Proyecto',
      width: '600px',
      maximizable: true,
      data: { project, status: this.status },
    });

    this.dialogRef = ref;

    ref?.onClose
      .pipe(takeUntil(this.destroy$))
      .subscribe((result: ProjectUpdateRequestDTO | undefined) => {
        if (!result) return;
        this.loading = true;
        this.projectService
          .updateProject(project.projectId, result)
          .pipe(
            takeUntil(this.destroy$),
            finalize(() => (this.loading = false)),
            catchError((error) => {
              this.showError(error.message || 'Error al actualizar proyecto');
              return of(null);
            }),
          )
          .subscribe((updated) => {
            if (updated) {
              this.showSuccess('Proyecto actualizado');
              this.loadProjects();
            }
          });
      });
  }

  onToggleArchive(project: Project): void {
    const isArchiving = !project.isArchived;

    this.confirmationService.confirm({
      header: isArchiving ? 'Archivar Proyecto' : 'Restaurar Proyecto',
      message: isArchiving
        ? `¿Archivar "${project.name}"? Podrá restaurarlo después.`
        : `¿Restaurar "${project.name}" a activos?`,
      icon: isArchiving ? 'pi pi-archive' : 'pi pi-refresh',
      acceptLabel: isArchiving ? 'Archivar' : 'Restaurar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: isArchiving ? 'p-button-danger' : 'p-button-primary',
      accept: () => {
        this.loading = true;
        const operation$ = isArchiving
          ? this.projectService.archiveProject(project.projectId)
          : this.projectService.unarchiveProject(project.projectId);

        operation$
          .pipe(
            takeUntil(this.destroy$),
            finalize(() => (this.loading = false)),
            catchError((error) => {
              this.showError(error.message || `Error al ${isArchiving ? 'archivar' : 'restaurar'}`);
              return of(null);
            }),
          )
          .subscribe(() => {
            this.showSuccess(isArchiving ? 'Proyecto archivado' : 'Proyecto restaurado');
            this.loadProjects();
          });
      },
    });
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  getStatusSeverity(statusCode: string | undefined): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    if (!statusCode) return 'secondary';
    switch (statusCode.toLowerCase()) {
      case 'planificacion': return 'info';
      case 'activo': return 'success';
      case 'pausado': return 'warn';
      case 'cerrado': return 'secondary';
      default: return 'secondary';
    }
  }

  private showSuccess(message: string): void {
    this.messageService.add({
      severity: 'success',
      summary: 'Éxito',
      detail: message,
      life: 4000,
    });
  }

  private showError(message: string): void {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message,
      life: 6000,
    });
  }
}