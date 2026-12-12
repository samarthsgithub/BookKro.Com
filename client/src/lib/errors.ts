interface ApiErrorResponse {
  response?: {
    data?: {
      error?: {
        message?: string;
      };
    };
  };
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const message = (error as ApiErrorResponse)?.response?.data?.error?.message;
  return message ?? fallback;
}
