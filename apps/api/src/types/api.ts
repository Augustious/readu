export type ApiSuccess<T> = {
  data: T;
};

export type ApiError = {
  error: {
    code: string;
    message: string;
  };
};

export function ok<T>(data: T): ApiSuccess<T> {
  return { data };
}
