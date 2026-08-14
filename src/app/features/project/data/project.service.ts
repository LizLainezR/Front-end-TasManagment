import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';

import { catchError, Observable, throwError } from 'rxjs';
import {
  Project,
  ProjectCreateRequestDTO,
  ProjectResponseDTO,
  ProjectStatus,
  ProjectUpdateRequestDTO,
} from '../../../shared/models/project.model';
import { ProjectFilter, SortField } from '../../../shared/models/project-filter.model';
import { PagedResponse } from '../../../shared/models/paged-response.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  constructor(private readonly http: HttpClient) {}

  createProject(request: ProjectCreateRequestDTO): Observable<ProjectResponseDTO> {
    return this.http.post<ProjectResponseDTO>(this.apiUrl, request);
  }

  getAllProjects(): Observable<ProjectResponseDTO[]> {
    return this.http.get<ProjectResponseDTO[]>(this.apiUrl);
  }

  getProjectById(id: string): Observable<ProjectResponseDTO> {
    return this.http.get<ProjectResponseDTO>(`${this.apiUrl}/${id}`);
  }

  getProjectStatuses(): Observable<ProjectStatus[]> {
    return this.http.get<ProjectStatus[]>(`${this.apiUrl}/status`).pipe(
      catchError((error) => {
        console.error('Error obteniendo estados:', error);
        return throwError(() => new Error('Error al cargar estados'));
      }),
    );
  }

  getActiveStatuses(): Observable<ProjectStatus[]> {
    return this.http.get<ProjectStatus[]>(`${this.apiUrl}/status/`).pipe(
      catchError((error) => {
        console.error('Error obteniendo estados activos:', error);
        return throwError(() => new Error('Error al cargar estados activos'));
      }),
    );
  }


  getProjectsByFilter(filter: ProjectFilter): Observable< PagedResponse<Project> > {  
      return this.http.get<PagedResponse<Project>>(`${this.apiUrl}`, { 
        params: this.build(filter) })
  }

  getSortTableFields(): Observable<SortField[]> {
    return this.http.get<SortField[]>(`${this.apiUrl}/sortable-fields`).pipe(
      catchError((error) => {
        console.error('Error obteniendo campos de ordenamiento:', error);
        return throwError(() => new Error('Error al cargar campos de ordenamiento'));
      }),
    );
  }
 private build(filter: ProjectFilter): HttpParams {
    let params = new HttpParams();
    const append = (key: string, value: string | number | boolean | undefined | null) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    };

    // ✅ NOMBRES CORREGIDOS para coincidir con projectFilterRequestDTO del backend
    append('searchText', filter.searchTerm);   // antes: searchTerm
    append('statusCode', filter.statusCode);   // antes: statusId → ahora código string
    append('startDateFrom', filter.startDateFrom);
    append('startDateTo', filter.startDateTo);
    append('endDateFrom', filter.endDateFrom);
    append('endDateTo', filter.endDateTo);
    append('createBy', filter.createdBy);      // antes: createdBy
    append('active', filter.archived);         // antes: archived
    append('sortBy', filter.sortBy);
    append('sortDirection', filter.sortDirection);
    append('page', filter.page);
    append('size', filter.size);

    return params;
  }

    updateProject(id: string, request: ProjectUpdateRequestDTO): Observable<ProjectResponseDTO> {
    return this.http.put<ProjectResponseDTO>(`${this.apiUrl}/${id}`, request).pipe(
      catchError((error) => {
        console.error('Error actualizando proyecto:', error);
        return throwError(() => new Error('Error al actualizar proyecto'));
      }),
    );
  }

  archiveProject(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/archive`, {}).pipe(
      catchError((error) => {
        console.error('Error archivando proyecto:', error);
        return throwError(() => new Error('Error al archivar proyecto'));
      }),
    );
  }

  unarchiveProject(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/unarchive`, {}).pipe(
      catchError((error) => {
        console.error('Error restaurando proyecto:', error);
        return throwError(() => new Error('Error al restaurar proyecto'));
      }),
    );
  }
}