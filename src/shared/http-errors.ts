export interface ValidationViolation {
  propertyPath: string;
  title: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly violations: ValidationViolation[] = [],
  ) {
    super(message);
  }
}

interface MessageErrorBody {
  message: string;
}

interface ValidationErrorBody {
  detail: string;
  violations: ValidationViolation[];
}

export async function parseErrorResponse(response: Response): Promise<ApiError> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return new ApiError(response.status, 'Erro inesperado. Tente novamente.');
  }

  if (response.status === 422 && isValidationErrorBody(body)) {
    return new ApiError(response.status, body.detail, body.violations);
  }
  if (isMessageErrorBody(body)) {
    return new ApiError(response.status, body.message);
  }
  return new ApiError(response.status, 'Erro inesperado. Tente novamente.');
}

function isMessageErrorBody(body: unknown): body is MessageErrorBody {
  return typeof body === 'object' && body !== null && typeof (body as MessageErrorBody).message === 'string';
}

function isValidationErrorBody(body: unknown): body is ValidationErrorBody {
  return (
    typeof body === 'object' &&
    body !== null &&
    typeof (body as ValidationErrorBody).detail === 'string' &&
    Array.isArray((body as ValidationErrorBody).violations)
  );
}
