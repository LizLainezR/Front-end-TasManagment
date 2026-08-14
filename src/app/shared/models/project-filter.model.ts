    export interface ProjectFilter {
    readonly searchTerm?: string;
    readonly statusCode?: string;
    readonly startDateFrom?: string;
    readonly startDateTo?: string;
    readonly endDateFrom?: string;
    readonly endDateTo?: string;
    readonly createdBy?: string;
    readonly archived?: string;
    readonly sortBy?: string;
    readonly sortDirection?: 'ASC' | 'DESC';
    readonly page?: number;
    readonly size?: number;
    }

    export const DEFAULT_PROJECT_FILTER: Readonly<ProjectFilter> = {
    sortBy: 'createdAt',
    sortDirection: 'DESC',
    page: 1,
    size: 10,
    archived: 'false',
    } as const;


export interface SortField {
    readonly field: string;
    readonly defaultLabel: string;
    readonly dataType: 'STRING' | 'DATE' | 'DATETIME' | 'ENTITY' | 'NUMBER';
}