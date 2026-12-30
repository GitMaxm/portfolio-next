import { ApiError } from './ApiError';
import type { TRequestOptions } from './types';

async function request<T>(url: string, options: TRequestOptions = {}): Promise<T> {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new ApiError(response.status, url);
  }

  return response.json() as Promise<T>;
}

const withJsonBody = (
  method: 'POST' | 'PUT',
  data: unknown,
  options: TRequestOptions,
): TRequestOptions => {
  const { headers, ...restOptions } = options;

  return {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: data ? JSON.stringify(data) : null,
    ...restOptions,
  };
};

const versionHeaders = async (original: unknown) => {
  const bytes = new TextEncoder().encode(JSON.stringify(original));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');

  return { 'If-Match': `"${hex}"` };
};

export const apiClient = {
  get: <T>(url: string, options?: TRequestOptions) => request<T>(url, options),

  post: <T>(url: string, data: unknown = null, options: TRequestOptions = {}) =>
    request<T>(url, withJsonBody('POST', data, options)),

  put: async <T>(url: string, data: T, original: T) =>
    request<T>(url, withJsonBody('PUT', data, { headers: await versionHeaders(original) })),

  delete: async (url: string, original: unknown) =>
    request<unknown>(url, { method: 'DELETE', headers: await versionHeaders(original) }),
};
