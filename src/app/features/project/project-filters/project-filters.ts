import { Component, OnInit, Output , EventEmitter, Input, OnChanges, SimpleChanges} from '@angular/core';
import { DEFAULT_PROJECT_FILTER, ProjectFilter, SortField } from '../../../shared/models/project-filter.model';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ProjectStatus } from '../../../shared/models/project.model';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { CommonModule } from '@angular/common';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';


@Component({
  selector: 'app-project-filters',
  imports: [  CommonModule,
    ReactiveFormsModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    ButtonModule,
    ToggleSwitchModule,
    TooltipModule
  ],
  templateUrl: './project-filters.html',
  styleUrl: './project-filters.css',
})
export class ProjectFilters implements OnInit, OnChanges {@Input() statuses: ReadonlyArray<ProjectStatus> = [];
  @Input() sortFields: ReadonlyArray<SortField> = [];
  @Input() loading = false;

  @Output() filterChange = new EventEmitter<ProjectFilter>();
  @Output() resetFilters = new EventEmitter<void>();

  filterForm!: FormGroup;

  readonly pageSizes: ReadonlyArray<number> = [5, 10, 20, 50, 100] as const;

  constructor(private readonly fb: FormBuilder) {
    this.filterForm = this.buildForm();
  }

  ngOnInit(): void {
    this.setupAutoSearch();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['sortFields'] && this.sortFields.length > 0) {
      const currentSort = this.filterForm.get('sortBy')?.value;
      const validFields = this.sortFields.map((f) => f.field);
      if (!validFields.includes(currentSort)) {
        this.filterForm.patchValue(
          { sortBy: this.sortFields[0].field },
          { emitEvent: false }
        );
      }
    }
  }

  get sortDirectionIcon(): string {
    return this.filterForm.get('sortDirection')?.value === 'ASC'
      ? 'pi pi-sort-alpha-up'
      : 'pi pi-sort-alpha-down';
  }

  get sortDirectionLabel(): string {
    return this.filterForm.get('sortDirection')?.value === 'ASC'
      ? 'Orden ascendente'
      : 'Orden descendente';
  }

  get isArchivedView(): boolean {
    return this.filterForm.get('archived')?.value === true;
  }

  applyFilters(): void {
    const raw = this.filterForm.getRawValue();
    const filter: ProjectFilter = {
      searchTerm: raw.searchTerm?.trim() || undefined,
      statusCode: raw.statusCode || undefined,
      startDateFrom: raw.startDateFrom ? this.toIsoDate(raw.startDateFrom) : undefined,
      startDateTo: raw.startDateTo ? this.toIsoDate(raw.startDateTo) : undefined,
      endDateFrom: raw.endDateFrom ? this.toIsoDate(raw.endDateFrom) : undefined,
      endDateTo: raw.endDateTo ? this.toIsoDate(raw.endDateTo) : undefined,
      sortBy: raw.sortBy,
      sortDirection: raw.sortDirection,
      size: Number(raw.size),
      archived: raw.archived,
      page: 0,
    };
    this.filterChange.emit(filter);
  }

  toggleSortDirection(): void {
    const current = this.filterForm.get('sortDirection')?.value as string;
    this.filterForm.patchValue({
      sortDirection: current === 'ASC' ? 'DESC' : 'ASC',
    });
    this.applyFilters();
  }

  onReset(): void {
    this.filterForm.reset({
      searchTerm: '',
      statusCode: null,
      startDateFrom: null,
      startDateTo: null,
      endDateFrom: null,
      endDateTo: null,
      sortBy: this.getDefaultSortField(),
      sortDirection: DEFAULT_PROJECT_FILTER.sortDirection,
      size: DEFAULT_PROJECT_FILTER.size,
      archived: DEFAULT_PROJECT_FILTER.archived,
    });
    this.resetFilters.emit();
  }

  private buildForm(): FormGroup {
    return this.fb.group({
      searchTerm: [''],
      statusCode: [''],
      startDateFrom: [null],
      startDateTo: [null],
      endDateFrom: [null],
      endDateTo: [null],
      sortBy: [DEFAULT_PROJECT_FILTER.sortBy],
      sortDirection: [DEFAULT_PROJECT_FILTER.sortDirection],
      size: [DEFAULT_PROJECT_FILTER.size],
      archived: [DEFAULT_PROJECT_FILTER.archived],
    });
  }

  private getDefaultSortField(): string {
    return this.sortFields.length > 0
      ? this.sortFields[0].field
      : (DEFAULT_PROJECT_FILTER.sortBy ?? 'createdAt');
  }

  private setupAutoSearch(): void {
    this.filterForm
      .get('searchTerm')
      ?.valueChanges.pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => this.applyFilters());
  }

  private toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}