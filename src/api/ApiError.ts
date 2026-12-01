function isUserFacing(text: string): boolean {
  return text.length > 0 && text.length <= 120 && !text.includes('\n')
}

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }

  static fromBody(body: unknown, status: number): ApiError {
    const data = (typeof body === 'object' && body !== null ? body : {}) as {
      message?: unknown
      error?: unknown
    }

    let message =
      typeof data.message === 'string'
        ? data.message
        : 'Something went wrong. Please try again.'
    const fieldErrors: Record<string, string> = {}

    if (typeof data.error === 'string') {
      if (isUserFacing(data.error)) message = data.error
    } else if (typeof data.error === 'object' && data.error !== null) {
      for (const [field, value] of Object.entries(data.error)) {
        const errors = (value as { errors?: unknown } | null)?.errors
        if (Array.isArray(errors) && typeof errors[0] === 'string') {
          fieldErrors[field] = errors[0]
        }
      }
    }

    return new ApiError(message, status, fieldErrors)
  }
}
