export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T | null;
  timestamp: number;
  path: string;
}

export function createApiResponse<T>(
  code: number,
  message: string,
  data: T | undefined,
  path: string,
): ApiResponse<T> {
  return { code, message, data: data ?? null, timestamp: Date.now(), path };
}
