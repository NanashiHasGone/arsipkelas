export interface Failure {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string>;
}

export interface Success<T> {
  ok: true;
  data: T;
  warning?: string;
}

export type Result<T> = Success<T> | Failure;

export function ok<T>(data: T, warning?: string): Success<T> {
  return { ok: true, data, warning };
}

export function fail(error: string, fieldErrors?: Record<string, string>): Failure {
  return { ok: false, error, fieldErrors };
}
