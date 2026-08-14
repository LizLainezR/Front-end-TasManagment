    export interface TaskForm {}
    export interface Project {
    projectId: string;
    code: string;
    name: string;
    description?: string;
    allowTaskCreation: boolean;
    }

    export interface Category {
    categoryId: string;
    projectId: string;
    name: string;
    description?: string;
    icon?: string;
    colorHex: string;
    parentCategoryId?: string;
    isActive: boolean;
    }

    export interface StatusTask {
    statusTaskId: string;
    code: string;
    nameStatus: string;
    description?: string;
    sortOrder: number;
    isTerminal: boolean;
    }

    export interface PriorityLevel {
    priorityLevelId: string;
    code: string;
    displayName: string;
    colorHex: string;
    sortOrder: number;
    }

    export interface Tag {
    tagId: string;
    projectId: string;
    name: string;
    colorHex: string;
    }

    export interface User {
    userId: string;
    fullName: string;
    email: string;
    avatarUrl?: string;
    }

    export interface ChecklistItem {
    checklistItemId?: string;
    content: string;
    sortOrder: number;
    isCompleted: boolean;
    }

    export interface TaskDependency {
    dependencyId?: string;
    dependsOnTaskId: string;
    dependencyType: 'blocks' | 'blocked_by' | 'relates_to';
    dependsOnTaskTitle?: string;
    }

    export interface Task {
    taskId?: string;
    projectId: string;
    categoryId: string;
    statusTaskId: string;
    priorityLevelId: string;
    title: string;
    description?: string;
    descriptionHtml?: string;
    assignedTo?: string;
    requiredRole: string;
    startDate?: string;
    dueDate?: string;
    isArchived: boolean;
    createdBy: string;
    createdAt?: string;
    updatedBy?: string;
    updatedAt?: string;
    project?: Project;
    category?: Category;
    statusTask?: StatusTask;
    priorityLevel?: PriorityLevel;
    assignedUser?: User;
    tags?: Tag[];
    checklistItems?: ChecklistItem[];
    dependencies?: TaskDependency[];
    }

    export interface CreateTaskRequest {
    projectId: string;
    categoryId: string;
    priorityLevelId: string;
    title: string;
    description?: string;
    assignedTo?: string;
    requiredRole: string;
    dueDate?: string;
    tagIds?: string[];
    checklistItems?: { content: string; sortOrder: number }[];
    dependsOnTaskIds?: string[];
    }
