import 'server-only';

const API_URL = process.env.API_URL ?? 'http://localhost:8000';

/** What Django REST Framework answers to wrong data: the reasons for each field. */
export type FieldErrors = Record<string, string[]>;

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; errors: FieldErrors };

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: object;
  token?: string;
}

export async function api<T>(path: string, { method = 'GET', body, token }: Options = {}): Promise<ApiResult<T>> {
  const response = await fetch(new URL(`/api/${path}`, API_URL), {
    method,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  if (response.status >= 500) throw new Error(`The API answered ${response.status} to ${method} ${path}`);
  const data = response.status === 204 ? undefined : await response.json();
  return response.ok
    ? { ok: true, data }
    : { ok: false, status: response.status, errors: data };
}
