import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

type ApiResponse<T> = {
  data: T;
};

export class ApiRequestError extends Error {
  code: string | null;
  status: number;

  constructor(message: string, status: number, code: string | null) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

type ApiState<T> = {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  refetch: () => void;
};

const defaultApiBaseUrl =
  Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';

export const apiBaseUrl =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? defaultApiBaseUrl;

export async function apiGet<T>(
  path: string,
  options?: { headers?: Record<string, string> },
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: options?.headers,
  });
  return parseApiResponse<T>(response);
}

export async function apiPost<T, Body extends object>(
  path: string,
  body: Body,
  options?: { headers?: Record<string, string> },
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    body: JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    method: 'POST',
  });

  return parseApiResponse<T>(response);
}

export async function apiDelete<T>(
  path: string,
  options?: { headers?: Record<string, string> },
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: options?.headers,
    method: 'DELETE',
  });

  return parseApiResponse<T>(response);
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as
    | ApiResponse<T>
    | { error: { code?: string; message: string } };

  if (!response.ok || 'error' in payload) {
    throw new ApiRequestError(
      'error' in payload ? payload.error.message : 'Request failed.',
      response.status,
      'error' in payload ? payload.error.code ?? null : null,
    );
  }

  return payload.data;
}

export function useApiResource<T>(path: string | null): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(path));
  const [version, setVersion] = useState(0);

  const refetch = useCallback(() => {
    setVersion((currentVersion) => currentVersion + 1);
  }, []);

  useEffect(() => {
    if (!path) {
      setIsLoading(false);
      return;
    }

    let isActive = true;

    setIsLoading(true);
    setError(null);

    apiGet<T>(path)
      .then((nextData) => {
        if (isActive) {
          setData(nextData);
        }
      })
      .catch((requestError: unknown) => {
        if (isActive) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Unable to load data.',
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [path, version]);

  return { data, error, isLoading, refetch };
}
