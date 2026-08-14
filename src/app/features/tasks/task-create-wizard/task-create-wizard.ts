import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';

import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';

import { Router, RouterModule } from '@angular/router';
import { TextareaModule } from 'primeng/textarea';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { Subject, takeUntil } from 'rxjs';
import { DividerModule } from 'primeng/divider';
interface ProjectStatusOption {
  label: string;
  value: string;
}
@Component({
  selector: 'app-task-create-wizard',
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
  templateUrl: './task-create-wizard.html',
  styleUrl: './task-create-wizard.css',
})
export class TaskCreateWizard {}
