export interface PagedResponse<T> {
    readonly content: readonly T[];
    readonly totalElements: number;
    readonly totalPages: number;
    readonly currentPage: number;
    readonly pageSize: number;
    readonly first: boolean;
    readonly last: boolean;
    readonly empty: boolean;
    }