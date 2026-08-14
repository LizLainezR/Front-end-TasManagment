import { TaskContextStep } from './features/tasks/task-context-step/task-context-step';
import { TaskCreateWizard } from './features/tasks/task-create-wizard/task-create-wizard';
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./shared/layouts/main-layout/main-layout').then((m) => m.MainLayout),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'projects/create',
        loadComponent: () =>
          import('./features/project/project-create/project-create').then((m) => m.ProjectCreate),
      },
       {
        path: 'projects',
        loadComponent: () =>
          import('./features/project/project-list/project-list').then(
            (m) => m.ProjectList 
          ),
      },{
        path: 'projects/form',
        loadComponent: () =>
          import('./features/project/project-form/project-form').then(
            (m) => m.ProjectForm 
          ),
      },
      {
        path: 'tasks/list',
        loadComponent: () =>
          import('./features/tasks/task-context-step/task-context-step').then(
            (m) => m.TaskContextStep,
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
