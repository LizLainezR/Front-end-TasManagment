import { Component } from '@angular/core';
import { ProjectFilters } from '../../project/project-filters/project-filters';
import { ProjectList } from '../../project/project-list/project-list';

@Component({
  selector: 'app-task-context-step',
  imports: [ProjectFilters],
  templateUrl: './task-context-step.html',
  styleUrl: './task-context-step.css',
})
export class TaskContextStep {}
