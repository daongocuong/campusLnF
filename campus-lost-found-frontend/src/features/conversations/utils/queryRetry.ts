export function retryServerErrors(failureCount: number, error: unknown) {
  const status = error instanceof Error && "status" in error
    ? Number(error.status)
    : undefined;

  if (status && status >= 400 && status < 500) {
    return false;
  }

  return failureCount < 1;
}
