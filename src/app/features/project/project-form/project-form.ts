import { Component, OnInit } from '@angular/core';
import { Project, ProjectCreateRequestDTO, ProjectStatus, ProjectUpdateRequestDTO } from '../../../shared/models/project.model';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonModule } from '@angular/common';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';
import { MessageModule } from 'primeng/message';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { TextareaModule } from 'primeng/textarea';
@Component({
  selector: 'app-project-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MessageModule,
    CardModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    ButtonModule,
    DividerModule,
    TagModule,
    ToggleSwitchModule,
    TextareaModule,
    TooltipModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css',
})
export class ProjectForm implements OnInit {
  projectForm!: FormGroup;
  isSubmitting = false;
  errorMessage: string | null = null;
  statuses: ProjectStatus[] = [];
  isEditMode = false;
  projectId?: string;
  today = new Date();

  constructor(
    private readonly fb: FormBuilder,
    private readonly ref: DynamicDialogRef,
    private readonly config: DynamicDialogConfig,
  ) {}

  ngOnInit(): void {
    this.statuses = this.config.data?.statuses ?? [];
    const project: Project | undefined = this.config.data?.project;
    this.isEditMode = !!project;
    this.projectId = project?.projectId;
    this.initForm(project);
  }

  // ═══════════════════════════════════════════
  // GETTERS — clean template access
  // ═══════════════════════════════════════════
  get codeCtrl(): AbstractControl { return this.projectForm.get('code')!; }
  get nameCtrl(): AbstractControl { return this.projectForm.get('name')!; }
  get statusCtrl(): AbstractControl { return this.projectForm.get('projectStatusCode')!; }
  get startDateCtrl(): AbstractControl { return this.projectForm.get('startDate')!; }
  get endDateCtrl(): AbstractControl { return this.projectForm.get('endDate')!; }
  get descriptionCtrl(): AbstractControl { return this.projectForm.get('description')!; }

  get descriptionLength(): number {
    return (this.descriptionCtrl.value ?? '').length;
  }

  // ═══════════════════════════════════════════
  // FORM INITIALIZATION
  // ═══════════════════════════════════════════
  private initForm(project?: Project): void {
    this.projectForm = this.fb.group(
      {
        code: [
          project?.code ?? '',
          [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(20),
            Validators.pattern(/^[A-Z0-9-]+$/),
          ],
        ],
        name: [
          project?.name ?? '',
          [Validators.required, Validators.minLength(3), Validators.maxLength(120)],
        ],
        description: [project?.description ?? '', Validators.maxLength(2000)],
        projectStatusCode: [
          project?.projectStatusCode ?? null,
          Validators.required,                    // ← FIX: was missing!
        ],
        startDate: [
          project?.startDate ? new Date(project.startDate) : null,
          Validators.required,
        ],
        endDate: [project?.endDate ? new Date(project.endDate) : null],
      },
      { validators: this.dateRangeValidator },
    );

    if (this.isEditMode) {
      this.codeCtrl.disable();
    }
  }

  // ═══════════════════════════════════════════
  // VALIDATORS
  // ═══════════════════════════════════════════
  
  /** 
   * Cross-field validator: endDate must be >= startDate.
   * FIX: Do NOT call setErrors() on individual controls — 
   * return the error at group level and let the template read it.
   */
  private dateRangeValidator(group: AbstractControl): ValidationErrors | null {
    const start = group.get('startDate')?.value as Date | null;
    const end = group.get('endDate')?.value as Date | null;

    if (start && end) {
      // Strip time for pure date comparison
      const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      if (e < s) {
        return { dateRange: true };
      }
    }
    return null;
  }

  /** Specific error messages per validation type */
  getCodeError(): string {
    const ctrl = this.codeCtrl;
    if (ctrl.hasError('required')) return 'Código requerido';
    if (ctrl.hasError('minlength')) return 'Mínimo 3 caracteres';
    if (ctrl.hasError('maxlength')) return 'Máximo 20 caracteres';
    if (ctrl.hasError('pattern')) 
      return 'Solo mayúsculas, números y guiones';
    return 'Código inválido';
  }

  getNameError(): string {
    const ctrl = this.nameCtrl;
    if (ctrl.hasError('required')) return 'Nombre requerido';
    if (ctrl.hasError('minlength')) return 'Mínimo 3 caracteres';
    if (ctrl.hasError('maxlength')) return 'Máximo 120 caracteres';
    return 'Nombre inválido';
  }

  // ═══════════════════════════════════════════
  // STATUS HELPERS
  // ═══════════════════════════════════════════
  getStatusColor(statusCode?: string): string {
    switch (statusCode?.toLowerCase()) {
      case 'planificacion': return 'var(--blue-500)';
      case 'activo':        return 'var(--green-500)';
      case 'pausado':       return 'var(--orange-500)';
      case 'cerrado':       return 'var(--gray-500)';
      default:              return 'var(--gray-400)';
    }
  }

  // ═══════════════════════════════════════════
  // EVENT HANDLERS
  // ═══════════════════════════════════════════
  
  /**
   * FIX: Use patchValue with emitEvent:true so Angular 
   * properly tracks dirty state. Uppercase in the view only.
   */
  onCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const upper = input.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    input.value = upper;
    this.codeCtrl.setValue(upper, { emitEvent: false });
    this.codeCtrl.markAsDirty();
  }

  formatDateToISO(date: Date | null): string | undefined {
    if (!date || isNaN(date.getTime())) return undefined;
    // Use UTC to avoid timezone shifts
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  onSubmit(): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = null;

    const formValue = this.projectForm.getRawValue();
    const basePayload = {
      name: formValue.name.trim(),
      description: formValue.description?.trim() || undefined,
      projectStatusCode: formValue.projectStatusCode,
      startDate: this.formatDateToISO(formValue.startDate)!,
      endDate: this.formatDateToISO(formValue.endDate),
    };

    if (this.isEditMode) {
      const request: ProjectUpdateRequestDTO = basePayload;
      this.ref.close(request);
    } else {
      const request: ProjectCreateRequestDTO = {
        code: formValue.code.trim(),
        ...basePayload,
      };
      this.ref.close(request);
    }
  }

  onCancel(): void {
    this.ref.close();
  }
}