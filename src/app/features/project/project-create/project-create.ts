import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DatePickerModule } from 'primeng/datepicker';
import { DividerModule } from 'primeng/divider';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';

import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ProjectService } from '../data/project.service';
import { ProjectCreateRequestDTO, ProjectResponseDTO, ProjectStatus } from '../../../shared/models/project.model';

@Component({
  selector: 'app-project-create',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    DatePickerModule,
    SelectModule,
    MessageModule,
    DividerModule,
  ],
  templateUrl: './project-create.html',
  styleUrl: './project-create.css',
})
export class ProjectCreate {
  projectForm!: FormGroup;
  isSubmitting = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  statusOptions: ProjectStatus[] = [];
  statusLoading = false;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly fb: FormBuilder,
    private readonly projectService: ProjectService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadStatuses();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.projectForm = this.fb.group(
      {
        code: [
          '',
          [
            Validators.required,
            Validators.pattern(/^[A-Z0-9-]{3,20}$/),
            Validators.minLength(3),
            Validators.maxLength(20),
          ],
        ],
        name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
        description: ['', Validators.maxLength(2000)],
        projectStatusCode: [null, Validators.required],
        startDate: [null, Validators.required],
        endDate: [null],
      },
      { validators: this.dateRangeValidator },
    );
  }

  private loadStatuses(): void {
    this.statusLoading = true;
    this.projectService
      .getProjectStatuses()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (statuses) => {
          this.statusOptions = statuses;
          this.statusLoading = false;
        },
        error: (err) => {
          this.statusLoading = false;
          this.errorMessage = err.message || 'No se pudieron cargar los estados.';
        },
      });
  }

  private dateRangeValidator(group: AbstractControl): ValidationErrors | null {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;

    if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      if (endDate < startDate) {
        group.get('endDate')?.setErrors({ dateRange: true });
        return { dateRange: true };
      }
    }
    return null;
  }

  get f(): { [key: string]: AbstractControl } {
    return this.projectForm.controls;
  }

  onCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.toUpperCase();
    this.projectForm.get('code')?.setValue(input.value, { emitEvent: false });
  }

  formatDateToISO(date: Date | null): string | undefined {
    if (!date) return undefined;
    return date.toISOString().split('T')[0];
  }

  onSubmit(): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = null;
    this.successMessage = null;

    const formValue = this.projectForm.value;

    const request: ProjectCreateRequestDTO = {
      code: formValue.code.trim(),
      name: formValue.name.trim(),
      description: formValue.description?.trim() || undefined,
      projectStatusCode: formValue.projectStatusCode,
      startDate: this.formatDateToISO(formValue.startDate)!,
      endDate: this.formatDateToISO(formValue.endDate),
    };

    this.projectService
      .createProject(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ProjectResponseDTO) => {
          this.isSubmitting = false;
          this.successMessage = `Proyecto "${response.name}" creado exitosamente.`;
          this.projectForm.reset();
          setTimeout(() => {
            this.router.navigate(['/projects', response.projectId]);
          }, 2000);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.errorMessage = err.message || 'Error al crear el proyecto.';
        },
      });
  }

  onCancel(): void {
    this.router.navigate(['/projects']);
  }
}
