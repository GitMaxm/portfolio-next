import { ApiError } from './ApiError';
import type { TRequestOptions } from './types';

const UPLOAD_URL = '/api/admin/upload/';
const SCREENSHOT_URL = '/api/admin/screenshot/';
const CLEANUP_URL = '/api/admin/images/cleanup/';

export interface IProjectImageNames {
  main: string;
  preview: string;
}

interface IErrorResponse {
  error?: string;
}

const requestImage = async (
  url: string,
  options: TRequestOptions,
): Promise<Response> => {
  const response = await fetch(url, options);

  if (!response.ok) {
    const payload: IErrorResponse = await response.json().catch(() => ({}));

    throw new ApiError(response.status, url, payload.error);
  }

  return response;
};

export const uploadProjectImage = async (file: File): Promise<IProjectImageNames> => {
  const body = new FormData();

  body.append('file', file);

  const response = await requestImage(UPLOAD_URL, { method: 'POST', body });

  return response.json();
};

export const uploadCaseImage = async (file: File): Promise<string> => {
  const body = new FormData();

  body.append('file', file);
  body.append('purpose', 'case');

  const response = await requestImage(UPLOAD_URL, { method: 'POST', body });

  return response.json();
};

export const captureProjectImage = async (url: string): Promise<File> => {
  const response = await requestImage(SCREENSHOT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  const image = await response.blob();
  const name = decodeURIComponent(response.headers.get('X-Image-Name') || 'project');
  const extension = image.type === 'image/webp' ? 'webp' : 'png';

  return new File([image], `${name}.${extension}`, { type: image.type });
};

export const cleanupProjectImages = async (names: (string | undefined)[]): Promise<void> => {
  const existing = names.filter(Boolean);

  if (existing.length === 0) {
    return;
  }

  await fetch(CLEANUP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ names: existing }),
  }).catch(() => {});
};
