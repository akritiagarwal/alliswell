export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function createErrorResponse(error: unknown): { success: false; error: string } {
  if (error instanceof ApiError) {
    return {
      success: false,
      error: error.message
    }
  }
  
  if (error instanceof Error) {
    return {
      success: false,
      error: error.message
    }
  }
  
  return {
    success: false,
    error: 'An unexpected error occurred'
  }
}

export function createSuccessResponse<T>(data: T): { success: true; data: T } {
  return {
    success: true,
    data
  }
}

export function handleZodError(error: any): string {
  if (error.issues && Array.isArray(error.issues)) {
    return error.issues.map((issue: any) => issue.message).join(', ')
  }
  return 'Invalid request data'
}

// Common error messages
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized access',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Invalid request data',
  DATABASE_ERROR: 'Database operation failed',
  INTERNAL_ERROR: 'Internal server error'
} as const 