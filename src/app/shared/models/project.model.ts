    export interface Project {
    readonly projectId: string;
    readonly code: string;
    readonly name: string;
    readonly description?: string;
    readonly  projectStatusId: string;   // UUID
    readonly projectStatusCode: string;
    readonly startDate: string;
    readonly endDate?: string;
    readonly isArchived: boolean;
    readonly archivedAt?: string;
    readonly archivedBy?: string;
    readonly createdBy: string;
    readonly createdAt: string;
    readonly updatedAt: string;
    readonly updatedBy: string;
    }

    export interface ProjectStatus {
    readonly statusCode: string;
    readonly statusName: string;
    readonly description?: string;
    readonly sortOrder: number;
    readonly isActive: boolean;
    }
    export interface ProjectCreateRequestDTO {
    readonly code: string;
    readonly name: string; 
    readonly description?: string;
    readonly projectStatusCode: string; 
    readonly startDate: string;
    readonly endDate?: string; 
    }

    export interface ProjectResponseDTO {
    readonly projectId: string;
    readonly code: string;
    readonly name: string;
    readonly description?: string;
    readonly statusName: string;
    readonly statusCode: string;
    readonly startDate: string;
    readonly endDate?: string;
    readonly isArchived: boolean;
    }

    export interface ProjectUpdateRequestDTO {
    readonly name: string;
    readonly description?: string;
    readonly projectStatusCode: string;
    readonly startDate: string;
    readonly endDate?: string;
    }
