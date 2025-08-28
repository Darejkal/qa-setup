import { Request } from 'express';

interface PaginationParams {
    page: number;
    size: number;
    skip: number;
}

export function getPaginationParams(req: Request): PaginationParams {
    const page = Math.max(1, parseInt(req.query.page as string) || 1); // Ensure page is at least 1
    const size = parseInt(req.query.size as string) || 10000; // Default to 10 items per page
    const skip = (page - 1) * size; // Calculate the number of items to skip

    return { page, size, skip };
}